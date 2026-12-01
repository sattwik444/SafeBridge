import functools
import http.server
import os
import socketserver
import subprocess
import threading
import time

ROOT = os.path.dirname(os.path.abspath(__file__))
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
PDF_OUT = os.path.join(ROOT, "prototype.pdf")
SHOT_DIR = os.path.join(ROOT, "_verify_shots")
os.makedirs(SHOT_DIR, exist_ok=True)


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def main():
    handler = functools.partial(QuietHandler, directory=ROOT)
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    base = f"http://127.0.0.1:{port}/index.html"

    try:
        # 1. Generate prototype.pdf from storyboard view
        pdf_cmd = [
            CHROME,
            "--headless=new",
            "--disable-gpu",
            "--no-pdf-header-footer",
            "--virtual-time-budget=3000",
            f"--print-to-pdf={PDF_OUT}",
            f"{base}?storyboard=1",
        ]
        subprocess.run(pdf_cmd, check=True, timeout=45)
        print(f"Generated PDF: {PDF_OUT} ({os.path.getsize(PDF_OUT)} bytes)")

        # 2. Capture verification screenshots of key views
        shots = [
            ("user_home.png", "440,890", f"{base}?screen=home&auth=1&clean=1"),
            ("manager_queue.png", "440,890", f"{base}?screen=responder-dashboard&role=manager&clean=1"),
            ("manager_people.png", "440,890", f"{base}?screen=responder-people&role=manager&clean=1"),
            ("manager_person_profile.png", "440,890", f"{base}?screen=responder-person&role=manager&clean=1"),
        ]
        for fname, win_size, url in shots:
            out_path = os.path.join(SHOT_DIR, fname)
            cmd = [
                CHROME,
                "--headless=new",
                "--disable-gpu",
                f"--window-size={win_size}",
                "--virtual-time-budget=2500",
                f"--screenshot={out_path}",
                url,
            ]
            subprocess.run(cmd, check=True, timeout=30)
            print(f"Captured {fname}: {os.path.getsize(out_path)} bytes")
    finally:
        httpd.shutdown()
        httpd.server_close()


if __name__ == "__main__":
    main()
