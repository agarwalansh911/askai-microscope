import base64, json, re, requests, time

import os
# New Compose passes OLLAMA_URL / MODEL_NAME; keep the old ASKAI_* names as
# fallbacks so the service still works with the previous configuration.
OLLAMA = os.environ.get("OLLAMA_URL", os.environ.get("ASKAI_OLLAMA_URL", "http://localhost:11434"))
MODEL = os.environ.get("MODEL_NAME", os.environ.get("ASKAI_MODEL", "qwen3-vl:8b-instruct"))
REPORT_MODEL = os.environ.get("ASKAI_REPORT_MODEL", MODEL)
PROMPT_VERSION = "v3"   # single-turn 5-step histology protocol (invalidates old cache)
REFERENCE_CARD_VERSION = os.environ.get("ASKAI_REFERENCE_CARD_VERSION", "v1")

# Inference controls. Ollama has no `max_pixels` API flag, so fine cellular
# detail is preserved by sending the image at native resolution (see
# server.read_inputs / ASKAI_AI_IMAGE_SIDE) and letting Qwen's dynamic
# resolution use more vision tokens. The single-turn protocol already contains
# its own self-correction step, so the optional second pass is OFF by default.
TEMPERATURE = float(os.environ.get("ASKAI_TEMPERATURE", "0.1"))
NUM_CTX = int(os.environ.get("ASKAI_NUM_CTX", "8192"))
NUM_PREDICT = int(os.environ.get("ASKAI_NUM_PREDICT", "2048"))
FIRST_PASS_TOKENS = int(os.environ.get("ASKAI_FIRST_PASS_TOKENS", "900"))
CRITIQUE_ENABLED = os.environ.get("ASKAI_CRITIQUE", "0") == "1"

THINK_OPEN, THINK_CLOSE = "<unused94>", "<unused95>"

# The complete one-turn protocol: kingdom check -> objective quadrant scan ->
# coordinate grounding -> self-correction -> lab-report conclusion.
HISTOLOGY_PROTOCOL = """You are an expert histologist and microscopist specializing in plant, animal, and human tissues. Analyze the provided microscopy image with extreme precision. Never jump to conclusions based only on the largest visible region, and never assume a fixed layout.

Follow this exact 5-step structure in your response:

### 1. Kingdom & Domain Verification (Plant vs. Animal/Human)
Examine the cellular boundaries and internal features to classify the specimen before naming any tissue:
- **Plant Indicators:** Rigid geometric cell walls, large clear central vacuoles/lumens without visible nuclei, lignified vascular bundles (thick-walled xylem vessels paired with dense clusters of small phloem cells), guard cells/stomata, or chloroplasts.
- **Animal / Human Indicators:** Flexible plasma membranes (no rigid cell walls), prominent dark-stained nuclei inside cells, striated/fibrous muscle bundles, layered epithelial sheets with a basement membrane, red blood cells, cartilage lacunae, bone osteons, or extracellular collagen fibers.
*State clearly which indicators are visible and whether the specimen is Plant or Animal/Human.*

### 2. Objective Quadrant-by-Quadrant Spatial Scan
Scan the entire image objectively (Top-Left, Top-Right, Bottom-Left, Bottom-Right, Center). For every distinct group of cells or structural zone you observe, describe:
- **Exact Location:** Which quadrant(s) it occupies.
- **Morphology:** Cell shape (polygonal, columnar, squamous, elongated fibers, circular lumens), relative size (large vs. tiny), and arrangement (tightly packed cluster, layered sheet, hollow tube, or loose background).
- **Wall & Staining Details:** Thin vs. thick walls, presence/absence of nuclei, and stain contrast.
*Note: Do not claim specialized structures (like vascular bundles, nuclei, or epithelial layers) are absent unless you have verified every quadrant.*

### 3. Visual Grounding (Coordinates)
Provide exact `[ymin, xmin, ymax, xmax]` bounding box coordinates (on a 0-1000 scale) for the 2 to 5 most important histological structures visible in the slide (e.g., xylem vessels, phloem cluster, parenchyma background, epithelial layer, blood vessel, muscle fascicle).

### 4. Self-Correction & Spatial Sanity Check
Before finalizing, double-check your own observations from Steps 1-3 against the image:
- Confirm you did not confuse **plant parenchyma/vacuoles** with **animal adipose (fat) tissue** (check for rigid cell walls vs. pushed-aside nuclei).
- Confirm you did not confuse **plant xylem vessels** with **animal blood vessels/glands** (check for surrounding phloem and polygonal cell walls vs. red blood cells and endothelial nuclei).
- Confirm that every structure you named is assigned to its **true image quadrant** (do not swap top/bottom or left/right features).

### 5. Final Histological Breakdown
Provide a clear, structured conclusion mirroring a pathology/botany lab report:
- **Specimen Domain:** (Plant / Animal / Human)
- **Primary Tissue & Subtype:**
  - *If Plant:* Specify exact tissues (e.g., Parenchyma, Collenchyma, Sclerenchyma, Xylem vessel elements, Phloem, Epidermis) and likely organ (e.g., Dicot stem, Monocot stem, Root, Leaf).
  - *If Animal/Human:* Specify exact tissue category and subtype (e.g., Simple/Stratified Epithelial, Dense/Loose Connective, Adipose, Hyaline Cartilage, Compact Bone, Skeletal/Cardiac/Smooth Muscle, Nervous tissue) and likely organ/system if identifiable.
- **Summary of Regions:** A concise bulleted breakdown mapping each tissue layer/structure to its exact location in the image."""

