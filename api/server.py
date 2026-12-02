import asyncio, io, json, base64, datetime, threading, time, os, shutil, hashlib
import cv2, numpy as np, requests
from typing import List, Optional
from fastapi import FastAPI, Request, UploadFile, File, Form, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, Response, FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

import ai, counting, config, store

store.init_db()

TOKEN = os.environ["ASKAI_TOKEN"]
if TOKEN in ("", "change-this-secret", "change-me-to-a-long-random-string"):
    raise RuntimeError("ASKAI_TOKEN must be a unique, strong per-device token")
ai_lock = threading.Lock()
frame_lock = threading.Lock()   # OpenFlexure only handles one capture action at a time

# Phase 2 limits: one answer at a time, a short waiting line, bounded uploads.
MAX_UPLOAD_BYTES = int(os.environ.get("ASKAI_MAX_UPLOAD_MB", "8")) * 1024 * 1024
MAX_IMAGE_SIDE = int(os.environ.get("ASKAI_MAX_IMAGE_SIDE", "8000"))
MAX_QUEUED = int(os.environ.get("ASKAI_MAX_QUEUE", "3"))
queue_lock = threading.Lock()
queued = 0


async def acquire_ai_slot():
    """Return (True, 0) after taking ai_lock, or (False, depth) if the line is full."""
    global queued
    with queue_lock:
        if queued >= MAX_QUEUED:
            return False, queued
        queued += 1
    try:
        await asyncio.to_thread(ai_lock.acquire)
        return True, 0
    finally:
        with queue_lock:
            queued -= 1


def free_memory_mb():
    try:
        with open("/proc/meminfo") as fh:
            for line in fh:
                if line.startswith("MemAvailable:"):
                    return int(line.split()[1]) // 1024
    except Exception:
        pass
    return None

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"],
                   allow_methods=["*"], allow_headers=["*"])

def check(tok):
    if tok != TOKEN:
        raise HTTPException(401, "bad token")

