"""Shared by the checks and the picture tools: a local server for the app and a headless browser."""
import functools
import http.server
import os
import socketserver
import threading
from pathlib import Path

for name in ("HTTP_PROXY", "HTTPS_PROXY", "http_proxy", "https_proxy", "ALL_PROXY", "all_proxy"):
    os.environ.pop(name, None)
os.environ["NO_PROXY"] = "*"

ROOT = Path(__file__).resolve().parent.parent
GPU = ["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"]


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".json": "application/json",
        ".webmanifest": "application/manifest+json",
        ".bin": "application/octet-stream",
    }

    def log_message(self, *args):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def serve(folder=ROOT):
    """Start a server for the app on a free port. Returns (server, base url)."""
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    server = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Handler, directory=str(folder)))
    server.daemon_threads = True
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, f"http://127.0.0.1:{server.server_address[1]}/"


def open_page(browser, base, path="", width=1440, height=900, scale=1, touch=False, storage=None):
    """A fresh page on the app. Console errors and failed requests are collected on page.problems."""
    context = browser.new_context(
        viewport={"width": width, "height": height}, device_scale_factor=scale, has_touch=touch, is_mobile=touch
    )
    if storage:
        context.add_init_script(
            "for (const [k, v] of Object.entries(%s)) localStorage.setItem(k, v);" % __import__("json").dumps(storage)
        )
    page = context.new_page()
    page.problems = []
    page.on("console", lambda message: page.problems.append(message.text) if message.type == "error" else None)
    page.on("pageerror", lambda error: page.problems.append(f"pageerror: {error}"))
    page.on("requestfailed", lambda request: page.problems.append(f"failed: {request.url}"))
    page.on(
        "response",
        lambda response: page.problems.append(f"{response.status}: {response.url}") if response.status >= 400 else None,
    )
    page.goto(base + path)
    page.wait_for_selector("html[data-ready='1']", timeout=30000)
    return page
