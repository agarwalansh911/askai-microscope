#!/usr/bin/env python3
"""Gate a release: compare candidate evaluation results against a baseline.

Exit code 0 = safe to ship, 1 = regression.  Accuracy must not fall more than
5 points, mean latency must not rise more than 25%, and error count must not
increase by more than 5% of the set.
"""
import argparse
import json

MAX_ACCURACY_DROP = 0.05
MAX_LATENCY_INCREASE = 0.25
MAX_ERROR_INCREASE = 0.05


def load(path):
    return json.loads(open(path, encoding="utf-8").read())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("baseline")
    ap.add_argument("candidate")
    args = ap.parse_args()
    b, c = load(args.baseline), load(args.candidate)
    bs, cs = b["summary"], c["summary"]
    failures = []

    if bs.get("accuracy") is None or cs.get("accuracy") is None:
        print("WARN: no labelled slides - accuracy gate skipped")
    elif cs["accuracy"] < bs["accuracy"] - MAX_ACCURACY_DROP:
        failures.append(f"accuracy {bs['accuracy']} -> {cs['accuracy']}")

    if bs.get("avg_latency_s") and cs.get("avg_latency_s"):
        if cs["avg_latency_s"] > bs["avg_latency_s"] * (1 + MAX_LATENCY_INCREASE):
            failures.append(f"latency {bs['avg_latency_s']}s -> {cs['avg_latency_s']}s")

    allowed = MAX_ERROR_INCREASE * max(bs.get("slides", 1), 1)
    if cs.get("errors", 0) > bs.get("errors", 0) + allowed + 0.5:
        failures.append(f"errors {bs.get('errors')} -> {cs.get('errors')}")

    bv, cv = b.get("versions", {}), c.get("versions", {})
    if bv.get("model") != cv.get("model") or bv.get("prompt") != cv.get("prompt"):
        print("NOTE: model/prompt changed - review answer quality manually")

    if failures:
        print("FAIL - DO NOT SHIP")
        for f in failures:
            print("  -", f)
        raise SystemExit(1)
    print("PASS - no regression detected")


if __name__ == "__main__":
    main()
