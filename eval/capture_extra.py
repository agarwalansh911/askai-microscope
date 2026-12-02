#!/usr/bin/env python3
"""Capture fresh frames through the API and append them to the eval manifest.

Usage: ./.venv/bin/python eval/capture_extra.py 2
"""
import csv
import sys
from datetime import datetime
from pathlib import Path

import requests

API = "http://localhost:8000"
HERE = Path(__file__).resolve().parent
SLIDES = HERE / "slides"
MANIFEST = HERE / "manifest.csv"
FIELDS = ["file", "expected", "count_expected", "notes"]


def main():
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 2
    SLIDES.mkdir(parents=True, exist_ok=True)
    with MANIFEST.open(newline="", encoding="utf-8") as fh:
        rows = list(csv.DictReader(fh))
    for _ in range(n):
        resp = requests.get(API + "/api/microscope/frame", timeout=90)
        resp.raise_for_status()
        name = "eval-extra-" + datetime.now().strftime("%Y%m%d-%H%M%S-%f") + ".jpeg"
        dest = SLIDES / name
        dest.write_bytes(resp.content)
        rows.append({"file": str(dest), "expected": "", "count_expected": "",
                     "notes": name})
    with MANIFEST.open("w", newline="", encoding="utf-8") as fh:
        writer = csv.DictWriter(fh, fieldnames=FIELDS)
        writer.writeheader()
        writer.writerows(rows)
    print(f"{len(rows)} slides in manifest")


if __name__ == "__main__":
    main()
