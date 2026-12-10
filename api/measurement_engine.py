"""SAM 2.1 point-prompt cell measurement and physical lens calibration engine."""

import io
import json
import math
import os
import sys
import threading
from pathlib import Path
from typing import Optional

import cv2
import numpy as np
import torch
from PIL import Image
from transformers import Sam2Model, Sam2Processor

SAM2_MODEL_ID = os.environ.get("ASKAI_SAM2_MODEL", "facebook/sam2.1-hiera-tiny")


def _default_calibration_path() -> Path:
    env_path = os.environ.get("ASKAI_CALIBRATION_PATH", "").strip()
    if env_path:
        return Path(env_path)
    data_dir = Path("/data")
    if data_dir.is_dir() and os.access(data_dir, os.W_OK):
        return data_dir / "lens_calibration.json"
    return Path(__file__).resolve().parent / "lens_calibration.json"


CALIBRATION_FILE = _default_calibration_path()

_SAM2_MODEL = None
_SAM2_PROCESSOR = None
_MODEL_LOCK = threading.Lock()


def get_sam2():
    """Load Sam2Model + Sam2Processor once and reuse across clicks."""
    global _SAM2_MODEL, _SAM2_PROCESSOR
    if _SAM2_MODEL is None:
        with _MODEL_LOCK:
            if _SAM2_MODEL is None:
                device = "cuda" if torch.cuda.is_available() else "cpu"
                print(f"Loading {SAM2_MODEL_ID} point-predictor on {device}...")
                _SAM2_PROCESSOR = Sam2Processor.from_pretrained(SAM2_MODEL_ID)
                _SAM2_MODEL = Sam2Model.from_pretrained(SAM2_MODEL_ID).to(device)
                _SAM2_MODEL.eval()
    return _SAM2_MODEL, _SAM2_PROCESSOR


DEFAULT_CALIBRATION = {
    "4x": {"calibrated": False, "um_per_px": None, "ref_width_px": None, "note": "Uncalibrated"},
    "10x": {"calibrated": False, "um_per_px": None, "ref_width_px": None, "note": "Uncalibrated"},
    "40x": {"calibrated": False, "um_per_px": None, "ref_width_px": None, "note": "Uncalibrated"},
    "100x": {"calibrated": False, "um_per_px": None, "ref_width_px": None, "note": "Uncalibrated"},
}


def load_calibration() -> dict:
    if not CALIBRATION_FILE.exists():
        save_calibration(DEFAULT_CALIBRATION)
        return {k: dict(v) for k, v in DEFAULT_CALIBRATION.items()}
    with CALIBRATION_FILE.open("r", encoding="utf-8") as f:
        data = json.load(f)
    for mag, defaults in DEFAULT_CALIBRATION.items():
        data.setdefault(mag, dict(defaults))
    return data