def trim_borders(img):
    """Remove the black rectangles left by stitched-mosaic microscope captures."""
    grey = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    ys, xs = np.where(grey > 25)
    if len(xs) < img.shape[0] * img.shape[1] * 0.2:
        return img                      # mostly dark: leave it alone
    return img[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def prep(raw: bytes, max_side: int) -> bytes:
    img = cv2.imdecode(np.frombuffer(raw, np.uint8), cv2.IMREAD_COLOR)
    if img is None:
        raise HTTPException(400, "could not read image")
    img = trim_borders(img)
    h, w = img.shape[:2]
    s = min(1.0, max_side / max(h, w))
    if s < 1.0:
        img = cv2.resize(img, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    return cv2.imencode(".jpg", img, [cv2.IMWRITE_JPEG_QUALITY, 92])[1].tobytes()

def warnings_for(raw: bytes):
    """Only warn about things that are reliably wrong, not about zoom level.

    A Laplacian-variance 'blur' test was removed: a close-up of large, smooth
    structures (e.g. xylem vessels) scores low even when perfectly focused,
    so it produced false 'Image looks blurry' messages on valid slides.
    """
    img = cv2.imdecode(np.frombuffer(raw, np.uint8), cv2.IMREAD_GRAYSCALE)
    w = []
    if min(img.shape[:2]) < 150:
        w.append("Selected area is very small. Draw a bigger box for a better answer.")
    return w

async def limited_read(upload):
    raw = await upload.read()
    if len(raw) > MAX_UPLOAD_BYTES:
        raise HTTPException(413, f"image too large (max {MAX_UPLOAD_BYTES // 1024 // 1024} MB)")
    img = cv2.imdecode(np.frombuffer(raw, np.uint8), cv2.IMREAD_COLOR)
    if img is not None and max(img.shape[:2]) > MAX_IMAGE_SIDE:
        raise HTTPException(413, f"image dimensions too large (max {MAX_IMAGE_SIDE} px)")
    return raw


async def read_inputs(crop, full):
    # Send ONE image only. The embedded microscope UI has no region selection:
    # "crop" and "full" are two captures of the same slide, and sending both
    # makes the model write two separate analyses instead of one.
    raw = await limited_read(full if full is not None else crop)
    warns = warnings_for(raw)
    return [prep(raw, 1400)], warns, raw


def cache_key(raw, question, magnification, sample):
    basis = "|".join([question, magnification, sample, ai.MODEL, ai.PROMPT_VERSION,
                      ai.REFERENCE_CARD_VERSION]).encode()
    return hashlib.sha256(raw + basis).hexdigest()


def answer_versions():
    return {
        "app": os.environ.get("ASKAI_VERSION", "dev"),
        "api": "1.0",
        "model": ai.MODEL,
        "model_hash": ai.model_hash(),
        "prompt": ai.PROMPT_VERSION,
        "reference_card": ai.REFERENCE_CARD_VERSION,
    }

@app.get("/health")
def health():
    return {
        "ollama": ai.ollama_alive(),
        "model": ai.MODEL,
        "model_loaded": ai.model_loaded(),
        "app_version": os.environ.get("ASKAI_VERSION", "dev"),
        "api_version": "1.0",
        "free_memory_mb": free_memory_mb(),
        "free_disk_gb": round(shutil.disk_usage("/").free / 1_000_000_000, 1),
        "queue_waiting": queued,
    }

@app.get("/version")
def version():
    # Clients must check api major: additive fields are safe, removals are not.
    return answer_versions()

@app.post("/admin/delete-data")
def delete_data(x_token: str = Header("")):
    """Privacy control: remove all AI-derived student data from this box."""
    check(x_token)
    store.purge()
    return {"deleted": True}


@app.post("/ask")
async def ask(crop: UploadFile = File(...), full: Optional[UploadFile] = File(None),
              question: str = Form(""), magnification: str = Form(""),
              sample: str = Form(""), count_info: str = Form(""),
              x_token: str = Header("")):
    check(x_token)
    imgs, warns, raw = await read_inputs(crop, full)
    key = cache_key(raw, question, magnification, sample)
    v = answer_versions()
    cached = store.cache_get(key)
    if cached:
        store.record(v["app"], v["api"], v["model"], v["model_hash"], v["prompt"],
                     v["reference_card"], question, 0, warns, cached=1)
        return {"answer": cached, "warnings": warns, "seconds": 0,
                "cached": True, "versions": v}
    info = json.loads(count_info) if count_info else None
    prompt = ai.build_prompt(question, magnification, sample, info, len(imgs))
    t0 = time.time()
    ok, depth = await acquire_ai_slot()
    if not ok:
        raise HTTPException(503, f"AI busy - {depth} requests already waiting. Try again shortly.")
    try:
        # full_answer blocks for 10-90s. Run it in a thread so one /ask cannot
        # freeze the event loop and make every other endpoint appear offline.
        answer = await asyncio.to_thread(ai.full_answer, prompt, imgs)
    except Exception as e:
        raise HTTPException(502, f"AI error: {e}")
    finally:
        ai_lock.release()
    elapsed = round(time.time() - t0, 1)
    store.cache_put(key, answer)
    store.record(v["app"], v["api"], v["model"], v["model_hash"], v["prompt"],
                 v["reference_card"], question, elapsed, warns)
    return {"answer": answer, "warnings": warns, "seconds": elapsed,
            "cached": False, "versions": v}

@app.post("/ask_stream")
async def ask_stream(request: Request, crop: UploadFile = File(...), full: Optional[UploadFile] = File(None),
                     question: str = Form(""), magnification: str = Form(""),
                     sample: str = Form(""), count_info: str = Form(""),
                     x_token: str = Header("")):
    check(x_token)
    imgs, warns, raw = await read_inputs(crop, full)
    key = cache_key(raw, question, magnification, sample)
    v = answer_versions()
    cached = store.cache_get(key)
    info = json.loads(count_info) if count_info else None
    prompt = ai.build_prompt(question, magnification, sample, info, len(imgs))
    t0 = time.time()

    async def gen():
        for w in warns:
            yield "data: " + json.dumps({"text": "⚠ " + w + "\n\n"}) + "\n\n"
        if cached:
            store.record(v["app"], v["api"], v["model"], v["model_hash"], v["prompt"],
                         v["reference_card"], question, 0, warns, cached=1)
            yield "data: " + json.dumps({"text": cached}) + "\n\n"
            yield "data: " + json.dumps({"done": True, "answer": cached,
                                         "cached": True, "versions": v}) + "\n\n"
            return
        if not ai.model_loaded():
            yield "data: " + json.dumps({"text": "AI is warming up - first answer can take 60-90s.\n\n"}) + "\n\n"
        ok, depth = await acquire_ai_slot()
        if not ok:
            yield "data: " + json.dumps({"error": f"AI busy - {depth} requests waiting. Try again shortly."}) + "\n\n"
            yield "data: " + json.dumps({"done": True, "answer": ""}) + "\n\n"
            return
        got, it, acquired = [], None, True   # ai_lock already acquired above
        try:
            it = ai.stream_chunks(prompt, imgs)
            while True:
                if await request.is_disconnected():
                    break
                try:
                    # A dropped browser must not leave ai_lock held forever:
                    # bound the blocking read and let finally release the slot.
                    chunk = await asyncio.wait_for(
                        asyncio.to_thread(next, it, None), timeout=150)
                except asyncio.TimeoutError:
                    yield "data: " + json.dumps({"error": "AI timed out - please retry"}) + "\n\n"
                    break
                if chunk is None:
                    break
                if await request.is_disconnected():
                    break
                got.append(chunk)
                yield "data: " + json.dumps({"text": chunk}) + "\n\n"
        except Exception as e:
            yield "data: " + json.dumps({"error": str(e)}) + "\n\n"
        finally:
            # Always release the AI slot, even if the browser disconnects early.
            if it is not None:
                await asyncio.to_thread(it.close)
            if acquired:
                ai_lock.release()
        answer = "".join(got)
        if answer:
            store.cache_put(key, answer)
        store.record(v["app"], v["api"], v["model"], v["model_hash"], v["prompt"],
                     v["reference_card"], question, round(time.time() - t0, 1), warns,
                     queue_waiting=depth)
        yield "data: " + json.dumps({"done": True, "answer": answer,
                                     "cached": False, "versions": v}) + "\n\n"

    return StreamingResponse(gen(), media_type="text/event-stream")

@app.post("/count")
def count(crop: UploadFile = File(...), method: str = Form("cellpose"),
          min_area: int = Form(80), exclude_edges: bool = Form(True),
          um_per_px: float = Form(0), x_token: str = Header("")):
    check(x_token)
    raw = crop.file.read()
    if len(raw) > MAX_UPLOAD_BYTES:
        raise HTTPException(413, f"image too large (max {MAX_UPLOAD_BYTES // 1024 // 1024} MB)")
    img = cv2.imdecode(np.frombuffer(raw, np.uint8), cv2.IMREAD_COLOR)
    if img is None:
        raise HTTPException(400, "could not read image")
    return counting.count_cells(img, method, min_area, exclude_edges, um_per_px or None)

class Item(BaseModel):
    question: str
    answer: str
    image_b64: Optional[str] = None
    overlay_b64: Optional[str] = None

class Report(BaseModel):
    student_name: str
    class_grade: str
    roll_number: str
    title: str = "Microscope Observation Report"
    items: List[Item]

@app.post("/report")
def report(r: Report, x_token: str = Header("")):
    check(x_token)
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import getSampleStyleSheet
    from reportlab.lib.units import cm
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Image, Table
    from xml.sax.saxutils import escape
    st = getSampleStyleSheet()
    buf = io.BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=A4, topMargin=1.5*cm, bottomMargin=1.5*cm)
    S = [Paragraph(escape(r.title), st["Title"]),
         Table([[f"Name: {r.student_name}", f"Class: {r.class_grade}"],
                [f"Roll no: {r.roll_number}", f"Date: {datetime.date.today()}"]]),
         Spacer(1, 12)]
    for i, it in enumerate(r.items, 1):
        S.append(Paragraph(f"Observation {i}", st["Heading2"]))
        for b64 in (it.image_b64, it.overlay_b64):
            if b64:
                S.append(Image(io.BytesIO(base64.b64decode(b64)), width=8*cm,
                               height=6*cm, kind="proportional"))
        S.append(Paragraph("<b>Question:</b> " + escape(it.question), st["Normal"]))
        for line in it.answer.split("\n"):
            S.append(Paragraph(escape(line) or "&nbsp;", st["Normal"]))
        S.append(Spacer(1, 10))
    S.append(Paragraph("<i>AI-assisted content. Verify with your teacher.</i>", st["Normal"]))
    doc.build(S)
    return Response(buf.getvalue(), media_type="application/pdf",
                    headers={"Content-Disposition": "attachment; filename=report.pdf"})


# ---------------------------------------------------------------------------
# Editable lab-report export (PDF / Word) used by the microscope's Report tab.
# The student edits the sections in the browser; only the finished text is sent.
# ---------------------------------------------------------------------------

class LabReport(BaseModel):
    title: str = "Lab Observation Report"
    student_name: str = ""
    class_grade: str = ""
    roll_number: str = ""
    aim: str = ""
    observation: str = ""
    diagram: str = ""
    conclusion: str = ""
    image_b64: Optional[str] = None
    answers: List[dict] = []


def _report_image(b64):
    if not b64:
        return None
    try:
        raw = base64.b64decode(b64.split(",")[-1])
        # Only embed decodable images; never let a bad payload break the export.
        if cv2.imdecode(np.frombuffer(raw, np.uint8), cv2.IMREAD_COLOR) is None:
            return None
        return raw
    except Exception:
        return None


@app.post("/export/lab_report/pdf")
def export_lab_pdf(r: LabReport, x_token: str = Header("")):
    check(x_token)
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import getSampleStyleSheet
    from reportlab.lib.units import cm
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Image as RLImage, Table
    from xml.sax.saxutils import escape

    st = getSampleStyleSheet()
    buf = io.BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=A4, topMargin=1.5 * cm, bottomMargin=1.5 * cm)
    S = [Paragraph(escape(r.title), st["Title"]),
         Table([[f"Name: {r.student_name}", f"Class: {r.class_grade}"],
                [f"Roll no: {r.roll_number}", f"Date: {datetime.date.today()}"]]),
         Spacer(1, 12)]
    for heading, text in (("Aim", r.aim), ("Observation", r.observation),
                          ("Labelled diagram", r.diagram), ("Conclusion", r.conclusion)):
        S.append(Paragraph(heading, st["Heading2"]))
        for line in str(text or "").split("\n"):
            S.append(Paragraph(escape(line) or "&nbsp;", st["Normal"]))
        S.append(Spacer(1, 8))
    raw = _report_image(r.image_b64)
    if raw:
        S.append(RLImage(io.BytesIO(raw), width=9 * cm, height=6 * cm, kind="proportional"))
        S.append(Spacer(1, 8))
    S.append(Paragraph("<i>AI-assisted draft - edited by the student. Verify with your teacher.</i>", st["Normal"]))
    doc.build(S)
    return Response(buf.getvalue(), media_type="application/pdf",
                    headers={"Content-Disposition": "attachment; filename=lab-report.pdf"})


