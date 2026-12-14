import hashlib
import shutil
import tempfile
import unittest
from pathlib import Path
from install import patch, verify_assets, START, HERE

source = HERE.parents[1] / 'microscope-src/src/openflexure_microscope_server/static'


class Integration(unittest.TestCase):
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
