#!/usr/bin/env bash
# Short soak test: sample health/memory for DURATION seconds (default 120).
# Run for 48h before a real release: ./tests/soak.sh 172800
set -uo pipefail
cd /home/nvidia/askai
DURATION=${1:-120}
END=$((SECONDS + DURATION))
MIN=999999
echo "Soak for ${DURATION}s..."
while [ "$SECONDS" -lt "$END" ]; do
  FREE=$(curl -s --max-time 3 http://localhost:8000/health | python3 -c 'import sys,json;print(json.load(sys.stdin).get("free_memory_mb") or 0)' 2>/dev/null || echo 0)
  [ "$FREE" -lt "$MIN" ] && MIN=$FREE
  echo "$(date +%H:%M:%S) free_memory_mb=$FREE"
  sleep 10
done
echo "minimum free memory seen: ${MIN} MB"
