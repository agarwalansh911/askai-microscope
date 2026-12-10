"""Clean Stain-to-Diagram engine using SAM 2.1 for student-drawable cell diagrams."""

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
from skimage.segmentation import watershed
from transformers import pipeline

SAM2_MODEL_ID = os.environ.get("ASKAI_SAM2_MODEL", "facebook/sam2.1-hiera-tiny")
MAX_IMAGE_EDGE = int(os.environ.get("ASKAI_DIAGRAM_MAX_EDGE", "640"))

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

    pastel_s = int(np.clip(orig_s * 0.48, 22, 85))
    pastel_v = int(np.clip(230 + (orig_v - 128) * 0.10, 212, 248))
    pastel_hsv = np.array([[[orig_h, pastel_s, pastel_v]]], dtype=np.uint8)
    pastel_bgr = cv2.cvtColor(pastel_hsv, cv2.COLOR_HSV2BGR)[0, 0]
    return (int(pastel_bgr[0]), int(pastel_bgr[1]), int(pastel_bgr[2])), orig_v


def _ring_outline_style(bgr_img: np.ndarray, mask_u8: np.ndarray) -> tuple[tuple[int, int, int], int]:
    """Use crisp 1px lines for normal cells; 2px only for thick lignified (red/crimson) walls."""
    ring_outer = cv2.dilate(mask_u8, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    ring_inner = cv2.erode(mask_u8, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)))
    ring_pixels = bgr_img[(ring_outer > 0) & (ring_inner == 0)]
    if len(ring_pixels) == 0:
        return (55, 55, 62), 1

    med_bgr = np.median(ring_pixels, axis=0).astype(np.uint8).reshape(1, 1, 3)
    hsv = cv2.cvtColor(med_bgr, cv2.COLOR_BGR2HSV)[0, 0]
    rh, rs, rv = int(hsv[0]), int(hsv[1]), int(hsv[2])

    area_px = int((mask_u8 > 0).sum())
    is_lignified_red = (rh <= 15 or rh >= 165) and rs > 80 and rv < 185 and area_px > 900
    if is_lignified_red:
        dark_hsv = np.array([[[rh, min(255, int(rs * 1.1)), max(50, int(rv * 0.65))]]], dtype=np.uint8)
        dark_bgr = cv2.cvtColor(dark_hsv, cv2.COLOR_HSV2BGR)[0, 0]
        return (int(dark_bgr[0]), int(dark_bgr[1]), int(dark_bgr[2])), 2
    return (55, 55, 62), 1


def _is_valid_biological_mask(
    mask_bool: np.ndarray, total_area: float, tissue_mask: np.ndarray
) -> tuple[bool, float]:
    """Filter out margin boxes, huge background blobs, and tiny noise specks."""
    area = float(mask_bool.sum())
    ratio = area / total_area
    if not (0.0005 <= ratio <= 0.35):
        return False, area

    # Reject masks that mostly cover blank white/black stitched-mosaic margins.
    in_tissue = float((mask_bool & tissue_mask).sum()) / area
    if in_tissue < 0.75:
        return False, area

    ys, xs = np.where(mask_bool)
    bw = float(xs.max() - xs.min() + 1)
    bh = float(ys.max() - ys.min() + 1)
    aspect = max(bw / max(bh, 1.0), bh / max(bw, 1.0))
    if aspect > 8.0 and (ys.min() <= 3 or xs.min() <= 3 or ys.max() >= mask_bool.shape[0] - 4):
        return False, area
    return True, area


