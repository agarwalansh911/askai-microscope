"""Exercise cold loads and disconnection against localhost only."""
import http.client
import threading
import unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from gateway import Classroom, Handler, HOME, PAGES

class Replica(BaseHTTPRequestHandler):
    def log_message(self,*args): pass
    def do_GET(self):
        self.send_response(200)
        self.end_headers()
        if self.path=='/index.html':
            self.wfile.write(b'<body><div id="app"></div><script src="/assets/ask-ai-ui.js?v=1"></script><!-- ThinkScope:start --><script defer src="/assets/bench-0123456789abcd/bench.js"></script><!-- ThinkScope:end --></body>')
        else:
            self.wfile.write(b'{"x":0,"y":0,"z":0}')

class GatewayTests(unittest.TestCase):
    def launch(self,s):
        t=threading.Thread(target=s.serve_forever,args=(.02,),daemon=True)
        t.start()
        self.addCleanup(s.server_close)
        self.addCleanup(s.shutdown)
        return s
    def get(self,path):
        c=http.client.HTTPConnection(*self.web.server_address,timeout=4)
        try:
            c.request('GET',path)
            r=c.getresponse()
            return r.status,r.read()
        finally:c.close()
    def test_phone(self):
        import gzip
        from unittest.mock import patch
        self.web=self.launch(Classroom(('127.0.0.1',0),Handler))
        def request(path,**headers):
            c=http.client.HTTPConnection(*self.web.server_address,timeout=2)
            try:
                c.request('GET',path,headers={'User-Agent':'Android Mobile',**headers})
                r=c.getresponse()
                return r.status,r.headers,r.read()
            finally:c.close()
        with patch.object(Handler,'page',side_effect=AssertionError('Unexpected Pi request')):
            for path in ['/?from=qr','/library','/scope','/study','/scan','/index.html']:
                status,h,data=request(path)
                self.assertEqual(status,200)
                self.assertIn(b'data-quick="true"',data)
                self.assertNotIn(b'ask-ai-ui.js',data)
            url='/assets/bench.js'
            status,h,data=request(url,**{'Accept-Encoding':'gzip'})
            self.assertEqual(gzip.decompress(data),request(url)[2])
            self.assertEqual(request(url,**{'Accept-Encoding':'gzip','If-None-Match':h['ETag']})[0],304)
            self.assertEqual(request('/assets/field/smallmicroscope.webp')[0],200)
        live=self.launch(ThreadingHTTPServer(('127.0.0.1',0),Replica))
        self.web.upstream='127.0.0.1:%d'%live.server_port
        self.assertIn(b'ask-ai-ui.js',request('/create')[2])
        self.assertEqual(request('/api/v3/stage/position')[1]['Cache-Control'],'no-store')
        self.assertEqual(request('/assets/teacher.json')[1]['Cache-Control'],'no-store')

    def test_network(self):
        self.web=self.launch(Classroom(('127.0.0.1',0),Handler))
        live=self.launch(ThreadingHTTPServer(('127.0.0.1',0),Replica))
        self.web.upstream='127.0.0.1:%d'%live.server_port
        self.assertIn(b'bench-0123456789abcd',self.get(HOME+'/scope')[1])
        self.assertEqual(self.get('/api/v3/stage/position')[0],200)
        live.shutdown()
        live.server_close()
        for page in PAGES:
            self.assertIn(b'data-offline="true"',self.get(HOME+page)[1])
        self.assertEqual(self.get('/api/v3/stage/position')[0],503)
        self.assertEqual(self.get('/assets/teacher.json')[0],503)
        for n in ['bench.js','theme.css','bench.css','fonts/InstrumentSans.ttf','field/microscope.webp','openseadragon-CzP_Un2C.js']:
            status,body=self.get('/assets/'+n)
            self.assertEqual(status,200,n)
            self.assertTrue(body)
        self.assertEqual(self.get('/assets/bench-0123456789abcd/bench.js'),self.get('/assets/bench.js'))
        self.assertEqual(self.get('/assets/../server.py')[0],400)
        self.assertEqual(self.get('http://example.org/')[0],403)
        self.assertEqual(self.get('/admin/delete-data')[0],404)
        self.assertIn(b'PROXY 127.0.0.1:',self.get('/thinkscope.pac')[1])
        again=self.launch(ThreadingHTTPServer(('127.0.0.1',0),Replica))
        self.web.upstream='127.0.0.1:%d'%again.server_port
        self.assertIn(b'bench-0123456789abcd',self.get('/')[1])

if __name__=='__main__':unittest.main()
