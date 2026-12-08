#!/usr/bin/env python3
"""Open the built Tekan desktop app and check its window really shows Tekan.

    python desktop/smoke_test.py --built              the app in desktop/dist/ (after build.py)
    python desktop/smoke_test.py PATH/TO/Tekan.exe     an installed copy
    python desktop/smoke_test.py desktop/tekan_app.py  the program before it is built (needs pywebview)
    add --local-site to serve this checkout instead of the live site
    add --offline to give the app an address nothing answers on: its window has to show the offline page

The app runs with TEKAN_WINDOW_TEST set, so it writes a report once the page has loaded and closes
itself. Passes when the page is Tekan, the app started (the page with its scripts and something on it) and the page can store data.
The app's own request to the site is refused on purpose in every run (a proxy nothing listens on), as on a company
network: the window has to load Tekan all the same.
"""

import argparse
import functools
import http.server
import json
import os
import socket
import subprocess
import sys
import tempfile
import threading
import time

DESKTOP = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(DESKTOP)
LIVE_URL = "https://juw12.github.io/tekan/"


def built_app():
    if sys.platform == "win32":
        return os.path.join(DESKTOP, "dist", "Tekan", "Tekan.exe")
    return os.path.join(DESKTOP, "dist", "Tekan.app", "Contents", "MacOS", "Tekan")


def serve_site():
    """Serve this checkout (the site is the repository itself) on a free loopback port."""
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=REPO)
    handler.log_message = lambda *args: None
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return "http://127.0.0.1:%d/" % server.server_address[1]


def dead_address():
    """A loopback address nothing listens on (a port that was free a moment ago)."""
    with socket.socket() as probe:
        probe.bind(("127.0.0.1", 0))
        return "http://127.0.0.1:%d" % probe.getsockname()[1]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("app", nargs="?", help="the Tekan program to open")
    parser.add_argument("--built", action="store_true", help="open the app in desktop/dist/")
    parser.add_argument("--local-site", action="store_true", help="serve this checkout instead of the live site")
    parser.add_argument("--offline", action="store_true", help="nothing answers: expect the offline page")
    args = parser.parse_args()
    app = built_app() if args.built or not args.app else args.app
    if not os.path.isfile(app):
        raise SystemExit("Not found: %s" % app)

    url = dead_address() + "/" if args.offline else serve_site() if args.local_site else LIVE_URL
    folder = tempfile.mkdtemp(prefix="tekan-smoke-")
    report = os.path.join(folder, "report.json")
    env = dict(os.environ, TEKAN_WINDOW_TEST=report, TEKAN_DESKTOP_URL=url)
    # The program's own request goes to a proxy nothing listens on and fails; the window does not use it.
    dead = dead_address()
    env.update(HTTP_PROXY=dead, HTTPS_PROXY=dead, NO_PROXY="")
    for name in ("http_proxy", "https_proxy", "no_proxy", "ALL_PROXY", "all_proxy"):
        env.pop(name, None)
    print("Opening %s on %s" % (app, url), flush=True)
    started = time.time()
    process = subprocess.Popen([sys.executable, app] if app.endswith(".py") else [app], env=env)
    try:
        process.wait(timeout=180)
    except subprocess.TimeoutExpired:
        process.kill()
        raise SystemExit("The app did not close itself within 180 s")
    if not os.path.isfile(report):
        raise SystemExit("The app exited (code %s) without a report" % process.returncode)
    with open(report, encoding="utf-8") as handle:
        result = json.load(handle)
    print(json.dumps(result, indent=2))

    with open(os.path.join(DESKTOP, "shell.json"), encoding="utf-8") as handle:
        version = json.load(handle)["version"]
    problems = []
    if args.offline:
        if result.get("method") != "window":
            problems.append("no native window (%s)" % (result.get("error") or result.get("method")))
        if not result.get("offline") or not str(result.get("url") or "").startswith("file:"):
            problems.append("the offline page was not shown (the window is on %r)" % result.get("url"))
        if problems:
            raise SystemExit("FAILED: " + "; ".join(problems))
        print("OK: with nothing answering, the window showed the offline page in %.0f s" % (time.time() - started))
        return
    if result.get("offline"):
        problems.append("the window showed the offline page")
    if result.get("method") != "window":
        problems.append("no native window (%s)" % (result.get("error") or result.get("method")))
    if "Tekan" not in str(result.get("title") or ""):
        problems.append("page title is %r" % result.get("title"))
    if not str(result.get("url") or "").startswith(url):
        problems.append("the window is on %r" % result.get("url"))
    if not result.get("app"):
        problems.append("Tekan did not start in the page (missing: the page with its scripts and something on it)")
    if not result.get("storage"):
        problems.append("the page cannot store data")
    if result.get("version") != version:
        problems.append("the app says version %r, desktop/shell.json says %r" % (result.get("version"), version))
    if problems:
        raise SystemExit("FAILED: " + "; ".join(problems))
    print("OK: Tekan %s opened in its own window (%s) in %.0f s" % (version, result.get("toolkit"), time.time() - started))


if __name__ == "__main__":
    main()
