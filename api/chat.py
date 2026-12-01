import json
import os
import sys
from http.server import BaseHTTPRequestHandler
from urllib.parse import parse_qs, urlparse

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from backend import llm, storage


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
        qs = parse_qs(urlparse(self.path).query)
        case_id = (qs.get("case_id") or ["SB-4P12"])[0]
        self._send_json(200, {"messages": storage.list_messages(case_id)})

    def do_POST(self):
        length = int(self.headers.get("Content-Length", "0") or 0)
        payload = json.loads((self.rfile.read(length) if length > 0 else b"{}").decode("utf-8") or "{}")
        case_id = (payload.get("caseId") or "SB-4P12").strip()
        user_text = (payload.get("text") or "").strip()
        context = payload.get("context") or {}
        if not user_text:
            self._send_json(400, {"error": "Empty message"})
            return
        history = storage.list_messages(case_id)
        storage.add_message(case_id, "user", user_text)
        result = llm.generate_support_reply(user_text, history=history, context=context)
        storage.add_message(case_id, "llm", result["reply"])
        self._send_json(
            200,
            {
                "reply": result["reply"],
                "provider": result["provider"],
                "error": result.get("error"),
                "messages": storage.list_messages(case_id),
            },
        )
