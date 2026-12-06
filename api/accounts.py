import json
import os
import sys
from http.server import BaseHTTPRequestHandler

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

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self):
        self._send_json(200, storage.list_accounts())

    def do_POST(self):
        length = int(self.headers.get("Content-Length", "0") or 0)
        payload = json.loads((self.rfile.read(length) if length > 0 else b"{}").decode("utf-8") or "{}")
        action = (payload.get("action") or "login").strip().lower()
        if action == "issue-govt-id":
            res = storage.issue_govt_id(payload)
        elif action == "register":
            res = storage.register_account(payload)
        elif action == "update-dob":
            res = storage.update_account_dob(payload)
        else:
            res = storage.login_account(payload)
        code = 400 if res.get("error") else 200
        self._send_json(code, res)
