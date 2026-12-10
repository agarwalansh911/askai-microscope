import { loadSettings, saveSettings } from "./config.js";

const $ = (id) => document.getElementById(id);
const els = {
  serverStatus: $("serverStatus"), microStatus: $("microStatus"),
  liveStream: $("liveStream"), frameImg: $("frameImg"), stage: $("stage"),
  selBox: $("selBox"), stageEmpty: $("stageEmpty"), selInfo: $("selInfo"), frameNote: $("frameNote"),
  magnification: $("magnification"), sample: $("sample"), questionInput: $("questionInput"),
  chips: $("chips"), btnAsk: $("btnAsk"), btnClickMode: $("btnClickMode"), busyHint: $("busyHint"),
  btnCapture: $("btnCapture"), btnLive: $("btnLive"),
  countEnabled: $("countEnabled"), countMethod: $("countMethod"), minArea: $("minArea"),
  excludeEdges: $("excludeEdges"), umPerPx: $("umPerPx"), countSummary: $("countSummary"),
  chat: $("chat"), chatEmpty: $("chatEmpty"), thinking: $("thinking"), thinkingText: $("thinkingText"),
  qaCount: $("qaCount"), btnClearChat: $("btnClearChat"),
  btnSettings: $("btnSettings"), settingsModal: $("settingsModal"), setServerUrl: $("setServerUrl"),
  setToken: $("setToken"), btnTest: $("btnTest"), testStatus: $("testStatus"), btnSaveSettings: $("btnSaveSettings"),
  btnReport: $("btnReport"), reportModal: $("reportModal"), studentName: $("studentName"),
  classGrade: $("classGrade"), rollNumber: $("rollNumber"), reportTitleInput: $("reportTitleInput"),
  reportItemsNote: $("reportItemsNote"), btnDownloadReport: $("btnDownloadReport"),
};

const state = {
  settings: loadSettings(),
  frame: null,          // { img, width, height, bounds }
  selection: null,      // image-pixel rect { x, y, w, h }
  busy: false,
  clickMode: false,
  drag: null,
  history: [],          // { question, answer, image_b64, overlay_b64 }
  controller: null,
};

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const api = () => state.settings.serverUrl.replace(/\/+$/, "");
const authHeaders = (extra = {}) => ({ "x-token": state.settings.token, ...extra });

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}
function timeoutSignal(ms) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  c.signal.__clearTimer = () => clearTimeout(t);
  return c.signal;
}
async function ensure(res) {
  if (res.ok) return res;
  let detail = "";
  try { const j = await res.json(); detail = j.detail || j.error || ""; }
  catch { try { detail = await res.text(); } catch { /* ignore */ } }
  throw new Error(`HTTP ${res.status}${detail ? " · " + String(detail).slice(0, 200) : ""}`);
}

// ---------------------------------------------------------------------------
// Chat helpers
// ---------------------------------------------------------------------------
function hideEmpty() { els.chatEmpty.hidden = true; }
function addMessage(kind = "answer") {
  hideEmpty();
  const m = el("div", `msg ${kind === "error" ? "msg-error" : kind === "count" ? "msg-count" : ""}`);
  els.chat.appendChild(m);
  els.chat.scrollTop = els.chat.scrollHeight;
  return m;
}
function addChatError(text) {
  const m = addMessage("error");
  m.appendChild(el("div", "msg-q", "⚠ Could not complete the request"));
  m.appendChild(el("div", "answer-text", text));
}
function addChatWarning(text) {
  const m = addMessage("warn");
  m.appendChild(el("div", "msg-warn", "⚠ " + text));
}
function renderAnswer(m, data) {
  m.textContent = "";
  m.appendChild(el("div", "msg-q", "Q: " + (data.question || "")));

  if (data.cropB64 || data.overlayB64) {
    const row = el("div", "msg-images");
    for (const [b64, caption] of [[data.cropB64, "Selected crop"], [data.overlayB64, "Count overlay"]]) {
      if (!b64) continue;
      const fig = el("figure");
      const img = el("img");
      img.src = "data:image/jpeg;base64," + b64;
      img.alt = caption;
      fig.appendChild(img);
      fig.appendChild(el("figcaption", "", caption));
      row.appendChild(fig);
    }
    m.appendChild(row);
  }
  if (data.warnings && data.warnings.length) {
    m.appendChild(el("div", "msg-warn", data.warnings.join("\n")));
  }
  m.appendChild(el("div", "answer-text", data.answer || "…"));
  if (data.seconds) m.appendChild(el("div", "msg-meta", `Answered in ${data.seconds} s`));
  els.chat.scrollTop = els.chat.scrollHeight;
}
function updateQA() {
  els.qaCount.textContent = `${state.history.length} observation${state.history.length === 1 ? "" : "s"} in report`;
  els.reportItemsNote.textContent = `${state.history.length} observation${state.history.length === 1 ? "" : "s"} will be included.`;
}
function setBusy(busy) {
  state.busy = busy;
  els.btnAsk.disabled = busy;
  els.btnClickMode.disabled = busy;
  els.btnCapture.disabled = busy;
  els.chips.querySelectorAll("button").forEach((b) => { b.disabled = busy; });
  els.busyHint.hidden = !busy;
  els.busyHint.textContent = busy ? "Please wait — the AI request is running." : "";
}
function setThinking(on, text) {
  els.thinking.hidden = !on;
  if (text) els.thinkingText.textContent = text;
}

