#!/usr/bin/env bash
# Pull new code from GitHub, rebuild only changed Docker layers, restart stack.
# Safe to run manually or from the systemd timer.
set -euo pipefail
cd /home/nvidia/askai

# Phase 2: always keep a recovery point before changing running software.
./backup.sh

git fetch --quiet
LOCAL=$(git rev-parse HEAD)
REMOTE=$(git rev-parse origin/main)

if [ "$LOCAL" = "$REMOTE" ]; then
  echo "$(date -Is) already up to date"
  exit 0
fi

git pull --ff-only
docker compose build
docker compose up -d

# If the OpenFlexure embedded tab changed, reinstall it on the microscope too.
if git diff --name-only "$LOCAL" "$REMOTE" | grep -qx 'ui/embedded/ask-ai-ui.js'; then
  ./install-embedded.sh
fi

# Refresh the wake-agent unit if its definition changed in the update.
if [ -f askai-wake.service ]; then
  sudo install -o root -g root -m 644 askai-wake.service /etc/systemd/system/askai-wake.service
  sudo systemctl daemon-reload
  sudo systemctl restart askai-wake || true
fi

echo "$(date -Is) updated $LOCAL -> $REMOTE" >> update.log
