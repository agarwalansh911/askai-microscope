#!/usr/bin/env bash
# Back up the small but irreplaceable state before any update.
# Model weights are deliberately excluded (11 GB, re-downloadable/USB-shipped).
set -euo pipefail
DEST=/home/nvidia/askai-backups
mkdir -p "$DEST"
cd /home/nvidia/askai
STAMP=$(date +%F-%H%M)
tar czf "$DEST/askai-$STAMP.tar.gz" data/db .env 2>/dev/null || true
find "$DEST" -name 'askai-*.tar.gz' -mtime +14 -delete
echo "backup: $DEST/askai-$STAMP.tar.gz"
