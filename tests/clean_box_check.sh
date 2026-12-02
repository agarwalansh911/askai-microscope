#!/usr/bin/env bash
# Quick "is this box configured correctly?" check.
set -uo pipefail
cd /home/nvidia/askai
FAIL=0
check() { if eval "$2" >/dev/null 2>&1; then echo "OK   $1"; else echo "FAIL $1"; FAIL=1; fi; }
check "Docker daemon"        'systemctl is-active docker'
check "NVIDIA runtime"       'docker info --format "{{json .Runtimes}}" | grep -q nvidia'
check "API container"        'docker compose ps --format "{{.Status}}" | grep -q "Up"'
check "Model weights"        'find data/ollama/models/blobs -type f | head -1 | grep -q .'
check "Unique token"         '! grep -qE "ASKAI_TOKEN=(change-this-secret|change-me-to-a-long-random-string|)$" .env'
check "API health"           'curl -sf --max-time 5 http://localhost:8000/health'
check "Wake service"         'systemctl is-active askai-wake'
check "Update timer"         'systemctl is-enabled askai-update.timer'
check "Warmup service"       'systemctl is-enabled askai-warmup'
check "Version tag"          'grep -q "[0-9]\+\.[0-9]\+\.[0-9]\+" VERSION'
exit $FAIL
