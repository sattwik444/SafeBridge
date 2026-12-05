import json
import os
import sys
from http.server import BaseHTTPRequestHandler
from urllib.parse import parse_qs, urlparse

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from backend import storage


class handler(BaseHTTPRequestHandler):
    def _send_json(self, code, data):
        body = json.dumps(data).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(body)

    def _read_json(self):
        length = int(self.headers.get("Content-Length", "0") or 0)
        raw = self.rfile.read(length) if length > 0 else b"{}"
        return json.loads(raw.decode("utf-8") or "{}")

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PATCH, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self):
        qs = parse_qs(urlparse(self.path).query)
        call_id = (qs.get("id") or [None])[0]
        self._send_json(200, storage.get_call(call_id))

    def do_POST(self):
        payload = self._read_json()
        self._send_json(200, storage.create_call(payload))

    def do_PATCH(self):
        parsed = urlparse(self.path)
        qs = parse_qs(parsed.query)
        call_id = (qs.get("id") or [""])[0] or parsed.path.rstrip("/").split("/")[-1]
        patch = self._read_json()
        updated = storage.update_call(call_id, patch)
        if not updated:
            self._send_json(404, {"error": "Call not found"})
            return
        self._send_json(200, updated)
