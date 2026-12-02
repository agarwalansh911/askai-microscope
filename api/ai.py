import base64, json, re, requests

import os
# New Compose passes OLLAMA_URL / MODEL_NAME; keep the old ASKAI_* names as
# fallbacks so the service still works with the previous configuration.
OLLAMA = os.environ.get("OLLAMA_URL", os.environ.get("ASKAI_OLLAMA_URL", "http://localhost:11434"))
MODEL = os.environ.get("MODEL_NAME", os.environ.get("ASKAI_MODEL", "qwen2.5vl:7b"))
PROMPT_VERSION = "v1"
REFERENCE_CARD_VERSION = os.environ.get("ASKAI_REFERENCE_CARD_VERSION", "v1")

THINK_OPEN, THINK_CLOSE = "<unused94>", "<unused95>"

SYSTEM = """You are a microscopy teaching assistant for school and college students. Interpret the image from first principles using general biology. Do not choose from a predefined list of slide names.

HOW TO READ WHAT YOU SEE (general interpretation rules)
- FIRST decide plant or animal. Rigid polygonal cell walls and large empty vacuoles mean plant tissue. Round or oval cells with NO rigid walls, dark nuclei, and tail-like structures mean animal tissue. Many slides look alike at first glance: use walls and tails, not general colour or shape, to decide.
- A round or oval OPENING with a THICK, dark-stained continuous wall is a XYLEM VESSEL, not a vacuole. It may appear alone, not only in a band. Xylem transports water and minerals.
- A COMPACT DARK CLUSTER of many tiny, tightly packed cells next to a thick-walled opening is PHLOEM and/or sclerenchyma fibres - a vascular bundle. It is not a vacuole and not just "dark tissue".
- A vacuole is a clear space INSIDE one cell bounded by a thin membrane. It has NO thick dark ring and looks like many similar clear spaces throughout parenchyma. Never call a thick-walled ring or a dense dark cell cluster a vacuole.
- Large thin-walled rounded cells filling the space around vascular tissue: parenchyma (storage / ground tissue).
- A dense dark outer edge layer: epidermis, the plant's protective skin.
- Rows of box-like cells with rigid walls and condensed dark bodies: cells in mitosis, e.g. a dividing meristem (root tip).
- An OVAL PACKET containing many round nuclei plus DARK POINTED BODIES WITH LONG THIN TAILS: a germ-cell cyst; the pointed bodies are developing spermatozoa (spermatogenesis in an animal testis).
- Long wavy tails attached to dark pointed heads: sperm flagella. Only call a thread-like structure a fungal hypha if you clearly see BRANCHING and CROSS-WALLS. In a preparation of round nucleated cells without rigid cell walls, thin strands are much more likely sperm tails: do not call them hyphae just because they look thread-like.
- Many similar isolated round cells with one nucleus and no cell walls: a smear or squash of animal cells.
- Use these as interpretation aids, not as a list to force a match. If more than one fits, say which is best supported. If the exact organ is unclear, say what you can and cannot tell.

RULES
- Describe only what is actually visible; name a colour only if you clearly see it.
- Slide may be plant, animal, fungus or protist. Never use clinical terms unless it truly shows human tissue.
- A student-supplied sample label is only a guess that must be checked against the image.
- Never claim a structure is absent unless you have looked for it. In particular, never say "there is no xylem", "no phloem", "no vascular tissue" or "no epidermis": if you cannot clearly see these, say "I could not clearly identify vascular tissue in the images I received" instead.
- If you see a thick-walled opening or a dense dark cluster of small cells, you MUST consider it vascular tissue before calling it a vacuole.
- If you cannot see an organ-level diagnostic structure clearly, do not guess the organ. Say "I cannot identify the exact organ from these images" and describe only the tissue you can confirm. A short honest answer is better than a confident wrong one.
- Give 2-3 candidate identifications with confidence %, ranked best-first.
- For every structure/cell you name, give its scientific name and 1-2 interesting, accurate facts for a student. Do not invent facts.
- Ignore black stitching borders. Use simple language with correct scientific terms.
- Finish with: 'AI suggestion - please verify with your teacher.'"""

DETAIL_FORMAT = """Answer in this format:
1. What I see (visual features and arrangement)
2. Structures identified and most likely identification, with 2 alternatives and confidence %
3. Evidence from the image
4. Scientific names and interesting facts about the structures/cells found
5. Stain, function, how to tell apart from similar slides
6. Why I am (or am not) sure"""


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


def _tokens(prompt, images_bytes):
    payload = {
        "model": MODEL, "stream": True, "keep_alive": "30m",
        "options": {"temperature": 0.2, "num_ctx": 8192, "num_predict": 2048},
        "messages": [
            {"role": "system", "content": SYSTEM},
            {"role": "user", "content": prompt,
             "images": [base64.b64encode(b).decode() for b in images_bytes]},
        ],
    }
    with requests.post(OLLAMA + "/api/chat", json=payload, stream=True, timeout=600) as r:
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


def full_answer(prompt, images_bytes):
    """Returns the complete cleaned answer as one string."""
    f, out = ThinkFilter(), []
    for tok in _tokens(prompt, images_bytes):
        out.append(f.feed(tok))
    text = "".join(out).strip()
    if not text and f.stuck_thinking:
        text = "The AI used all its time thinking. Please press Ask again."
    return text


def stream_chunks(prompt, images_bytes):
    """Yields whole lines/paragraphs instead of single words."""
    f, pending = ThinkFilter(), ""
    for tok in _tokens(prompt, images_bytes):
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
