#!/usr/bin/env bash
# Run on the existing Jetson. Use the same host and sudo input as install-embedded.sh.
set -euo pipefail
cd "$(dirname "$0")"
host=anshagarwal@192.168.0.23
static=/var/openflexure/application/openflexure-microscope-server/src/openflexure_microscope_server/static
pass=/home/nvidia/.askai-microscope-pass
case "${1:-}" in ''|--remove) ;; *) echo 'Usage: bash deploy.sh [--remove]' >&2; exit 2 ;; esac
test -r "$pass" || { echo 'Run on the configured Jetson Orin NX.' >&2; exit 1; }
options=(-o ConnectTimeout=6 -o BatchMode=yes)
remote=$(ssh "${options[@]}" "$host" 'mktemp -d /tmp/thinkscope.XXXXXXXX')
[[ "$remote" =~ ^/tmp/thinkscope\.[A-Za-z0-9]+$ ]] || exit 1
trap 'ssh "${options[@]}" "$host" "rm -rf -- $remote" || true' EXIT
if [[ -z "${1:-}" ]]; then python3 prepare-font.py; fi
if [[ -z "${1:-}" && ! -s assets/teacher.json ]]; then python3 configure.py; fi
tar -czf - install.py routes.py assets | ssh "${options[@]}" "$host" "tar -xzf - -C $remote"
ssh "${options[@]}" "$host" "sudo -S python3 -B $remote/install.py $static ${1:-}" < "$pass"
python3 -B - "${1:-}" <<'PY'
import sys, urllib.request, time
from install import verify_assets, SRC
site='http://192.168.0.23:5000/'
def get(path):
    with urllib.request.urlopen(site+path+'?check='+str(time.time_ns()),timeout=12) as r:
        return r.read()
page=get('index.html')
if sys.argv[1]:
    assert b'ThinkScope:start' not in page
else:
    path='assets/'+verify_assets()+'/'
    assert (path+'bench.js').encode() in page
    for name in ['fonts/InstrumentSans.ttf','teacher.json','bench.js','bench.css','theme.css','manifest.json','characters/tardi/idle.webp','characters/scopey/idle.webp','field/objective.webp','field/botany.webp','field/meadow.webp','field/microscope.webp','frames/f_000.webp']:
        assert get(path+name)==(SRC/name).read_bytes(),name
print('Verified website files.')
if not sys.argv[1]:
    from routes import PAGES
    try:
        for route in PAGES:
            with urllib.request.urlopen(site+route[1:],timeout=10) as r:
                assert r.geturl()==site+route[1:] and r.read()==page,route
    except (OSError,AssertionError):
        sys.exit('Clean URLs are not active yet. Once all microscope operations have finished, restart the OpenFlexure server and run bash deploy.sh again to verify.')
    phone=urllib.request.Request(site,headers={'User-Agent':'Android Mobile'})
    with urllib.request.urlopen(phone,timeout=10) as response:
        mobile=response.read()
    if b'data-quick="true"' not in mobile or (path+'bench.js').encode() not in mobile:
        sys.exit('Mobile routing is pending. After microscope operations finish, restart the OpenFlexure server and rerun deploy.sh.')
    print('Verified direct links and mobile startup. Open '+site)
PY
