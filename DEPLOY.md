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

## How the pieces fit

```
Browser (anywhere)
  ├── http://askai-jetson.taile64b8a.ts.net:8080/index.html  → microscope UI + /api/v3
  └── https://askai-jetson.taile64b8a.ts.net/  → backend API (/ask, /count, /health)
        └── /wake/start → wake agent (port 8001) starts the container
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

## Restore the Funnel if it is ever lost

```bash
sudo tailscale funnel --bg 8000
sudo tailscale funnel --bg --set-path=/wake 8001
sudo tailscale funnel --bg --tcp=8080 tcp://192.168.0.23:5000
```

## Security notes

- `.env` holds the real token; it is git-ignored. The embedded asset gets the
  token injected at install time by `install-embedded.sh` — never committed.
- The wake agent returns 401 without the token.
- The microscope SSH key lives in `~/.ssh/id_ed25519`; the sudo password used
  for asset installs is in `/home/nvidia/.askai-microscope-pass` (mode 600,
  outside the repo). Consider changing that weak password later.