# Optional second turn (ASKAI_CRITIQUE=1). The one-turn protocol above already
# has Step 4 self-correction, so this is normally disabled.
CRITIQUE_PROMPT = """Re-check your previous answer using Step 4 of the system prompt (Self-Correction & Spatial Sanity Check) against the image. Confirm the kingdom, that each structure is in its true quadrant, and that the bounding boxes match what is visible. Revise if needed. Output ONLY the revised 5-step answer, with no preamble or mention of this instruction."""

SYSTEM = """You are a microscopy teaching assistant for school and college students. Do not choose from a predefined list of slide names.

""" + HISTOLOGY_PROTOCOL + """

ADDITIONAL RULES (do not add extra response sections)
- Describe only what is actually visible; name a colour only if you clearly see it.
- A student-supplied sample label is only a guess that must be checked against the image.
- If the specimen is fungus or a protist rather than plant or animal, state that inside Step 5 instead of forcing a plant/animal answer.
- Never claim a structure is absent unless all five regions have been checked. Say "not located in the images I received" instead.
- If an exact organ or subtype cannot be identified, say so inside Step 5 and describe only the tissue you can confirm.
- Ignore black stitching borders. Use simple language with correct scientific terms.
- End Step 5 with: 'AI suggestion - please verify with your teacher.'"""

DETAIL_FORMAT = "Follow the exact 5-step structure from the system prompt and be exhaustive: name every distinct zone in each quadrant and give 2-5 bounding boxes in Step 3."

class ThinkFilter:
    """Removes the model's hidden 'thought' block from a token stream."""
    def __init__(self):
        self.buf, self.state = "", "start"     # start -> thinking -> answer

    def feed(self, tok):
        self.buf += tok
        if self.state == "start":
            if len(self.buf) < len(THINK_OPEN) and THINK_OPEN.startswith(self.buf):
                return ""                       # wait for more characters
            if self.buf.startswith(THINK_OPEN):
                self.state = "thinking"
                self.buf = self.buf[len(THINK_OPEN):]
            else:
                self.state = "answer"
        if self.state == "thinking":
            i = self.buf.find(THINK_CLOSE)
            if i == -1:
                self.buf = self.buf[-len(THINK_CLOSE):]   # keep only a possible partial tag
                return ""
            self.buf = self.buf[i + len(THINK_CLOSE):].lstrip()
            self.state = "answer"
        if self.state == "answer":
            out, self.buf = self.buf, ""
            # Vision models can leak these control tags into their text output.
            return re.sub(r"<(?:unused\d+|start_of_image|end_of_image)>", "", out)
        return ""

    @property
    def stuck_thinking(self):
        return self.state == "thinking"


