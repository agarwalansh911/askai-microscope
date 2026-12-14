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
tar -czf - install.py assets | ssh "${options[@]}" "$host" "tar -xzf - -C $remote"
ssh "${options[@]}" "$host" "sudo -S python3 $remote/install.py $static ${1:-}" < "$pass"
python3 - "${1:-}" <<'PY'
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
    for name in ['bench.js','bench.css','theme.css','manifest.json','characters/tardi/idle.webp','characters/scopey/idle.webp','frames/f_000.webp']:
        assert get(path+name)==(SRC/name).read_bytes(),name
print('Verified the served files. Reload '+site+'index.html#')
PY
