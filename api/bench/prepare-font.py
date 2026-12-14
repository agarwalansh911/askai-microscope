"""Cache Instrument Sans locally for the microscope, Electron and PDF renderer."""
from pathlib import Path
from urllib.request import urlopen
import shutil

root = Path(__file__).resolve().parent
fonts = root / 'assets/fonts'
fonts.mkdir(exist_ok=True)
for name, upstream, marker in [
    ('OFL.txt', 'OFL.txt', b'SIL OPEN FONT LICENSE'),
    ('InstrumentSans.ttf', 'InstrumentSans%5Bwdth%2Cwght%5D.ttf', b'\0\1\0\0')]:
    target = fonts / name
    if not target.exists():
        try:
            with urlopen('https://raw.githubusercontent.com/google/fonts/main/ofl/instrumentsans/' + upstream, timeout=20) as response:
                data = response.read()
        except OSError as err:
            raise SystemExit(f'Cannot cache {name}. Connect the Jetson to the internet for first install. {err}')
    else:
        data = target.read_bytes()
    if marker not in data[:4096] or (name.endswith('.ttf') and (not data.startswith(marker) or 'Instrument Sans'.encode('utf-16-be') not in data)):
        raise SystemExit(f'Invalid font asset {name}')
    if not target.exists():
        tmp = target.with_suffix('.part')
        tmp.write_bytes(data)
        tmp.replace(target)
    for folder in [root.parent/'report_templates/fonts', root/'desktop/bundle/assets/fonts']:
        folder.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(target, folder / name)
