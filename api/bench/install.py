"""Add a versioned bench to OpenFlexure without rebuilding or replacing Vue."""
from pathlib import Path
import hashlib
import os
import re
import shutil
import sys
import tempfile

HERE = Path(__file__).resolve().parent
SRC = HERE / 'assets'
START = '<!-- ThinkScope:start -->'
END = '<!-- ThinkScope:end -->'
BLOCK = re.compile(re.escape(START) + '.*?' + re.escape(END), re.S)


def verify_assets():
    if (SRC/"samples").exists():
        raise ValueError("Remove illustrated samples before release")
    if any(SRC.rglob("*.html")):
        raise ValueError("The plug-in must not install a second HTML page")
    if b"thinkscope-pop" in (SRC / "bench.js").read_bytes():
        raise ValueError("Old frame loader found")
    for name in ['bench.js', 'theme.css', 'bench.css', 'manifest.json','characters/tardi/idle.webp','characters/scopey/idle.webp','field/objective.webp','field/botany.webp','field/meadow.webp','field/microscope.webp','frames/f_000.webp']:
        if not (SRC / name).stat().st_size:
            raise ValueError(name)
    digest = hashlib.sha256()
    for path in sorted(SRC.rglob('*')):
        if path.is_file():
            digest.update(str(path.relative_to(SRC)).encode())
            digest.update(path.read_bytes())
    return 'bench-' + digest.hexdigest()[:14]


def patch(static, remove=False):
    index = static / 'index.html'
    raw = index.read_bytes()
    html = raw.decode()
    if 'ask-ai-ui.js' not in html or 'id="app"' not in html or '</body>' not in html:
        raise ValueError('Expected the Ask AI enabled OpenFlexure index. No changes made.')
    if html.count(START) != html.count(END) or html.count(START) > 1:
        raise ValueError('Unexpected integration markers')
    clean = BLOCK.sub('', html)
    if remove:
        new = clean
    else:
        if not (static/'assets'/'openseadragon-CzP_Un2C.js').is_file() or not (static/'assets'/'rolldown-runtime-hePW80VL.js').is_file():
            raise ValueError('Expected OpenFlexure viewer module not found. Check installed version.')
        version = verify_assets()
        root = static / 'assets'
        target = root / version
        if not target.exists():
            with tempfile.TemporaryDirectory(dir=root) as work:
                shutil.copytree(SRC, Path(work) / version)
                for p in (Path(work) / version).rglob('*'):
                    p.chmod(0o755 if p.is_dir() else 0o644)
                (Path(work) / version).chmod(0o755)
                (Path(work) / version).rename(target)
        for p in SRC.rglob('*'):
            if p.is_file() and (target / p.relative_to(SRC)).read_bytes() != p.read_bytes():
                raise ValueError('Incomplete release on disk')
        include = f'{START}<script defer src="/assets/{version}/bench.js"></script>{END}'
        new = clean.replace('</body>',include+'</body>',1)
    if new != html:
        if not remove:
            backup = static.parent / ('thinkscope-original-' + hashlib.sha256(raw).hexdigest()[:12] + '.bak')
            if not backup.exists():
                with backup.open('xb') as f:
                    os.fchmod(f.fileno(),0o600)
                    f.write(raw)
        with tempfile.NamedTemporaryFile(dir=static,delete=False) as f:
            f.write(new.encode())
            os.fchmod(f.fileno(),index.stat().st_mode & 0o777)
        os.replace(f.name,index)
    print('Removed ThinkScope' if remove else version)


if __name__ == '__main__':
    if len(sys.argv) not in (2,3) or (len(sys.argv)==3 and sys.argv[2]!='--remove'):
        sys.exit('Usage: python3 install.py /path/to/static [--remove]')
    from routes import prepare
    static = Path(sys.argv[1])
    remove = len(sys.argv)==3
    commit = prepare(static, remove)
    patch(static, remove)
    commit()
