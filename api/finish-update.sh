#!/usr/bin/env bash
# Run once from the Jetson after a pending ThinkScope route installation.
set -euo pipefail
cd /home/nvidia/askai/api
host=anshagarwal@192.168.0.23
# Also support Jetsons with the previous deployment script.
if grep -Fq 'sudo -S python3 $remote/install.py' bench/deploy.sh; then
    sed -i 's|sudo -S python3 \$remote/install.py|sudo -S python3 -B $remote/install.py|' bench/deploy.sh
fi
grep -Fq 'sudo -S python3 -B $remote/install.py' bench/deploy.sh
ready() {
    python3 -B - <<'PY'
import urllib.request
site='http://192.168.0.23:5000/'
try:
    for path in ('','library'):
        with urllib.request.urlopen(site+path, timeout=3) as r:
            if r.geturl()!=site+path or b'ThinkScope:start' not in r.read():
                raise SystemExit(1)
except OSError:
    raise SystemExit(1)
PY
}
if ! ready; then
    python3 -B - <<'PY'
import json, urllib.request
with urllib.request.urlopen('http://192.168.0.23:5000/api/v3/smart_scan/sample_scan',timeout=6) as r:
    jobs=json.load(r)
if not isinstance(jobs,list) or any(task.get('status') in ('running','pending') for task in jobs):
    raise SystemExit('Scan pending or running. Wait for completion and retry.')
PY
    echo 'Restarting the microscope server to load the installed routes.'
    ssh -t "$host" 'command -v ofm && ofm stop && ofm start'
    for attempt in {1..45}; do
        if ready; then break; fi
        sleep 2
    done
    ready || { echo 'The new routes did not respond. Check the OpenFlexure server before retrying.' >&2; exit 1; }
fi
bash apply-update.sh
