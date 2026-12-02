#!/usr/bin/env bash
# Bundle logs + versions + hardware state for support. Never includes .env values.
set -euo pipefail
cd /home/nvidia/askai
DEST="$HOME/askai-diagnostics/$(date +%F-%H%M)"
mkdir -p "$DEST"
{
  echo "=== TIME ==="; date -Is
  echo "=== GIT ==="; git log -1 --oneline; git status -sb | head -5
  echo "=== ENV KEYS (values omitted) ==="; grep -oE '^[A-Z_]+=' .env || true
  echo "=== VERSIONS ==="; curl -s --max-time 5 http://localhost:8000/version || true
  echo "=== HEALTH ==="; curl -s --max-time 5 http://localhost:8000/health || true
  echo "=== COMPOSE ==="; docker compose ps
  echo "=== API LOG (tail) ==="; docker compose logs --tail=200 api
  echo "=== MODEL LOG (tail) ==="; docker compose logs --tail=100 model
  echo "=== SERVICES ==="; systemctl is-active docker askai-wake askai-update.timer askai-warmup || true
  echo "=== POWER ==="; nvpmodel -q || true
  echo "=== THERMAL ==="; for t in /sys/devices/virtual/thermal/thermal_zone*/temp; do echo "$t $(cat "$t")"; done
  echo "=== DISK ==="; df -h /
  echo "=== EVAL SUMMARY ==="; python3 -c "import json;print(json.load(open('eval/results/baseline.json'))['summary'])" 2>/dev/null || true
  echo "=== TEGRASTATS SAMPLE ==="; timeout -s INT 3 tegrastats --interval 500 2>/dev/null | head -4 || true
} > "$DEST/report.txt" 2>&1
tar czf "$DEST/bundle.tar.gz" -C "$DEST" report.txt
echo "Diagnostics: $DEST/bundle.tar.gz"