// ---------------------------------------------------------------------------
// Status pills
// ---------------------------------------------------------------------------
function setPill(node, cls, text) {
  node.className = "pill " + cls;
  node.textContent = text;
}
function shortModel(name) {
  if (!name) return "";
  const parts = String(name).split("/");
  return parts[parts.length - 1].split(":")[0];
}
async function testConnection() {
  setPill(els.serverStatus, "pill-offline", "AI: checking…");
  try {
    const r = await fetch(api() + "/health", { headers: authHeaders(), signal: timeoutSignal(8000) });
    await ensure(r);
    const d = await r.json();
    if (d.ollama) setPill(els.serverStatus, "pill-online", `AI online · ${shortModel(d.model)}`);
    else setPill(els.serverStatus, "pill-warn", "Server up · Ollama offline");
    return !!d.ollama;
  } catch (e) {
    setPill(els.serverStatus, "pill-offline", "AI offline");
    return false;
  }
}
async function refreshMicroscopeStatus() {
  setPill(els.microStatus, "pill-offline", "MICROSCOPE: checking…");
  try {
    const r = await fetch(api() + "/api/microscope/info", { signal: timeoutSignal(8000) });
    await ensure(r);
    const d = await r.json();
    if (d.online) setPill(els.microStatus, "pill-online", "MICROSCOPE online");
    else setPill(els.microStatus, "pill-offline", "MICROSCOPE offline");
  } catch {
    setPill(els.microStatus, "pill-offline", "MICROSCOPE offline");
  }
}
function resetStream() {
  els.liveStream.src = api() + "/api/microscope/stream?t=" + Date.now();
}

