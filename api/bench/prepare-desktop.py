"""Copy only public, offline UI resources into Electron."""
import shutil
from pathlib import Path
here=Path(__file__).resolve().parent
dest=here/'desktop/bundle/assets'
dest.mkdir(parents=True,exist_ok=True)
if (here/'assets/fonts/InstrumentSans.ttf').exists():
    shutil.copytree(here/'assets/fonts',dest/'fonts',dirs_exist_ok=True)
for item in ['bench.js','bench.css','manifest.json','theme.css','bcrypt-LICENSE.txt','characters','frames','field']:
    src=here/'assets'/item
    if src.is_dir():
        shutil.copytree(src,dest/item,dirs_exist_ok=True)
    else:
        shutil.copyfile(src,dest/item)
for item in ['openseadragon-CzP_Un2C.js','rolldown-runtime-hePW80VL.js']:
    module=here.parents[1]/'microscope-src/src/openflexure_microscope_server/static/assets'/item
    if module.exists():
        shutil.copyfile(module,dest/item)
    elif not (dest/item).is_file():
        raise RuntimeError('Missing original viewer module '+item)
assert not list(dest.rglob('teacher.*'))
