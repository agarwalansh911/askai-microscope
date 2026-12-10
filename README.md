# Ask AI // Microscope Lab

A small static UI served by the FastAPI backend on the Jetson Orin NX. It talks
to the microscope (OpenFlexure Connect) through a same-origin proxy and to the
local Ollama vision model through the existing API.

```
Browser (any device on the LAN)
        │  http://192.168.0.119:8000/
        ▼
FastAPI  server.py  ── /api/microscope/{frame,stream} ──► 192.168.0.23:5000 (OpenFlexure)
        │                 /ask_stream, /count, /report
        ▼
Ollama (localhost:11434) · qwen2.5vl:7b (vision)
```

## Run

On the Jetson:

```bash
cd ~/askai
curl http://localhost:11434/api/tags          # model must be present
source venv/bin/activate
uvicorn server:app --host 0.0.0.0 --port 8000
# or: nohup ./venv/bin/python -m uvicorn server:app --host 0.0.0.0 --port 8000 > server.log 2>&1 &
```

Then open **http://askai-jetson.local:8000/** in any browser on the same network.
The Jetson advertises this mDNS name, so it keeps working if DHCP changes its IP
(it was 192.168.0.119, now 192.168.0.137). The page automatically uses its own
origin as the AI server URL. If a device cannot resolve `.local`, open it by IP
and/or type the IP in Settings.

Stop with `kill $(pgrep -f '^/home/nvidia/askai/venv/bin/python -m uvicorn')`.

## Configure

- UI → Settings: **AI server URL** (default = the page origin) and **Token**
  (default `change-this-secret`). Both are stored in `localStorage`.
  "Test connection" calls `/health` and shows green/red status.
- All addresses and the token live in one backend module: `config.py`
  (`ASKAI_OPENFLEXURE_URL`, `ASKAI_TOKEN`, `ASKAI_PORT` environment overrides).
  The UI's only defaults are in `ui/config.js`.
- If the UI is served over **https**, the browser will block calls to the
  Jetson's **http** URL (mixed content). Serve the UI over http on the LAN, or
  put the backend behind an https reverse proxy and use the https URL in
  Settings.

## Use

### Embedded in OpenFlexure Connect (the main interface)

- Click **Ask AI** in the left rail — it opens as a normal tab in the right-hand
  content area, exactly like Control/View/Gallery. No modal window.
  The question box clears itself after every question.
- The live microscope view is on the right; ask directly from it with the chips
  or by typing a question and pressing **ASK AI >**. There is no region
  selection, magnification, counting, click-to-identify or PDF button.
  The current camera snapshot is sent as `crop` and a fresh 1640×1232 frame is
  sent as `full`; images are kept at native resolution (up to 2048 px) so the
  vision model retains the fine cellular detail.
- The **Saved slides** grid below the live view lists the microscope's stored
  images, sized to the available space, with a **SEARCH IMAGES...** box that
  filters by name/path. Click a thumbnail to load that image into the preview
  and ask about it; press the **LIVE** button to return to the camera.
- Click **QR Share** in the rail for the same gallery in sharing mode: search
  for a slide, tap a thumbnail (it turns pink with a SELECTED tag), then
  **MAKE QR**. A QR code is generated in the browser for each selected image,
  so sharing works without any extra server plugin. The search box and the
  ALL / MAKE QR buttons share one compact row, and changing the selection
  clears the previous codes.
  It also opens as a native side tab, not an overlay.
- Click **Report** in the rail for an auto-drafted lab report with **Aim**,
  **Observation**, **Labelled diagram** and **Conclusion**. AUTO-DRAFT uses the
  AI answers already given plus the reference image; the student edits every
  section in the tab, then exports with **EXPORT PDF** or **EXPORT WORD**.
  Student details are included only in the exported file, never in /ask.
- **SERVER SETTINGS** at the bottom of the Ask AI tab lets you change the
  Jetson URL/token if needed.

### How the AI reads a slide (prompt v3)

The system prompt is a **single-turn 5-step histology protocol**:

1. **Kingdom & Domain Verification** - plant vs. animal/human from rigid walls,
   vacuoles, lignified bundles versus flexible membranes, nuclei, muscle,
   epithelia, blood cells, cartilage/bone.
2. **Objective Quadrant-by-Quadrant Scan** - Top-Left, Top-Right, Bottom-Left,
   Bottom-Right and Center, each with location, morphology, wall/stain detail.
