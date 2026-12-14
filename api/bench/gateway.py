"""Single-microscope LAN gateway. No general forward proxy or hardware retries."""
import argparse
import gzip
from urllib.parse import parse_qs
import http.client
import ipaddress
import mimetypes
import re
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
from routes import PAGES, QUICK_PAGES, PHONE, QUICK

HERE = Path(__file__).resolve().parent
PUBLIC = HERE/'desktop/bundle/assets'
AI = HERE.parents[1]/'ui/embedded/ask-ai-ui.js'
PI = '192.168.0.23:5000'
HOME = 'http://' + PI
BUNDLE = re.compile(rb'<!-- ThinkScope:start -->.*?<!-- ThinkScope:end -->', re.S)
SCRIPT = b'<!-- ThinkScope:start --><script defer src="/assets/bench.js"></script><!-- ThinkScope:end -->'
PAGES = set(PAGES) | {'/index.html'}
LOCAL = re.compile(r'/assets/(bench\.(js|css)|theme\.css|manifest\.json|fonts/InstrumentSans\.ttf|field/[a-z]+\.webp|characters/[a-z]+/[a-z]+\.webp|frames/f_\d{3}\.webp|openseadragon-CzP_Un2C\.js|rolldown-runtime-hePW80VL\.js)')

def shell():
    ai = b'<script defer src="/assets/ask-ai-ui.js"></script>' if AI.is_file() else b''
    return (b'<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
            b'<title>ThinkScope</title><div id="app" data-offline="true"><div id="app-content">'
            b'<div id="switcher-left" hidden></div><div id="container-left" hidden></div></div></div>'
            + ai + SCRIPT)

class Classroom(ThreadingHTTPServer):
    daemon_threads = True
    request_queue_size = 64
    upstream = PI
    def verify_request(self, request, client_address):
        ip = ipaddress.ip_address(client_address[0])
        return ip.is_loopback or ip in ipaddress.ip_network('192.168.0.0/24')

