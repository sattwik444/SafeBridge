import json
import os
from http.server import BaseHTTPRequestHandler


class handler(BaseHTTPRequestHandler):
    def _send_json(self, code, data):
        body = json.dumps(data).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        servers = [
            {"urls": "stun:stun.l.google.com:19302"},
            {"urls": "stun:stun1.l.google.com:19302"},
            {"urls": "stun:stun.cloudflare.com:3478"},
        ]
        turn_url = os.environ.get("TURN_URL", "").strip()
        turn_user = os.environ.get("TURN_USERNAME", "").strip()
        turn_cred = os.environ.get("TURN_CREDENTIAL", "").strip()
        if turn_url:
            entry = {"urls": [u.strip() for u in turn_url.split(",") if u.strip()]}
            if turn_user:
                entry["username"] = turn_user
            if turn_cred:
                entry["credential"] = turn_cred
            servers.append(entry)
        self._send_json(200, {"iceServers": servers, "turnConfigured": bool(turn_url)})
