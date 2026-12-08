"""Pictures of every point for the Telegram bot: whole body on the left, close-up on the right -> shots/<point>.jpg

Usage: python tools/bot_shots.py [point ...]
"""
import io
import os
import sys

from PIL import Image
from playwright.sync_api import sync_playwright

import browser

OUT = browser.ROOT / "shots"
SIZE = 640


def main():
    OUT.mkdir(exist_ok=True)
    server, base = browser.serve()
    with sync_playwright() as playwright:
        chrome = playwright.chromium.launch(args=browser.GPU)
        page = browser.open_page(chrome, base, "", SIZE, SIZE)
        points = sys.argv[1:] or page.evaluate("import('./data.js').then((data) => Object.keys(data.POINTS))")
        page.context.close()
        for point in points:
            halves = []
            for query in (f"?shot={point}&wide=1", f"?shot={point}"):
                page = browser.open_page(chrome, base, query, SIZE, SIZE)
                page.wait_for_timeout(700)
                halves.append(Image.open(io.BytesIO(page.screenshot())).convert("RGB"))
                if page.problems:
                    print(point, "problems:", page.problems, flush=True)
                page.context.close()
            picture = Image.new("RGB", (SIZE * 2 + 8, SIZE), "#f4efe6")
            picture.paste(halves[0], (0, 0))
            picture.paste(halves[1], (SIZE + 8, 0))
            picture.save(OUT / f"{point}.jpg", "JPEG", quality=84, optimize=True)
            print(point, flush=True)
        os._exit(0)


if __name__ == "__main__":
    main()
