#!/usr/bin/env bash
# Factory/first-boot setup: unique token, services enabled, stack started.
# Safe to re-run: an existing strong token is never replaced.
set -euo pipefail
cd /home/nvidia/askai

if ! grep -q '^ASKAI_TOKEN=' .env 2>/dev/null ||
   grep -qE '^ASKAI_TOKEN=(change-this-secret|change-me-to-a-long-random-string|)$' .env; then
  TOKEN=$(openssl rand -hex 24)
  if grep -q '^ASKAI_TOKEN=' .env; then
    sed -i "s/^ASKAI_TOKEN=.*/ASKAI_TOKEN=$TOKEN/" .env
  else
    echo "ASKAI_TOKEN=$TOKEN" >> .env
  fi
  echo "Generated a unique ASKAI_TOKEN"
fi

for unit in askai-wake askai-update askai-warmup; do
  [ -f "$unit.service" ] && sudo install -o root -g root -m 644 "$unit.service" "/etc/systemd/system/$unit.service"
done
[ -f askai-update.timer ] && sudo install -o root -g root -m 644 askai-update.timer /etc/systemd/system/askai-update.timer
sudo systemctl daemon-reload
sudo systemctl enable --now askai-wake askai-update.timer askai-warmup >/dev/null 2>&1 || true

docker compose up -d
for _ in $(seq 1 20); do
  curl -sf --max-time 3 http://localhost:8000/health >/dev/null && break
  sleep 2
done
cat VERSION > data/db/deployed.version
echo "READY — open http://askai-jetson.taile64b8a.ts.net:8080/index.html?askai=1"