@app.post("/export/lab_report/docx")
def export_lab_docx(r: LabReport, x_token: str = Header("")):
    check(x_token)
    from docx import Document
    from docx.shared import Inches

    d = Document()
    d.add_heading(r.title, 0)
    d.add_paragraph(f"Name: {r.student_name}    Class: {r.class_grade}    Roll no: {r.roll_number}    Date: {datetime.date.today()}")
    for heading, text in (("Aim", r.aim), ("Observation", r.observation),
                          ("Labelled diagram", r.diagram), ("Conclusion", r.conclusion)):
        d.add_heading(heading, level=1)
        for line in str(text or "").splitlines():
            d.add_paragraph(line)
    raw = _report_image(r.image_b64)
    if raw:
        d.add_picture(io.BytesIO(raw), width=Inches(4.5))
    d.add_paragraph("AI-assisted draft - edited by the student. Verify with your teacher.")
    buf = io.BytesIO()
    d.save(buf)
    return Response(buf.getvalue(),
                    media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                    headers={"Content-Disposition": "attachment; filename=lab-report.docx"})


# ---------------------------------------------------------------------------
# OpenFlexure Connect proxy + UI hosting (added so the browser only ever talks
# to one origin; no CORS/mixed-origin issues when opened from another device).
# Addresses are centralised in config.py.
# ---------------------------------------------------------------------------

