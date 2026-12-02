#!/usr/bin/env bash
# Run the benchmark with a tegrastats sampler alongside it.
set -euo pipefail
cd /home/nvidia/askai
mkdir -p perf/results
STATS=perf/results/tegrastats.log
tegrastats --interval 500 > "$STATS" 2>&1 &
TPID=$!
trap 'kill $TPID 2>/dev/null || true' EXIT
./.venv/bin/python perf/benchmark.py | tee perf/results/summary.txt
kill $TPID 2>/dev/null || true
trap - EXIT
echo "--- hardware sample ---"
grep -o 'RAM [0-9]*/[0-9]*MB' "$STATS" | sort -t/ -k1,1 | tail -3 || true
grep -o 'GPU [0-9]*%@[0-9]*MHz' "$STATS" | sort -u | tail -3 || true
