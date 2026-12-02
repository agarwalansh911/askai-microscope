#!/usr/bin/env bash
# Five simultaneous AI requests: verify queue backpressure instead of hangs.
set -uo pipefail
cd /home/nvidia/askai
TOKEN=$(python3 -c "import re;print(re.search(r'^ASKAI_TOKEN=(.*)$',open('.env').read(),re.M).group(1).strip())")
IMG=eval/slides/2026-11-11-145245.jpeg
Q="Load test $(date +%s)"   # unique so the answer cache cannot bypass the queue
for i in 1 2 3 4 5; do
  curl -sN --max-time 150 -H "x-token: $TOKEN" -F "crop=@$IMG" -F "question=$Q" \
    http://localhost:8000/ask_stream > "/tmp/askai-load-$i.out" 2>&1 &
done
wait
BUSY=0
for i in 1 2 3 4 5; do grep -q 'AI busy' "/tmp/askai-load-$i.out" && BUSY=$((BUSY+1)); done
echo "busy responses: $BUSY (expected at least 1 with limit 3)"
echo "health after load: $(curl -s --max-time 5 http://localhost:8000/health)"
