"""Runs the portfolio on your own computer and opens it in your browser.

    python serve.py            only this computer can open it
    python serve.py --phone    phones on the same Wi-Fi can open it too
"""
import functools, http.server, os, socket, sys, threading, webbrowser

phone = "--phone" in sys.argv
folder = os.path.dirname(os.path.abspath(__file__))


class Handler(http.server.SimpleHTTPRequestHandler):
    # set the types here, because Windows sometimes has the wrong ones saved
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2"}

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")  # a refresh always shows your latest edit
        super().end_headers()

    def log_message(self, *args):
        pass


class Server(http.server.ThreadingHTTPServer):
    allow_reuse_address = os.name != "nt"  # on Windows this would let two servers share a port


def start():
    for port in range(8000, 8020):
        try:
            return Server(("0.0.0.0" if phone else "127.0.0.1", port), functools.partial(Handler, directory=folder)), port
        except OSError:
            continue
    sys.exit("Ports 8000 to 8019 are all busy. Close another server and try again.")


server, port = start()
url = f"http://localhost:{port}"
print(f"\n  Your portfolio is running at {url}")
if phone:
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("10.255.255.255", 1))
        print(f"  On your phone, open http://{s.getsockname()[0]}:{port}")
    except OSError:
        print("  Could not find this computer's Wi-Fi address.")
    finally:
        s.close()
print("  Keep this window open. Press Ctrl+C to stop.\n", flush=True)
threading.Timer(0.6, webbrowser.open, [url]).start()
try:
    server.serve_forever()
except KeyboardInterrupt:
    print("  Stopped.")