// ---------------------------------------------------------------------------
// Full-resolution frame + letterbox-aware selection mapping
// ---------------------------------------------------------------------------
function detectContentBounds(img) {
  const c = document.createElement("canvas");
  const w = 320;
  c.width = w;
  c.height = Math.max(1, Math.round((img.naturalHeight * w) / img.naturalWidth));
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, c.width, c.height);
  const d = ctx.getImageData(0, 0, c.width, c.height).data;
  const lum = (i) => (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114);
  let top = 0, bottom = c.height - 1;
  while (top < c.height && rowMean(lum, top, c.width) < 12) top++;
  while (bottom > top && rowMean(lum, bottom, c.width) < 12) bottom--;
  let left = 0, right = c.width - 1;
  while (left < c.width && colMean(lum, left, c.width, top, bottom) < 12) left++;
  while (right > left && colMean(lum, right, c.width, top, bottom) < 12) right--;
  const sx = img.naturalWidth / c.width, sy = img.naturalHeight / c.height;
  return {
    x: Math.round(left * sx), y: Math.round(top * sy),
    w: Math.round((right - left + 1) * sx), h: Math.round((bottom - top + 1) * sy),
  };
}
function rowMean(lum, y, w) {
  let s = 0;
  for (let x = 0; x < w; x++) s += lum((y * w + x) * 4);
  return s / w;
}
function colMean(lum, x, w, top, bottom) {
  let s = 0;
  for (let y = top; y <= bottom; y++) s += lum((y * w + x) * 4);
  return s / Math.max(1, bottom - top + 1);
}
async function refreshFrame(notify = false) {
  els.stageEmpty.hidden = false;
  els.stageEmpty.textContent = "Capturing full-resolution frame…";
  try {
    const img = new Image();
    img.crossOrigin = "anonymous";
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error("Could not load a frame from the microscope proxy."));
      img.src = api() + "/api/microscope/frame?t=" + Date.now();
    });
    const bounds = detectContentBounds(img);
    state.frame = { img, width: img.naturalWidth, height: img.naturalHeight, bounds };
    els.frameImg.src = img.src;
    els.stageEmpty.hidden = true;
    state.selection = null;
    drawSelection();
    const bars = bounds.x || bounds.y || bounds.w !== state.frame.width || bounds.h !== state.frame.height;
    els.frameNote.textContent = bars
      ? `Black borders ignored: content ${bounds.w}×${bounds.h} px (offset ${bounds.x},${bounds.y})`
      : "";
    els.selInfo.textContent = `Frame: ${state.frame.width}×${state.frame.height} px — draw a box to select a region.`;
  } catch (e) {
    els.stageEmpty.hidden = false;
    els.stageEmpty.textContent = "Microscope frame unavailable — " + e.message;
    if (notify) addChatError(e.message + " Press ⟳ Capture frame to retry.");
  }
}
function viewGeom() {
  const r = els.frameImg.getBoundingClientRect();
  const scale = Math.min(r.width / state.frame.width, r.height / state.frame.height);
  return {
    scale,
    offX: r.left + (r.width - state.frame.width * scale) / 2,
    offY: r.top + (r.height - state.frame.height * scale) / 2,
  };
}
function clientToImage(cx, cy) {
  const { scale, offX, offY } = viewGeom();
  return { x: (cx - offX) / scale, y: (cy - offY) / scale };
}
function clampToBounds(p) {
  const b = state.frame.bounds;
  return { x: clamp(p.x, b.x, b.x + b.w), y: clamp(p.y, b.y, b.y + b.h) };
}
function drawSelection() {
  if (!state.frame) return;
  const s = state.selection;
  if (!s || s.w < 2 || s.h < 2) { els.selBox.hidden = true; return; }
  const { scale, offX, offY } = viewGeom();
  const r = els.stage.getBoundingClientRect();
  els.selBox.hidden = false;
  els.selBox.style.left = offX + s.x * scale - r.left - els.stage.clientLeft + "px";
  els.selBox.style.top = offY + s.y * scale - r.top - els.stage.clientTop + "px";
  els.selBox.style.width = s.w * scale + "px";
  els.selBox.style.height = s.h * scale + "px";
  els.selInfo.textContent = `Selection: ${Math.round(s.w)}×${Math.round(s.h)} px at (${Math.round(s.x)}, ${Math.round(s.y)})` +
    (s.w < 150 || s.h < 150 ? " — small region, a bigger box gives a better answer." : "");
}
function boxAround(p, size) {
  const b = state.frame.bounds;
  const w = Math.min(size, b.w), h = Math.min(size, b.h);
  return {
    x: clamp(p.x - w / 2, b.x, b.x + b.w - w),
    y: clamp(p.y - h / 2, b.y, b.y + b.h - h),
    w, h,
  };
}
function normRect(a, b) {
  const bnd = state.frame.bounds;
  const x1 = clamp(Math.min(a.x, b.x), bnd.x, bnd.x + bnd.w);
  const y1 = clamp(Math.min(a.y, b.y), bnd.y, bnd.y + bnd.h);
  const x2 = clamp(Math.max(a.x, b.x), bnd.x, bnd.x + bnd.w);
  const y2 = clamp(Math.max(a.y, b.y), bnd.y, bnd.y + bnd.h);
  return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
}

els.stage.addEventListener("pointerdown", (e) => {
  if (state.busy || !state.frame) return;
  const p = clampToBounds(clientToImage(e.clientX, e.clientY));
  if (state.clickMode) {
    state.selection = boxAround(p, 200);
    drawSelection();
    ask((els.questionInput.value || "").trim() || "What is this exact part?");
    return;
  }
  state.drag = { start: p };
  state.selection = { x: p.x, y: p.y, w: 0, h: 0 };
  els.stage.setPointerCapture(e.pointerId);
  drawSelection();
});
els.stage.addEventListener("pointermove", (e) => {
  if (!state.drag) return;
  state.selection = normRect(state.drag.start, clampToBounds(clientToImage(e.clientX, e.clientY)));
  drawSelection();
});
els.stage.addEventListener("pointerup", () => {
  if (!state.drag) return;
  state.drag = null;
  if (state.selection && (state.selection.w < 4 || state.selection.h < 4)) {
    state.selection = boxAround({ x: state.selection.x, y: state.selection.y }, 200);
  }
  drawSelection();
});
window.addEventListener("resize", drawSelection);

