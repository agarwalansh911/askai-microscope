"""Incremental landmark registration shared by the live and gallery Histo Scan mosaics."""

import argparse
from functools import lru_cache
import json
import math
import os
from pathlib import Path
import re
import sys
from tempfile import TemporaryDirectory
import threading
import time

import cv2
import numpy as np
from PIL import Image
from scipy.sparse import coo_matrix, eye, vstack
from scipy.sparse.csgraph import connected_components
from scipy.sparse.linalg import lsqr
from scipy.spatial import cKDTree


def read_fields(stream):
    """Read only committed capture records, leaving an incomplete last line for later."""
    while True:
        offset = stream.tell()
        line = stream.readline()
        if not line.endswith(b"\n"):
            stream.seek(offset)
            return
        record = json.loads(line)
        name = record["image_file"]
        if name is not None:
            if not re.fullmatch(r"img_-?\d+_-?\d+_-?\d+\.jpeg", name):
                raise ValueError(f"Unexpected tile filename {name!r}")
            yield record


def tile_geometry(path):
    with Image.open(path) as image:
        metadata = json.loads(image.getexif().get_ifd(34665)[37510])
        csm = metadata["camera_stage_mapping"]
        # The calibration maps (row, column) at its own resolution to (stage X, Y).
        scale = np.array(image.size[::-1]) / csm["image_resolution"]
        stage_to_rc = np.linalg.inv(csm["image_to_stage_displacement_matrix"]) * scale
        return np.array(image.size), stage_to_rc[:, ::-1]


@lru_cache(maxsize=12)
def features(path):
    image = cv2.imread(str(path), cv2.IMREAD_REDUCED_GRAYSCALE_2)
    if image is None:
        raise OSError(f"Could not read tile {path}")
    height, width = image.shape
    ratio = min(1.0, 800 / max(width, height))
    if ratio < 1:
        image = cv2.resize(
            image, None, fx=ratio, fy=ratio, interpolation=cv2.INTER_AREA
        )
    detector = cv2.SIFT_create(nfeatures=1200, contrastThreshold=0.015)
    points, descriptors = detector.detectAndCompute(image, None)
    scale = 2 * np.array([width, height]) / image.shape[::-1]
    return np.array([p.pt for p in points]).reshape(-1, 2) * scale, descriptors


def landmarks(first, second, predicted, size):
    """Accept distinctive, spatially distributed matches with a near-rigid transform."""
    a, ad = features(first)
    b, bd = features(second)
    if min(len(a), len(b)) < 12:
        return None
    matches = cv2.BFMatcher().knnMatch(ad, bd, k=2)
    good = [m for m, n in matches if m.distance < 0.72 * n.distance]
    if len(good) < 12:
        return None
    pa = a[[m.queryIdx for m in good]]
    pb = b[[m.trainIdx for m in good]]
    matrix, mask = cv2.estimateAffinePartial2D(
        pb, pa, method=cv2.RANSAC, ransacReprojThreshold=4
    )
    if matrix is None or np.linalg.norm(matrix[:, :2] - np.eye(2)) > 0.06:
        return None
    keep = mask.ravel().astype(bool)
    pa, pb = pa[keep], pb[keep]
    _, distinct = np.unique(np.floor(pa / 16), axis=0, return_index=True)
    pa, pb = pa[distinct], pb[distinct]
    if len(pa) < 12 or np.max(np.ptp(pa, axis=0) / size) < 0.16:
        return None
    delta = np.median(pa - pb, axis=0)
    # Weak matches need corroboration by the stage. Strong image evidence can
    # recover row reversals where the stage has taken up mechanical backlash.
    if np.any(abs(delta - predicted) > 0.2 * size):
        if len(pa) < 30 or keep.mean() < 0.65 or np.any(abs(delta - predicted) > size):
            return None
    # Limit the weight and memory of highly textured overlaps.
    sample = np.linspace(0, len(pa) - 1, min(40, len(pa)), dtype=int)
    return pa[sample], pb[sample]


@lru_cache(maxsize=12)
def overlap_preview(path):
    return cv2.imread(str(path), cv2.IMREAD_REDUCED_GRAYSCALE_4)


