#!/usr/bin/env bash
# Install the embedded Ask AI tab into the OpenFlexure microscope.
# The real token is injected from the local .env into a temporary copy, so no
# secret is ever written into this repository or GitHub.
set -euo pipefail
cd /home/nvidia/askai

HOST="anshagarwal@192.168.0.23"
ASSET="/var/openflexure/application/openflexure-microscope-server/src/openflexure_microscope_server/static/assets/ask-ai-ui.js"
INDEX="/var/openflexure/application/openflexure-microscope-server/src/openflexure_microscope_server/static/index.html"
PASSFILE="/home/nvidia/.askai-microscope-pass"

TOKEN=$(python3 - <<'PY'
import re
print(re.search(r"^ASKAI_TOKEN=(.*)$", open(".env").read(), re.M).group(1).strip())
PY
)

TMP=$(mktemp /tmp/opencode/ask-ai-ui.XXXXXX.js)
python3 - "$TMP" "$TOKEN" <<'PY'
import sys
src = open("ui/embedded/ask-ai-ui.js", encoding="utf-8").read()
needle = 'token: "change-this-secret"'
if needle not in src:
    raise SystemExit("token placeholder not found in embedded asset")
open(sys.argv[1], "w", encoding="utf-8").write(src.replace(needle, 'token: "' + sys.argv[2] + '"', 1))
PY

VER=$(date +%s)
BUMP=$(mktemp /tmp/opencode/bump_cache.XXXXXX.py)
cat > "$BUMP" <<'PY'
import re, sys
path, version = sys.argv[1], sys.argv[2]
text = open(path, encoding="utf-8").read()
text = re.sub(r'ask-ai-ui\.js\?v=[^"\']*', 'ask-ai-ui.js?v=' + version, text)
open(path, "w", encoding="utf-8").write(text)
PY

scp -q "$TMP" "$HOST:~/ask-ai-ui.install.js"
scp -q "$BUMP" "$HOST:~/bump_cache.py"
ssh "$HOST" "chmod 600 ~/ask-ai-ui.install.js"
ssh "$HOST" "sudo -S install -o root -g root -m 644 ~/ask-ai-ui.install.js $ASSET" < "$PASSFILE"
ssh "$HOST" "sudo -S python3 ~/bump_cache.py $INDEX $VER" < "$PASSFILE"
ssh "$HOST" "rm -f ~/ask-ai-ui.install.js ~/bump_cache.py"
rm -f "$TMP" "$BUMP"

echo "Embedded UI installed with cache-buster v=$VER"