// ---------------------------------------------------------------------------
// Image preparation: crop from the FULL frame, downscale, JPEG q=0.9
// ---------------------------------------------------------------------------
function canvasFromRect(rect) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(rect.w));
  c.height = Math.max(1, Math.round(rect.h));
  c.getContext("2d").drawImage(
    state.frame.img, rect.x, rect.y, rect.w, rect.h, 0, 0, c.width, c.height
  );
  return c;
}
function scaleCanvas(src, maxSide) {
  const s = Math.min(1, maxSide / Math.max(src.width, src.height));
  if (s === 1) return src;
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(src.width * s));
  c.height = Math.max(1, Math.round(src.height * s));
  c.getContext("2d").drawImage(src, 0, 0, c.width, c.height);
  return c;
}
function canvasBlob(canvas, quality = 0.9) {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not encode JPEG"))), "image/jpeg", quality)
  );
}
function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result).split(",")[1] || "");
    fr.onerror = () => reject(new Error("Could not read image data"));
    fr.readAsDataURL(blob);
  });
}
async function prepareImages(sel) {
  const crop = await canvasBlob(scaleCanvas(canvasFromRect(sel), 1400), 0.9);
  const fr = document.createElement("canvas");
  fr.width = state.frame.width;
  fr.height = state.frame.height;
  fr.getContext("2d").drawImage(state.frame.img, 0, 0);
  const full = await canvasBlob(scaleCanvas(fr, 1400), 0.9);
  return { crop, full, cropB64: await blobToBase64(crop) };
}

// ---------------------------------------------------------------------------
// Counting
// ---------------------------------------------------------------------------
function readCountSettings() {
  return {
    countEnabled: els.countEnabled.checked,
    method: els.countMethod.value,
    minArea: parseInt(els.minArea.value, 10) || 80,
    excludeEdges: els.excludeEdges.checked,
    umPerPx: parseFloat(els.umPerPx.value) || 0,
  };
}
function updateCountSummary() {
  const s = readCountSettings();
  state.settings = saveSettings(s);
  els.countSummary.textContent = s.countEnabled
    ? `· ON (${s.method}, min ${s.minArea})` : "· off";
}
async function runCount(cropBlob, signal) {
  const s = readCountSettings();
  const fd = new FormData();
  fd.append("crop", cropBlob, "crop.jpg");
  fd.append("method", s.method);
  fd.append("min_area", String(s.minArea));
  fd.append("exclude_edges", String(s.excludeEdges));
  fd.append("um_per_px", String(s.umPerPx));
  const r = await fetch(api() + "/count", {
    method: "POST", headers: authHeaders(), body: fd, signal,
  });
  await ensure(r);
  const d = await r.json();
  const m = addMessage("count");
  m.appendChild(el("div", "msg-q", `Cell count · ${d.method}`));
  m.appendChild(el("div", "answer-text",
    `${d.count} cells counted · mean area ${d.mean_area} ${d.area_unit} · median ${d.median_area} ${d.area_unit}\n` +
    `Range ${d.min_area}–${d.max_area} ${d.area_unit}` + (d.note ? `\n${d.note}` : "")));
  if (d.overlay_b64) {
    const img = el("img");
    img.src = "data:image/jpeg;base64," + d.overlay_b64;
    img.alt = "Cell count overlay";
    m.appendChild(img);
  }
  return d;
}