def overlap_landmarks(first, second, predicted, size):
    """Recover a blurry seam when several distinct patches agree on its shift."""
    a, b = overlap_preview(first), overlap_preview(second)
    if a is None or b is None or a.shape != b.shape:
        return None
    bounds = np.array(a.shape[::-1])
    ratio = bounds / size
    shift = predicted * ratio
    half = max(7, int(min(bounds) * 0.055))
    radius = max(5, int(min(bounds) * 0.18))
    low = np.maximum(half, np.ceil(half - shift)).astype(int)
    high = np.minimum(bounds - half - 1, bounds - half - 1 - shift).astype(int)
    if np.any(high <= low):
        return None
    points, matches = [], []
    for y in np.unique(np.linspace(low[1], high[1], 4, dtype=int)):
        for x in np.unique(np.linspace(low[0], high[0], 4, dtype=int)):
            patch = b[y-half:y+half+1, x-half:x+half+1]
            if patch.std() < 5:
                continue
            expected = np.rint([x, y] + shift).astype(int)
            x0, y0 = np.maximum(0, expected - radius - half)
            x1, y1 = np.minimum(bounds, expected + radius + half + 1)
            search = a[y0:y1, x0:x1]
            if any(s < p + 4 for s, p in zip(search.shape, patch.shape)):
                continue
            scores = cv2.matchTemplate(search, patch, cv2.TM_CCOEFF_NORMED)
            _, peak, _, (px, py) = cv2.minMaxLoc(scores)
            scores[max(0, py-4):py+5, max(0, px-4):px+5] = -1
            if peak < 0.72 or peak - scores.max() < 0.06:
                continue
            points.append((x, y))
            matches.append((x0 + px + half, y0 + py + half))
    if len(points) < 5:
        return None
    points, matches = np.array(points), np.array(matches)
    shifts = matches - points
    distances = np.linalg.norm(shifts[:, None] - shifts, axis=2)
    consensus = (distances <= 2).sum(axis=1)
    keep = distances[consensus.argmax()] <= 2
    if keep.sum() < max(5, 0.7 * len(points)):
        return None
    if np.max(np.ptp(points[keep], axis=0) / bounds) < 0.18:
        return None
    return matches[keep] / ratio, points[keep] / ratio