@app.get("/api/microscope/info")
def microscope_info():
    try:
        r = requests.get(config.OPENFLEXURE_URL + "/api/v3/camera/sensor_resolution",
                         timeout=4)
        return {"url": config.OPENFLEXURE_URL, "online": bool(r.ok),
                "sensor_resolution": r.json() if r.ok else None}
    except Exception as e:
        return {"url": config.OPENFLEXURE_URL, "online": False, "error": str(e)}


def _capture_frame():
    """Return a fresh full-resolution JPEG from the microscope camera."""
    s = requests.Session()
    try:
        r = s.post(config.OPENFLEXURE_URL + "/api/v3/camera/capture",
                   json=config.CAPTURE_BODY, timeout=config.CAPTURE_TIMEOUT_S)
        r.raise_for_status()
        inv = r.json()
        href = inv.get("href")
        if not href:
            raise RuntimeError("microscope did not return an action link")

        deadline = time.time() + config.CAPTURE_TIMEOUT_S
        status = {}
        while time.time() < deadline:
            status = s.get(href, timeout=5).json()
            if status.get("status") == "completed":
                break
            if status.get("status") == "failed":
                raise RuntimeError("microscope capture failed: " + str(status.get("error")))
            time.sleep(0.15)
        else:
            raise HTTPException(504, "microscope capture timed out")

        out = status.get("output") or {}
        out_href = out.get("href") or (href + "/output")
        img = s.get(out_href, timeout=config.CAPTURE_TIMEOUT_S)
        img.raise_for_status()
        return Response(img.content, media_type="image/jpeg",
                        headers={"Cache-Control": "no-store"})
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(502, f"Microscope frame error: {e}")
    finally:
        s.close()


