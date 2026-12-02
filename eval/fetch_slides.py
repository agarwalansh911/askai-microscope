#!/usr/bin/env python3
"""Build the evaluation set from the microscope's saved slides.

Downloads up to 30 real captures into eval/slides and writes eval/manifest.csv.
Existing labels in the manifest are preserved, so you can label gradually.
"""
import csv
import os
from pathlib import Path

import requests

MICRO = os.environ.get("ASKAI_MICROSCOPE_URL", "http://192.168.0.23:5000").rstrip("/")
HERE = Path(__file__).resolve().parent
SLIDES = HERE / "slides"
MANIFEST = HERE / "manifest.csv"
FIELDS = ["file", "expected", "count_expected", "notes"]


def load_existing():
    if not MANIFEST.exists():
        return {}
    with MANIFEST.open(newline="", encoding="utf-8") as fh:
        return {r["file"]: r for r in csv.DictReader(fh)}


def main():
    SLIDES.mkdir(parents=True, exist_ok=True)
    existing = load_existing()
    items = requests.get(MICRO + "/api/v3/gallery/list_data", timeout=15).json()
    rows = []
    for item in items[:60]:
        rel = str(item.get("path") or "").lstrip("/")
        if not rel or Path(rel).suffix.lower() not in (".jpeg", ".jpg", ".png"):
            continue
        dest = SLIDES / Path(rel).name
        if not dest.exists():
            try:
                resp = requests.get(MICRO + "/api/v3/data/" + rel, timeout=45)
                resp.raise_for_status()
                dest.write_bytes(resp.content)
            except Exception:
                continue
        old = existing.get(str(dest), {})
        rows.append({
            "file": str(dest),
            "expected": old.get("expected", ""),
            "count_expected": old.get("count_expected", ""),
            "notes": old.get("notes") or item.get("name", ""),
        })
    with MANIFEST.open("w", newline="", encoding="utf-8") as fh:
        writer = csv.DictWriter(fh, fieldnames=FIELDS)
        writer.writeheader()
        writer.writerows(rows)
    print(f"{len(rows)} slides in {SLIDES}; manifest at {MANIFEST}")
    print("Fill the 'expected' column with the key term(s) the AI should mention.")


if __name__ == "__main__":
    main()