class Registration:
    def __init__(self, folder):
        self.folder = folder
        self.names = []
        self.priors = []
        self.cells = {}
        self.edges = []
        self.size = self.mapping = None

    def add(self, field):
        name = field["image_file"]
        cell = field["gx"], field["gy"]
        if cell in self.cells:
            raise ValueError(f"Duplicate grid cell {cell} in the capture log")
        if self.mapping is None:
            self.size, self.mapping = tile_geometry(self.folder / name)
        xy = np.array([field["x_step"], field["y_step"]]) @ self.mapping
        j = len(self.names)
        if field["is_tissue"]:
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    i = self.cells.get((cell[0] + dx, cell[1] + dy))
                    if i is None or i < 0:
                        continue
                    pair = landmarks(
                        self.folder / self.names[i],
                        self.folder / name,
                        xy - self.priors[i],
                        self.size,
                    )
                    if pair is None and abs(dx) + abs(dy) == 1:
                        pair = overlap_landmarks(
                            self.folder / self.names[i], self.folder / name,
                            xy - self.priors[i], self.size,
                        )
                    if pair is not None:
                        self.edges.append((i, j, *pair))
        self.cells[cell] = j if field["is_tissue"] else -1
        self.names.append(name)
        self.priors.append(xy)

    def solve(self):
        """Fit translations and small rotations/scales together, anchored to the stage."""
        n = len(self.names)
        priors = np.array(self.priors)
        centre = self.size / 2
        norm = max(self.size)
        rows, cols, values, rhs = [], [], [], []
        for i, j, a, b in self.edges:
            train = np.arange(len(a)) % 5 != 0
            a, b = a[train], b[train]
            count = len(a)
            r = len(rhs) + 2 * np.arange(count)
            for idx, points, sign in ((i, a, 1), (j, b, -1)):
                u, v = ((points - centre) / norm).T
                for dr, dc, value in (
                    (0, 0, 1),
                    (1, 1, 1),
                    (0, 2, u),
                    (0, 3, -v),
                    (1, 2, v),
                    (1, 3, u),
                ):
                    rows.extend(r + dr)
                    cols.extend([4 * idx + dc] * count)
                    values.extend(np.broadcast_to(sign * value, count))
            rhs.extend((priors[j] - priors[i] + b - a).ravel())
        fit = np.zeros((n, 4))
        if rhs:
            system = coo_matrix((values, (rows, cols)), shape=(len(rhs), 4 * n)).tocsr()
            # A light per-field prior fixes the origin of each disconnected island.
            weights = np.tile([0.01, 0.01, 0.6, 0.6], n)
            system = vstack((system, eye(4 * n).multiply(weights))).tocsr()
            fit = lsqr(system, np.r_[rhs, np.zeros(4 * n)], atol=1e-9, btol=1e-9)[
                0
            ].reshape(n, 4)
        adjacency = coo_matrix(
            (
                [1] * len(self.edges),
                ([e[0] for e in self.edges], [e[1] for e in self.edges]),
            ),
            shape=(n, n),
        ).tocsr()
        groups, labels = connected_components(adjacency, directed=False)
        placements = []
        for idx, (dx, dy, a, b) in enumerate(fit):
            linear = np.eye(2) + np.array([[a, -b], [b, a]]) / norm
            offset = priors[idx] + [dx, dy] + centre - linear @ centre
            matrix = np.column_stack((linear, offset))
            placements.append(
                dict(
                    file=self.names[idx],
                    x=offset[0],
                    y=offset[1],
                    component=int(labels[idx]),
                    source_to_mosaic=matrix.tolist(),
                )
            )
        seams = []
        residuals = []
        for i, j, a, b in self.edges:
            left = np.array(placements[i]["source_to_mosaic"])
            right = np.array(placements[j]["source_to_mosaic"])
            a, b = a[::5], b[::5]
            error = np.linalg.norm(
                a @ left[:, :2].T + left[:, 2] - b @ right[:, :2].T - right[:, 2],
                axis=1,
            )
            residuals.extend(error)
            seams.append(
                dict(
                    files=[self.names[i], self.names[j]],
                    landmarks=len(a),
                    p90_px=round(float(np.percentile(error, 90)), 2),
                )
            )
        validation = dict(
            after_p90_px=float(np.percentile(residuals, 90)) if residuals else None,
            overlaps=seams,
            needs_review=groups > 1 or any(pair["p90_px"] > 3 for pair in seams),
        )
        return dict(
            histo_registration=2,
            size=self.size.tolist(),
            components=int(groups),
            matched_pairs=len(self.edges),
            tiles=n,
            placements=placements,
            seam_validation=validation,
        )


