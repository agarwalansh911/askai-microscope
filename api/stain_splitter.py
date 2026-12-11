"""Pure OpenCV Virtual Staining Bench (zero GPU load).

Simulates real histological staining on brightfield slides:
  - No dye (Unstained): low-contrast translucent grey (all tissues look similar)
  - + Safranin O only: lignified xylem/sclerenchyma stain crimson-red; cellulose stays faint grey
  - + Fast Green only: cellulose parenchyma/phloem stain teal-green; xylem stays faint grey
  - + Both dyes (Double-Stained): full chromatic separation of xylem vs. phloem/parenchyma
"""

import base64
import os
import sys
import time
from pathlib import Path

import cv2
import numpy as np

MAX_IMAGE_EDGE = int(os.environ.get("ASKAI_STAIN_MAX_EDGE", "1024"))


def _to_data_url(bgr_img: np.ndarray) -> str:
    ok, encoded = cv2.imencode(".jpg", bgr_img, [cv2.IMWRITE_JPEG_QUALITY, 92])
    if not ok:
        raise RuntimeError("Failed to encode image")
    b64 = base64.b64encode(encoded.tobytes()).decode("utf-8")
    return f"data:image/jpeg;base64,{b64}"


def _decode_and_resize(raw_bytes: bytes) -> np.ndarray:
    arr = np.frombuffer(raw_bytes, np.uint8)
    bgr = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if bgr is None:
        raise ValueError("Could not decode image")
    h, w = bgr.shape[:2]
    scale = min(1.0, MAX_IMAGE_EDGE / max(h, w))
    if scale < 1.0:
        bgr = cv2.resize(
            bgr,
            (max(1, int(round(w * scale))), max(1, int(round(h * scale)))),
            interpolation=cv2.INTER_AREA,
        )
    return bgr


def _brightfield_white(bgr: np.ndarray) -> np.ndarray:
    i0 = np.percentile(bgr.reshape(-1, 3), 95, axis=0).astype(np.float32)
    return np.clip(i0, 210.0, 255.0)


