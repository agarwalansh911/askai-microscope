# syntax=docker/dockerfile:1
FROM nvcr.io/nvidia/base/ubuntu:24.04
ENV DEBIAN_FRONTEND=noninteractive PYTHONDONTWRITEBYTECODE=1
ARG VERSION=dev
ENV ASKAI_VERSION=$VERSION

# The NVIDIA base image has no Python tooling; install it before pip.
RUN apt-get update && apt-get install -y \
      python3 python3-pip python3-dev libgl1 \
      libpango-1.0-0 libpangocairo-1.0-0 libpangoft2-1.0-0 \
      libgdk-pixbuf-2.0-0 libffi-dev shared-mime-info fonts-dejavu-core \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install heavy/rarely-changing GPU packages first so requirements.txt edits
# never re-download PyTorch or Cellpose.
RUN --mount=type=cache,target=/root/.cache/pip \
    pip3 install --break-system-packages torch==2.15.0 torchvision==0.29.2 \
 && pip3 install --break-system-packages cellpose --no-deps \
 && pip3 install --break-system-packages fastremap imagecodecs roifile tqdm natsort

COPY requirements.txt .
RUN --mount=type=cache,target=/root/.cache/pip \
    pip3 install --break-system-packages -r requirements.txt

COPY ai.py server.py counting.py config.py store.py report_engine.py diagram_engine.py measurement_engine.py stain_splitter.py pdf_template.html ./
COPY report_templates ./report_templates
ENV CELLPOSE_LOCAL_MODELS_PATH=/models/cellpose
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD python3 -c "import urllib.request;urllib.request.urlopen('http://localhost:8000/health')" || exit 1
CMD ["python3","-m","uvicorn","server:app","--host","0.0.0.0","--port","8000"]
