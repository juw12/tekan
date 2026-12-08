"""Take pictures of the app to look at. Usage: python tools/shoot.py [name ...]  ->  tools/out/shot_<name>.png"""
import os
import sys

from playwright.sync_api import sync_playwright

import browser

OUT = browser.ROOT / "tools" / "out"
SAFE = {"tekan.safety": "1"}
# name: (path, width, height, wait ms, touch) or with a sixth item, a selector: the picture is of that element only
SHOTS = {
    "home_1440": ("", 1440, 900, 900, False),
    "home_390": ("", 390, 844, 900, True),
    "home_id_390": ("?lang=id", 390, 844, 900, True),
    "ailment_1440": ("#/headache", 1440, 900, 1800, False),
    "ailment_390": ("#/headache", 390, 844, 1800, True),
    "back_1440": ("#/back", 1440, 900, 1800, False),
    "point_1440": ("#/headache/li4", 1440, 900, 2600, False),
    "point_390": ("#/nausea/pc6", 390, 844, 2600, True),
    "link_1440": ("#/headache/go", 1440, 900, 2400, False),
    "find_1440": ("#/headache/go", 1440, 900, 9000, False),
    "press_1440": ("#/headache/go", 1440, 900, 27000, False),
    "pc6_1440": ("#/nausea/pc6", 1440, 900, 2600, False),
    "gb20_1440": ("#/headache/gb20", 1440, 900, 2600, False),
    "yintang_1440": ("#/headache/yintang", 1440, 900, 2600, False),
    "press_390": ("#/nausea/go", 390, 844, 27000, True),
    "done_390": ("#/nausea/done", 390, 844, 1500, True),
    "social_1200": ("#/headache", 1200, 630, 2200, False),  # copied to icons/social.png
    "evidence_390": ("#/headache", 390, 844, 1800, True, "#panel .box"),
    "evidence_id_390": ("?lang=id#/headache", 390, 844, 1800, True, "#panel .box"),
    "evidence_nausea_390": ("#/nausea", 390, 844, 1800, True, "#panel .box"),
}


def main():
    OUT.mkdir(exist_ok=True)
    wanted = sys.argv[1:] or list(SHOTS)
    server, base = browser.serve()
    with sync_playwright() as playwright:
        chrome = playwright.chromium.launch(args=browser.GPU)
        for name in wanted:
            path, width, height, wait, touch, *only = SHOTS[name]
            page = browser.open_page(chrome, base, path, width, height, 2 if touch else 1, touch, SAFE)
            page.wait_for_timeout(wait)
            if only:
                box = page.locator(only[0]).first
                box.scroll_into_view_if_needed()
                box.screenshot(path=str(OUT / f"shot_{name}.png"))
                link = box.locator("a.src").bounding_box()
                inside = page.evaluate("(el) => el.scrollWidth <= el.clientWidth + 1", box.element_handle())
                print(name, "link height:", round(link["height"]), "fits its box:", inside, flush=True)
            else:
                page.screenshot(path=str(OUT / f"shot_{name}.png"))
            print(name, "problems:", page.problems, flush=True)
            page.context.close()
    sys.stdout.flush()
    os._exit(0)


if __name__ == "__main__":
    main()