def split_stains_from_bytes(raw_bytes: bytes) -> dict:
    """Generate Unstained, Safranin-only, Fast-Green-only, and Double-Stained views + contrast stats."""
    t0 = time.perf_counter()
    bgr = _decode_and_resize(raw_bytes)
    bgr_f = bgr.astype(np.float32)

    # 1. Unstained Simulation (washed-out translucent grey, low contrast)
    grey = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY).astype(np.float32)
    bg_luma = float(np.clip(np.percentile(grey, 92), 215.0, 248.0))
    unstained_luma = bg_luma - 0.22 * np.clip(bg_luma - grey, 0.0, 255.0)
    blur_g = cv2.GaussianBlur(grey, (5, 5), 1.2)
    refract = np.abs(grey - blur_g)
    unstained_luma = np.clip(unstained_luma - 0.30 * refract, 135.0, 246.0)
    unstained_bgr_f = np.repeat(unstained_luma[:, :, None], 3, axis=2)
    unstained_bgr = unstained_bgr_f.astype(np.uint8)

    # 2. Optical-Density + CIE Lab Stain Separation
    i0 = _brightfield_white(bgr)
    od = np.clip(-np.log(np.clip(bgr_f, 4.0, 255.0) / i0[None, None, :]), 0.0, 3.5)
    od_b, od_g, od_r = od[:, :, 0], od[:, :, 1], od[:, :, 2]

    lab = cv2.cvtColor(bgr, cv2.COLOR_BGR2LAB).astype(np.float32)
    a_star = lab[:, :, 1] - 128.0
    b_star = lab[:, :, 2] - 128.0

    # Safranin O (Lignin / Xylem)
    red_od = np.clip(0.55 * od_g + 0.45 * od_b - 0.90 * od_r, 0.0, 2.5)
    red_lab = np.clip((a_star - 4.0) / 42.0, 0.0, 1.5)
    lignin_strength = np.clip(red_od * (0.55 + 1.25 * red_lab), 0.0, 2.2)
    lignin_strength = np.where(lignin_strength < 0.08, 0.0, lignin_strength)
    lignin_strength = cv2.GaussianBlur(lignin_strength, (3, 3), 0.5)

    # Apply Safranin absorption onto the unstained grey base (so unstained cellulose stays faint grey).
    k_safranin = np.array([1.85, 2.25, 0.28], dtype=np.float32)
    lignin_bgr = unstained_bgr_f * np.exp(-lignin_strength[:, :, None] * k_safranin[None, None, :])
    lignin_bgr = np.clip(lignin_bgr, 0.0, 255.0).astype(np.uint8)

    # Fast Green / Blue (Cellulose / Phloem / Parenchyma)
    green_od = np.clip(od_r - 0.60 * np.minimum(od_g, od_b), 0.0, 2.5)
    cool_lab = np.clip((-a_star * 0.85 - b_star * 0.55) / 42.0, 0.0, 1.5)
    cellulose_strength = np.clip(green_od * (0.60 + 1.10 * cool_lab), 0.0, 2.2)
    cellulose_strength = np.where(red_lab > 0.25, cellulose_strength * 0.15, cellulose_strength)
    cellulose_strength = np.where(cellulose_strength < 0.035, 0.0, cellulose_strength)
    cellulose_strength = cv2.GaussianBlur(cellulose_strength, (3, 3), 0.5)

    # Apply Fast Green absorption onto the unstained grey base (so unstained xylem stays faint grey).
    k_fastgreen = np.array([0.45, 0.35, 2.20], dtype=np.float32)
    cellulose_bgr = unstained_bgr_f * np.exp(-cellulose_strength[:, :, None] * k_fastgreen[None, None, :])
    cellulose_bgr = np.clip(cellulose_bgr, 0.0, 255.0).astype(np.uint8)

    # 3. Real measured contrast & stain coverage stats
    tissue_px = max(1.0, float(((grey > 28) & (grey < 248)).sum()))
    lignin_pct = round(min(100.0, float((lignin_strength > 0.12).sum()) / tissue_px * 100.0), 1)
    cellulose_pct = round(min(100.0, float((cellulose_strength > 0.10).sum()) / tissue_px * 100.0), 1)

    base_std = max(1.0, float(unstained_luma.std()))
    lignin_std = float(cv2.cvtColor(lignin_bgr, cv2.COLOR_BGR2GRAY).std())
    cellulose_std = float(cv2.cvtColor(cellulose_bgr, cv2.COLOR_BGR2GRAY).std())
    both_std = float(grey.std())

    elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 1)
    return {
        "original_data_url": _to_data_url(bgr),
        "unstained_data_url": _to_data_url(unstained_bgr),
        "lignin_data_url": _to_data_url(lignin_bgr),
        "cellulose_data_url": _to_data_url(cellulose_bgr),
        "stats": {
            "lignin_pct": lignin_pct,
            "cellulose_pct": cellulose_pct,
            "lignin_contrast_boost": round(max(1.0, lignin_std / base_std), 1),
            "cellulose_contrast_boost": round(max(1.0, cellulose_std / base_std), 1),
            "double_contrast_boost": round(max(1.0, both_std / base_std), 1),
        },
        "elapsed_ms": elapsed_ms,
    }


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python stain_splitter.py /path/to/slide.jpg")
        sys.exit(1)
    src = Path(sys.argv[1])
    res = split_stains_from_bytes(src.read_bytes())
    for key, fname in [
        ("unstained_data_url", "out_unstained.jpg"),
        ("lignin_data_url", "out_lignin.jpg"),
        ("cellulose_data_url", "out_cellulose.jpg"),
    ]:
        Path(fname).write_bytes(base64.b64decode(res[key].split(",", 1)[1]))
    print(f"Split stains in {res['elapsed_ms']} ms | stats={res['stats']}")
