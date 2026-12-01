"""Tiny always-on agent that can start the Ask AI backend on demand.

The main FastAPI container may be stopped (or not yet started). This agent is
lightweight, uses only the Python standard library, and listens on port 8001.
Only requests with the correct x-token may start the stack.
"""
import json
import os
import re
import subprocess

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

ROOT = "/home/nvidia/askai"
ENV_PATH = os.path.join(ROOT, ".env")


def configured_token():
    try:
        with open(ENV_PATH, encoding="utf-8") as fh:
            m = re.search(r"^ASKAI_TOKEN=(.*)$", fh.read(), re.M)
        return m.group(1).strip() if m else ""
    except OSError:
        return ""


class Handler(BaseHTTPRequestHandler):
    def reply(self, code, payload):
        body = json.dumps(payload).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "x-token, content-type")
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.reply(204, {})

    def do_GET(self):
        path = urlparse(self.path).path
        if path == "/status":
            self.reply(200, {"agent": "ok"})
            return
        if path == "/start":
            expected = configured_token()
            if not expected or self.headers.get("x-token", "") != expected:
                self.reply(401, {"error": "bad token"})
                return
            try:
                subprocess.run(
                    ["docker", "compose", "up", "-d", "askai"],
                    cwd=ROOT, check=True, timeout=180,
                    stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                )
                self.reply(200, {"started": True})
            except Exception as exc:
                self.reply(500, {"error": str(exc)})
            return
        self.reply(404, {"error": "not found"})

    def log_message(self, *_args):
        pass


if __name__ == "__main__":
    ThreadingHTTPServer(("0.0.0.0", 8001), Handler).serve_forever()