class Mosaic:
    def __init__(self, folder, report, limit):
        self.folder = folder
        self.names = [p["file"] for p in report["placements"]]
        self.matrices = np.array([p["source_to_mosaic"] for p in report["placements"]])
        w, h = self.size = np.array(report["size"])
        corners = np.array([[0, 0, 1], [w, 0, 1], [0, h, 1], [w, h, 1]])
        boxes = corners @ self.matrices.transpose(0, 2, 1)
        start = np.floor(boxes.min(axis=(0, 1)))
        span = np.ceil(boxes.max(axis=(0, 1))) - start
        self.scale = min(1.0, limit / max(span))
        self.width, self.height = np.maximum(1, np.ceil(span * self.scale).astype(int))
        self.matrices[:, :, 2] -= start
        self.matrices *= self.scale
        boxes = (boxes - start) * self.scale
        self.lo, self.hi = boxes.min(axis=1), boxes.max(axis=1)
        centres = (self.lo + self.hi) / 2
        self.tree = cKDTree(centres)
        self.radius = np.max(np.linalg.norm(self.hi - centres, axis=1))
        self.reduce = next(r for r in (8, 4, 2, 1) if self.scale * r <= 1 or r == 1)
        # Cache a few source images per renderer, independent of slide size.
        self.load = lru_cache(maxsize=8)(self._load)

    def _load(self, idx):
        flags = {
            1: cv2.IMREAD_COLOR,
            2: cv2.IMREAD_REDUCED_COLOR_2,
            4: cv2.IMREAD_REDUCED_COLOR_4,
            8: cv2.IMREAD_REDUCED_COLOR_8,
        }
        image = cv2.imread(str(self.folder / self.names[idx]), flags[self.reduce])
        if image is None:
            raise OSError(f"Could not read {self.names[idx]}")
        low = cv2.GaussianBlur(image, (0, 0), max(1.0, 5.0 / self.reduce))
        return image, low

    def block(self, x, y, w, h):
        # Feather illumination across the overlap. Use a single source for fine
        # detail so small registration residuals do not blur cell boundaries.
        base = np.zeros((h, w, 3), np.float32)
        total = np.zeros((h, w), np.float32)
        detail = np.zeros((h, w, 3), np.int16)
        best = np.zeros((h, w), np.float32)
        near = self.tree.query_ball_point(
            [x + w / 2, y + h / 2], self.radius + math.hypot(w, h) / 2
        )
        for idx in sorted(near):
            lo = np.maximum([x, y], np.floor(self.lo[idx]).astype(int))
            hi = np.minimum([x + w, y + h], np.ceil(self.hi[idx]).astype(int))
            bw, bh = hi - lo
            if min(bw, bh) <= 0:
                continue
            mat = self.matrices[idx].copy()
            mat[:, 2] -= lo
            inv = cv2.invertAffineTransform(mat)
            yy = np.arange(bh, dtype=np.float32)[:, None]
            xx = np.arange(bw, dtype=np.float32)
            sx = inv[0, 0] * xx + inv[0, 1] * yy + inv[0, 2]
            sy = inv[1, 0] * xx + inv[1, 1] * yy + inv[1, 2]
            sw, sh = self.size
            weight = np.minimum(
                np.minimum(sx, sw - 1 - sx) / sw, np.minimum(sy, sh - 1 - sy) / sh
            )
            left, top = lo - [x, y]
            roi = np.s_[top : top + bh, left : left + bw]
            inside = weight >= 0
            if not inside.any():
                continue
            weight = np.where(inside, np.maximum(weight, 0.001) ** 3, 0).astype(np.float32)
            src, low = self.load(idx)
            mat[:, :2] *= self.size / src.shape[1::-1]
            dims = (int(bw), int(bh))
            smooth = cv2.warpAffine(low, mat, dims, borderMode=cv2.BORDER_REPLICATE)
            base[roi] += smooth * weight[:, :, None]
            total[roi] += weight
            take = weight > best[roi]
            if take.any():
                sharp = cv2.warpAffine(src, mat, dims, borderMode=cv2.BORDER_REPLICATE)
                detail[roi][take] = sharp[take].astype(np.int16) - smooth[take]
                best[roi][take] = weight[take]
        base /= np.maximum(total[:, :, None], 1e-12)
        base += detail
        base[total == 0] = 255
        return np.clip(np.rint(base), 0, 255).astype(np.uint8)


def preview(folder, report):
    mosaic = Mosaic(folder, report, 1000)
    image = mosaic.block(0, 0, mosaic.width, mosaic.height)
    with TemporaryDirectory(dir=folder.parent) as tmp:
        path = Path(tmp)
        if not cv2.imwrite(str(path / "preview.jpg"), image):
            raise OSError("Could not write preview")
        (path / "registration.json").write_text(json.dumps(report))
        for name in ("registration.json", "preview.jpg"):
            os.replace(path / name, folder / name)


