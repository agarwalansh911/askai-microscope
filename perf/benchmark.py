#!/usr/bin/env python3
"""Measure time-to-first-token, total latency and approximate tokens/s."""
import json
import re
import time
from pathlib import Path

import requests

HERE = Path(__file__).resolve().parent
API = "http://localhost:8000"


def token():
    env = HERE.parent / ".env"
    m = re.search(r"^ASKAI_TOKEN=(.*)$", env.read_text(), re.M)
    return m.group(1).strip()


def benchmark(image, question="What is this?"):
    with image.open("rb") as fh:
        t0 = time.time()
        resp = requests.post(API + "/ask_stream",
                             files={"crop": (image.name, fh, "image/jpeg")},
                             data={"question": question},
                             headers={"x-token": token()}, stream=True, timeout=240)
        resp.raise_for_status()
        first, answer, error = None, "", ""
        for line in resp.iter_lines(decode_unicode=True):
            if not line or not line.startswith("data: "):
                continue
            msg = json.loads(line[6:])
            if "text" in msg:
                if first is None:
                    first = round(time.time() - t0, 1)
                answer += msg["text"]
            if "error" in msg:
                error = msg["error"]
        total = round(time.time() - t0, 1)
        chars = len(answer.replace("\n", ""))
        return {"slide": image.name, "ttft_s": first, "total_s": total,
                "chars": chars, "approx_tokens_per_s": round((chars / 4) / total, 1) if total else 0,
                "error": error}


def main():
    slides = sorted((HERE.parent / "eval" / "slides").glob("*.jpeg"))[:3]
    question = "Benchmark " + str(int(time.time()))  # avoid the answer cache
    runs = [benchmark(p, question) for p in slides]
    summary = {
        "avg_ttft_s": round(sum(r["ttft_s"] or 0 for r in runs) / len(runs), 1),
        "avg_total_s": round(sum(r["total_s"] for r in runs) / len(runs), 1),
        "avg_tokens_per_s": round(sum(r["approx_tokens_per_s"] for r in runs) / len(runs), 1),
        "errors": sum(1 for r in runs if r["error"]),
    }
    out = HERE / "results" / "benchmark.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps({"summary": summary, "runs": runs}, indent=2))
    print(json.dumps(summary))


if __name__ == "__main__":
    main()
