"""Report-generation intent detection, template lookup, and strict JSON schemas."""

import json
import os
import re
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

from pydantic import BaseModel, Field

_ROMAN_TO_CLASS = {
    "ix": "9",
    "x": "10",
    "xi": "11",
    "xii": "12",
}

_REPORT_ACTION_RE = re.compile(
    r"\b(?:generate|create|make|prepare|draft|write|build|produce|export)\b"
)
_REPORT_NOUN_RE = re.compile(
    r"\b(?:lab[-\s]?report|practical\s+report|observation\s+report|report)\b"
)
_CLASS_RE = re.compile(
    r"\b(?:class|grade|std)\s*[-:]?\s*(1[0-2]|[1-9]|xii|xi|ix|x)\b|\b(1[0-2]|[1-9])(?:th|st|nd|rd)\b",
    re.IGNORECASE,
)


class DiagramLabel(BaseModel):
    """One visible anatomical or cellular structure with location and appearance."""

    structure: str = Field(..., description="Scientific name of the visible structure.")
    quadrant_or_location: str = Field(
        ..., description="Exact region in the slide image (e.g., Center, Top-Left)."
    )
    visual_appearance: str = Field(
        ..., description="Shape, wall thickness, arrangement, or stain colour observed."
    )


class VivaQA(BaseModel):
    """One viva-voce question and concise answer for the lab practical."""

    question: str = Field(..., description="Short viva question relevant to the slide.")
    answer: str = Field(..., description="Concise, accurate answer.")


class ReportData(BaseModel):
    """Structured school/college biology lab report derived from the slide and template."""

    title: str
    class_grade: str
    specimen: str
    aim: str
    observation: str
    diagnostic_features: List[str]
    diagram_labels: List[DiagramLabel]
    diagram_summary: str
    conclusion: str
    precautions: List[str]
    viva_qa: List[VivaQA] = Field(default_factory=list)
    verification_note: str


class StructuredReportReply(BaseModel):
    """Strict JSON schema returned by the vision model for report-generation requests."""

    chat_reply: str = Field(
        ..., description="Concise friendly summary for the Ask AI chat bubble."
    )
    report_data: ReportData


def _templates_dir() -> Path:
    env_dir = os.environ.get("ASKAI_REPORT_TEMPLATES_DIR", "").strip()
    if env_dir:
        return Path(env_dir)
    local = Path(__file__).resolve().parent / "report_templates"
    if local.is_dir():
        return local
    return Path(__file__).resolve().parent.parent / "report_templates"


def _normalize(text: str) -> str:
    cleaned = re.sub(r"[^a-z0-9.\s]+", " ", (text or "").lower())
    return re.sub(r"\s+", " ", cleaned).strip()


def extract_class_grade(message: str) -> Optional[str]:
    """Extract normalized numeric class/grade (e.g. '11', '12') from user text."""
    m = _CLASS_RE.search(message or "")
    if not m:
        return None
    raw = (m.group(1) or m.group(2) or "").strip().lower()
    return _ROMAN_TO_CLASS.get(raw, raw)


def detect_report_intent(message: str) -> Dict[str, Any]:
    """Detect whether the teacher/student is asking to generate a lab report."""
    text = _normalize(message)
    class_grade = extract_class_grade(message)
    if not text:
        return {"is_report": False, "class_grade": class_grade}

    # Keep the existing short-note chip flowing through standard Q&A unless they ask for a full report.
    if "lab report note" in text or "lab-report note" in (message or "").lower():
        return {"is_report": False, "class_grade": class_grade}

    has_lab_report_phrase = bool(
        re.search(r"\b(?:lab[-\s]?report|practical\s+report|observation\s+report)\b", text)
    )
    has_report_noun = bool(_REPORT_NOUN_RE.search(text))
    has_action = bool(_REPORT_ACTION_RE.search(text))
    is_question_about_reports = text.startswith(("what is a ", "how to write a ", "explain what "))

    is_report = (
        not is_question_about_reports
        and (has_lab_report_phrase or (has_report_noun and (has_action or class_grade is not None)))
    )
    return {"is_report": is_report, "class_grade": class_grade}


def load_all_templates() -> List[Dict[str, Any]]:
    """Load all valid JSON templates from report_templates/."""
    tdir = _templates_dir()
    if not tdir.is_dir():
        return []
    templates: List[Dict[str, Any]] = []
    for path in sorted(tdir.glob("*.json")):
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
            if isinstance(data, dict):
                data.setdefault("template_id", path.stem)
                data["_filename"] = path.name
                templates.append(data)
        except Exception:
            continue
    return templates


def _phrase_in_text(phrase: str, text: str) -> bool:
    norm_phrase = _normalize(phrase)
    if not norm_phrase:
        return False
    return bool(re.search(r"(?:^|\b)" + re.escape(norm_phrase) + r"(?:\b|$)", text))


def find_matching_template(
    message: str, class_grade: Optional[str] = None
) -> Tuple[Optional[Dict[str, Any]], str]:
    """Find the best Class + Species template in report_templates/ for the prompt."""
    templates = load_all_templates()
    if not templates:
        return None, "no_templates_found"

    norm_msg = _normalize(message)
    detected_class = class_grade or extract_class_grade(message)
    generic: Optional[Dict[str, Any]] = None
    best: Optional[Dict[str, Any]] = None
    best_score = 0

    for tpl in templates:
        tid = str(tpl.get("template_id", ""))
        if tid.startswith("generic"):
            generic = tpl
            continue

        score = 0
        tpl_class = str(tpl.get("class_grade", "")).strip()
        if detected_class and tpl_class:
            if detected_class == tpl_class:
                score += 20
            else:
                score -= 10

        for alias in tpl.get("class_aliases", []):
            if _phrase_in_text(str(alias), norm_msg):
                score += 10
                break

        # Prefer longest exact species/alias match so "dicot root" beats partial words.
        species_candidates = [str(tpl.get("species", ""))] + [
            str(a) for a in tpl.get("species_aliases", [])
        ]
        matched_len = 0
        for cand in species_candidates:
            if _phrase_in_text(cand, norm_msg):
                matched_len = max(matched_len, len(_normalize(cand)))
        if matched_len > 0:
            score += 50 + matched_len
        else:
            # Soft token overlap fallback (e.g. "dicot" + "root" separated by words).
            species_tokens = [
                t for t in _normalize(str(tpl.get("species", ""))).split() if len(t) > 2
            ]
            if species_tokens and all(_phrase_in_text(tok, norm_msg) for tok in species_tokens):
                score += 35

        if score > best_score:
            best_score = score
            best = tpl

    if best is not None and best_score >= 30:
        return best, f"matched:{best.get('template_id')}"
    if generic is not None:
        return generic, "fallback:generic_lab_report"
    return None, "no_specific_match"


def template_summary_for_prompt(template: Optional[Dict[str, Any]]) -> Dict[str, Any]:
    """Return clean template fields (without internal keys) to pass to the VLM."""
    if not template:
        return {}
    return {
        k: v
        for k, v in template.items()
        if not str(k).startswith("_")
    }