def build_prompt(question, magnification="", sample="", count_info=None, n_images=1):
    p = ""
    if magnification: p += f"Magnification: {magnification}\n"
    if sample:        p += (f"Student's guess about the sample (verify it against the image; "
                           f"do not just agree): {sample}\n")
    if count_info:
        p += (f"Measured by software (use these numbers, do not guess counts): "
              f"{count_info['count']} cells counted, mean area "
              f"{count_info['mean_area']} {count_info['area_unit']}.\n")
    p += ("Image 1 is the selected region. Image 2 is the whole frame. Compare both: "
          "structures outside the selected region still count as evidence.\n"
          if n_images > 1 else
          "The image is the selected region only. Your view is limited to this crop; "
          "say so if a wider view would help identify it.\n")
    if question.strip().lower() in ("", "detailed", "full analysis"):
        p += DETAIL_FORMAT
    else:
        p += "Student question: " + question
    return p


def _ollama_error_detail(resp) -> str:
    """Extract Ollama's JSON error string when available."""
    try:
        data = resp.json()
        if isinstance(data, dict) and data.get("error"):
            return str(data["error"])
    except Exception:
        pass
    return (resp.text or f"HTTP {resp.status_code}")[:300]


def _chat_tokens(messages, num_predict=None):
    """Stream a chat completion; retries once with smaller context on Ollama 500."""
    attempts = [
        {"temperature": TEMPERATURE, "num_ctx": NUM_CTX,
         "num_predict": num_predict or NUM_PREDICT},
        {"temperature": TEMPERATURE, "num_ctx": min(NUM_CTX, 4096),
         "num_predict": min(num_predict or NUM_PREDICT, 1536)},
    ]
    last_err = None
    for idx, options in enumerate(attempts):
        payload = {"model": MODEL, "stream": True, "keep_alive": "30m",
                   "options": options, "messages": messages}
        with requests.post(OLLAMA + "/api/chat", json=payload, stream=True, timeout=600) as r:
            if r.status_code == 404:
                raise RuntimeError(
                    f"Model '{MODEL}' not found in Ollama. Pull it with: ollama pull {MODEL}"
                )
            if r.status_code >= 500:
                last_err = f"Ollama error ({r.status_code}): {_ollama_error_detail(r)}"
                if idx + 1 < len(attempts):
                    time.sleep(1.5)
                    continue
                raise RuntimeError(last_err)
            r.raise_for_status()
            for line in r.iter_lines():
                if not line:
                    continue
                d = json.loads(line)
                tok = d.get("message", {}).get("content", "")
                if tok:
                    yield tok
                if d.get("done"):
                    break
            return


def _tokens(prompt, images_bytes, num_predict=None):
    """First pass: region-by-region analysis with the image attached."""
    return _chat_tokens([
        {"role": "system", "content": SYSTEM},
        {"role": "user", "content": prompt,
         "images": [base64.b64encode(b).decode() for b in images_bytes]},
    ], num_predict=num_predict)


def _critique_tokens(prompt, images_bytes, first_answer):
    """Second pass: the first answer goes back to the same model with the image."""
    return _chat_tokens([
        {"role": "system", "content": SYSTEM},
        {"role": "user", "content": prompt,
         "images": [base64.b64encode(b).decode() for b in images_bytes]},
        {"role": "assistant", "content": first_answer},
        {"role": "user", "content": CRITIQUE_PROMPT},
    ])


