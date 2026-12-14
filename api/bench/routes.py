"""Install explicit browser routes without catching API, data or asset requests."""
from pathlib import Path
import os
import tempfile

PAGES = ('/', '/library', '/study', '/scope', '/create', '/settings', '/viewer',
         '/scan', '/gallery', '/ask-ai', '/qr-share', '/sketch', '/measure',
         '/stain-lab', '/zoom-lab', '/about', '/logging', '/view', '/control',
         '/slide-scan', '/device-settings', '/power')
QUICK_PAGES = ('/', '/library', '/study', '/scope', '/settings', '/viewer', '/scan')
PHONE = r'Android|iPhone|iPad|iPod|Mobile'
QUICK = """<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>ThinkScope</title><style>body{margin:0;background:#f6f3e9;color:#416522;font:18px system-ui}
#startup{position:absolute;top:40%;width:100%;text-align:center}#startup a{color:inherit}</style>
<link rel="preload" href="/assets/bench.css" as="style">
<script defer src="/assets/bench.js"></script></head>
<body><div id="startup">Opening ThinkScope… <a href="">Retry</a></div>
<div id="app" data-quick="true"><div id="app-content"><div id="switcher-left" hidden></div>
<div id="container-left" hidden></div></div></div></body></html>"""
ORIGINAL = '''    @app.get("/", response_class=RedirectResponse)
    async def redirect_fastapi() -> str:
        return "/index.html"'''
START = '    # ThinkScope pages start'
END = '    # ThinkScope pages end'


def route_source(text, remove=False):
    if START in text or END in text:
        if text.count(START) != 1 or text.count(END) != 1:
            raise ValueError("Unexpected page route markers")
        a, b = text.index(START), text.index(END)
        if b < a:
            raise ValueError("Unexpected page route order")
        text = text[:a] + ORIGINAL + text[b + len(END):]
    if text.count(ORIGINAL) != 1:
        raise ValueError("Unexpected OpenFlexure root handler. No changes made.")
    if remove:
        return text
    block = f'''{START}
    import re
    from starlette.requests import Request
    from fastapi.responses import HTMLResponse

    async def thinkscope_page(request: Request) -> FileResponse:
        if (request.url.path in {QUICK_PAGES!r} and "classic" not in request.query_params
                and re.search({PHONE!r}, request.headers.get("user-agent",""), re.I)):
            # Resolve the installed release on each load, including after upgrades.
            with open(os.path.join(STATIC_PATH, "index.html"), encoding="utf-8") as index:
                bundle = re.search(r"/assets/(bench-[a-f0-9]{{14}})/bench.js", index.read())
            if bundle:
                html = {QUICK!r}.replace("/assets/", "/assets/" + bundle[1] + "/")
                return HTMLResponse(html, headers=NO_CACHE_HEADERS)

        return FileResponse(os.path.join(STATIC_PATH, "index.html"),
                            media_type="text/html", headers=NO_CACHE_HEADERS)

    for page in {PAGES!r}:
        app.get(page, response_class=FileResponse, include_in_schema=False)(thinkscope_page)
    {END}'''
    return text.replace(ORIGINAL, block)


def prepare(static, remove=False):
    path = static.parent / 'server/serve_static_files.py'
    old = path.read_text()
    new = route_source(old, remove)
    compile(new, str(path), 'exec')
    def commit():
        if new == old:
            return
        if path.read_text() != old:
            raise RuntimeError('Server changed during installation')
        stat = path.stat()
        with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as f:
            f.write(new.encode())
            if os.geteuid() == 0:
                os.fchown(f.fileno(), stat.st_uid, stat.st_gid)
            os.fchmod(f.fileno(), stat.st_mode & 0o777)
        os.replace(f.name, path)
        print("Routing updated. The OpenFlexure server must restart to load the changes.")
    return commit
