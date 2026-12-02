/* Ask AI // Microscope Lab - pixel-art tabs inside OpenFlexure Connect.
 * Drop-in replacement for /assets/ask-ai-ui.js served by 192.168.0.23:5000.
 *
 * The two rail buttons behave like the microscope's own tabs: their content
 * lives in #container-left as a normal .ofm-tab panel, not in a modal overlay.
 * There is no region selection - the live frame itself is sent to the Jetson
 * backend. The default URL is the free Tailscale Funnel, so the same tab works
 * on the LAN and from another state without changing settings.
 */
(() => {
  "use strict";

  const OF_API = "/api/v3";
  const LS = "openflexure.askAi.pixel.v1";
  const DEFAULT_SERVER = "https://askai-jetson.taile64b8a.ts.net";
  const DEFAULT_WAKE = DEFAULT_SERVER + "/wake";

  const state = Object.assign(
    { server: DEFAULT_SERVER, wake: DEFAULT_WAKE, token: "change-this-secret", history: [], lastImageB64: "" },
    JSON.parse(localStorage.getItem(LS) || "{}"),
  );
  if (!Array.isArray(state.history)) state.history = [];
  const saveSettings = () => localStorage.setItem(LS, JSON.stringify(state));

  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html !== undefined) n.innerHTML = html;
    return n;
  };
  const esc = (v) => String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const base = () => String(state.server || DEFAULT_SERVER).replace(/\/+$/, "");
  const wakeBase = () => String(state.wake || DEFAULT_WAKE).replace(/\/+$/, "");

  // Ask the tiny wake agent to start the Docker backend, then wait for /health.
  async function wakeStart() {
    const r = await fetch(wakeBase() + "/start", {
      headers: { "x-token": state.token },
      signal: timeoutSignal(15000),
    });
    await ensure(r);
    return r.json();
  }
  async function waitForBackend(onProgress) {
    for (let i = 0; i < 20; i++) {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      try {
        const d = await (await jetson("/health", { signal: timeoutSignal(3000) })).json();
        if (d.ollama) return true;
      } catch (_) { /* still starting */ }
      if (onProgress) onProgress(i + 1);
    }
    return false;
  }
  function startFromPill(pill) {
    pill.className = "pai-pill";
    pill.textContent = "STARTING...";
    wakeStart()
      .then(() => waitForBackend())
      .then((ok) => {
        pill.className = "pai-pill " + (ok ? "on" : "bad");
        pill.textContent = ok ? "AI ONLINE" : "NOT READY - CHECK SETTINGS";
      })
      .catch((e) => {
        pill.className = "pai-pill bad";
        pill.textContent = "START FAILED - " + friendly(e).slice(0, 36);
      });
  }

  function friendly(error) {
    const m = String((error && error.message) || error || "");
    if (error && error.name === "AbortError") return "TIMEOUT - the model is slow on a cold start. Try again.";
    if (/HTTP 401/.test(m)) return "AUTH FAILED (401) - check the token in Settings.";
    if (/HTTP 404/.test(m)) return "AI API NOT FOUND - check the server URL in Settings.";
    if (/HTTP (429|503)/.test(m)) return "AI BUSY - " + (m.split(" - ")[1] || "try again shortly");
    if (/HTTP 413/.test(m)) return "IMAGE TOO LARGE - use a smaller crop or slide image.";
    if (/HTTP 5\d\d/.test(m)) return "AI SERVER ERROR: " + m;
    if (/Failed to fetch|NetworkError|Load failed/i.test(m))
      return "BOX NOT FOUND at " + base() + " - check the link, or press START AI.";
    return m || "Something went wrong.";
  }
  async function ensure(res) {
    if (res.ok) return res;
    let detail = "";
    try { const j = await res.json(); detail = j.detail || j.error || ""; }
    catch (_) { try { detail = await res.text(); } catch (_) { /* ignore */ } }
    throw new Error("HTTP " + res.status + (detail ? " - " + String(detail).slice(0, 180) : ""));
  }
  function timeoutSignal(ms) {
    const c = new AbortController();
    setTimeout(() => c.abort(), ms);
    return c.signal;
  }
  function blobToB64(blob) {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => res(String(fr.result).split(",")[1] || "");
      fr.onerror = rej;
      fr.readAsDataURL(blob);
    });
  }
  async function streamAnswer(fd, onText) {
    const r = await jetson("/ask_stream", { method: "POST", body: fd, signal: timeoutSignal(300000) });
    const reader = r.body.getReader();
    const dec = new TextDecoder();
    let buffer = "", answer = "";
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += dec.decode(value, { stream: true });
      let i;
      while ((i = buffer.indexOf("\n\n")) >= 0) {
        const raw = buffer.slice(0, i);
        buffer = buffer.slice(i + 2);
        for (const line of raw.split("\n")) {
          if (!line.startsWith("data:")) continue;
          let d;
          try { d = JSON.parse(line.slice(5).trim()); } catch (_) { continue; }
          if (d.error) throw new Error(d.error);
          if (typeof d.text === "string" && !d.text.startsWith("⚠ ")) { answer += d.text; if (onText) onText(answer); }
          if (d.done) answer = d.answer || answer;
        }
      }
    }
    return answer.trim();
  }
  async function jetson(path, options) {
    const o = Object.assign({}, options || {});
    o.headers = Object.assign({ "x-token": state.token || "" }, o.headers || {});
    const r = await fetch(base() + path, o);
    await ensure(r);
    return r;
  }
  async function ofApi(path, options) {
    const r = await fetch(OF_API + path, options);
    await ensure(r);
    const t = await r.text();
    if (!t) return null;
    try { return JSON.parse(t); } catch (_) { return t; }
  }
  const ofPost = (p, d) => ofApi(p, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d || {}) });
  async function ofAction(thing, name, data) {
    const inv = await ofPost("/" + thing + "/" + name, data || {});
    if (!inv || !inv.id) return inv;
    for (let i = 0; i < 300; i++) {
      const cur = await ofApi("/action_invocations/" + inv.id);
      if (["completed", "failed", "error", "cancelled"].includes(cur.status)) {
        if (cur.status !== "completed") throw new Error((cur.error && (cur.error.detail || cur.error.title)) || "Action failed");
        return cur.output;
      }
      await new Promise((r) => setTimeout(r, 200));
    }
    throw new Error("Timed out waiting for " + name);
  }

  // ------------------------------------------------------------- pixel avatar
  const ROBOT = [
    "....bbbb....", "...bwwwwb...", "..bwwccwwb..", "..bwccccwb..",
    "..bwccccwb..", "..bwwccwwb..", "...bwwwwb...", "..pp....pp..",
    ".pppp..pppp.", ".pppp..pppp.", "..pp....pp..", "...pp..pp...",
  ];
  const ROBOT_COLORS = { b: "#6c4bd8", w: "#e9e6ff", c: "#00e5ff", p: "#e8457c" };
  function robot() {
    const grid = el("div", "pai-robot");
    ROBOT.forEach((row) => {
      const line = el("div", "pai-robot-row");
      [...row].forEach((ch) => {
        const px = el("i");
        if (ROBOT_COLORS[ch]) px.style.background = ROBOT_COLORS[ch];
        line.appendChild(px);
      });
      grid.appendChild(line);
    });
    return grid;
  }

  // ------------------------------------------------------------------ styling
  const style = document.createElement("style");
  style.textContent = `
  #ask-ai-tab-icon,#ask-ai-qr-tab-icon { cursor:pointer; }
  #ask-ai-tab-content,#ask-ai-qr-tab-content { overflow:hidden; }
  #container-left.pai-active > .ofm-tab:not(.pai-panel) { display:none !important; }
  .pai-root { height:100%; box-sizing:border-box; padding:12px; background:#0b0c1d; color:#e9e6ff;
    font-family:"Courier New",monospace; display:flex; flex-direction:column; image-rendering:pixelated; }
  .pai-head { display:flex; align-items:center; gap:12px; padding:6px 10px 12px; border-bottom:3px dashed #6c4bd8; }
  .pai-title { font-weight:bold; letter-spacing:2px; font-size:17px; color:#00e5ff; text-shadow:3px 3px 0 #6c4bd8; text-transform:uppercase; }
  .pai-sub { font-size:11px; color:#b9b4e8; }
  .pai-pill { font-size:10px; padding:4px 8px; border:2px solid #6c4bd8; background:#222653; color:#b9b4e8; }
  .pai-pill.on { color:#00e5ff; border-color:#00e5ff; }
  .pai-pill.bad { color:#ff8aa8; border-color:#e8457c; }
  .pai-body { flex:1; min-height:0; display:grid; grid-template-columns:minmax(300px,360px) minmax(0,1fr); gap:12px; padding-top:12px; }
  @media (max-width:900px){ .pai-body{ grid-template-columns:1fr; grid-template-rows:minmax(0,1fr) minmax(0,1fr); } }
  .pai-left,.pai-right { min-width:0; min-height:0; display:flex; flex-direction:column; gap:10px; }
  .pai-card { background:#151735; border:3px solid #6c4bd8; box-shadow:4px 4px 0 #000; padding:8px; box-sizing:border-box; }
  .pai-chat { flex:1; min-height:120px; overflow-y:auto; padding:6px; display:flex; flex-direction:column; gap:10px;
    background:#0b0c1d; border:3px inset #6c4bd8; }
  .pai-msg { max-width:96%; padding:8px 10px; border:3px solid #e9e6ff; background:#222653;
    box-shadow:4px 4px 0 #000; font-size:12px; line-height:1.55; word-break:break-word; }
  .pai-msg.user { align-self:flex-end; background:#6c4bd8; border-color:#00e5ff; }
  .pai-msg.error { border-color:#ff8aa8; color:#ffd3d9; }
  .pai-who { font-size:10px; letter-spacing:1px; margin-bottom:5px; color:#00e5ff; }
  .pai-msg.user .pai-who { color:#fff; }
  .pai-text { white-space:pre-wrap; overflow-wrap:anywhere; }
  .pai-warn { color:#ffd899; border:2px solid #75603a; background:#2c2618; padding:5px 7px; margin-bottom:6px; white-space:pre-wrap; }
  .pai-chips { display:flex; flex-wrap:wrap; gap:5px; margin-top:7px; }
  .pai-chip { background:#222653; border:2px solid #6c4bd8; color:#b9b4e8; font-family:inherit; font-size:10px; padding:4px 6px; cursor:pointer; }
  .pai-chip:hover { border-color:#00e5ff; color:#fff; }
  .pai-input { width:100%; box-sizing:border-box; height:58px; resize:vertical; background:#0b0c1d; color:#e9e6ff;
    border:3px solid #6c4bd8; padding:7px; font-family:inherit; font-size:12px; }
  .pai-input:focus { outline:none; border-color:#00e5ff; }
  .pai-btn { background:#e8457c; color:#fff; border:3px solid #fff; box-shadow:4px 4px 0 #000; font-family:inherit;
    font-weight:bold; font-size:11px; padding:8px 10px; cursor:pointer; text-transform:uppercase; }
  .pai-btn.blue { background:#00e5ff; color:#06121a; }
  .pai-btn.green { background:#43d17a; color:#071a0e; }
  .pai-btn:disabled { opacity:.5; cursor:wait; }
  .pai-row { display:flex; gap:8px; flex-wrap:wrap; align-items:center; }
  .pai-live { position:relative; flex:none; height:min(50vh,430px); min-height:230px; background:#000; border:3px solid #6c4bd8;
    box-shadow:4px 4px 0 #000; overflow:hidden; }
  .pai-live img { width:100%; height:100%; object-fit:contain; display:block; }
  .pai-live-tag { position:absolute; left:6px; bottom:6px; background:#000a; color:#00e5ff; font-size:10px; padding:3px 6px; border:1px solid #00e5ff; }
  .pai-gallery { flex:1; min-height:0; display:flex; flex-direction:column; }
  .pai-gallery-head { display:flex; gap:6px; align-items:center; margin-bottom:6px; }
  .pai-search { flex:1; min-width:70px; width:auto; background:#0b0c1d; color:#e9e6ff; border:3px solid #6c4bd8; padding:6px 6px; font-family:inherit; font-size:11px; }
  .pai-gallery-head .pai-btn { padding:6px 7px; font-size:10px; white-space:nowrap; }
  .pai-gallery-head { flex-wrap:nowrap; }
  .pai-qr { margin-top:8px; border-top:3px dashed #6c4bd8; padding-top:8px; }
  .pai-edit { width:100%; box-sizing:border-box; background:#0b0c1d; color:#e9e6ff; border:3px solid #6c4bd8;
    padding:6px; font-family:inherit; font-size:11px; margin-top:3px; }
  .pai-edit:focus { outline:none; border-color:#00e5ff; }
  .pai-field-line { margin-bottom:7px; }
  .pai-grid { flex:1; min-height:0; overflow-y:auto; display:grid; grid-template-columns:repeat(auto-fill,minmax(110px,1fr));
    gap:8px; align-content:start; padding:4px; background:#0b0c1d; border:3px inset #6c4bd8; }
  .pai-cardItem { background:#222653; border:3px solid #6c4bd8; padding:5px; cursor:pointer; min-width:0; }
  .pai-cardItem.on { border-color:#00e5ff; background:#2d346b; box-shadow:inset 0 0 0 3px #00e5ff; }
  .pai-cardItem img { width:100%; height:76px; object-fit:cover; display:block; background:#000; }
  .pai-cardItem div { font-size:10px; margin-top:4px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .pai-note { font-size:11px; color:#b9b4e8; line-height:1.6; }
  .pai-robot { display:grid; grid-template-columns:repeat(12,5px); gap:1px; flex:none; }
  .pai-robot-row { display:contents; }
  .pai-robot i { width:5px; height:5px; display:block; background:transparent; }
  .pai-details { margin-top:6px; }
  .pai-details summary { cursor:pointer; font-size:10px; color:#b9b4e8; }
  .pai-details input { width:100%; box-sizing:border-box; background:#0b0c1d; color:#e9e6ff; border:2px solid #6c4bd8; padding:5px; font-family:inherit; font-size:11px; margin-top:3px; }
  .pai-qr { display:flex; gap:14px; flex-wrap:wrap; align-items:flex-start; }
  .pai-qr img { width:230px; image-rendering:pixelated; background:#fff; border:4px solid #fff; box-shadow:6px 6px 0 #000; }
  .pai-link { color:#00e5ff; }
  .pai-hidden { display:none !important; }
  `;
  document.head.appendChild(style);

  // --------------------------------------------------------------- tab plumbing
  const TABS = [
    { id: "ask-ai-tab-icon", content: "ask-ai-tab-content", button: "Ask AI", icon: "smart_toy", after: "control-tab-icon" },
    { id: "ask-ai-qr-tab-icon", content: "ask-ai-qr-tab-content", button: "QR Share", icon: "qr_code", after: "ask-ai-tab-icon" },
    { id: "report-tab-icon", content: "report-tab-content", button: "Report", icon: "description", after: "ask-ai-qr-tab-icon" },
  ];

  function contentPanel(id, title, subtitle) {
    let panel = document.getElementById(id);
    if (!panel) {
      panel = el("div");
      panel.id = id;
      panel.className = "ofm-tab pai-panel uk-width-expand uk-height-1-1";
      panel.style.display = "none";
      const host = document.getElementById("container-left") || document.getElementById("app-content");
      if (!host) return null;
      host.appendChild(panel);
    }
    panel.innerHTML = "";
    const root = el("div", "pai-root");
    const head = el("div", "pai-head");
    head.appendChild(robot());
    const heading = el("div");
    const t = el("div", "pai-title");
    t.appendChild(document.createTextNode(title + " "));
    t.appendChild(el("span", "pai-sub", "// MICROSCOPE LAB"));
    heading.appendChild(t);
    heading.appendChild(el("div", "pai-sub", subtitle));
    head.appendChild(heading);
    const pill = el("span", "pai-pill", "AI: ...");
    head.appendChild(pill);
    root.appendChild(head);
    const body = el("div", "pai-body");
    root.appendChild(body);
    panel.appendChild(root);
    jetson("/health", { signal: timeoutSignal(6000) }).then((r) => r.json())
      .then((d) => {
        if (d.ollama) {
          pill.className = "pai-pill on";
          pill.textContent = "AI ONLINE";
        } else {
          pill.className = "pai-pill bad";
          pill.textContent = "AI OFFLINE - CLICK TO START";
          pill.onclick = () => startFromPill(pill);
        }
      })
      .catch(() => {
        pill.className = "pai-pill bad";
        pill.textContent = "AI OFFLINE - CLICK TO START";
        pill.onclick = () => startFromPill(pill);
      });
    return { panel: panel, body: body, pill: pill };
  }

  function leaveOurTabs() {
    const host = document.getElementById("container-left");
    if (host) {
      host.classList.remove("pai-active");
      const prev = host.dataset.paiPrevActive;
      if (prev) {
        const a = document.getElementById(prev);
        if (a) a.classList.add("tabicon-active");
      }
      delete host.dataset.paiPrevActive;
    }
    TABS.forEach((t) => {
      const p = document.getElementById(t.content);
      if (p) p.style.display = "none";
      const a = document.getElementById(t.id);
      if (a) a.classList.remove("tabicon-active");
    });
  }
  function activate(tabId) {
    const host = document.getElementById("container-left");
    if (host && !host.dataset.paiPrevActive) {
      const active = document.querySelector("#switcher-left a.tabicon-active");
      host.dataset.paiPrevActive = active ? active.id : "";
    }
    document.querySelectorAll("#switcher-left a").forEach((a) => a.classList.remove("tabicon-active"));
    TABS.forEach((t) => {
      const p = document.getElementById(t.content);
      if (p) p.style.display = t.id === tabId ? "block" : "none";
      const a = document.getElementById(t.id);
      if (a) a.classList.toggle("tabicon-active", t.id === tabId);
    });
    // CSS hides the native tabs while one of ours is active; Vue state is untouched.
    if (host) host.classList.add("pai-active");
  }
  function addRailButton(tab) {
    const rail = document.getElementById("switcher-left");
    if (!rail) return;
    let link = document.getElementById(tab.id);
    if (!link) {
      link = el("a", "uk-link");
      link.id = tab.id;
      link.setAttribute("uk-tooltip", "pos: right; title: " + tab.button + "; delay: 500");
      link.innerHTML = '<span class="material-symbols-outlined">' + tab.icon + '</span><div class="tabtitle">' + tab.button + "</div>";
      const after = document.getElementById(tab.after);
      if (after && after.parentNode === rail) after.after(link); else rail.appendChild(link);
    }
    link.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (tab.id === "ask-ai-tab-icon") buildAsk();
      if (tab.id === "ask-ai-qr-tab-icon") buildQr();
      if (tab.id === "report-tab-icon") buildReport();
      activate(tab.id);
    };
  }

  // -------------------------------------------------------------- ask panel
  let askBuilt = false;
  function buildAsk() {
    if (askBuilt) return;
    askBuilt = true;
    const ui = contentPanel("ask-ai-tab-content", "Ask AI", "LIVE SLIDE  ->  ASK  ->  LEARN");
    if (!ui) return;
    const left = el("div", "pai-left");
    const chatCard = el("div", "pai-card");
    chatCard.style.cssText = "display:flex;flex-direction:column;flex:1;min-height:0;";
    const chat = el("div", "pai-chat");
    bubble(chat, "Pixel Bot", "Point the microscope at your slide and ask away. I look at the live image and the whole frame. AI suggestions - verify with your teacher.");
    const chips = el("div", "pai-chips");
    const chipDefs = [
      ["What is this exact part?", "What is this exact part?"],
      ["Why is it stained this colour?", "Why is it stained this colour?"],
      ["How is it different from its neighbours?", "How is it different from its neighbours?"],
      ["Write a short lab-report note", "Write a short lab-report note"],
      ["Full detailed analysis", "detailed"],
    ];
    chipDefs.forEach(([label, q], i) => {
      const c = el("button", "pai-chip" + (i === 4 ? " blue" : ""), label);
      c.onclick = () => { input.value = q === "detailed" ? "" : q; ask(q, refs); };
      chips.appendChild(c);
    });
    const input = el("textarea", "pai-input");
    input.placeholder = "Type your question about the live slide...";
    const status = el("div", "pai-note", "");
    const askBtn = el("button", "pai-btn blue", "ASK AI >");
    askBtn.onclick = () => ask(input.value, refs);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(input.value, refs); } });
    const details = el("details", "pai-details");
    details.appendChild(el("summary", "", "SERVER SETTINGS"));
    const srv = el("input"); srv.type = "text"; srv.value = state.server; srv.title = "AI server URL";
    const wke = el("input"); wke.type = "text"; wke.value = state.wake; wke.title = "Wake URL (/wake)";
    const tok = el("input"); tok.type = "text"; tok.value = state.token; tok.title = "Token";
    const save = el("button", "pai-btn", "SAVE");
    save.onclick = () => {
      state.server = srv.value.trim();
      state.wake = wke.value.trim();
      state.token = tok.value.trim();
      saveSettings();
      save.textContent = "SAVED!";
      setTimeout(() => (save.textContent = "SAVE"), 1200);
    };
    const startBtn = el("button", "pai-btn blue", "START AI");
    startBtn.onclick = async () => {
      startBtn.textContent = "STARTING...";
      try {
        state.server = srv.value.trim();
        state.wake = wke.value.trim();
        state.token = tok.value.trim();
        saveSettings();
        await wakeStart();
        const ok = await waitForBackend((n) => { startBtn.textContent = "WAIT " + n + "/20"; });
        status.textContent = ok ? "AI SERVER READY." : "Started, but not responding yet - retry.";
        if (ok && ui.pill) {
          ui.pill.className = "pai-pill on";
          ui.pill.textContent = "AI ONLINE";
        }
      } catch (e) {
        status.textContent = "START FAILED: " + friendly(e);
      }
      startBtn.textContent = "START AI";
    };
    const srow = el("div", "pai-row"); srow.append(srv, wke, tok, save, startBtn);
    details.append(srow);
    const versionBadge = el("div", "pai-note", "API: checking...");
    details.append(versionBadge);
    fetch(base() + "/version", { signal: timeoutSignal(6000) })
      .then((r) => r.json())
      .then((v) => {
        const major = String(v.api || "").split(".")[0];
        versionBadge.textContent = major === "1"
          ? "API v" + v.api + " · model " + (v.model || "") + " · prompt " + (v.prompt || "")
          : "API VERSION MISMATCH (" + (v.api || "?") + ") - update the AI box";
      })
      .catch(() => { versionBadge.textContent = "API: unavailable (box not found)"; });
    chatCard.append(chat, chips, input, askBtn, status, details);
    left.appendChild(chatCard);

    const right = el("div", "pai-right");
    const live = el("div", "pai-live");
    const liveImg = el("img");
    const liveUrl = OF_API + "/camera/mjpeg_stream?t=" + Date.now();
    liveImg.src = liveUrl;
    liveImg.alt = "Live microscope preview";
    const liveTag = el("div", "pai-live-tag", "LIVE VIEW");
    const liveBack = el("button", "pai-btn", "LIVE");
    liveBack.style.cssText = "position:absolute;right:6px;bottom:6px;display:none;padding:3px 7px;font-size:10px;";
    live.append(liveImg, liveTag, liveBack);
    right.appendChild(live);
    const refs = { chat, status, input, buttons: [askBtn], activeCrop: null };
    liveBack.onclick = () => {
      refs.activeCrop = null;
      liveImg.src = liveUrl;
      liveTag.textContent = "LIVE VIEW";
      liveBack.style.display = "none";
      status.textContent = "LIVE VIEW - ask about the slide.";
    };
    right.appendChild(galleryCard(false, async (item, url) => {
      try {
        const r = await fetch(url);
        await ensure(r);
        refs.activeCrop = await r.blob();
        liveImg.src = URL.createObjectURL(refs.activeCrop);
        liveTag.textContent = "SAVED IMAGE";
        liveBack.style.display = "inline-block";
        status.textContent = "SAVED IMAGE LOADED - ASK ABOUT IT.";
      } catch (e) { status.textContent = friendly(e); }
    }));
    ui.body.append(left, right);
    liveImg.onerror = () => { status.textContent = "Live stream unavailable."; };
  }

  function bubble(chat, who, text, cls) {
    const m = el("div", "pai-msg " + (cls || ""));
    m.appendChild(el("div", "pai-who", who.toUpperCase()));
    const body = el("div", "pai-text", text || "");
    m.appendChild(body);
    chat.appendChild(m);
    chat.scrollTop = chat.scrollHeight;
    return { node: m, body: body };
  }

  async function ask(question, refs) {
    if (refs.buttons[0].disabled) return;
    const q = String(question || "").trim() || "What is this exact part?";
    refs.input.value = "";
    refs.buttons[0].disabled = true;
    bubble(refs.chat, "You", q, "user");
    const msg = bubble(refs.chat, "Pixel Bot", "THINKING...");
    try {
      refs.status.textContent = "GRABBING IMAGE...";
      // No drag selection: ask about the live camera or a clicked gallery image.
      // A saved gallery image and a fresh camera frame can be two DIFFERENT
      // slides. Never send them together as "crop" and "full" of one slide.
      let crop, fullBlob;
      if (refs.activeCrop) {
        crop = refs.activeCrop;
        fullBlob = refs.activeCrop;          // same saved slide for both
      } else {
        const [snap, frame] = await Promise.all([
          fetch(OF_API + "/camera/snapshot", { cache: "no-store" }).then(async (r) => { await ensure(r); return r.blob(); }),
          jetson("/api/microscope/frame", { signal: timeoutSignal(45000) }).then((r) => r.blob()),
        ]);
        crop = snap;
        fullBlob = frame;
      }
      state.lastImageB64 = await blobToB64(crop);
      const fullSrc = await createImageBitmap(fullBlob);
      const sc = Math.min(1, 1400 / Math.max(fullSrc.width, fullSrc.height));
      const fc = el("canvas");
      fc.width = Math.max(1, Math.round(fullSrc.width * sc));
      fc.height = Math.max(1, Math.round(fullSrc.height * sc));
      fc.getContext("2d").drawImage(fullSrc, 0, 0, fc.width, fc.height);
      const full = await new Promise((res) => fc.toBlob(res, "image/jpeg", 0.9));
      if (!full) throw new Error("Could not encode the full frame.");

      const fd = new FormData();
      fd.append("crop", crop, "crop.jpg");
      fd.append("full", full, "full.jpg");
      fd.append("question", q);
      fd.append("magnification", "");
      fd.append("sample", "");
      const r = await jetson("/ask_stream", { method: "POST", body: fd, signal: timeoutSignal(300000) });
      const reader = r.body.getReader();
      const dec = new TextDecoder();
      let buffer = "", answer = "", warnings = [];
      const paint = () => {
        msg.node.innerHTML = "";
        msg.node.appendChild(el("div", "pai-who", "PIXEL BOT"));
        if (warnings.length) msg.node.appendChild(el("div", "pai-warn", warnings.join("\n")));
        msg.node.appendChild(el("div", "pai-text", answer || "THINKING..."));
        refs.chat.scrollTop = refs.chat.scrollHeight;
      };
      paint();
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += dec.decode(value, { stream: true });
        let i;
        while ((i = buffer.indexOf("\n\n")) >= 0) {
          const raw = buffer.slice(0, i);
          buffer = buffer.slice(i + 2);
          for (const line of raw.split("\n")) {
            if (!line.startsWith("data:")) continue;
            let d;
            try { d = JSON.parse(line.slice(5).trim()); } catch (_) { continue; }
            if (d.error) throw new Error(d.error);
            if (typeof d.text === "string") {
              if (d.text.startsWith("⚠ ")) warnings.push(d.text.replace(/^⚠\s*/, "").trim());
              else answer += d.text;
              paint();
            }
            if (d.done) answer = d.answer || answer;
          }
        }
      }
      paint();
      state.history.push({ question: q, answer: answer, image_b64: state.lastImageB64 });
      if (state.history.length > 12) state.history.shift();
      refs.status.textContent = "ANSWER READY - report tab can draft from it.";
    } catch (e) {
      msg.node.innerHTML = "";
      msg.node.appendChild(el("div", "pai-who", "PIXEL BOT"));
      msg.node.appendChild(el("div", "pai-text", friendly(e)));
      msg.node.classList.add("error");
      refs.status.textContent = "";
    } finally {
      refs.buttons[0].disabled = false;
    }
  }

  // ------------------------------------------------------------ gallery (both tabs)
  let galleryItems = [];
  function galleryCard(selectable, onPick) {
    const card = el("div", "pai-card pai-gallery");
    const head = el("div", "pai-gallery-head");
    head.appendChild(el("div", "pai-title", selectable ? "IMAGE GALLERY" : "SAVED SLIDES"));
    const search = el("input", "pai-search");
    search.placeholder = "SEARCH IMAGES...";
    head.appendChild(search);
    if (selectable) {
      const all = el("button", "pai-btn", "ALL");
      const gen = el("button", "pai-btn green", "MAKE QR");
      const status = el("div", "pai-note", "");
      head.append(all, gen);
      card._controls = { all: all, gen: gen, status: status, search: search };
    }
    card.appendChild(head);
    const grid = el("div", "pai-grid");
    card.appendChild(grid);
    const status = selectable ? card._controls.status : el("div", "pai-note", "");
    card.appendChild(status);
    const selected = new Set();
    const clearQR = () => { const old = card.querySelector(".pai-qr"); if (old) old.remove(); };
    card._load = async () => {
      try { galleryItems = (await ofApi("/gallery/list_data")) || []; }
      catch (e) { status.textContent = friendly(e); return; }
      draw();
    };
    const pathOf = (item) => {
      const p = String(item.path || "").replace(/^\/+/, "");
      return item.card_type === "Scan" && item.gallery_info && item.gallery_info.stitched_jpeg
        ? p + "/" + item.gallery_info.stitched_jpeg : p;
    };
    const draw = () => {
      const query = search.value.trim().toLowerCase();
      const shown = galleryItems.filter((i) => !query ||
        String(i.name || i.path || "").toLowerCase().includes(query) ||
        String(i.path || "").toLowerCase().includes(query));
      grid.innerHTML = "";
      shown.forEach((item) => {
        const c = el("div", "pai-cardItem");
        const im = el("img");
        im.src = OF_API + "/data/" + String(item.thumbnail_source || "").replace(/^\/+/, "");
        im.onerror = () => { im.style.opacity = "0.2"; };
        c.append(im, el("div", "", String(item.name || item.path || "image").split("/").pop()));
        const url = location.origin + OF_API + "/data/" + pathOf(item);
        c.onclick = () => {
          if (!selectable) {
            if (onPick) onPick(item, url);
            status.textContent = "LOADED: " + String(item.name || item.path || "image");
            return;
          }
          if (selected.has(url)) { selected.delete(url); c.classList.remove("on"); }
          else { selected.add(url); c.classList.add("on"); }
          clearQR();
          status.textContent = selected.size + " SELECTED";
        };
        grid.appendChild(c);
      });
      status.textContent = shown.length + " IMAGE(S)" + (selectable ? " - " + selected.size + " SELECTED" : "");
    };
    search.addEventListener("input", draw);
    if (selectable) {
      card._controls.all.onclick = () => {
        const all = selected.size === galleryItems.length;
        selected.clear();
        grid.querySelectorAll(".pai-cardItem").forEach((c) => c.classList.toggle("on", !all));
        if (!all) galleryItems.forEach((i) => selected.add(location.origin + OF_API + "/data/" + pathOf(i)));
        clearQR();
        status.textContent = selected.size + " SELECTED";
      };
      card._controls.gen.onclick = async () => {
        if (!selected.size) { status.textContent = "SELECT AT LEAST ONE IMAGE"; return; }
        card._controls.gen.disabled = true;
        clearQR();
        status.textContent = "BUILDING QR...";
        try {
          const result = await ofAction("ask_ai", "make_qr_bundle", {
            images: [...selected], filenames: [...selected].map((_, i) => "image_" + (i + 1) + ".jpg"),
            origin: location.origin, label: "microscope images",
          });
          const panel = el("div", "pai-qr");
          const code = el("img");
          code.src = result.qr_data_url || OF_API + result.qr_url;
          const info = el("div", "pai-note");
          info.innerHTML = result.count + " IMAGE(S) BUNDLED<br><br><a class='pai-link' href='" + OF_API + result.zip_url +
            "' download>DOWNLOAD ZIP</a><br><br>SCAN FOR:<br>" + esc(result.share_url);
          panel.append(code, info);
          card.appendChild(panel);
          status.textContent = "QR READY";
        } catch (e) { status.textContent = friendly(e); }
        card._controls.gen.disabled = false;
      };
    }
    card._load();
    return card;
  }

  let qrBuilt = false;
  function buildQr() {
    if (qrBuilt) return;
    qrBuilt = true;
    const ui = contentPanel("ask-ai-qr-tab-content", "QR Share", "SEARCH  ->  SELECT  ->  SHARE");
    if (!ui) return;
    const left = el("div", "pai-left");
    left.appendChild(galleryCard(true));
    const right = el("div", "pai-right");
    const help = el("div", "pai-card");
    help.appendChild(el("div", "pai-title", "HOW TO SHARE"));
    help.appendChild(el("div", "pai-note", "Search for a slide, click its thumbnail to select it, then press MAKE QR. Scan the code with your phone to download a ZIP of the selected images."));
    right.appendChild(help);
    ui.body.append(left, right);
  }

  // --------------------------------------------------------------- report tab
  let reportBuilt = false;
  function buildReport() {
    if (reportBuilt) return;
    reportBuilt = true;
    const ui = contentPanel("report-tab-content", "Report", "AUTO-DRAFT  ->  EDIT  ->  EXPORT");
    if (!ui) return;
    let reportImageB64 = state.lastImageB64 || "";
    let reportBlob = null;

    const left = el("div", "pai-left");
    const card = el("div", "pai-card");
    card.style.cssText = "display:flex;flex-direction:column;flex:1;min-height:0;overflow-y:auto;";
    card.appendChild(el("div", "pai-title", "LAB REPORT EDITOR"));
    const fields = {};
    const makeField = (label, key, multi) => {
      const wrap = el("div", "pai-field-line");
      wrap.appendChild(el("div", "pai-sub", label.toUpperCase()));
      const node = el(multi ? "textarea" : "input", "pai-edit");
      if (multi) node.rows = 4; else node.type = "text";
      node.value = key === "title" ? "Microscope Observation Report" : "";
      node.dataset.report = key;
      wrap.appendChild(node);
      card.appendChild(wrap);
      fields[key] = node;
      return node;
    };
    makeField("Title", "title", false);
    makeField("Student name", "student_name", false);
    makeField("Class / grade", "class_grade", false);
    makeField("Roll number", "roll_number", false);
    makeField("Aim", "aim", true);
    makeField("Observation", "observation", true);
    makeField("Labelled diagram (labels / notes)", "diagram", true);
    makeField("Conclusion", "conclusion", true);

    const status = el("div", "pai-note pai-report-status", state.history.length + " AI answer(s) available for drafting.");
    const draftBtn = el("button", "pai-btn blue", "AUTO-DRAFT");
    const pdfBtn = el("button", "pai-btn green", "EXPORT PDF");
    const docBtn = el("button", "pai-btn", "EXPORT WORD");
    const row = el("div", "pai-row");
    row.append(draftBtn, pdfBtn, docBtn);
    card.append(row, status);
    left.appendChild(card);

    const right = el("div", "pai-right");
    const preview = el("div", "pai-card");
    preview.appendChild(el("div", "pai-title", "REFERENCE IMAGE"));
    const previewImg = el("img");
    previewImg.style.cssText = "width:100%;height:200px;object-fit:contain;background:#000;border:2px solid #6c4bd8;display:block;";
    previewImg.src = reportImageB64 ? "data:image/jpeg;base64," + reportImageB64 : "";
    preview.appendChild(previewImg);
    preview.appendChild(el("div", "pai-note", "Pick a saved slide below to use it in the report diagram."));
    right.appendChild(preview);
    right.appendChild(galleryCard(false, async (item, url) => {
      try {
        const r = await fetch(url);
        await ensure(r);
        reportBlob = await r.blob();
        reportImageB64 = await blobToB64(reportBlob);
        previewImg.src = "data:image/jpeg;base64," + reportImageB64;
        status.textContent = "Reference image loaded from gallery.";
      } catch (e) { status.textContent = friendly(e); }
    }));
    ui.body.append(left, right);

    const parseSections = (text) => {
      const out = { aim: "", observation: "", diagram: "", conclusion: "" };
      let cur = "";
      const clean = String(text || "")
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<\/p>/gi, "\n")
        .replace(/<[^>]+>/g, "")
        .replace(/&nbsp;/gi, " ")
        .replace(/&amp;/gi, "&")
        .replace(/\*\*/g, "");
      clean.split(/\r?\n/).forEach((line) => {
        const m = line.match(/^\s*(AIM|OBSERVATION|LABELLED DIAGRAM|CONCLUSION)\s*:\s*(.*)$/i);
        if (m) {
          const key = m[1].toLowerCase().includes("diagram") ? "diagram" : m[1].toLowerCase();
          cur = key;
          out[key] += m[2];
        } else if (cur) {
          out[cur] += (out[cur] ? "\n" : "") + line;
        }
      });
      if (!out.aim && !out.observation) out.observation = clean;
      return out;
    };

    draftBtn.onclick = async () => {
      if (!state.history.length && !reportImageB64) { status.textContent = "ASK THE AI FIRST OR PICK AN IMAGE."; return; }
      draftBtn.disabled = true;
      status.textContent = "DRAFTING REPORT...";
      try {
        const recent = state.history.slice(-4).map((h, i) =>
          "Q" + (i + 1) + ": " + h.question + "\nA" + (i + 1) + ": " + String(h.answer).slice(0, 400)).join("\n\n");
        const prompt =
          "Write a school lab report in plain text with exactly four sections. " +
          "Each section must start on its own line with the heading AIM:, OBSERVATION:, LABELLED DIAGRAM:, CONCLUSION:. " +
          "Write plain text only - no HTML, no markdown. " +
          "Use only what is visible in the microscope image and the earlier questions and answers below. " +
          "For the labelled diagram section, describe the visible parts and what to label.\n\n" + recent;
        // Keep crop and full on the same slide (see ask() above).
        let crop, fullBlob;
        if (reportBlob) {
          crop = reportBlob;
          fullBlob = reportBlob;
        } else {
          const [snap, frame] = await Promise.all([
            fetch(OF_API + "/camera/snapshot", { cache: "no-store" }).then(async (r) => { await ensure(r); return r.blob(); }),
            jetson("/api/microscope/frame", { signal: timeoutSignal(45000) }).then((r) => r.blob()),
          ]);
          crop = snap;
          fullBlob = frame;
        }
        const bm = await createImageBitmap(fullBlob);
        const sc = Math.min(1, 1400 / Math.max(bm.width, bm.height));
        const fc = el("canvas");
        fc.width = Math.max(1, Math.round(bm.width * sc));
        fc.height = Math.max(1, Math.round(bm.height * sc));
        fc.getContext("2d").drawImage(bm, 0, 0, fc.width, fc.height);
        const full = await new Promise((res) => fc.toBlob(res, "image/jpeg", 0.9));
        const fd = new FormData();
        fd.append("crop", crop, "crop.jpg");
        fd.append("full", full, "full.jpg");
        fd.append("question", prompt);
        fd.append("magnification", "");
        fd.append("sample", "");
        const answer = await streamAnswer(fd);
        const s = parseSections(answer);
        fields.aim.value = s.aim || "To examine the given microscope slide and identify the structures visible.";
        fields.observation.value = s.observation || answer;
        fields.diagram.value = s.diagram || "Labels: visible cell walls / boundaries, cytoplasm, stained regions. Verify with your teacher.";
        fields.conclusion.value = s.conclusion || "The slide was examined and the likely identification is given in the observation above. Verify with your teacher.";
        if (!fields.student_name.value || !fields.class_grade.value || !fields.roll_number.value) {
          status.textContent = "DRAFT READY - add student name, class and roll number before export.";
        } else {
          status.textContent = "DRAFT READY - edit the sections, then export.";
        }
      } catch (e) { status.textContent = friendly(e); }
      draftBtn.disabled = false;
    };

    const doExport = async (fmt) => {
      const payload = {
        title: fields.title.value || "Microscope Observation Report",
        student_name: fields.student_name.value,
        class_grade: fields.class_grade.value,
        roll_number: fields.roll_number.value,
        aim: fields.aim.value,
        observation: fields.observation.value,
        diagram: fields.diagram.value,
        conclusion: fields.conclusion.value,
        image_b64: String(reportImageB64 || state.lastImageB64 || "").split(",").pop(),
        answers: state.history.slice(-5),
      };
      status.textContent = "BUILDING " + fmt.toUpperCase() + "...";
      try {
        const r = await jetson("/export/lab_report/" + fmt, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: timeoutSignal(120000),
        });
        const blob = await r.blob();
        const url = URL.createObjectURL(blob);
        const a = el("a");
        a.href = url;
        a.download = fmt === "pdf" ? "lab-report.pdf" : "lab-report.docx";
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
        status.textContent = fmt.toUpperCase() + " DOWNLOADED.";
      } catch (e) { status.textContent = friendly(e); }
    };
    pdfBtn.onclick = () => doExport("pdf");
    docBtn.onclick = () => doExport("docx");
  }

  // Diagnostics hook.
  window.askAiPixel = { state, TABS };

  // ------------------------------------------------------------------ bootstrap
  function init() {
    if (!document.getElementById("switcher-left")) return false;
    TABS.forEach(addRailButton);
    // Keep our panels hidden when the user switches to a native microscope tab.
    document.querySelectorAll("#switcher-left a").forEach((a) => {
      if (TABS.some((t) => t.id === a.id)) return;
      a.addEventListener("click", leaveOurTabs, true);
    });
    return true;
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  // OpenFlexure's Vue app can take a long time to mount on a slow link. Keep
  // retrying for 60 seconds instead of giving up after 15.
  let tries = 0;
  const watcher = setInterval(() => {
    if (document.getElementById("ask-ai-tab-icon")) {
      clearInterval(watcher);
      // ?askai=1 makes the upgraded panel visible immediately on open.
      if (/[?&]askai=1/.test(location.search)) {
        const icon = document.getElementById("ask-ai-tab-icon");
        setTimeout(() => icon.click(), 800);
      }
      return;
    }
    if (document.getElementById("switcher-left")) init();
    if (tries++ > 240) clearInterval(watcher);   // 240 × 250ms = 60s
  }, 250);
})();
