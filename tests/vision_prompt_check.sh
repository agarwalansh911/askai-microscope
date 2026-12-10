#!/usr/bin/env bash
# Static check for the single-turn 5-step histology prompt pipeline.
set -uo pipefail
cd "$(dirname "$0")/.."
AI=api/ai.py
SERVER=api/server.py
FAIL=0
check() { if grep -q -- "$2" "$1" >/dev/null 2>&1; then echo "OK   $3"; else echo "FAIL $3"; FAIL=1; fi; }

check "$AI" 'PROMPT_VERSION = "v3"' "prompt version bumped (cache invalidated)"
check "$AI" "### 1. Kingdom & Domain Verification" "step 1 kingdom verification"
check "$AI" "### 2. Objective Quadrant-by-Quadrant Spatial Scan" "step 2 quadrant scan"
check "$AI" "### 3. Visual Grounding (Coordinates)" "step 3 coordinate grounding"
check "$AI" "### 4. Self-Correction & Spatial Sanity Check" "step 4 built-in self-correction"
check "$AI" "### 5. Final Histological Breakdown" "step 5 lab-report conclusion"
check "$AI" "Rigid geometric cell walls" "plant visual markers"
check "$AI" "Flexible plasma membranes" "animal/human visual markers"
check "$AI" "Top-Left, Top-Right, Bottom-Left, Bottom-Right, Center" "all five regions scanned"
check "$AI" "\[ymin, xmin, ymax, xmax\]" "bounding box format"
check "$AI" "0-1000 scale" "bounding box scale"
check "$AI" "ASKAI_CRITIQUE\", \"0\"" "single turn by default (critique off)"
check "$AI" "TEMPERATURE = float(os.environ.get(\"ASKAI_TEMPERATURE\", \"0.1\"))" "temperature 0.1"
check "$AI" "NUM_CTX = int(os.environ.get(\"ASKAI_NUM_CTX\", \"8192\"))" "num_ctx 8192"
check "$SERVER" "ASKAI_AI_IMAGE_SIDE" "image side env var"
check "$SERVER" "prep(raw, AI_IMAGE_SIDE)" "native-resolution images to vision model"
check "ui/embedded/ask-ai-ui.js" "2048 / Math.max(fullSrc.width" "UI stops downscaling Ask AI image"
check "ui/embedded/ask-ai-ui.js" "2048 / Math.max(bm.width" "UI stops downscaling Report image"

python3 -m py_compile api/ai.py api/server.py >/dev/null 2>&1 || { echo "FAIL python compile"; FAIL=1; }

if [ "$FAIL" -eq 0 ]; then echo "ALL VISION PROMPT CHECKS PASSED"; fi
exit "$FAIL"
