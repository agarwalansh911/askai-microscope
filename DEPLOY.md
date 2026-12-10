# Ask AI + OpenFlexure — live deployment

## Links (free, no domain)

```
http://askai-jetson.taile64b8a.ts.net:8080/index.html  → OpenFlexure UI (front door)
https://askai-jetson.taile64b8a.ts.net/                 → Jetson backend API
https://askai-jetson.taile64b8a.ts.net/wake             → start the backend on demand
```

The Funnel is configured by Tailscale on the Jetson (`sudo tailscale funnel status`).
No Cloudflare, no domain, no port forwarding, no cost.

**Why OpenFlexure is HTTP on port 8080:** its own JavaScript builds most API
URLs with `http://` (the microscope server returns `http://...` base URLs in
`/api/v3/thing_descriptions/`). Serving that page over HTTPS makes the browser
block those calls as *mixed content*, so the Vue app never mounts and every tab
disappears. A plain-HTTP TCP Funnel avoids this entirely. The AI backend is
still HTTPS, which is fine: an HTTP page may call an HTTPS API.

Note: `*.ts.net` is HSTS-preloaded, so browsers refuse `http://host:80`. Use
port **8080** for the OpenFlexure page.

## How the pieces fit (Phase 1: two containers)

```
Browser (anywhere)
  ├── http://askai-jetson.taile64b8a.ts.net:8080/index.html  → microscope UI + /api/v3
  └── https://askai-jetson.taile64b8a.ts.net/  → api container (port 8000 on host)
        ├── /ask, /count, /health
        └── /wake/start → host wake agent (port 8001) runs `docker compose up -d api`

Docker network (private):
  api  ──http://model:11434──►  model (Ollama, GPU, ./data/ollama/models)
```

Both containers use `runtime: nvidia` and `restart: unless-stopped`.
The model's port is **not** published to the host or internet — only the
`api` container can reach it.

Vision prompt `v3` is a single-turn 5-step protocol (kingdom check, five-region
quadrant scan, 2-5 bounding boxes, in-turn self-correction, lab-report
breakdown) in `api/ai.py`. Images are sent at native resolution up to
`ASKAI_AI_IMAGE_SIDE` (default 2048) from `api/server.py`. Other runtime knobs:
`ASKAI_TEMPERATURE` (default 0.1), `ASKAI_NUM_CTX` (default 8192),
`ASKAI_FIRST_PASS_TOKENS` (default 900), `ASKAI_CRITIQUE` (default 0 - the
second pass is optional because Step 4 is built in). Bump `PROMPT_VERSION` when
the prompt changes so old cached answers are invalidated. A single answer needs
roughly 60-120 s; the UI allows 300 s.

The standalone Ask AI page is disabled (`ASKAI_SERVE_UI=0`): opening `/` returns 404.
OpenFlexure's embedded tabs are the interface and they all share one
Neubrutalist grammar: 3px black strokes, square corners, flat fills and hard
offset shadows. Buttons are ghost on a cool light-grey base (no shadow at all); dark mode uses charcoal
surfaces with mixed flat accents (yellow, coral, green, lavender, orange).
Button shadows were removed everywhere for a pure press/spring feel, except the
dark Control tab where buttons get a yellow hard shadow (pink on hover), and the
dark-mode Position pane keeps the original pixel-art look. Only one rail tab can
appear selected at a time. Live previews use a dotted black field. Confetti, CRT
scanlines and the PIXEL PAL companion were removed.

## Starting the AI server

- Normally the container is already running (`restart: unless-stopped`).
- If it was stopped, click the **AI pill** in the OpenFlexure tab, or open
  **SERVER SETTINGS → START AI**. Both call `/wake/start` with your token,
  then poll `/health` until ready.
- Manual start from the Jetson: `docker compose up -d askai`

## Phase 2 safeguards

- The API refuses to start with a placeholder/shared token; each box needs a unique `ASKAI_TOKEN`.
- Uploads are capped at 8 MB and 8000 px (HTTP 413).
- At most 3 requests may wait for the single AI slot; further requests get HTTP 503 "AI busy".
- The first answer shows "AI is warming up" until the model is resident on the GPU.
- `/version` reports app/model/prompt versions; the embedded UI shows an API mismatch warning in SERVER SETTINGS.
- `/health` also reports `model_loaded`, free memory, free disk and queue depth.
- Docker logs rotate at 10 MB × 3 files. `backup.sh` runs before every update and keeps 14 days of state snapshots in `~/askai-backups`.

## Phase 3 quality gate

- Every answer is recorded in `data/db/askai.db` with app, API, model (+ hash), prompt and reference-card versions. Repeated image+question pairs are served from an answer cache.
- `eval/fetch_slides.py` and `eval/capture_extra.py` build a 30+ slide set; label `eval/manifest.csv` with the key term each answer must contain.
- `eval/run_eval.py --out eval/results/baseline.json` then `eval/compare.py baseline.json candidate.json` gates releases (accuracy, latency, errors).
- `OLLAMA_NUM_PARALLEL=1` protects memory; `askai-warmup.service` loads the model into GPU after boot.

## Updates (automatic + manual)

- Nightly: systemd timer `askai-update.timer` (03:17, `Persistent=true`).
- Manual: `./update.sh`
- Each update pulls only the Git diff, rebuilds only changed Docker layers, and
  re-installs `ui/embedded/ask-ai-ui.js` on the microscope if it changed.

## Useful commands

```bash
curl https://askai-jetson.taile64b8a.ts.net/health          # backend health
curl https://askai-jetson.taile64b8a.ts.net/wake/status     # wake agent
docker compose logs -f api                                 # backend logs
docker compose logs -f model                               # model server logs
systemctl status askai-wake                                # wake agent
systemctl list-timers askai-update.timer                    # next update
./install-embedded.sh                                      # re-install UI asset
```

## Restore the Funnel if it is ever lost

```bash
sudo tailscale funnel --bg 8000
sudo tailscale funnel --bg --set-path=/wake 8001
sudo tailscale funnel --bg --tcp=8080 tcp://192.168.0.23:5000
```

## Phase 4 releases and updates

- `VERSION` holds the current release (never rely on `latest`). Pushing a `v*` tag also builds `linux/arm64` via `.github/workflows/release.yml` and publishes to GHCR.
- Publish from the Orin natively: `./release.sh publish 1.4.2`.
- Deploy / verify / auto-rollback: `./release.sh update 1.4.2`; go back with `./release.sh rollback`.
- Offline schools: `./make-offline.sh 1.4.2` writes a gzipped image kit and instructions to `~/askai-releases`; ship model weights as a folder.
- New box setup: `./first-boot.sh` generates a unique token if needed, installs/enables services, starts the stack and prints the URL.
- **No Watchtower** — silent updates during exams are unacceptable. Updates are explicit or scheduled and reversible.

## Security notes

- `.env` holds the real token; it is git-ignored. The embedded asset gets the
  token injected at install time by `install-embedded.sh` — never committed.
- The wake agent returns 401 without the token.
- The microscope SSH key lives in `~/.ssh/id_ed25519`; the sudo password used
  for asset installs is in `/home/nvidia/.askai-microscope-pass` (mode 600,
  outside the repo). Consider changing that weak password later.
