#!/usr/bin/env bash
# Load the vision model into GPU memory after boot so the first student does
# not wait 60-90 seconds. Runs as a oneshot systemd service.
set -euo pipefail
cd /home/nvidia/askai

TOKEN=$(python3 - <<'PY'
import re
print(re.search(r"^ASKAI_TOKEN=(.*)$", open(".env").read(), re.M).group(1).strip())
PY
)

for _ in $(seq 1 30); do
  curl -sf --max-time 3 http://localhost:8000/health >/dev/null && break
  sleep 2
done

IMG=/tmp/askai-warmup.png
printf '%s' 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==' | base64 -d > "$IMG"
curl -sN --max-time 180 -H "x-token: $TOKEN" \
  -F "crop=@$IMG" -F "question=warmup" \
  http://localhost:8000/ask_stream >/dev/null 2>&1 || true
rm -f "$IMG"
echo "warmup complete"
