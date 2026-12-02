#!/usr/bin/env bash
# Build an offline USB kit for a school with poor internet.
set -euo pipefail
cd /home/nvidia/askai
REG=${ASKAI_REGISTRY_IMAGE:-ghcr.io/agarwalansh911/askai-api}
VERSION=${1:-$(cat VERSION)}
DEST=/home/nvidia/askai-releases
mkdir -p "$DEST"

if ! docker image inspect "$REG:$VERSION" >/dev/null 2>&1; then
  gh auth token | docker login ghcr.io -u agarwalansh911 --password-stdin
  docker pull "$REG:$VERSION"
fi
docker save "$REG:$VERSION" | gzip > "$DEST/askai-api-$VERSION.tar.gz"

cat > "$DEST/INSTALL-$VERSION.md" <<EOF
# Offline install — Ask AI $VERSION

1. Copy this folder and the model directory (\`data/ollama\`) to the box's USB drive.
2. On the box: \`docker load < askai-api-$VERSION.tar.gz\`
3. \`docker tag $REG:$VERSION askai-api:latest\`
4. Restore \`data/ollama\` (11 GB) into \`/home/nvidia/askai/data/ollama\`.
5. Set a unique \`ASKAI_TOKEN\` in \`.env\`, then \`./first-boot.sh\`.
6. Verify: \`curl http://localhost:8000/health\` and \`docker compose ps\`.

Model weights are deliberately not in the gzip — ship them as a folder so they
are not re-downloaded on every update.
EOF
echo "Offline kit: $DEST/askai-api-$VERSION.tar.gz and INSTALL-$VERSION.md"
