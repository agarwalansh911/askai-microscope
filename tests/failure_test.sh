#!/usr/bin/env bash
# Stop the model container, confirm the API reports it down, then recover.
set -uo pipefail
cd /home/nvidia/askai
echo "Stopping model container..."
docker compose stop model >/dev/null 2>&1
sleep 3
echo "Health while down: $(curl -s --max-time 5 http://localhost:8000/health)"
echo "Starting model container..."
docker compose start model >/dev/null 2>&1
for _ in $(seq 1 30); do
  STATE=$(curl -s --max-time 3 http://localhost:8000/health)
  echo "$STATE" | grep -q '"ollama":true' && { echo "Recovered: $STATE"; exit 0; }
  sleep 2
done
echo "FAILED to recover" >&2
exit 1
