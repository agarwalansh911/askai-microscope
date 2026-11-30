// Single frontend configuration module. No IP addresses are repeated elsewhere.
const STORAGE_KEY = "askai.settings.v1";

// If this page is served by the Jetson backend, use that origin automatically.
// The literal is only a fallback for opening the file from another origin.
const SERVED_HERE =
  (location.protocol === "http:" || location.protocol === "https:") &&
  location.port === "8000";

export const DEFAULTS = Object.freeze({
  serverUrl: SERVED_HERE ? location.origin : "http://askai-jetson.local:8000",
  token: "change-this-secret",
  method: "cellpose",
  minArea: 80,
  excludeEdges: true,
  umPerPx: "",
});

export function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return { ...DEFAULTS, ...saved };
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveSettings(patch) {
  const next = { ...loadSettings(), ...patch };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export default { DEFAULTS, loadSettings, saveSettings };
