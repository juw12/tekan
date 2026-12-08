"""Every point close up with the thumb pressing, on one sheet, to check views by eye.
Usage: python tools/point_sheet.py [point ...]  ->  tools/out/points_<n>.png"""
import os
import re
import sys

from PIL import Image
from playwright.sync_api import sync_playwright

import browser

OUT = browser.ROOT / "tools" / "out"


def main():
    OUT.mkdir(exist_ok=True)
    source = (browser.ROOT / "points_geo.js").read_text(encoding="utf-8")
    names = sys.argv[1:] or re.findall(r"^  (\w+): \{\"p\"", source.split("REGION_GEO")[0], re.M)
    server, base = browser.serve()
    pictures = []
    with sync_playwright() as playwright:
        chrome = playwright.chromium.launch(args=browser.GPU)
        page = browser.open_page(chrome, base, "", 600, 600)
        page.evaluate("document.body.classList.add('shot')")
        page.wait_for_timeout(300)
        for name in names:
            page.evaluate(
                """async (id) => { const b = window.tekan.body; b.setPoints([{ id, side: 'both', label: '' }]);
                const { POINTS } = await import('./data.js'); const guide = POINTS[id].guide;
                b.setActive(id, 'L'); b.setRegion(null); b.setLink(null);
                const d = b.focus(id, 'L', { instant: true }); b.setThumb(id, 'L', 'squeeze', d); b.pressAt(1, 0);
                b.setGuide(guide ? id : null, 'L', guide ? guide.label.en : '', guide ? guide.ticks : 0); }""",
                name,
            )
            page.wait_for_timeout(350)
            pictures.append(Image.open(__import__("io").BytesIO(page.locator("#stage").screenshot())).convert("RGB").resize((360, 360)))
        print("problems:", page.problems, flush=True)
    columns = 4
    for start in range(0, len(pictures), 12):
        group = pictures[start : start + 12]
        rows = (len(group) + columns - 1) // columns
        board = Image.new("RGB", (columns * 360, rows * 360), (0, 0, 0))
        for index, picture in enumerate(group):
            board.paste(picture, ((index % columns) * 360, (index // columns) * 360))
        board.save(OUT / f"points_{start // 12}.png")
    os._exit(0)


if __name__ == "__main__":
    main()
