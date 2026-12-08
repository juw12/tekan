"""Open the published site and check it runs: python tools/live_check.py [url]
Checks the page gets ready, the 3D body draws, a session starts, the service worker takes over, and nothing errors."""
import json
import os
import sys
import time

from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "https://juw12.github.io/tekan/"
GPU = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]


def main():
    proxy = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    result = {"url": URL, "problems": []}
    with sync_playwright() as playwright:
        chrome = playwright.chromium.launch(args=GPU, proxy={"server": proxy} if proxy else None)
        context = chrome.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, has_touch=True)
        page = context.new_page()
        page.on("console", lambda message: message.type == "error" and result["problems"].append("console: " + message.text[:200]))
        page.on("pageerror", lambda error: result["problems"].append("error: " + str(error)[:200]))
        page.on("response", lambda response: response.status >= 400 and result["problems"].append(f"{response.status} {response.url}"))
        page.goto(f"{URL}?cb={int(time.time())}", timeout=60000)
        page.wait_for_selector("html[data-ready='1']", timeout=60000)
        result["title"] = page.title()
        result["complaints"] = page.locator(".index a").count()
        result["version"] = page.evaluate("fetch('./versions.json').then((r) => r.json()).then((v) => v[0].version)")
        result["markers"] = page.evaluate("window.tekan && window.tekan.body ? window.tekan.body.state().markers : null")
        page.evaluate("localStorage.setItem('tekan.safety', '1'); location.hash = '#/nausea/go'")
        page.wait_for_selector("#cue", timeout=20000)
        page.wait_for_timeout(2500)
        result["cue"] = page.inner_text("#cue")
        result["guide"] = page.locator(".gd-label").count()
        result["service_worker"] = page.evaluate("navigator.serviceWorker.ready.then((r) => !!r.active)")
        for path in ("shots/pc6.jpg", "icons/social.png", "manifest.webmanifest"):
            status = page.evaluate("(u) => fetch(u).then((r) => r.status)", path)
            if status != 200:
                result["problems"].append(f"{status} {path}")
        page.screenshot(path=os.path.join(os.path.dirname(__file__), "out", "live_390.png"))
        print(json.dumps(result, indent=2), flush=True)
        os._exit(1 if result["problems"] else 0)


if __name__ == "__main__":
    main()