def _clean_stream(iterator):
    """Yield cleaned text from a token stream, dropping hidden thought tags."""
    f, out = ThinkFilter(), []
    for tok in iterator:
        text = f.feed(tok)
        if text:
            out.append(text)
    return "".join(out).strip(), f.stuck_thinking


def _needs_critique(prompt):
    # Warmup uses a 1x1 image; one pass is enough to load the vision model.
    return CRITIQUE_ENABLED and "Student question: warmup" not in prompt


def full_answer(prompt, images_bytes, critique=True):
    """Returns the complete cleaned answer, with a self-critique second pass."""
    first, stuck = _clean_stream(_tokens(prompt, images_bytes,
                                         num_predict=FIRST_PASS_TOKENS if critique else None))
    if not first:
        return "The AI used all its time thinking. Please press Ask again." if stuck else ""
    if not (critique and _needs_critique(prompt)):
        return first
    revised, stuck2 = _clean_stream(_critique_tokens(prompt, images_bytes, first))
    return revised or first or ("The AI used all its time thinking. Please press Ask again." if stuck2 else "")


def stream_chunks(prompt, images_bytes, critique=True):
    """Yields whole lines/paragraphs; streams only the revised answer."""
    use_critique = critique and _needs_critique(prompt)
    first_answer = ""
    if use_critique:
        first_answer, stuck = _clean_stream(
            _tokens(prompt, images_bytes, num_predict=FIRST_PASS_TOKENS))
        if not first_answer:
            if stuck:
                yield "The AI used all its time thinking. Please press Ask again."
            return
        # The UI shows this line while the second pass runs.
        yield "First pass complete - checking the curved boundary band against the image...\n\n"
        stream = _critique_tokens(prompt, images_bytes, first_answer)
    else:
        stream = _tokens(prompt, images_bytes)

    f, pending = ThinkFilter(), ""
    for tok in stream:
        pending += f.feed(tok)
        if "\n" in pending:
            cut = pending.rfind("\n") + 1
            chunk, pending = pending[:cut], pending[cut:]
            if chunk.strip():
                yield chunk
    if pending.strip():
        yield pending
    elif f.stuck_thinking:
        yield "The AI used all its time thinking. Please press Ask again."


def ollama_alive():
    try:
        return requests.get(OLLAMA + "/api/tags", timeout=2).ok
    except Exception:
        return False


def model_hash():
    """Short digest of the loaded model, recorded with every answer."""
    try:
        for m in requests.get(OLLAMA + "/api/tags", timeout=2).json().get("models", []):
            if m.get("name") == MODEL:
                return str(m.get("digest") or m.get("id") or "unknown")[:12]
    except Exception:
        pass
    return "unknown"


def model_loaded():
    """True when the configured model is already resident on the GPU."""
    try:
        data = requests.get(OLLAMA + "/api/ps", timeout=2).json()
        name = MODEL.split(":")[0]
        return any(str(m.get("name", "")).split(":")[0] == name
                   for m in data.get("models", []))
    except Exception:
        return False


REPORT_SYSTEM = """You are an expert biology lab-report assistant for teachers and students.
You are given a microscope slide image, a teacher/student request, and a curriculum reference template JSON.

Rules:
1. Inspect the slide image carefully (kingdom, cell walls vs. membranes, vascular arrangement, stain colours, visible quadrants).
2. Follow the curriculum template's sections and terminology, but describe ONLY structures actually visible in the provided image. If a structure from the template is not clearly visible in the field of view, state that honestly instead of inventing it.
3. Include 3 to 5 concise, practical-relevant Viva Voce Q&A items in viva_qa.
4. Return ONLY valid JSON strictly matching the required JSON schema.
5. Keep chat_reply concise and helpful for the Ask AI chat bubble, summarizing what was observed and confirming the report is ready.
6. End verification_note with: 'AI-assisted draft - verify with your teacher.'"""


