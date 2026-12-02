# Performance decision record (Phase 5)

## Measure first

Run `./perf/benchmark.sh` on the target Orin with the exact model you ship.
It records time-to-first-token, total answer time, approximate tokens/s and a
`tegrastats` sample. Also watch `eval/results/baseline.json` for p95 latency.

Current measured baseline (recorded 2026-12-02, `perf/results/benchmark.json`):

- Model: `qwen2.5vl:7b`, hash `5ced39dfa4ba` (verify with `ollama list`)
- Time to first token: **19.7 s**; total answer: **33.0 s**; ~**7.3 tokens/s**
- 31-slide eval: avg **34.9 s**, p95 **54.3 s**, 1 transient Ollama 500
- GPU RAM during benchmark: ~12.2 GB of 15.6 GB shared memory
- Power mode: `MAXN` (`nvpmodel -q`), max temperature seen 55 °C
- Disk: 80% used — warn at 90% before adding more data

## TensorRT — decision: NOT STARTED

TensorRT compiles a model into an engine tuned to one GPU and one TensorRT
version. Engines are not portable and must be rebuilt per device type. For a
VLM you need TensorRT-LLM / edge-LLM tooling and must handle a separate vision
encoder, which is significant work and changes rapidly on Jetson.

Ollama/llama.cpp already use optimised GPU kernels and 4/8-bit quantisation
(`Q8_0`). Start there. Revisit TensorRT only if measured TTFT or tokens/s are
too slow for classroom use, and then compare answer quality on the evaluation
set. The easier place to learn TensorRT is the smaller vision models (Cellpose,
a classifier), not the VLM.

## MLflow — decision: NOT STARTED in production

MLflow is for experiment tracking and a model registry, not for serving on an
ARM GPU. Once you have more than one model or prompt to compare, run MLflow on
a development PC or server to log evaluation runs and approve a model version.
The Orin itself does not need it.

## Re-evaluation trigger

Re-run the benchmark and the eval gate whenever you change: model, model
quantisation, prompt, reference card, JetPack/L4T, Ollama version, or
`OLLAMA_NUM_PARALLEL`. If accuracy drops or p95 latency rises >25%, do not ship.