def save_calibration(data: dict) -> None:
    CALIBRATION_FILE.parent.mkdir(parents=True, exist_ok=True)
    with CALIBRATION_FILE.open("w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)


def calibrate_lens_two_points(
    magnification: str,
    nx1: float,
    ny1: float,
    nx2: float,
    ny2: float,
    known_um: float,
    img_width: int,
    img_height: int,
) -> dict:
    """Compute exact physical um/px from two clicked points on a stage micrometer slide."""
    dx = (nx2 - nx1) * img_width
    dy = (ny2 - ny1) * img_height
    pixel_dist = math.hypot(dx, dy)
    if pixel_dist < 5.0:
        raise ValueError("Calibration points are too close together. Click two separated ticks.")
    if known_um <= 0:
        raise ValueError("Known physical distance (um) must be greater than 0.")

    um_per_px = known_um / pixel_dist
    cal = load_calibration()
    cal[magnification] = {
        "calibrated": True,
        "um_per_px": round(um_per_px, 6),
        "ref_width_px": int(img_width),
        "note": f"Calibrated with {known_um} um reference ({pixel_dist:.1f} px at {img_width}px wide)",
    }
    save_calibration(cal)
    return cal[magnification]


def get_effective_um_per_px(magnification: str, current_img_width: int) -> Optional[float]:
    """Return resolution-adjusted um/px for the current image width."""
    cal = load_calibration().get(magnification, {})
    if not cal.get("calibrated") or not cal.get("um_per_px") or not cal.get("ref_width_px"):
        return None
    return float(cal["um_per_px"]) * (float(cal["ref_width_px"]) / float(current_img_width))


def _pick_mask_index(
    masks_3: np.ndarray, iou_scores: np.ndarray, granularity: str, total_area: float
) -> int:
    """Select tight, auto, or broad SAM 2 candidate mask."""
    areas = [float(masks_3[i].sum()) for i in range(masks_3.shape[0])]

    if granularity == "tight":
        return int(np.argmin(areas))
    if granularity == "broad":
        candidates = [i for i, a in enumerate(areas) if a <= 0.50 * total_area]
        return max(candidates, key=lambda i: areas[i]) if candidates else int(np.argmax(iou_scores))

    cell_sized = [i for i, a in enumerate(areas) if 25.0 <= a <= 0.35 * total_area]
    if cell_sized:
        return max(cell_sized, key=lambda i: float(iou_scores[i]))
    return int(np.argmax(iou_scores))


def measure_cell_at_point(
    raw_bytes: bytes,
    nx: float,
    ny: float,
    magnification: str = "40x",
    granularity: str = "auto",
) -> dict:
    """Segment the cell at (nx, ny) with SAM 2.1 and compute actual length, width, area, and caliper."""
    with Image.open(io.BytesIO(raw_bytes)) as pil_img:
        pil_img = pil_img.convert("RGB")
        orig_w, orig_h = pil_img.size

    px = float(np.clip(nx, 0.0, 1.0) * orig_w)
    py = float(np.clip(ny, 0.0, 1.0) * orig_h)

    model, processor = get_sam2()
    device = next(model.parameters()).device

    inputs = processor(
        images=pil_img,
        input_points=[[[[px, py]]]],
        input_labels=[[[1]]],
        return_tensors="pt",
    ).to(device)

    with torch.inference_mode():
        outputs = model(**inputs)

    post_masks = processor.post_process_masks(
        outputs.pred_masks.cpu(),
        inputs["original_sizes"],
    )[0]

    masks_3 = (post_masks[0].numpy() > 0).astype(np.uint8)
    iou_scores = outputs.iou_scores.cpu().numpy()[0, 0]

    if torch.cuda.is_available():
        torch.cuda.empty_cache()

    best_idx = _pick_mask_index(masks_3, iou_scores, granularity, float(orig_w * orig_h))
    mask_u8 = masks_3[best_idx] * 255

    contours, _ = cv2.findContours(mask_u8, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    if not contours:
        raise ValueError("No cell boundary detected at that click location.")

    clicked_contour = None
    for cnt in contours:
        if cv2.pointPolygonTest(cnt, (px, py), False) >= 0:
            clicked_contour = cnt
            break
    if clicked_contour is None:
        clicked_contour = max(contours, key=cv2.contourArea)

    single_mask = np.zeros_like(mask_u8)
    cv2.drawContours(single_mask, [clicked_contour], -1, 255, thickness=cv2.FILLED)

    area_px = float(np.count_nonzero(single_mask))
    if area_px < 10.0:
        raise ValueError("Selected region is too tiny to measure reliably. Try clicking the cell center.")

    perimeter_px = float(cv2.arcLength(clicked_contour, True))

    # Actual length (major axis) and width (minor axis) from tight rotated bounding box.
    rect = cv2.minAreaRect(clicked_contour)
    (cx, cy), (rw, rh), _ = rect
    length_px = float(max(rw, rh))
    width_px = float(min(rw, rh))

    box_pts = cv2.boxPoints(rect)
    edge01 = math.hypot(box_pts[1][0] - box_pts[0][0], box_pts[1][1] - box_pts[0][1])
    edge12 = math.hypot(box_pts[2][0] - box_pts[1][0], box_pts[2][1] - box_pts[1][1])
    if edge01 >= edge12:
        p1 = (box_pts[0] + box_pts[3]) / 2.0
        p2 = (box_pts[1] + box_pts[2]) / 2.0
    else:
        p1 = (box_pts[0] + box_pts[1]) / 2.0
        p2 = (box_pts[2] + box_pts[3]) / 2.0

    approx = cv2.approxPolyDP(clicked_contour, 0.005 * perimeter_px, True)
    contour_norm = [
        [round(float(pt[0][0]) / orig_w, 5), round(float(pt[0][1]) / orig_h, 5)]
        for pt in approx
    ]

    um_per_px = get_effective_um_per_px(magnification, orig_w)
    calibrated = um_per_px is not None

    return {
        "calibrated": calibrated,
        "magnification": magnification,
        "um_per_px": round(um_per_px, 6) if calibrated else None,
        "image_size": [orig_w, orig_h],
        "mask_index": best_idx,
        "iou_score": round(float(iou_scores[best_idx]), 3),
        "pixels": {
            "length_px": round(length_px, 2),
            "width_px": round(width_px, 2),
            "area_px": round(area_px, 1),
            "perimeter_px": round(perimeter_px, 2),
        },
        "micrometers": (
            {
                "length_um": round(length_px * um_per_px, 2),
                "width_um": round(width_px * um_per_px, 2),
                "area_um2": round(area_px * (um_per_px ** 2), 2),
                "perimeter_um": round(perimeter_px * um_per_px, 2),
            }
            if calibrated
            else None
        ),
        "centroid_norm": [round(cx / orig_w, 5), round(cy / orig_h, 5)],
        "caliper_norm": [
            [round(float(p1[0]) / orig_w, 5), round(float(p1[1]) / orig_h, 5)],
            [round(float(p2[0]) / orig_w, 5), round(float(p2[1]) / orig_h, 5)],
        ],
        "contour_norm": contour_norm,
    }


if __name__ == "__main__":
    if len(sys.argv) < 6:
        print("Usage: python measurement_engine.py <slide.jpg> <nx1> <ny1> <nx2> <ny2> [mag]")
        sys.exit(1)

    img_path = Path(sys.argv[1])
    nx1, ny1 = float(sys.argv[2]), float(sys.argv[3])
    nx2, ny2 = float(sys.argv[4]), float(sys.argv[5])
    mag = sys.argv[6] if len(sys.argv) > 6 else "40x"

    raw = img_path.read_bytes()
    cell_a = measure_cell_at_point(raw, nx1, ny1, magnification=mag, granularity="auto")
    cell_b = measure_cell_at_point(raw, nx2, ny2, magnification=mag, granularity="tight")

    la = cell_a["pixels"]["length_px"]
    lb = cell_b["pixels"]["length_px"]
    aa = cell_a["pixels"]["area_px"]
    ab = cell_b["pixels"]["area_px"]

    print("\n=== CELL A ===")
    print("Pixels:", cell_a["pixels"])
    print("Micrometers:", cell_a["micrometers"] or "UNCALIBRATED")

    print("\n=== CELL B ===")
    print("Pixels:", cell_b["pixels"])
    print("Micrometers:", cell_b["micrometers"] or "UNCALIBRATED")

    print("\n=== EXACT RATIO ===")
    print(f"Length Ratio (A / B): {la / lb:.2f}x")
    print(f"Area Ratio   (A / B): {aa / ab:.2f}x")
