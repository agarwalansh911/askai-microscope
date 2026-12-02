#!/usr/bin/env python3
"""Run the labelled slide set through a running Ask AI API and score it.

Usage:
  ./.venv/bin/python eval/run_eval.py --out eval/results/candidate.json
  ./.venv/bin/python eval/run_eval.py --limit 5    # quick smoke run
"""
import argparse
import csv
import json
import math
import os
import re
import statistics
import time
from pathlib import Path

import requests

HERE = Path(__file__).resolve().parent


def token_from_env():
    env = HERE.parent / ".env"
    m = re.search(r"^ASKAI_TOKEN=(.*)$", env.read_text(encoding="utf-8"), re.M)
    if not m:
        raise SystemExit("ASKAI_TOKEN not found in .env")
    return m.group(1).strip()


def ask_stream(api, tok, image, question):
    with image.open("rb") as fh:
        files = {"crop": (image.name, fh, "image/jpeg")}
        data = {"question": question}
        t0 = time.time()
        resp = requests.post(api + "/ask_stream", files=files, data=data,
                             headers={"x-token": tok}, stream=True, timeout=240)
        resp.raise_for_status()
        text, error, done = [], "", {}
        for line in resp.iter_lines(decode_unicode=True):
            if not line or not line.startswith("data: "):
                continue
            msg = json.loads(line[6:])
            if "text" in msg:
                text.append(msg["text"])
            if "error" in msg:
                error = msg["error"]
            if "done" in msg:
                done = msg
        return "".join(text), error, done, round(time.time() - t0, 1)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--api", default="http://localhost:8000")
    ap.add_argument("--manifest", default=str(HERE / "manifest.csv"))
    ap.add_argument("--out", default=str(HERE / "results" / "latest.json"))
    ap.add_argument("--question", default="What is this?")
    ap.add_argument("--limit", type=int, default=0)
    args = ap.parse_args()

    tok = token_from_env()
    versions = requests.get(args.api + "/version", timeout=10).json()
    rows = list(csv.DictReader(open(args.manifest, newline="", encoding="utf-8")))
    if args.limit:
        rows = rows[: args.limit]

    results = []
    for row in rows:
        path = Path(row["file"])
        expected = (row.get("expected") or "").strip()
        count_expected = (row.get("count_expected") or "").strip()
        entry = {"file": path.name, "expected": expected,
                 "count_expected": count_expected, "hit": None, "error": "",
                 "latency_s": 0, "answer": ""}
        if not path.exists():
            entry["error"] = "missing image"
        else:
            try:
                answer, error, done, latency = ask_stream(args.api, tok, path, args.question)
                entry.update(answer=answer, error=error, latency_s=latency)
                if expected and answer:
                    entry["hit"] = expected.lower() in answer.lower()
            except Exception as exc:
                entry["error"] = str(exc)[:200]
        results.append(entry)
        print(f"{path.name}: hit={entry['hit']} {entry['latency_s']}s {entry['error']}")

    labelled = [r for r in results if r["hit"] is not None]
    latencies = [r["latency_s"] for r in results if r["latency_s"] > 0]
    summary = {
        "slides": len(results),
        "labelled": len(labelled),
        "accuracy": round(sum(r["hit"] for r in labelled) / len(labelled), 3) if labelled else None,
        "avg_latency_s": round(statistics.mean(latencies), 1) if latencies else None,
        "p95_latency_s": round(sorted(latencies)[min(len(latencies) - 1, math.ceil(0.95 * len(latencies)) - 1)], 1) if latencies else None,
        "errors": sum(1 for r in results if r["error"]),
    }
    payload = {"versions": versions, "summary": summary, "results": results}
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    print("SUMMARY", json.dumps(summary))


if __name__ == "__main__":
    main()
