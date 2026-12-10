#!/usr/bin/env bash
# Static check: every OpenFlexure tab uses the Neubrutalist theme.
# Run from anywhere: ./tests/pixel_ui_check.sh
set -uo pipefail
cd "$(dirname "$0")/.."
ASSET=ui/embedded/ask-ai-ui.js
[ -f "$ASSET" ] || { echo "FAIL missing $ASSET"; exit 1; }
FAIL=0
check() { local label="$1"; shift; if "$@" >/dev/null 2>&1; then echo "OK   $label"; else echo "FAIL $label"; FAIL=1; fi; }
reject() { local label="$1"; shift; if "$@" >/dev/null 2>&1; then echo "FAIL $label"; FAIL=1; else echo "OK   $label"; fi; }

# All eight native microscope tabs must have a themed banner.
for tab in view control slide-scan gallery settings logging about power; do
  check "banner: $tab" grep -q "id: \"$tab\"" "$ASSET"
done
for tab in ask-ai-tab-icon ask-ai-qr-tab-icon report-tab-icon; do
  check "custom tab kept: $tab" grep -q "$tab" "$ASSET"
done

# One Neubrutalist grammar, light + dark button modes, press motion.
check "neubrutalist tokens" grep -q -- "--nb-btn-hover-shadow" "$ASSET"
check "light ghost -> inverted hover" grep -q -- "--nb-btn-hover-bg:#000000" "$ASSET"
check "cool light grey" grep -q -- "--nb-bg:#e7e9ec" "$ASSET"
check "no light button shadow" grep -q -- "--nb-btn-hover-shadow:none" "$ASSET"
check "dark mode detection" grep -q -- ":has(#app.uk-light)" "$ASSET"
check "dark charcoal surfaces" grep -q -- "--nb-bg:#151515" "$ASSET"
check "dark varied accents" grep -q -- "--nb-btn-hover-bg:#ffd23f" "$ASSET"
check "dark button shadow removed" grep -q -- "--nb-btn-shadow:none" "$ASSET"
check "control dark coloured overshoot" grep -q -- "box-shadow:5px 5px 0 0 var(--nb-yellow)" "$ASSET"
check "single active tab" grep -q -- "custom && link.id === activeTab" "$ASSET"
check "banner accent per tab" grep -q -- 'accent: "#74b9ff"' "$ASSET"
check "no yellow banner" python3 -c "import pathlib; s=pathlib.Path('$ASSET').read_text(); b=s[s.index('.pai-banner {'):s.index('.pai-ticker-text')]; raise SystemExit(0 if '--nb-yellow' not in b else 1)"
check "hover icons follow ink" grep -q -- ".material-symbols-outlined,.material-icons,i,span,svg" "$ASSET"
check "pixel position pane" grep -q -- "background-color:#0b0c1d;" "$ASSET"
check "local qr generator" grep -q -- "qrcode-generator 1.4.4" "$ASSET"
reject "no missing server qr action" grep -q -- "make_qr_bundle" "$ASSET"
check "per-image qr grid" grep -q -- "pai-qr-list" "$ASSET"
check "mixed accent palette" grep -q -- "--nb-sky" "$ASSET"
reject "no blue button wall" grep -q -- "--nb-btn-bg:#2563eb" "$ASSET"
check "compact icon logos" grep -q -- "function neuLogo" "$ASSET"
check "calm rail labels" grep -q -- "font:700 10px/1.3 var(--nb-font)" "$ASSET"
check "single chat border" grep -q -- "border:0; box-shadow:none; background:var(--nb-bg);" "$ASSET"
check "button press movement" grep -q -- "function installPress" "$ASSET"
check "press class" grep -q -- ".nb-press" "$ASSET"
check "focus ring" grep -q -- ":focus-visible" "$ASSET"

# Dotted black live-preview field.
check "dotted live preview" grep -q -- "radial-gradient(#ffffff66 1.5px" "$ASSET"
check "dot spacing" grep -q -- "background-size:22px 22px" "$ASSET"

# Removed: confetti, CRT, mascot, banner toy buttons, old trial styles.
reject "no confetti" grep -q "sparkBurst" "$ASSET"
reject "no CRT overlay" grep -q "pai-crt" "$ASSET"
reject "no mascot" grep -q "pai-pal" "$ASSET"
reject "no banner toy buttons" grep -q "pai-banner-tools" "$ASSET"
reject "no retro trial" grep -q "retroLogo" "$ASSET"
reject "no bauhaus trial" grep -q "bauhausLogo" "$ASSET"

# CSS template literal must have balanced braces.
python3 - "$ASSET" <<'PY' >/dev/null 2>&1 || { echo "FAIL unbalanced CSS braces"; FAIL=1; }
import sys, pathlib
s = pathlib.Path(sys.argv[1]).read_text()
a = s.index("style.textContent = `") + len("style.textContent = `")
b = s.index("`;", a)
assert s[a:b].count("{") == s[a:b].count("}")
PY

if [ "$FAIL" -eq 0 ]; then echo "ALL NEUBRUTALIST CHECKS PASSED"; fi
exit "$FAIL"
