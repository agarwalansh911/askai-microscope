FROM nvcr.io/nvidia/base/ubuntu:24.04
ENV DEBIAN_FRONTEND=noninteractive PYTHONDONTWRITEBYTECODE=1
ARG VERSION=dev
ENV ASKAI_VERSION=$VERSION

# The NVIDIA base image has no Python tooling; install it before pip.
RUN apt-get update && apt-get install -y \
      python3 python3-pip python3-dev libgl1 \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY requirements.txt .
RUN pip3 install --break-system-packages --no-cache-dir -r requirements.txt \
 && pip3 install --break-system-packages --no-cache-dir cellpose --no-deps \
 && pip3 install --break-system-packages --no-cache-dir fastremap imagecodecs roifile tqdm natsort

# cellpose was installed with --no-deps, so PyTorch must be added explicitly.
RUN pip3 install --break-system-packages --no-cache-dir torch==2.15.0 torchvision==0.29.2

COPY ai.py server.py counting.py config.py store.py ./
ENV CELLPOSE_LOCAL_MODELS_PATH=/models/cellpose
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD python3 -c "import urllib.request;urllib.request.urlopen('http://localhost:8000/health')" || exit 1
CMD ["python3","-m","uvicorn","server:app","--host","0.0.0.0","--port","8000"]