@app.get("/api/microscope/frame")
def microscope_frame():
    with frame_lock:
        return _capture_frame()


@app.get("/api/microscope/stream")
def microscope_stream():
    """Proxy the microscope MJPEG stream (live preview) to the browser."""
    try:
        upstream = requests.get(config.OPENFLEXURE_URL + "/api/v3/camera/mjpeg_stream",
                                stream=True, timeout=(config.STREAM_TIMEOUT_S, None))
        upstream.raise_for_status()
    except Exception as e:
        raise HTTPException(502, f"Microscope stream error: {e}")

    def gen():
        try:
            for chunk in upstream.iter_content(64 * 1024):
                if chunk:
                    yield chunk
        finally:
            upstream.close()

    return StreamingResponse(
        gen(),
        media_type=upstream.headers.get("content-type",
                                        "multipart/x-mixed-replace; boundary=frame"),
        headers={"Cache-Control": "no-store"},
    )


# The UI is served last so it cannot shadow the API routes above.
# no-cache forces the browser to revalidate on every page load, so a user who
# revisits after an update sees the new JS/CSS instead of a stale cached copy.
class NoCacheStaticFiles(StaticFiles):
    def file_response(self, full_path, stat_result, scope, status_code=200):
        response = super().file_response(full_path, stat_result, scope, status_code)
        response.headers["Cache-Control"] = "no-cache, must-revalidate"
        return response


if config.SERVE_UI:
    app.mount("/", NoCacheStaticFiles(directory=str(config.UI_DIR), html=True), name="ui")
