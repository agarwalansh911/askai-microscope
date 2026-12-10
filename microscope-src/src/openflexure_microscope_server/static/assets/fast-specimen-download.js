// Download only scans started by this browser tab. A reload resumes a pending download.
(() => {
  const prefix = "/api/v3/fast_specimen/";
  const key = "openflexure.pendingSpecimenScans";
  const pending = new Map(JSON.parse(sessionStorage.getItem(key) || "[]"));
  const persist = () => sessionStorage.setItem(key, JSON.stringify([...pending]));
  const isScan = (method, url) => {
    const path = new URL(url, location.href);
    return method.toUpperCase() === "POST" && path.origin === location.origin &&
      path.pathname.replace(/\/$/, "") === "/api/v3/smart_scan/sample_scan";
  };
  function follow(info) {
    if (!info || !info.id || !info.href) return;
    const href = new URL(info.href, location.href);
    if (href.origin !== location.origin) return;
    pending.set(info.id, href.href);
    persist();
  }
  const fetchOriginal = window.fetch.bind(window);
  window.fetch = async function(input, options) {
    const result = await fetchOriginal(input, options);
    if (result.ok && isScan(options?.method || input?.method || "GET", input?.url || input)) {
      result.clone().json().then(follow).catch(() => {});
    }
    return result;
  };
  const openOriginal = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function(method, url, ...rest) {
    if (isScan(method, url)) {
      this.addEventListener("load", () => {
        if (this.status >= 200 && this.status < 300) {
          try { follow(this.responseType === "json" ? this.response : JSON.parse(this.responseText)); }
          catch (_) { /* The scan action returned no invocation. */ }
        }
      }, {once:true});
    }
    return openOriginal.call(this, method, url, ...rest);
  };
  function download(id, filename) {
    const box = document.createElement("aside");
    Object.assign(box.style, {position:"fixed",bottom:"1rem",right:"1rem",zIndex:10000,
      background:"white",color:"#152125",padding:".7rem",border:"1px solid #52616b"});
    const a = document.createElement("a");
    a.href = prefix + "download/" + encodeURIComponent(id);
    a.download = filename;
    a.textContent = "Download " + filename;
    const dismiss = document.createElement("button");
    dismiss.textContent = "Close";
    dismiss.style.marginLeft = "1rem";
    dismiss.onclick = () => box.remove();
    box.append(a, dismiss);
    document.body.append(box);
    a.click();
  }
  async function poll() {
    for (const [id, href] of pending) {
      try {
        const r = await fetchOriginal(href, {cache:"no-store"});
        if (!r.ok && r.status !== 404) continue;
        const status = r.ok ? (await r.json()).status : "expired";
        if (status === "pending" || status === "running") continue;
        if (status === "completed" || status === "expired") {
          const meta = await fetchOriginal(prefix + "result/" + encodeURIComponent(id), {cache:"no-store"});
          if (meta.ok) download(id, (await meta.json()).filename);
          else if (meta.status >= 500) continue;
        }
        pending.delete(id);
        persist();
      } catch (_) { /* Retry when the connection returns. */ }
    }
    setTimeout(poll, 2500);
  }
  poll();
})();
