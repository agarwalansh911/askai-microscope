"""Stain-to-Diagram engine using facebook/sam2.1-hiera-tiny via Hugging Face transformers."""

import base64
import io
import os
import sys
import threading
import time
from pathlib import Path

import cv2
import numpy as np
import torch
from PIL import Image
from transformers import pipeline

SAM2_MODEL_ID = os.environ.get("ASKAI_SAM2_MODEL", "facebook/sam2.1-hiera-tiny")
MAX_IMAGE_EDGE = int(os.environ.get("ASKAI_DIAGRAM_MAX_EDGE", "768"))

_MASK_GENERATOR = None
_MODEL_LOCK = threading.Lock()


def get_mask_generator():
    """Lazy-load SAM 2.1 Tiny once and reuse across requests."""
    global _MASK_GENERATOR
    if _MASK_GENERATOR is None:
        with _MODEL_LOCK:
            if _MASK_GENERATOR is None:
                device = 0 if torch.cuda.is_available() else -1
                print(f"Loading {SAM2_MODEL_ID} on {'CUDA GPU' if device == 0 else 'CPU'}...")
                _MASK_GENERATOR = pipeline(
                    "mask-generation",
                    model=SAM2_MODEL_ID,
                    device=device,
                )
    return _MASK_GENERATOR


def _to_data_url(bgr_img: np.ndarray, fmt: str = ".png") -> str:
    ok, encoded = cv2.imencode(fmt, bgr_img)
    if not ok:
        raise RuntimeError("Failed to encode image")
    mime = "image/png" if fmt == ".png" else "image/jpeg"
    b64 = base64.b64encode(encoded.tobytes()).decode("utf-8")
    return f"data:{mime};base64,{b64}"


def _stain_to_pastel_bgr(bgr_pixels: np.ndarray) -> tuple[tuple[int, int, int], int]:
    """Convert median microscope stain color of a region into a clean pastel fill + brightness."""
    med_bgr = np.median(bgr_pixels, axis=0).astype(np.uint8).reshape(1, 1, 3)
    hsv = cv2.cvtColor(med_bgr, cv2.COLOR_BGR2HSV)[0, 0]
    orig_h, orig_s, orig_v = int(hsv[0]), int(hsv[1]), int(hsv[2])

    pastel_s = int(np.clip(orig_s * 0.55, 35, 95))
    pastel_v = int(np.clip(225 + (orig_v - 128) * 0.15, 205, 248))
    pastel_hsv = np.array([[[orig_h, pastel_s, pastel_v]]], dtype=np.uint8)
    pastel_bgr = cv2.cvtColor(pastel_hsv, cv2.COLOR_HSV2BGR)[0, 0]
    return (int(pastel_bgr[0]), int(pastel_bgr[1]), int(pastel_bgr[2])), orig_v


def generate_diagrams_from_bytes(raw_bytes: bytes) -> dict:
    """Generate pixel-aligned Pencil Sketch and Textbook Color diagrams from slide image bytes."""
    t0 = time.time()

    with Image.open(io.BytesIO(raw_bytes)) as pil_img:
        pil_img = pil_img.convert("RGB")
        pil_img.thumbnail((MAX_IMAGE_EDGE, MAX_IMAGE_EDGE), Image.Resampling.LANCZOS)
        rgb_np = np.array(pil_img)

    bgr_np = cv2.cvtColor(rgb_np, cv2.COLOR_RGB2BGR)
    h, w = bgr_np.shape[:2]
    total_area = float(h * w)

    generator = get_mask_generator()
    with torch.inference_mode():
        outputs = generator(
            pil_img,
            points_per_batch=32,
            pred_iou_thresh=0.80,
            stability_score_thresh=0.85,
        )

    if torch.cuda.is_available():
        torch.cuda.empty_cache()

    raw_masks = outputs.get("masks", [])

    valid_masks = []
    for m in raw_masks:
        mask_bool = np.asarray(m, dtype=bool)
        area = float(mask_bool.sum())
        area_ratio = area / total_area
        if 0.0015 <= area_ratio <= 0.55:
            valid_masks.append((area, mask_bool))

    # Draw largest tissue regions first so smaller inner cells/nuclei render on top.
    valid_masks.sort(key=lambda item: item[0], reverse=True)

    sketch_canvas = np.full((h, w, 3), 255, dtype=np.uint8)
    color_canvas = np.full((h, w, 3), 255, dtype=np.uint8)
    morph_kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))

    for _, mask_bool in valid_masks:
        mask_u8 = mask_bool.astype(np.uint8) * 255
        mask_u8 = cv2.morphologyEx(mask_u8, cv2.MORPH_CLOSE, morph_kernel)
        contours, _ = cv2.findContours(mask_u8, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        if not contours:
            continue

        smooth_contours = []
        for cnt in contours:
            peri = cv2.arcLength(cnt, True)
            if peri < 20:
                continue
            approx = cv2.approxPolyDP(cnt, 0.004 * peri, True)
            smooth_contours.append(approx)

        if not smooth_contours:
            continue

        pastel_bgr, orig_v = _stain_to_pastel_bgr(bgr_np[mask_bool])
        line_thickness = 2 if orig_v < 155 else 1
        pencil_gray = (30, 30, 35) if orig_v < 155 else (85, 85, 95)

        cv2.drawContours(color_canvas, smooth_contours, -1, pastel_bgr, thickness=cv2.FILLED)
        cv2.drawContours(
            color_canvas,
            smooth_contours,
            -1,
            (45, 45, 55),
            thickness=line_thickness,
            lineType=cv2.LINE_AA,
        )

        if orig_v < 110:
            cv2.drawContours(sketch_canvas, smooth_contours, -1, (225, 225, 230), thickness=cv2.FILLED)
        cv2.drawContours(
            sketch_canvas,
            smooth_contours,
            -1,
            pencil_gray,
            thickness=line_thickness,
            lineType=cv2.LINE_AA,
        )

    return {
        "real_data_url": _to_data_url(bgr_np, ".jpg"),
        "sketch_data_url": _to_data_url(sketch_canvas, ".png"),
        "color_data_url": _to_data_url(color_canvas, ".png"),
        "region_count": len(valid_masks),
        "elapsed_sec": round(time.time() - t0, 2),
    }


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python diagram_engine.py /path/to/slide.jpg")
        sys.exit(1)

    img_path = Path(sys.argv[1])
    result = generate_diagrams_from_bytes(img_path.read_bytes())

    for key, filename in [
        ("sketch_data_url", "out_pencil_sketch.png"),
        ("color_data_url", "out_textbook_color.png"),
    ]:
        b64_data = result[key].split(",", 1)[1]
        Path(filename).write_bytes(base64.b64decode(b64_data))

    print(f"Done in {result['elapsed_sec']}s | Regions drawn: {result['region_count']}")
    print("Saved: out_pencil_sketch.png and out_textbook_color.png")