def final(folder, report, tiff):
    import pyvips
    from openflexure_stitching.loading.image import OFSImage
    from openflexure_stitching.stitching.vips_stitch import (
        convert_jpeg_to_pyramidal_image,
    )

    mosaic = Mosaic(folder, report, 65000)
    with TemporaryDirectory(dir=folder.parent) as tmp:
        path = Path(tmp)
        blocks = []
        block_size = 1024
        for y in range(0, mosaic.height, block_size):
            for x in range(0, mosaic.width, block_size):
                w, h = (
                    min(block_size, mosaic.width - x),
                    min(block_size, mosaic.height - y),
                )
                block = path / f"{x}_{y}.png"
                if not cv2.imwrite(
                    str(block),
                    mosaic.block(x, y, w, h),
                    [cv2.IMWRITE_PNG_COMPRESSION, 1],
                ):
                    raise OSError("Could not write mosaic block")
                blocks.append(
                    pyvips.Image.new_from_file(str(block), access="sequential")
                )
        out = path / "output"
        out.mkdir()
        jpg = out / (folder.parent.name + "_stitched.jpg")
        joined = pyvips.Image.arrayjoin(
            blocks,
            across=math.ceil(mosaic.width / block_size),
            halign="low",
            valign="low",
        )
        joined.crop(0, 0, int(mosaic.width), int(mosaic.height)).jpegsave(
            str(jpg), Q=95
        )
        tile = OFSImage(str(folder / mosaic.names[0]))
        pixel = tile.pixel_size_um
        convert_jpeg_to_pyramidal_image(
            str(jpg), True, tiff, pixel / mosaic.scale if pixel else None
        )
        pyvips.Image.thumbnail(str(jpg), 256).jpegsave(
            str(out / "stitched_thumbnail.jpg")
        )
        previous = path / "previous"
        previous.mkdir()
        published = []
        try:
            for src in sorted(out.iterdir(), key=lambda p: p.suffix == ".dzi"):
                dest = folder / src.name
                if dest.exists():
                    os.replace(dest, previous / dest.name)
                os.replace(src, dest)
                published.append(dest)
        except BaseException:
            for dest in reversed(published):
                os.replace(dest, out / dest.name)
            for old in previous.iterdir():
                os.replace(old, folder / old.name)
            raise


def run(folder, follow=False, tiff=False):
    cv2.setNumThreads(1)
    registration = Registration(folder)
    done = threading.Event()
    if follow:

        def wait_for_close():
            sys.stdin.buffer.read()
            done.set()

        threading.Thread(target=wait_for_close, daemon=True).start()
    with (folder / "scan_log.jsonl").open("rb") as stream:
        if not follow:
            records = list(read_fields(stream))
            if {r["image_file"] for r in records} != {
                p.name for p in folder.glob("img_*.jpeg")
            }:
                raise ValueError(
                    "Capture log and saved tiles differ. Check the scan before stitching."
                )
            # Captures are immutable during acquisition. For a later gallery re-stitch
            # recompute if a tile has been replaced or the list changed.
            cache = folder / "registration.json"
            if cache.exists():
                try:
                    report = json.loads(cache.read_text())
                except (OSError, ValueError):
                    report = {}
                cache_time = cache.stat().st_mtime_ns
                if (
                    report.get("histo_registration") == 2
                    and [r["image_file"] for r in records]
                    == [p["file"] for p in report["placements"]]
                    and all(
                        (folder / r["image_file"]).stat().st_mtime_ns <= cache_time
                        for r in records
                    )
                ):
                    preview(folder, report)
                    final(folder, report, tiff)
                    return
            stream.seek(0)
        while True:
            # On EOF from the parent, drain the last completed capture before exiting.
            closing = done.is_set()
            count = len(registration.names)
            deadline = time.monotonic() + 1.5
            for record in read_fields(stream):
                registration.add(record)
                if follow and not closing and time.monotonic() > deadline:
                    break
            if len(registration.names) > count:
                report = registration.solve()
                preview(folder, report)
            if not follow:
                if not registration.names:
                    raise ValueError("No captured fields to stitch")
                final(folder, report, tiff)
                return
            if closing:
                return
            done.wait(0.4)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("folder", type=Path)
    parser.add_argument("--follow", action="store_true")
    parser.add_argument("--tiff", action="store_true")
    args = parser.parse_args()
    run(args.folder, follow=args.follow, tiff=args.tiff)
