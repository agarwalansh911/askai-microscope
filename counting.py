import base64, threading
import cv2, numpy as np
from scipy import ndimage as ndi
from skimage.feature import peak_local_max
from skimage.segmentation import watershed, find_boundaries

_model = None
_lock = threading.Lock()

def get_cellpose():
    global _model
    if _model is None:
        from cellpose import models
        _model = models.CellposeModel(gpu=True)   # default model: cpsam
    return _model

def segment_cellpose(bgr, cellprob=0.0, flow=0.4):
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
    masks, _, _ = get_cellpose().eval(rgb, flow_threshold=flow,
                                      cellprob_threshold=cellprob)
    return masks.astype(np.int32)

def segment_classic(bgr, min_dist=6):
    # walls are strongly saturated blue; the cell interiors are pale
    s = cv2.GaussianBlur(cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)[..., 1], (5, 5), 0)
    t, _ = cv2.threshold(s, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    lumen = (s < t).astype(np.uint8)
    lumen = cv2.morphologyEx(lumen, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    dist = ndi.distance_transform_edt(lumen)
    peaks = peak_local_max(dist, min_distance=min_dist, threshold_abs=3,
                           labels=lumen)
    markers = np.zeros(lumen.shape, np.int32)
    markers[tuple(peaks.T)] = np.arange(1, len(peaks) + 1)
    return watershed(-dist, markers, mask=lumen.astype(bool)).astype(np.int32)

def count_cells(bgr, method="cellpose", min_area=80, exclude_edges=True,
                um_per_px=None, max_side=1400, cellprob=0.0):
    h0, w0 = bgr.shape[:2]
    scale = min(1.0, max_side / max(h0, w0))
    if scale < 1.0:
        bgr = cv2.resize(bgr, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
    h, w = bgr.shape[:2]

    # ignore black stitching borders
    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    valid = cv2.erode((gray > 12).astype(np.uint8), np.ones((9, 9), np.uint8)).astype(bool)

    with _lock:   # one segmentation at a time (memory safety)
        masks = (segment_cellpose(bgr, cellprob) if method == "cellpose"
                 else segment_classic(bgr))

    # filter the labels
    areas, keep = [], np.zeros(masks.max() + 1, bool)
    for lab in range(1, masks.max() + 1):
        m = masks == lab
        a = int(m.sum())
        if a < min_area * scale * scale:            continue
        if valid[m].mean() < 0.95:                   continue  # touches black border
        if exclude_edges:
            ys, xs = np.where(m)
            if ys.min() == 0 or xs.min() == 0 or ys.max() == h-1 or xs.max() == w-1:
                continue
        keep[lab] = True
        areas.append(a / (scale * scale))           # area in original pixels
    final = np.where(keep[masks], masks, 0)

    areas = np.array(areas) if areas else np.array([0.0])
    conv = (um_per_px ** 2) if um_per_px else 1.0
    unit = "µm²" if um_per_px else "px²"

    overlay = bgr.copy()
    overlay[find_boundaries(final)] = (0, 0, 255)
    ok, buf = cv2.imencode(".jpg", overlay, [cv2.IMWRITE_JPEG_QUALITY, 88])
    return {
        "method": method,
        "count": int(keep.sum()),
        "mean_area": round(float(areas.mean() * conv), 1),
        "median_area": round(float(np.median(areas) * conv), 1),
        "min_area": round(float(areas.min() * conv), 1),
        "max_area": round(float(areas.max() * conv), 1),
        "area_unit": unit,
        "overlay_b64": base64.b64encode(buf).decode(),
        "note": "Counts exclude cells touching the image edge or black borders."
                if exclude_edges else "",
    }
