import json
import os
import sys
from http.server import BaseHTTPRequestHandler

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from backend import storage


class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        storage.init_db(force_reseed=True)
        body = json.dumps(storage.list_cases_and_people()).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(body)