// ---------------------------------------------------------------------------
// Ask the real backend via Server-Sent Events
// ---------------------------------------------------------------------------
function friendlyError(err) {
  const msg = String(err && err.message ? err.message : err);
  if (err && err.name === "AbortError") return "The request timed out after 5 minutes. The model can be slow on a cold start — please try again.";
  if (/HTTP 401/.test(msg)) return "Authorization failed (401). Check the Token in Settings, then press Test connection.";
  if (/HTTP 404/.test(msg)) return "The AI endpoints were not found at this address. Check the AI server URL in Settings.";
  if (/HTTP 5\d\d/.test(msg)) return "The AI server had an internal error. See the terminal running server.py for details. " + msg;
  if (/Failed to fetch|NetworkError|Load failed|TypeError/i.test(msg)) {
    return `Cannot reach the AI server at ${api()}. Check that server.py is running, the IP in Settings is correct, and that you are on the same network.`;
  }
  return msg || "Something went wrong. Please try again.";
}
async function streamAsk({ imgs, question, countInfo, signal, msg }) {
  const fd = new FormData();
  fd.append("crop", imgs.crop, "crop.jpg");
  fd.append("full", imgs.full, "full.jpg");
  fd.append("question", question);
  fd.append("magnification", els.magnification.value.trim());
  fd.append("sample", els.sample.value.trim());
  // Student details are NEVER added here — they only go to /report.
  if (countInfo) fd.append("count_info", JSON.stringify(countInfo));

  const res = await fetch(api() + "/ask_stream", {
    method: "POST", headers: authHeaders(), body: fd, signal,
  });
  await ensure(res);
  if (!res.body) throw new Error("Streaming is not supported by this browser.");

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "", answer = "";
  const warnings = [];

  const paint = () => renderAnswer(msg, { question, answer, warnings, cropB64: imgs.cropB64 });
  paint();

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let i;
    while ((i = buffer.indexOf("\n\n")) >= 0) {
      const raw = buffer.slice(0, i);
      buffer = buffer.slice(i + 2);
      for (const line of raw.split("\n")) {
        if (!line.startsWith("data:")) continue;
        let d;
        try { d = JSON.parse(line.slice(5).trim()); } catch { continue; }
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
  return { answer: answer.trim(), warnings };
}
async function ask(questionInput) {
  if (state.busy) return;
  if (!state.frame) { addChatError("No microscope frame is available. Press ⟳ Capture frame first."); return; }
  const sel = state.selection;
  if (!sel || sel.w < 8 || sel.h < 8) {
    addChatError("Draw a box on the specimen frame first, or use CLICK TO IDENTIFY.");
    return;
  }
  const question = String(questionInput || els.questionInput.value || "").trim() || "What is this exact part?";
  const selCopy = { ...sel };
  const controller = new AbortController();
  state.controller = controller;
  const timer = setTimeout(() => controller.abort(), 300000);
  setBusy(true);
  setThinking(true, "AI is thinking… the first answer can take 10–60 s.");
  const msg = addMessage("answer");

  try {
    if (selCopy.w < 150 || selCopy.h < 150) addChatWarning(`Selected area is small (${Math.round(selCopy.w)}×${Math.round(selCopy.h)} px). A bigger box gives a better answer.`);
    setThinking(true, "Preparing image crop…");
    const imgs = await prepareImages(selCopy);

    let countInfo = null;
    if (readCountSettings().countEnabled) {
      setThinking(true, "Counting cells…");
      try { countInfo = await runCount(imgs.crop, controller.signal); }
      catch (e) { addChatWarning("Cell counting failed: " + friendlyError(e) + " The answer will continue without counts."); }
    }

    setThinking(true, "AI is thinking… the first answer can take 10–60 s.");
    const result = await streamAsk({ imgs, question, countInfo, signal: controller.signal, msg });
    if (!result.answer) throw new Error("The AI returned an empty answer. Please try again.");
    // The measured numbers come from /count, not from the model. Show them
    // explicitly so the answer always reports the actual count.
    const measured = countInfo
      ? `Measured by software: ${countInfo.count} cells counted, mean area ${countInfo.mean_area} ${countInfo.area_unit}.\n\n`
      : "";
    const finalAnswer = measured + result.answer;
    renderAnswer(msg, {
      question, answer: finalAnswer, warnings: result.warnings,
      cropB64: imgs.cropB64, overlayB64: countInfo ? countInfo.overlay_b64 : null,
    });
    state.history.push({
      question, answer: finalAnswer,
      image_b64: imgs.cropB64,
      overlay_b64: countInfo ? countInfo.overlay_b64 : null,
    });
    updateQA();
  } catch (e) {
    renderAnswer(msg, { question, answer: friendlyError(e), warnings: [] });
    msg.classList.add("msg-error");
  } finally {
    clearTimeout(timer);
    state.controller = null;
    setBusy(false);
    setThinking(false);
  }
}

// ---------------------------------------------------------------------------
// Buttons, modals, report
// ---------------------------------------------------------------------------
els.btnAsk.addEventListener("click", () => ask(els.questionInput.value));
els.questionInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.isComposing) els.btnAsk.click();
});
els.chips.addEventListener("click", (e) => {
  const chip = e.target.closest("button.chip");
  if (!chip || state.busy) return;
  els.questionInput.value = chip.dataset.q;
  ask(chip.dataset.q);
});
els.btnClickMode.addEventListener("click", () => {
  state.clickMode = !state.clickMode;
  els.btnClickMode.setAttribute("aria-pressed", String(state.clickMode));
  els.stage.classList.toggle("click-mode", state.clickMode);
});
els.btnCapture.addEventListener("click", () => refreshFrame(true));
els.btnLive.addEventListener("click", () => { resetStream(); refreshMicroscopeStatus(); });
els.btnClearChat.addEventListener("click", () => {
  if (state.busy) return;
  els.chat.innerHTML = "";
  els.chat.appendChild(els.chatEmpty);
  els.chatEmpty.hidden = false;
  state.history = [];
  updateQA();
});
[els.countEnabled, els.countMethod, els.minArea, els.excludeEdges, els.umPerPx]
  .forEach((n) => n.addEventListener("change", updateCountSummary));

