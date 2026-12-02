"""Central configuration for the Ask AI microscope backend.

All network addresses live here so they never need to be changed in several
files.  Override with environment variables, e.g.:

    export ASKAI_OPENFLEXURE_URL=http://192.168.0.23:5000
    export ASKAI_TOKEN=my-secret
"""

import os
from pathlib import Path

# FastAPI backend port / auth token (must match what the UI sends in x-token).
PORT = int(os.environ.get("ASKAI_PORT", "8000"))
TOKEN = os.environ.get("ASKAI_TOKEN", "change-this-secret")

# The normal setup uses the Ask AI tabs embedded in OpenFlexure Connect, not a
# standalone website. Enable the standalone UI only for local debugging (set 1).
SERVE_UI = os.environ.get("ASKAI_SERVE_UI", "0") == "1"

# OpenFlexure Connect (microscope) base URL.
OPENFLEXURE_URL = os.environ.get(
    "ASKAI_OPENFLEXURE_URL", "http://192.168.0.23:5000"
).rstrip("/")

# Static UI directory (served from the same origin as the API).
UI_DIR = Path(__file__).resolve().parent / "ui"

# Microscope capture settings used by the /api/microscope/frame proxy.
CAPTURE_BODY = {
    "capture_mode": os.environ.get("ASKAI_CAPTURE_MODE", "standard"),
    "image_format": "jpeg",
    "retain_image": False,
}
CAPTURE_TIMEOUT_S = float(os.environ.get("ASKAI_CAPTURE_TIMEOUT", "30"))
STREAM_TIMEOUT_S = float(os.environ.get("ASKAI_STREAM_TIMEOUT", "10"))
