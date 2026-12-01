FROM nvcr.io/nvidia/base/ubuntu:24.04
ENV DEBIAN_FRONTEND=noninteractive PYTHONDONTWRITEBYTECODE=1
# opencv comes from pip (opencv-python-headless in requirements.txt); installing
# the apt version as well gives two conflicting cv2 builds.
RUN apt-get update && apt-get install -y \
      python3 python3-pip python3-dev libgl1 \
  && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY requirements.txt .
RUN pip3 install --break-system-packages --no-cache-dir -r requirements.txt
COPY . .
ARG VERSION=dev
ENV ASKAI_VERSION=$VERSION
EXPOSE 8000
CMD ["python3","-m","uvicorn","server:app","--host","0.0.0.0","--port","8000"]