def generate_diagrams_from_bytes(raw_bytes: bytes) -> dict:
    """Generate clean, 1:1 pixel-aligned Pencil Sketch and Textbook Color diagrams."""
    t0 = time.time()

    with Image.open(io.BytesIO(raw_bytes)) as pil_img:
        pil_img = pil_img.convert("RGB")
        pil_img.thumbnail((MAX_IMAGE_EDGE, MAX_IMAGE_EDGE), Image.Resampling.LANCZOS)
        rgb_np = np.array(pil_img)

    bgr_np = cv2.cvtColor(rgb_np, cv2.COLOR_RGB2BGR)
    h, w = bgr_np.shape[:2]
    total_area = float(h * w)
    grey = cv2.cvtColor(bgr_np, cv2.COLOR_BGR2GRAY)
    tissue_mask = (grey > 28) & (grey < 252)

    # 1. Run SAM 2.1 Tiny with low-VRAM batching (points_per_batch=16)
    sam_pil = Image.fromarray(cv2.cvtColor(bgr_np, cv2.COLOR_BGR2RGB))
    generator = get_mask_generator()
    with torch.inference_mode():
        outputs = generator(
            sam_pil,
            points_per_batch=16,
            pred_iou_thresh=0.72,
            stability_score_thresh=0.78,
        )

    if torch.cuda.is_available():
        torch.cuda.empty_cache()

    valid_masks = []
    for m in outputs.get("masks", []):
        mask_bool = np.asarray(m, dtype=bool)
        ok, area = _is_valid_biological_mask(mask_bool, total_area, tissue_mask)
        if ok:
            valid_masks.append((area, mask_bool))

    # Deduplicate nearly identical overlapping masks so each cell is drawn once.
    valid_masks.sort(key=lambda item: item[0], reverse=True)
    kept_masks = []
    occupied = np.zeros((h, w), dtype=bool)
    for area, mb in valid_masks:
        overlap = float((mb & occupied).sum()) / area
        # Keep if it's mostly new territory OR a much smaller inner structure (e.g. nucleus/lumen).
        if overlap < 0.72 or area < 0.012 * total_area:
            kept_masks.append((area, mb))
            occupied |= mb

    # 2. If any significant tissue area wasn't segmented by SAM 2, fill cleanly with Watershed.
    uncovered_tissue = (~occupied) & tissue_mask
    if uncovered_tissue.mean() > 0.12:
        l_eq = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8)).apply(grey)
        sm = cv2.GaussianBlur(l_eq, (5, 5), 1.0)
        bg_sm = cv2.GaussianBlur(sm, (31, 31), 0)
        wall_prob = cv2.subtract(bg_sm, sm)
        cell_interior = (wall_prob < max(6.0, float(np.percentile(wall_prob, 72)))).astype(np.uint8)
        dist = cv2.distanceTransform(cell_interior, cv2.DIST_L2, 5)
        seed_mask = (dist > max(4.0, dist.max() * 0.16)) & uncovered_tissue
        num_seeds, markers = cv2.connectedComponents(seed_mask.astype(np.uint8))
        if num_seeds > 1:
            ws_labels = watershed(wall_prob, markers=markers, mask=uncovered_tissue)
            for lbl in range(1, num_seeds):
                mb = ws_labels == lbl
                area = float(mb.sum())
                if 0.0006 * total_area <= area <= 0.12 * total_area:
                    kept_masks.append((area, mb))
            kept_masks.sort(key=lambda item: item[0], reverse=True)

    # 3. Render pure white paper canvases — ONE clean contour per cell, zero extra squiggles.
    sketch_canvas = np.full((h, w, 3), 255, dtype=np.uint8)
    color_canvas = np.full((h, w, 3), 255, dtype=np.uint8)
    morph_kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))

    drawn_regions = 0
    for area, mask_bool in kept_masks:
        mask_u8 = mask_bool.astype(np.uint8) * 255
        mask_u8 = cv2.morphologyEx(mask_u8, cv2.MORPH_CLOSE, morph_kernel)
        # Gentle blur + threshold rounds out jagged pixel steps before contour extraction.
        mask_u8 = (cv2.GaussianBlur(mask_u8, (5, 5), 1.0) > 127).astype(np.uint8) * 255
        contours, _ = cv2.findContours(mask_u8, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        if not contours:
            continue

        smooth_contours = []
        for cnt in contours:
            peri = cv2.arcLength(cnt, True)
            if peri < 18:
                continue
            smooth_contours.append(cv2.approxPolyDP(cnt, 0.002 * peri, True))
        if not smooth_contours:
            continue

        drawn_regions += 1
        pastel_bgr, orig_v = _stain_to_pastel_bgr(bgr_np[mask_bool])
        outline_bgr, line_thickness = _ring_outline_style(bgr_np, mask_u8)

        cv2.drawContours(color_canvas, smooth_contours, -1, pastel_bgr, thickness=cv2.FILLED)
        cv2.drawContours(
            color_canvas,
            smooth_contours,
            -1,
            outline_bgr,
            thickness=line_thickness,
            lineType=cv2.LINE_AA,
        )

        # Pure white fill on Pencil Sketch (light shading only for small dark nuclei).
        fill_sketch = (228, 228, 232) if (orig_v < 115 and area < 0.01 * total_area) else (255, 255, 255)
        cv2.drawContours(sketch_canvas, smooth_contours, -1, fill_sketch, thickness=cv2.FILLED)
        cv2.drawContours(
            sketch_canvas,
            smooth_contours,
            -1,
            (55, 55, 62),
            thickness=line_thickness,
            lineType=cv2.LINE_AA,
        )

    return {
        "real_data_url": _to_data_url(bgr_np, ".jpg"),
        "sketch_data_url": _to_data_url(sketch_canvas, ".png"),
        "color_data_url": _to_data_url(color_canvas, ".png"),
        "region_count": drawn_regions,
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
