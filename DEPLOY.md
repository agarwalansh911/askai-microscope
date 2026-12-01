# Ask AI + OpenFlexure — live deployment

## One link for everything (free, no domain)

```
https://askai-jetson.taile64b8a.ts.net/index.html   → OpenFlexure UI (the front door)
https://askai-jetson.taile64b8a.ts.net/              → Jetson backend API
https://askai-jetson.taile64b8a.ts.net/wake          → start the backend on demand
https://askai-jetson.taile64b8a.ts.net/assets        → OpenFlexure UI assets
https://askai-jetson.taile64b8a.ts.net/api/v3        → microscope API
```

The Funnel is configured by Tailscale on the Jetson (`sudo tailscale funnel status`).
No Cloudflare, no domain, no port forwarding, no cost.

## How the pieces fit

```
Browser (anywhere)
  └── https://askai-jetson.taile64b8a.ts.net/index.html
        ├── /assets/*      → microscope static files (includes ask-ai-ui.js)
        ├── /api/v3/*      → microscope (192.168.0.23:5000)
        ├── /ask, /count…  → Jetson backend container (askai:local, port 8000)
        └── /wake/start    → wake agent (port 8001) starts the container
```

The standalone Ask AI page is disabled (`ASKAI_SERVE_UI=0`): opening `/` returns 404.
OpenFlexure's embedded **Ask AI / QR Share / Report** tabs are the interface.

## Starting the AI server

- Normally the container is already running (`restart: unless-stopped`).
- If it was stopped, click the **AI pill** in the OpenFlexure tab, or open
  **SERVER SETTINGS → START AI**. Both call `/wake/start` with your token,
  then poll `/health` until ready.
- Manual start from the Jetson: `docker compose up -d askai`

## Updates (automatic + manual)

- Nightly: systemd timer `askai-update.timer` (03:17, `Persistent=true`).
- Manual: `./update.sh`
- Each update pulls only the Git diff, rebuilds only changed Docker layers, and
  re-installs `ui/embedded/ask-ai-ui.js` on the microscope if it changed.

## Useful commands

```bash
curl https://askai-jetson.taile64b8a.ts.net/health          # backend health
curl https://askai-jetson.taile64b8a.ts.net/wake/status     # wake agent
docker logs -f askai                                       # backend logs
systemctl status askai-wake                                # wake agent
systemctl list-timers askai-update.timer                    # next update
./install-embedded.sh                                      # re-install UI asset
```

## Security notes

- `.env` holds the real token; it is git-ignored. The embedded asset gets the
  token injected at install time by `install-embedded.sh` — never committed.
- The wake agent returns 401 without the token.
- The microscope SSH key lives in `~/.ssh/id_ed25519`; the sudo password used
  for asset installs is in `/home/nvidia/.askai-microscope-pass` (mode 600,
  outside the repo). Consider changing that weak password later.
