"""Write the text the outside judges read: what each main screen says, taken from the running app."""
import os
import sys

from playwright.sync_api import sync_playwright

import browser

OUT = browser.ROOT / "tools" / "out"
PAGES = [
    ("Home", "", 0),
    ("Complaint page: tension headache", "#/headache", 0),
    ("Complaint page: nausea", "#/nausea", 0),
    ("Point page: PC6 for nausea", "#/nausea/pc6", 0),
    ("Point page: SP6 for period cramps (a pregnancy-flagged point)", "#/period/sp6", 0),
    ("Guided session, finding stage (first seconds, far point shown with its line)", "#/nausea/go", 1500),
    ("Guided session, pressing stage", "#/nausea/go", 27000),
    ("Done screen", "#/nausea/done", 0),
    ("Home in Bahasa Indonesia", "?lang=id", 0),
]


def main():
    server, base = browser.serve()
    parts = []
    with sync_playwright() as playwright:
        chrome = playwright.chromium.launch(args=browser.GPU)
        for title, path, wait in PAGES:
            page = browser.open_page(chrome, base, path, 1440, 900, 1, False, {"tekan.safety": "1"})
            page.wait_for_timeout(800 + wait)
            parts.append(f"### {title}\n\n{page.inner_text('#panel')}\n")
            page.context.close()
        page = browser.open_page(chrome, base, "#/nausea/go", 1440, 900, 1, False, None)
        page.wait_for_selector("dialog#safety[open]")
        parts.append(f"### Safety notice shown before the first session\n\n{page.inner_text('dialog#safety')}\n")
        page.context.close()
        (OUT / "screens.md").write_text("\n".join(parts), encoding="utf-8")
        print("wrote", OUT / "screens.md", flush=True)
        os._exit(0)


if __name__ == "__main__":
    main()
