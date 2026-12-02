#!/usr/bin/env bash
# Delete all AI-derived student data (answer ledger + cache) from this box.
set -euo pipefail
cd /home/nvidia/askai
TOKEN=$(python3 - <<'PY'
import re
print(re.search(r"^ASKAI_TOKEN=(.*)$", open(".env").read(), re.M).group(1).strip())
PY
)
curl -s --max-time 15 -X POST -H "x-token: $TOKEN" http://localhost:8000/admin/delete-data
echo
