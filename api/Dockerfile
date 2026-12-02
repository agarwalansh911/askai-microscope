FROM nvcr.io/nvidia/base/ubuntu:24.04
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt \
 && pip install --no-cache-dir cellpose --no-deps \
 && pip install --no-cache-dir fastremap imagecodecs roifile tqdm natsort
COPY ai.py server.py counting.py ./
ENV CELLPOSE_LOCAL_MODELS_PATH=/models/cellpose
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD python3 -c "import urllib.request;urllib.request.urlopen('http://localhost:8000/health')" || exit 1
CMD ["uvicorn","server:app","--host","0.0.0.0","--port","8000"]
