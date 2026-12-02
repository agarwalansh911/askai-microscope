# Phase 3 evaluation gate

Nothing ships until this gate passes.

## 1. Build the slide set

```bash
./.venv/bin/python eval/fetch_slides.py     # downloads 30 saved microscope slides
```

This writes `eval/slides/*.jpeg` and `eval/manifest.csv`. Open the CSV and fill
`expected` with the key term the AI must mention (for example `xylem`,
`onion root tip`, `sperm`). A blank `expected` row is counted but excluded from
the accuracy score. Grow the set from 30 to 100 slides over time.

`count_expected` is optional; it is recorded for future counting checks.

## 2. Record a baseline

With the current known-good build running:

```bash
./.venv/bin/python eval/run_eval.py --out eval/results/baseline.json
```

## 3. Check a candidate build

Deploy the candidate, then:

```bash
./.venv/bin/python eval/run_eval.py --out eval/results/candidate.json
./.venv/bin/python eval/compare.py eval/results/baseline.json eval/results/candidate.json
```

Exit code 1 means **do not ship**. Gates: accuracy drop ≤ 5 points, mean
latency increase ≤ 25%, errors increase ≤ 5% of the set. A model or prompt
change prints a NOTE requiring manual quality review.

Every answer is also written to SQLite (`data/db/askai.db`) with app, API,
model + hash, prompt and reference-card versions, so a complaint months later
can be traced to the exact build that answered it.