function openModal(id) { $(id).showModal(); }
function closeModal(id) { $(id).close(); }
document.querySelectorAll("[data-close]").forEach((b) =>
  b.addEventListener("click", () => closeModal(b.dataset.close))
);
document.querySelectorAll(".modal").forEach((m) =>
  m.addEventListener("click", (e) => { if (e.target === m) closeModal(m.id); })
);
els.btnSettings.addEventListener("click", () => {
  els.setServerUrl.value = state.settings.serverUrl;
  els.setToken.value = state.settings.token;
  setPill(els.testStatus, "pill-offline", "Not tested");
  openModal("settingsModal");
});
els.btnSaveSettings.addEventListener("click", async () => {
  state.settings = saveSettings({ serverUrl: els.setServerUrl.value.trim(), token: els.setToken.value.trim() });
  closeModal("settingsModal");
  resetStream();
  await testConnection();
  await refreshMicroscopeStatus();
  await refreshFrame();
});
els.btnTest.addEventListener("click", async () => {
  state.settings = saveSettings({ serverUrl: els.setServerUrl.value.trim(), token: els.setToken.value.trim() });
  setPill(els.testStatus, "pill-offline", "Testing…");
  const ok = await testConnection();
  const detail = els.serverStatus.textContent.replace(/^AI online · /, "");
  setPill(els.testStatus, ok ? "pill-online" : "pill-offline",
    ok ? `Connected · ${detail}` : "Not reachable — check URL/token/network");
});

els.btnReport.addEventListener("click", () => { updateQA(); openModal("reportModal"); });
els.btnDownloadReport.addEventListener("click", async () => {
  const name = els.studentName.value.trim(), cls = els.classGrade.value.trim(), roll = els.rollNumber.value.trim();
  if (!name || !cls || !roll) { addChatError("Fill in student name, class/grade and roll number before downloading the PDF."); return; }
  const btn = els.btnDownloadReport;
  btn.disabled = true;
  btn.textContent = "Generating…";
  try {
    const payload = {
      student_name: name, class_grade: cls, roll_number: roll,
      title: els.reportTitleInput.value.trim() || "Microscope Observation Report",
      items: state.history.map((h) => ({
        question: h.question, answer: h.answer,
        image_b64: h.image_b64, overlay_b64: h.overlay_b64,
      })),
    };
    const r = await fetch(api() + "/report", {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(payload),
      signal: timeoutSignal(120000),
    });
    await ensure(r);
    const blob = await r.blob();
    if (!blob.type.includes("pdf")) throw new Error("The server did not return a PDF.");
    const url = URL.createObjectURL(blob);
    const a = el("a");
    a.href = url;
    a.download = "microscope-report.pdf";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    closeModal("reportModal");
  } catch (e) {
    addChatError("PDF generation failed: " + friendlyError(e));
  } finally {
    btn.disabled = false;
    btn.textContent = "Download PDF";
  }
});

// Initialise controls from saved settings.
(function init() {
  const s = state.settings;
  els.countEnabled.checked = !!s.countEnabled;
  els.countMethod.value = s.method || "cellpose";
  els.minArea.value = s.minArea ?? 80;
  els.excludeEdges.checked = s.excludeEdges !== false;
  els.umPerPx.value = s.umPerPx || "";
  updateCountSummary();
  updateQA();
  resetStream();
  testConnection();
  refreshMicroscopeStatus();
  refreshFrame();
})();

// Small public hook for diagnostics / automated testing.
window.askai = {
  state, ask, refreshFrame, testConnection,
  setSelection: (x, y, w, h) => { state.selection = { x, y, w, h }; drawSelection(); },
  api,
};