class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass  # do not log filenames or slide identifiers

    def reply(self, code, body, mime='text/plain; charset=utf-8'):
        self.send_response(code)
        self.send_header('Content-Type', mime)
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(body)))
        self.send_header('X-Content-Type-Options','nosniff')
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(body)

    def public_asset(self, asset):
        stat=asset.stat()
        compress=(asset.suffix in ('.js','.css','.json') and
                  'gzip' in self.headers.get('Accept-Encoding','').lower())
        tag=f'"{stat.st_mtime_ns:x}-{stat.st_size:x}-{int(compress)}"'
        cached=self.headers.get('If-None-Match')==tag
        self.send_response(304 if cached else 200)
        self.send_header('ETag',tag)
        self.send_header('Cache-Control','private, no-cache')
        self.send_header('Vary','Accept-Encoding')
        if cached:
            self.end_headers()
            return
        data=asset.read_bytes()
        if compress:
            data=gzip.compress(data,compresslevel=4,mtime=0)
            self.send_header('Content-Encoding','gzip')
        self.send_header('Content-Type',mimetypes.guess_type(asset)[0] or 'application/octet-stream')
        self.send_header('Content-Length',str(len(data)))
        self.send_header('X-Content-Type-Options','nosniff')
        self.end_headers()
        if self.command!='HEAD':
            self.wfile.write(data)

    def page(self):
        # Fetch only the front page, never a camera image or a stored capture.
        c = http.client.HTTPConnection(self.server.upstream,timeout=1.6)
        try:
            c.request('GET','/index.html',headers={'Accept-Encoding':'identity'})
            r=c.getresponse()
            data=r.read(1048576)
            if r.status==200 and b'id="app"' in data and b'ask-ai-ui.js' in data and b'</body>' in data:
                return data if BUNDLE.search(data) else data.replace(b'</body>',SCRIPT+b'</body>',1)
        except (OSError,http.client.HTTPException):
            pass
        finally:
            c.close()
        return shell()

    def forward(self, target):
        if self.headers.get('Transfer-Encoding'):
            return self.reply(400,b'Content-Length required')
        try:
            size=int(self.headers.get('Content-Length','0'))
        except ValueError:
            return self.reply(400,b'Invalid size')
        if not 0<=size<=64*1024*1024:
            return self.reply(413,b'Invalid size')
        if self.command not in ('GET','HEAD'):
            origin=self.headers.get('Origin')
            if self.headers.get('Sec-Fetch-Site')=='cross-site' or (origin and origin!='http://'+self.headers['Host']):
                return self.reply(403,b'Use the local microscope site')
        body=self.rfile.read(size) if size else None
        if body is not None and len(body)!=size:
            return self.reply(400,b'Incomplete request')
        headers={k:v for k,v in self.headers.items() if k.lower() in
                 ('content-type','accept','range','if-range','authorization','cookie','if-none-match')}
        c=http.client.HTTPConnection(self.server.upstream,timeout=4 if target=='/api/v3/stage/position' else 1.8)
        sent=False
        try:
            c.connect()
            c.sock.settimeout(60)
            c.request(self.command,target,body,headers)
            r=c.getresponse()
            self.send_response(r.status)
            for k,v in r.getheaders():
                if k.lower() in ('content-type','content-length','content-disposition','content-range',
                                 'accept-ranges','etag','content-encoding','location','last-modified'):
                    self.send_header(k,v)
            self.send_header('Cache-Control','no-store')
            self.end_headers()
            sent=True
            if self.command!='HEAD':
                while True:
                    block=r.read1(65536)
                    if not block:break
                    self.wfile.write(block)
        except (OSError,http.client.HTTPException):
            if not sent:
                self.reply(503,b'{"detail":"Microscope unavailable"}','application/json')
        finally:
            c.close()

    def route(self):
        local_ip, port = self.connection.getsockname()[:2]
        if self.headers.get('Host','').lower() not in {
            PI, f'{local_ip}:{port}', f'localhost:{port}', f'askai-jetson.local:{port}', f'askai-jetson:{port}'
        }:
            return self.reply(403,b'Invalid host')
        try:
            url=urlsplit(self.path)
        except ValueError:
            return self.reply(400,b'Bad URL')
        if url.netloc and (url.scheme!='http' or url.netloc!=PI):
            return self.reply(403,b'Microscope only')
        path=url.path or '/'
        if self.command in ('GET','HEAD'):
            if path=='/thinkscope.pac':
                gateway=self.connection.getsockname()[0]
                pac=('function FindProxyForURL(url,host){if(url.indexOf("'+HOME+'/")===0)'
                     'return "PROXY '+gateway+':'+str(self.server.server_port)+'; DIRECT";return "DIRECT";}')
                return self.reply(200,pac.encode(),'application/x-ns-proxy-autoconfig')
            if (path in (*QUICK_PAGES,'/index.html') and
                    'classic' not in parse_qs(url.query,keep_blank_values=True) and
                    re.search(PHONE,self.headers.get('User-Agent',''),re.I)):
                return self.reply(200,QUICK.encode(),'text/html; charset=utf-8')
            if path=='/assets/teacher.json':
                # Phone shell can start without the Pi. Only look up the active
                # release when unlocking. Never store or serve a local PIN file.
                match=re.search(rb'/assets/(bench-[a-f0-9]{14})/bench.js',self.page())
                if not match:return self.reply(503,b'Microscope unavailable')
                return self.forward('/assets/'+match[1].decode()+'/teacher.json')
            if path in PAGES:
                return self.reply(200,self.page(),'text/html; charset=utf-8')
            local=re.sub(r'^/assets/bench-[a-f0-9]{14}/','/assets/',path)
            if LOCAL.fullmatch(local):
                asset=PUBLIC/local[8:]
                if not asset.is_file():return self.reply(404,b'Missing public asset')
                return self.public_asset(asset)
            if path=='/assets/ask-ai-ui.js' and AI.is_file() and not url.query:
                return self.reply(200,AI.read_bytes(),'text/javascript')
        if not (path.startswith('/api/v3/') or (self.command in ('GET','HEAD') and
                (path.startswith(('/assets/','/calibration_images/')) or path in ('/favicon.ico','/logo_colour_curves.svg')))):
            return self.reply(404,b'Unknown page')
        if '..' in path.split('/') or '\\' in path:
            return self.reply(400,b'Bad path')
        return self.forward(path+('?' + url.query if url.query else ''))

    do_GET=do_HEAD=do_POST=do_PUT=do_DELETE=do_PATCH=route

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--bind',default='127.0.0.1')
    parser.add_argument('--port',type=int,default=5080)
    args=parser.parse_args()
    with Classroom((args.bind,args.port),Handler) as app:
        print('ThinkScope available on http://%s:%s/' % app.server_address,flush=True)
        app.serve_forever()
