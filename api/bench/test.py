import hashlib
import shutil
import tempfile
import unittest
from pathlib import Path
from install import patch, verify_assets, START, HERE

source = HERE.parents[1] / 'microscope-src/src/openflexure_microscope_server/static'


class Integration(unittest.TestCase):
    def test_clean_routes(self):
        from routes import PAGES, prepare
        import re
        import asyncio
        from types import SimpleNamespace
        web_routes = (HERE/'src/lib/navigation.ts').read_text().split('export function')[0]
        self.assertEqual(set(PAGES),set(re.findall(r":'(/[^']*)'",web_routes)))
        with tempfile.TemporaryDirectory() as directory:
            root=Path(directory)
            static=root/'static'
            static.mkdir()
            path=root/'server/serve_static_files.py'
            path.parent.mkdir()
            shutil.copyfile(source.parent/'server'/path.name,path)
            old=path.read_text()
            prepare(static)()
            new=path.read_text()
            prepare(static)()
            self.assertEqual(path.read_text(),new)
            # Execute the installed FastAPI route declarations against a recorder.
            handlers={}
            def get(route,**kwargs):
                return lambda f:handlers.update({route:f})
            start=new.index('    # ThinkScope pages start')
            end=new.index('    # ThinkScope pages end')
            import textwrap
            import os
            env=dict(app=SimpleNamespace(get=get),STATIC_PATH=str(static),os=os,NO_CACHE_HEADERS={'Cache-Control':'no-store'},FileResponse=lambda path,**kw:(path,kw))
            from unittest.mock import patch as mock_patch
            import sys
            mocks={'starlette.requests':SimpleNamespace(Request=object),
                   'fastapi.responses':SimpleNamespace(HTMLResponse=lambda html,**kw:html)}
            with mock_patch.dict(sys.modules,mocks):
                exec(textwrap.dedent(new[start:end]),env)
            (static/'index.html').write_text('<script src="/assets/bench-0123456789abcd/bench.js"></script>')
            req=SimpleNamespace(url=SimpleNamespace(path='/'),headers={},query_params={})
            self.assertEqual(set(handlers),set(PAGES))
            for handler in handlers.values():
                name,args=asyncio.run(handler(req))
                self.assertEqual(name,str(static/'index.html'))
                self.assertEqual(args['media_type'],'text/html')
            req.headers['user-agent']='Mozilla/5.0 (iPhone) Mobile'
            for route in ('/','/library','/scope','/study','/viewer','/settings','/scan'):
                req.url.path=route
                html=asyncio.run(handlers[route](req))
                self.assertIn('data-quick="true"',html)
                self.assertIn('/assets/bench-0123456789abcd/bench.js',html)
            req.url.path='/create'
            self.assertIsInstance(asyncio.run(handlers['/create'](req)),tuple)
            req.url.path='/'
            req.query_params={'classic':''}
            self.assertIsInstance(asyncio.run(handlers['/'](req)),tuple)
            prepare(static,True)()
            self.assertEqual(path.read_text(),old)
            path.write_text('unknown server')
            with self.assertRaises(ValueError):
                prepare(static)

    def test_original_app(self):
        with tempfile.TemporaryDirectory() as directory:
            static = Path(directory) / 'static'
            shutil.copytree(source, static)
            index=static/'index.html'
            original=index.read_bytes()
            before={p:hashlib.sha256(p.read_bytes()).digest() for p in static.rglob('*') if p.is_file() and p!=index}
            patch(static)
            updated=index.read_bytes()
            self.assertIn(START.encode(),updated)
            self.assertIn(verify_assets().encode(),updated)
            patch(static)
            self.assertEqual(updated,index.read_bytes())
            patch(static,True)
            self.assertEqual(original,index.read_bytes())
            for p,digest in before.items():
                self.assertEqual(digest,hashlib.sha256(p.read_bytes()).digest())

    def test_site_assets_only(self):
        assets=HERE/'assets'
        self.assertFalse(list(assets.rglob('*.html')))
        src=(HERE/'src/main.tsx').read_text()
        self.assertNotIn('iframe',src)
        self.assertIn("find('app-content')",src)
        self.assertIn('app.append(host)',src)
        self.assertNotIn('thinkscope-pop',(assets/'bench.js').read_text())
        for i in range(144):
            self.assertEqual((assets/'frames'/f'f_{i:03}.webp').read_bytes()[8:12],b'WEBP')

    def test_character_assets(self):
        base=HERE/'assets/characters'
        images=list(base.rglob('*.webp'))
        self.assertEqual(len(images),16)
        self.assertEqual(len(set(p.read_bytes() for p in images)),16)
        for p in images:
            b=p.read_bytes()
            self.assertEqual(b[8:16],b'WEBPVP8X')
            self.assertTrue(b[20]&16,p)
        for name in ['tardi','pip','blobby','eugi','cellie','scopey','vox']:
            self.assertTrue((base/name/'idle.webp').exists())

    def test_tabs(self):
        vue=(source/'assets/index-BhUtYYod-json-properties.js').read_text()
        ai=(HERE.parents[1]/'ui/embedded/ask-ai-ui.js').read_text()
        for key in ['view','control','slide-scan','gallery','settings','logging','power','about']:
            self.assertIn('id:`'+key+'`',vue)
        for key in ['ask-ai','ask-ai-qr','report','osd','measure','stain','zap-sketch']:
            self.assertIn(key+'-tab-icon',ai)
        for path in ['/camera/snapshot','/gallery/list_data','/data/']:
            self.assertIn(path,ai)

    def test_unknown_site(self):
        with tempfile.TemporaryDirectory() as directory:
            page=Path(directory)/'index.html'
            page.write_text('<body></body>')
            with self.assertRaises(ValueError):
                patch(page.parent)
            self.assertEqual(page.read_text(),'<body></body>')


if __name__=='__main__':
    unittest.main()