def _extract_json_text(raw: str) -> str:
    """Strip any hidden thought blocks or markdown fences from a JSON response."""
    text = re.sub(r"<unused94>.*?<unused95>", "", raw or "", flags=re.DOTALL)
    text = re.sub(r"<think>.*?</think>", "", text, flags=re.DOTALL)
    text = re.sub(r"<(?:unused\d+|start_of_image|end_of_image)>", "", text).strip()
    fence = re.search(r"```(?:json)?\s*(\{.*\})\s*```", text, flags=re.DOTALL)
    if fence:
        return fence.group(1).strip()
    start, end = text.find("{"), text.rfind("}")
    if start != -1 and end > start:
        return text[start : end + 1]
    return text


def generate_structured_report(
    question: str,
    images_bytes: list,
    template: dict,
    json_schema: dict,
    magnification: str = "",
    sample: str = "",
) -> str:
    """Send slide image + template content + strict JSON schema to qwen3-vl:8b-instruct.

    Falls back from strict JSON schema -> json mode (reduced num_ctx) -> plain JSON
    prompt if Ollama returns HTTP 500 (e.g. grammar compiler or VRAM pressure).
    """
    parts = []
    if magnification:
        parts.append(f"Magnification: {magnification}")
    if sample:
        parts.append(f"Provided sample label (verify against image): {sample}")
    parts.append(f"Teacher/Student request: {question}")
    if template:
        parts.append(
            "Curriculum Template JSON:\n" + json.dumps(template, indent=2, ensure_ascii=False)
        )
    parts.append(
        "Examine the attached slide image and generate the structured lab report JSON matching the schema."
    )

    base_user_text = "\n\n".join(parts)
    schema_user_text = (
        base_user_text
        + "\n\nRequired JSON Schema (return ONLY a single valid JSON object matching this schema):\n"
        + json.dumps(json_schema, ensure_ascii=False)
    )
    encoded_imgs = [base64.b64encode(b).decode() for b in images_bytes]

    attempts = [
        {"format": json_schema, "num_ctx": NUM_CTX, "num_predict": NUM_PREDICT, "text": base_user_text},
        {"format": "json", "num_ctx": min(NUM_CTX, 4096), "num_predict": min(NUM_PREDICT, 1536), "text": schema_user_text},
        {"format": None, "num_ctx": min(NUM_CTX, 4096), "num_predict": min(NUM_PREDICT, 1536), "text": schema_user_text},
    ]

    last_error = None
    for idx, cfg in enumerate(attempts):
        payload = {
            "model": REPORT_MODEL,
            "stream": False,
            "keep_alive": "30m",
            "options": {
                "temperature": TEMPERATURE,
                "num_ctx": cfg["num_ctx"],
                "num_predict": cfg["num_predict"],
            },
            "messages": [
                {"role": "system", "content": REPORT_SYSTEM},
                {
                    "role": "user",
                    "content": cfg["text"],
                    "images": encoded_imgs,
                },
            ],
        }
        if cfg["format"] is not None:
            payload["format"] = cfg["format"]

        r = requests.post(OLLAMA + "/api/chat", json=payload, timeout=600)
        if r.status_code == 404:
            raise RuntimeError(
                f"Model '{REPORT_MODEL}' not found in Ollama. Pull it with: ollama pull {REPORT_MODEL}"
            )
        if r.status_code >= 500:
            last_error = f"Ollama error ({r.status_code}): {_ollama_error_detail(r)}"
            if idx + 1 < len(attempts):
                time.sleep(1.0)
                continue
            raise RuntimeError(last_error)
        r.raise_for_status()
        content = r.json().get("message", {}).get("content", "")
        extracted = _extract_json_text(content)
        if extracted:
            return extracted
        last_error = "Ollama returned an empty response."

    raise RuntimeError(last_error or "Failed to generate structured report.")