3. **Visual Grounding** - 2-5 `[ymin, xmin, ymax, xmax]` boxes on a 0-1000 scale.
4. **Self-Correction & Spatial Sanity Check** - inside the same turn: reject
   parenchyma/adipose and xylem/blood-vessel confusions, verify quadrant mapping.
5. **Final Histological Breakdown** - domain, exact tissue/subtype and likely
   organ, plus a region-to-location summary, like a botany/pathology report.

Temperature is **0.1** and `num_ctx` **8192** (as recommended for Ollama).
Images are kept at native resolution (up to `ASKAI_AI_IMAGE_SIDE=2048`) so Qwen
keeps fine cellular detail; Ollama has no `max_pixels` flag, so extra pixels
become vision tokens rather than being downscaled away. A detailed answer
takes roughly 1-2 minutes. `ASKAI_CRITIQUE=1` optionally adds a second pass,
but Step 4 already handles self-correction. `ASKAI_TEMPERATURE` /
`ASKAI_AI_IMAGE_SIDE` retune inference; bumping `PROMPT_VERSION` invalidates
old cached answers.

## Embedded in OpenFlexure Connect (192.168.0.23:5000)

The microscope page already injects `/assets/ask-ai-ui.js`. That file is now the
Neubrutalist tab build from `ui/embedded/ask-ai-ui.js`. Every tab uses 3px black
outlines, square corners and flat fills. The light base is cool light grey, not
white. Buttons are ghost-style with no shadow; on hover they invert to black
with yellow text, and holding one sinks it in before it springs back. Dark mode
uses charcoal surfaces and mixed accents (yellow, coral, green, lavender,
orange) — not a wall of blue. Button shadows are removed everywhere except the
dark Control tab, where they are yellow (pink on hover), and the dark-mode
Position pane keeps the original pixel-art look. Only one rail tab is
ever selected, even after switching between native and added tabs. Logos are
compact outlined icon badges. The live image sits on a dotted black field.
**Ask AI**, **QR Share** and **Report** are extra rail buttons that switch a
normal `.ofm-tab` panel in `#container-left` (no overlay), and the UI calls the
Jetson backend at
`http://askai-jetson.local:8000` (mDNS, so it survives DHCP IP changes). The
original asset is backed up on the microscope as `ask-ai-ui.js.before-glass`
in the static assets directory; an earlier glassmorphism experiment is in
`/home/anshagarwal/ask-ai-ui.js.glass` there.

To reinstall the embedded UI after editing it:

```bash
scp ~/askai/ui/embedded/ask-ai-ui.js anshagarwal@192.168.0.23:~/ask-ai-ui.js.glass
ssh anshagarwal@192.168.0.23 \
  'echo <password> | sudo -S install -o root -g root -m 644 ~/ask-ai-ui.js.glass \
   /var/openflexure/application/openflexure-microscope-server/src/openflexure_microscope_server/static/assets/ask-ai-ui.js'
```

No microscope service restart is needed (the asset is read per request). The
served `index.html` loads the asset as `/assets/ask-ai-ui.js?v=pixel-tabs-6`;
bump the `v=` value after each edit so browsers do not reuse a cached copy. If a
client cannot resolve `.local`, type the Jetson's current IP in the panel's
SERVER SETTINGS.

## Backend changes made (API contract unchanged)

- `server.py`: added same-origin microscope proxy endpoints
  (`/api/microscope/info`, `/api/microscope/frame`, `/api/microscope/stream`)
  and mounted the static UI at `/`. Reworked `/ask_stream` so an SSE client
  that disconnects can never leave `ai_lock` held (this caused a full freeze).
- `config.py`: new central configuration module.
- Added `/export/lab_report/pdf` and `/export/lab_report/docx` for the Report
  tab; `python-docx` installed in `venv` for Word export.
- Cache-bust the embedded asset in the microscope's `index.html`
  (`ask-ai-ui.js?v=pixel-tabs-6`) so browsers do not reuse the old UI.
- `ai.py`, `counting.py`: unchanged.

## Quick verification

```bash
curl http://localhost:8000/health        # {"ollama":true,...}
curl http://localhost:8000/api/microscope/frame -o /tmp/frame.jpg
curl -s http://localhost:8000/api/microscope/info
# stop the backend, press ASK in the UI -> friendly "Cannot reach the AI server" message
```

The model on this Jetson runs at roughly 10–30 tokens/s; a first answer can take
15–90 s depending on the prompt and GPU load. The UI allows 5 minutes.
