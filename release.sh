#!/usr/bin/env bash
# Phase 4 release helper.
#   ./release.sh publish [VERSION]  build + push a tagged ARM64 image to GHCR
#   ./release.sh update  [VERSION]  back up, pull tag, deploy, verify, rollback on failure
#   ./release.sh rollback           go back to the previously deployed tag
set -euo pipefail
cd /home/nvidia/askai

REG=${ASKAI_REGISTRY_IMAGE:-ghcr.io/agarwalansh911/askai-api}
LOCAL=askai-api:latest
VERSION=${2:-$(cat VERSION)}
DEPLOYED=data/db/deployed.version
PREVIOUS=data/db/previous.version
current() { [ -f "$DEPLOYED" ] && cat "$DEPLOYED" || echo dev; }

deploy_tag() {
  local tag="$1"
  docker pull "$REG:$tag"
  docker tag "$REG:$tag" "$LOCAL"
  docker compose up -d
  for _ in $(seq 1 20); do
    if curl -sf --max-time 3 http://localhost:8000/health >/dev/null; then return 0; fi
    sleep 2
  done
  return 1
}

case "${1:-}" in
  publish)
    echo "Building $REG:$VERSION (linux/arm64) from this Orin..."
    docker build --build-arg VERSION="$VERSION" -t "$REG:$VERSION" ./api
    gh auth token | docker login ghcr.io -u agarwalansh911 --password-stdin
    docker push "$REG:$VERSION"
    echo "Published $REG:$VERSION"
    ;;
  update)
    ./backup.sh
    OLD=$(current)
    echo "$OLD" > "$PREVIOUS"
    if deploy_tag "$VERSION"; then
      echo "$VERSION" > "$DEPLOYED"
      echo "Deployed $VERSION (was $OLD). Health OK."
    else
      echo "Health failed - rolling back to $OLD" >&2
      deploy_tag "$OLD" || true
      echo "$OLD" > "$DEPLOYED"
      exit 1
    fi
    ;;
  rollback)
    [ -f "$PREVIOUS" ] || { echo "no previous version recorded" >&2; exit 1; }
    OLD=$(cat "$PREVIOUS")
    if deploy_tag "$OLD"; then
      echo "$OLD" > "$DEPLOYED"
      echo "Rolled back to $OLD"
    else
      echo "Rollback failed" >&2
      exit 1
    fi
    ;;
  *)
    echo "Usage: $0 {publish|update|rollback} [VERSION]" >&2
    exit 2
    ;;
esac
