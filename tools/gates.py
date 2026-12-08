"""The hard gates for Tekan (rubric tekan_v1, G1 to G8). Usage: python tools/gates.py [--skip-urls] [G3 G5 ...]

Every gate drives the real app in a headless browser against a local server and prints PASS or FAIL with the reason.
The exit code is the number of failed gates. Results are also written to tools/out/gates.json.
"""
import json
import os
import re
import sys
import urllib.request

from playwright.sync_api import sync_playwright

PROXIES = urllib.request.getproxies()  # read before browser.py clears them for the local server

import browser  # noqa: E402

OUT = browser.ROOT / "tools" / "out"
SAFE = {"tekan.safety": "1"}
WIDTHS = [320, 390, 768, 1024, 1440]
PREGNANCY = ["li4", "sp6", "gb21", "cv12", "st25", "cv6", "bl23"]
# Where each point has to be on the figure (metres, left side): (axis, low, high) boxes all have to hold.
PLACES = {
    "head": [("y", 1.46, 1.70)],
    "shoulder": [("y", 1.30, 1.46)],
    "chest": [("y", 1.12, 1.30), ("x", -0.01, 0.12)],
    "belly": [("y", 0.90, 1.12), ("x", -0.01, 0.12)],
    "arm": [("x", 0.26, 0.50), ("y", 0.95, 1.25)],
    "leg": [("y", 0.0, 0.50), ("x", 0.08, 0.30)],
}
WHERE = {
    "yintang": "head", "bl2": "head", "taiyang": "head", "li20": "head", "gv20": "head", "gb20": "head", "anmian": "head",
    "gb21": "shoulder", "cv17": "chest", "cv12": "belly", "st25": "belly", "cv6": "belly", "bl23": "belly",
    "li11": "arm", "pc6": "arm", "te6": "arm", "lu7": "arm", "ht7": "arm", "li4": "arm", "si3": "arm",
    "st36": "leg", "bl40": "leg", "sp6": "leg", "ki3": "leg", "lr3": "leg", "ki1": "leg",
}
CLAIM = re.compile(r"\b(cures?|cured|heals?|healed|guaranteed?|miracle)\b|menyembuhkan|pasti sembuh|ajaib", re.I)

DATA_JS = """async () => {
  const data = await import('./data.js');
  const strings = await import('./strings.js');
  const geo = await import('./points_geo.js');
  return { POINTS: data.POINTS, SOURCES: data.SOURCES, AILMENTS: data.AILMENTS, SAFETY: data.SAFETY, VERSION: data.VERSION,
           STR: strings.STR, GEO: geo.POINT_GEO, REGIONS: geo.REGION_GEO, GUIDES: geo.GUIDE_GEO };
}"""

CONTRAST_JS = """() => {
  const parse = (value) => {
    const m = value.match(/rgba?\\(([^)]+)\\)/);
    if (!m) return null;
    const parts = m[1].split(/[ ,\\/]+/).filter(Boolean).map(Number);
    return { r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1 };
  };
  const lum = ({ r, g, b }) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const over = (top, under) => ({
    r: top.r * top.a + under.r * (1 - top.a), g: top.g * top.a + under.g * (1 - top.a),
    b: top.b * top.a + under.b * (1 - top.a), a: 1 });
  const backgroundOf = (element) => {
    const layers = [];
    for (let node = element; node; node = node.parentElement) {
      const colour = parse(getComputedStyle(node).backgroundColor);
      if (colour && colour.a > 0) { layers.push(colour); if (colour.a >= 1) break; }
    }
    let result = { r: 255, g: 255, b: 255, a: 1 };
    for (const layer of layers.reverse()) result = over(layer, result);
    return result;
  };
  const bad = [];
  let checked = 0;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (!node.textContent.trim()) continue;
    const element = node.parentElement;
    if (seen.has(element) || element.closest('#labels, noscript, script, style')) continue;
    seen.add(element);
    const box = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    if (!box.width || !box.height || style.visibility === 'hidden' || Number(style.opacity) === 0) continue;
    if (element.closest('#stage') && !element.closest('#hud')) continue;  // words over the 3D picture are checked by eye
    const colour = parse(style.color);
    if (!colour) continue;
    const background = backgroundOf(element);
    const ink = over(colour, background);
    const a = lum(ink), b = lum(background);
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    const size = parseFloat(style.fontSize);
    const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
    checked += 1;
    if (ratio < (large ? 3 : 4.5)) bad.push(`${element.tagName.toLowerCase()}.${element.className} "${node.textContent.trim().slice(0, 30)}" ${ratio.toFixed(2)}`);
  }
  return { checked, bad };
}"""

TARGETS_JS = """() => {
  const bad = [];
  let checked = 0;
  for (const element of document.querySelectorAll('a, button, input, label.check')) {
    const box = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    if (!box.width || !box.height || style.visibility === 'hidden' || element.closest('dialog:not([open])')) continue;
    if (element.tagName === 'INPUT' && element.closest('label.check')) continue;  // the whole label is the target
    checked += 1;
    if (box.height < 43.5 || box.width < 43.5) bad.push(`${element.tagName.toLowerCase()}#${element.id}.${element.className} ${Math.round(box.width)}x${Math.round(box.height)}`);
  }
  return { checked, bad };
}"""


class Run:
    def __init__(self, chrome, base):
        self.chrome = chrome
        self.base = base
        self.results = {}

    def page(self, path="", width=1440, height=900, touch=False, storage=SAFE):
        return browser.open_page(self.chrome, self.base, path, width, height, 1, touch, storage)

    def record(self, gate, failures, detail):
        self.results[gate] = {"pass": not failures, "failures": failures, "detail": detail}
        print(f"{gate} {'PASS' if not failures else 'FAIL'}  {detail}", flush=True)
        for line in failures[:12]:
            print(f"   - {line}", flush=True)


def g1(run):
    failures, pages = [], 0
    for width, height, touch in [(390, 844, True), (1440, 900, False)]:
        for path in ["", "?lang=id", "#/headache", "#/nausea/pc6", "#/back/bl23", "?speed=30#/insomnia/go", "#/insomnia/done"]:
            page = run.page(path, width, height, touch)
            page.wait_for_timeout(1500)
            pages += 1
            failures += [f"{width} {path or '/'}: {problem}" for problem in page.problems]
            page.context.close()
    run.record("G1", failures, f"{pages} page loads at 390 and 1440, no console errors or failed requests")


def g2(run, data):
    failures = []
    page = run.page("")
    worst = 0.0
    for ailment in data["AILMENTS"]:
        page.evaluate("(hash) => { location.hash = hash; }", f"#/{ailment['id']}")
        page.wait_for_function("(id) => window.tekan.route().ailment === id", arg=ailment["id"])
        title = page.inner_text("#panel h1")
        if title != ailment["name"]["en"]:
            failures.append(f"{ailment['id']}: title is {title!r}")
        if page.evaluate("window.tekan.body.state().markers") < len(ailment["points"]):
            failures.append(f"{ailment['id']}: fewer markers than points")
        for entry in ailment["points"]:
            if entry["id"] not in data["POINTS"]:
                failures.append(f"{ailment['id']}: unknown point {entry['id']}")
    for point_id, point in data["POINTS"].items():
        geo = data["GEO"].get(point_id)
        if not geo:
            failures.append(f"{point_id}: no geometry")
            continue
        sides = ["M"] if point["side"] == "mid" else ["L", "R"]
        gaps = [page.evaluate("([id, side]) => window.tekan.body.surfaceGap(id, side)", [point_id, side]) for side in sides]
        for side, gap in zip(sides, gaps):
            if gap is None or gap > 0.003:
                failures.append(f"{point_id} {side}: {gap} m from the surface")
            else:
                worst = max(worst, gap)
        if len(gaps) == 2 and None not in gaps and abs(gaps[0] - gaps[1]) > 0.002:
            failures.append(f"{point_id}: left and right differ by {abs(gaps[0] - gaps[1]):.4f} m")
        if point["side"] == "mid" and abs(geo["p"][0]) > 1e-6:
            failures.append(f"{point_id}: a midline point is off the midline")
        if point["side"] != "mid" and geo["p"][0] <= 0.005:
            failures.append(f"{point_id}: a side point is not on the figure's left")
        for axis, low, high in PLACES[WHERE[point_id]]:
            value = geo["p"]["xyz".index(axis)]
            if not low <= value <= high:
                failures.append(f"{point_id}: {axis}={value} is outside the {WHERE[point_id]} ({low} to {high})")
    # The finger-width ruler: every point that names a landmark has one on the mesh, a sane distance away.
    guided = {point_id for point_id, point in data["POINTS"].items() if point.get("guide")}
    if guided != set(data["GUIDES"]):
        failures.append(f"ruler landmarks and points with a guide differ: {sorted(guided ^ set(data['GUIDES']))}")
    for point_id in sorted(guided & set(data["GUIDES"])):
        ticks = data["POINTS"][point_id]["guide"]["ticks"]
        gap = sum((a - b) ** 2 for a, b in zip(data["GUIDES"][point_id]["p"], data["GEO"][point_id]["p"])) ** 0.5
        low, high = (0.010 * ticks, 0.026 * ticks) if ticks else (0.005, 0.12)
        if not low <= gap <= high:
            failures.append(f"{point_id}: ruler is {gap * 100:.1f} cm for {ticks} finger-widths")
    page.context.close()
    run.record("G2", failures, f"{len(data['AILMENTS'])} complaints open, {len(data['POINTS'])} points, worst gap {worst * 1000:.2f} mm, {len(guided)} rulers")


def g3(run, data):
    failures = []
    page = run.page("?speed=6#/nausea/go")
    state = lambda: page.evaluate("window.tekan.body.state()")
    session = lambda: page.evaluate("(() => { const s = window.tekan.session(); return s && { index: s.index, stage: s.stage, side: s.side, clock: s.clock }; })()")
    start = state()
    page.wait_for_timeout(1500)
    if not session():
        failures.append("no session after opening #/<complaint>/go")
    page.wait_for_function("window.tekan.session() && window.tekan.session().stage === 'press'", timeout=20000)
    page.wait_for_timeout(700)
    near = state()
    moved = sum((a - b) ** 2 for a, b in zip(start["camera"], near["camera"])) ** 0.5
    if moved < 0.3:
        failures.append(f"camera moved only {moved:.2f} m towards the point")
    if not near["thumb"]:
        failures.append("the pressing thumb is not shown")
    depths, clocks, times = [], [], []
    for _ in range(12):
        depths.append(state()["pressDepth"])
        clocks.append(session()["clock"])
        times.append(page.inner_text("#time"))
        page.wait_for_timeout(120)
    if max(depths) - min(depths) < 0.2:
        failures.append(f"press depth hardly changes: {min(depths)} to {max(depths)}")
    if clocks[-1] <= clocks[0] or len(set(times)) < 2:
        failures.append(f"timer does not advance: {times[0]} to {times[-1]}")
    page.click("#main")
    paused = session()["clock"]
    page.wait_for_timeout(500)
    if abs(session()["clock"] - paused) > 0.01:
        failures.append("pause does not stop the clock")
    page.click("#main")
    page.click("#next")
    if session()["index"] != 1:
        failures.append("Next does not go to the next point")
    page.click("#previous")
    if session()["index"] != 0:
        failures.append("Previous does not go back")
    page.context.close()
    page = run.page("?speed=60#/nausea/go")
    try:
        page.wait_for_function("location.hash.endsWith('/done')", timeout=45000)
        if "session done" not in page.inner_text("#panel").lower():
            failures.append("done screen has no title")
    except Exception:
        failures.append(f"the session never reached the done screen (at {session()})")
    page.context.close()
    run.record("G3", failures, f"camera moved {moved:.2f} m, press depth {min(depths):.2f} to {max(depths):.2f}, timer {times[0]} to {times[-1]}, pause/next/previous/done")


def g4(run):
    failures, targets = [], 0
    for width in WIDTHS:
        height = 700 if width < 768 else 900
        for path in ["", "?lang=id", "#/headache", "?lang=id#/period", "#/nausea/pc6", "?speed=1#/headache/go", "#/headache/done"]:
            page = run.page(path, width, height, width < 768)
            page.wait_for_timeout(500)
            sizes = page.evaluate("({ doc: document.documentElement.scrollWidth, body: document.body.scrollWidth, panel: document.getElementById('panel').scrollWidth - document.getElementById('panel').clientWidth, win: innerWidth })")
            if sizes["doc"] > sizes["win"] or sizes["body"] > sizes["win"] or sizes["panel"] > 1:
                failures.append(f"{width} {path or '/'}: sideways overflow {sizes}")
            found = page.evaluate(TARGETS_JS)
            targets += found["checked"]
            failures += [f"{width} {path or '/'}: small target {item}" for item in found["bad"]]
            page.context.close()
    page = run.page("#/headache/go", 390, 700, True, storage=None)
    page.wait_for_selector("dialog#safety[open]")
    found = page.evaluate(TARGETS_JS)
    failures += [f"390 safety dialog: small target {item}" for item in found["bad"]]
    page.context.close()
    run.record("G4", sorted(set(failures)), f"no sideways overflow at {WIDTHS}; {targets} tap targets at least 44 px")


def g5(run, data):
    failures = []
    page = run.page("#/headache/go", storage=None)
    try:
        page.wait_for_selector("dialog#safety[open]", timeout=8000)
        if page.evaluate("window.tekan.session()") is not None:
            failures.append("the session started before the safety notice was accepted")
        page.click("#agree")
        page.wait_for_function("window.tekan.session() !== null", timeout=8000)
    except Exception as error:
        failures.append(f"safety notice: {str(error)[:120]}")
    page.context.close()
    for ailment in data["AILMENTS"]:
        for language in ("en", "id"):
            if len(ailment["doctor"].get(language, "")) < 30:
                failures.append(f"{ailment['id']}: no doctor text in {language}")
    for point_id in PREGNANCY:
        if data["POINTS"][point_id].get("pregnancy") != "skip":
            failures.append(f"{point_id}: no pregnancy flag")
    page = run.page("#/period/sp6")
    if "not in pregnancy" not in page.inner_text("#panel").lower():
        failures.append("the pregnancy warning is not shown on a flagged point")
    page.context.close()
    words = json.dumps([data["POINTS"], data["AILMENTS"], data["SAFETY"], data["STR"]], ensure_ascii=False)
    for name in ("index.html", "README.md", "manifest.webmanifest"):
        path = browser.ROOT / name
        if path.exists():
            words += path.read_text(encoding="utf-8")
    words = words.replace("Nothing here promises a cure", "").replace("never says it cures", "")
    failures += [f"claim word: ...{words[max(0, m.start() - 40):m.end() + 20]}..." for m in CLAIM.finditer(words)]
    for language in ("en", "id"):
        if len(data["SAFETY"][language]) < 4:
            failures.append(f"safety list in {language} is short")
    run.record("G5", failures, f"safety notice first, doctor text for {len(data['AILMENTS'])} complaints in 2 languages, {len(PREGNANCY)} pregnancy flags, no claim words")


def fetch_json(url):
    request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"})
    opener = urllib.request.build_opener(urllib.request.ProxyHandler(PROXIES))
    bypass = os.environ.pop("NO_PROXY", None)  # browser.py sets it for the local server; the registries are outside
    try:
        with opener.open(request, timeout=40) as reply:
            return json.loads(reply.read().decode("utf-8", "replace"))
    finally:
        if bypass is not None:
            os.environ["NO_PROXY"] = bypass


def answers(url):
    """Is this a real record? Publisher pages refuse scripts, so the registries behind the links are asked instead:
    the DOI handle server for doi.org links and NCBI E-utilities for PubMed and PMC links."""
    try:
        doi = re.match(r"https://doi\.org/(.+)$", url)
        pubmed = re.match(r"https://pubmed\.ncbi\.nlm\.nih\.gov/(\d+)/?$", url)
        pmc = re.match(r"https://pmc\.ncbi\.nlm\.nih\.gov/articles/PMC(\d+)/?$", url)
        if doi:
            reply = fetch_json("https://doi.org/api/handles/" + doi.group(1))
            return reply.get("responseCode") == 1, "DOI registered"
        if pubmed or pmc:
            database, number = ("pubmed", pubmed.group(1)) if pubmed else ("pmc", pmc.group(1))
            reply = fetch_json(
                f"https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db={database}&id={number}&retmode=json"
            )
            record = reply.get("result", {}).get(number, {})
            title = record.get("title", "")
            return bool(title) and "error" not in record, f"{database} record: {title[:50]}"
        return False, "an address this check cannot confirm (use a DOI, PubMed or PMC link)"
    except Exception as error:
        return False, str(error)[:80]


def g6(run, data, check_urls=True):
    failures, notes = [], []
    for ailment in data["AILMENTS"]:
        evidence = ailment["evidence"]
        if evidence["level"] not in ("studied", "mixed", "traditional"):
            failures.append(f"{ailment['id']}: unknown evidence level {evidence['level']}")
        if evidence["source"] not in data["SOURCES"]:
            failures.append(f"{ailment['id']}: source {evidence['source']} is not in SOURCES")
        for language in ("en", "id"):
            if len(evidence["text"].get(language, "")) < 40:
                failures.append(f"{ailment['id']}: no evidence text in {language}")
    used = {ailment["evidence"]["source"] for ailment in data["AILMENTS"]}
    for key in data["SOURCES"]:
        if key not in used:
            failures.append(f"source {key} is never cited")
    if check_urls:
        for key, source in data["SOURCES"].items():
            good, note = answers(source["url"])
            notes.append(f"{key} {note}")
            if not good:
                failures.append(f"{key}: {source['url']} did not answer ({note})")
    run.record("G6", failures, f"{len(data['AILMENTS'])} evidence lines cite {len(used)} sources; " + ("; ".join(notes) if notes else "addresses not checked"))


def pairs(node, path, failures):
    if isinstance(node, dict):
        if set(node) == {"en", "id"} or ("en" in node and "id" in node and len(node) == 2):
            for language in ("en", "id"):
                if not isinstance(node[language], str) or not node[language].strip():
                    failures.append(f"{path}: empty {language}")
            return 1
        if "en" in node or "id" in node and isinstance(node.get("id"), dict):
            if not ("en" in node and "id" in node):
                failures.append(f"{path}: one language only")
        return sum(pairs(value, f"{path}.{key}", failures) for key, value in node.items())
    if isinstance(node, list):
        return sum(pairs(value, f"{path}[{index}]", failures) for index, value in enumerate(node))
    return 0


def g7(run, data):
    failures = []
    english, indonesian = data["STR"]["en"], data["STR"]["id"]
    for key in sorted(set(english) ^ set(indonesian)):
        failures.append(f"strings.js: {key} is in one language only")
    for key in english:
        if key in indonesian and re.findall(r"\{\w+\}", english[key]) != re.findall(r"\{\w+\}", indonesian[key]):
            failures.append(f"strings.js: {key} has different placeholders")
    count = pairs(data["POINTS"], "POINTS", failures) + pairs(data["AILMENTS"], "AILMENTS", failures)
    if len(data["SAFETY"]["en"]) != len(data["SAFETY"]["id"]):
        failures.append("SAFETY has a different number of lines per language")
    page = run.page("?lang=id#/headache")
    if page.inner_text("#panel h1") != next(a for a in data["AILMENTS"] if a["id"] == "headache")["name"]["id"]:
        failures.append("?lang=id does not switch the page to Indonesian")
    page.context.close()
    manifest = json.loads((browser.ROOT / "manifest.webmanifest").read_text(encoding="utf-8"))
    if manifest.get("display") != "standalone":
        failures.append("manifest display is not standalone")
    for icon in manifest.get("icons", []):
        if not (browser.ROOT / icon["src"].lstrip("./")).exists():
            failures.append(f"manifest icon {icon['src']} is missing")
    html = (browser.ROOT / "index.html").read_text(encoding="utf-8")
    touch = re.search(r'rel="apple-touch-icon" href="\./([^"]+)"', html)
    if not touch or not (browser.ROOT / touch.group(1)).exists():
        failures.append("no apple-touch-icon")
    worker = (browser.ROOT / "sw.js").read_text(encoding="utf-8")
    if f'"tekan-{data["VERSION"]}"' not in worker:
        failures.append("sw.js cache name does not follow VERSION")
    for name in re.findall(r'"\./([^"]+)"', worker):
        if name and not (browser.ROOT / name).exists():
            failures.append(f"sw.js lists {name}, which is missing")
    # Offline: load once with the service worker, cut the network, load again.
    page = run.page("?sw=1")
    try:
        page.wait_for_function("navigator.serviceWorker.controller !== null", timeout=20000)
        page.wait_for_function("caches.open('tekan-%s').then((c) => c.keys()).then((k) => k.length >= 15)" % data["VERSION"], timeout=20000)
        page.context.set_offline(True)
        page.problems.clear()
        page.goto(run.base + "?sw=1#/nausea/pc6")
        page.reload()
        page.wait_for_selector("html[data-ready='1']", timeout=20000)
        page.wait_for_timeout(800)
        if "Inner Gate" not in page.inner_text("#panel"):
            failures.append("offline: the point page did not render")
        if page.evaluate("window.tekan.body ? window.tekan.body.state().markers : 0") < 1:
            failures.append("offline: the 3D body did not load")
    except Exception as error:
        failures.append(f"offline: {str(error)[:140]}")
    page.context.close()
    run.record("G7", failures, f"{len(english)} interface strings and {count} content texts in both languages; manifest standalone, apple-touch-icon, works offline")


def g8(run):
    failures, checked = [], 0
    for path in ["", "?lang=id", "#/headache", "#/nausea/pc6", "#/period/sp6", "?speed=30#/headache/go", "#/headache/done"]:
        for width, height in [(390, 844), (1440, 900)]:
            page = run.page(path, width, height, width < 768)
            page.wait_for_timeout(600)
            found = page.evaluate(CONTRAST_JS)
            checked += found["checked"]
            failures += [f"{path or '/'}: {item}" for item in found["bad"]]
            page.context.close()
    page = run.page("")
    page.click("#info")
    page.wait_for_selector("dialog#about[open]")
    found = page.evaluate(CONTRAST_JS)
    checked += found["checked"]
    failures += [f"about: {item}" for item in found["bad"]]
    page.context.close()
    run.record("G8", sorted(set(failures)), f"{checked} pieces of text at AA contrast (4.5, or 3 for large)")


def main():
    wanted = [word for word in sys.argv[1:] if word.startswith("G")]
    OUT.mkdir(exist_ok=True)
    server, base = browser.serve()
    with sync_playwright() as playwright:
        chrome = playwright.chromium.launch(args=browser.GPU)
        run = Run(chrome, base)
        page = run.page("")
        data = page.evaluate(DATA_JS)
        page.context.close()
        gates = {
            "G1": lambda: g1(run), "G2": lambda: g2(run, data), "G3": lambda: g3(run, data), "G4": lambda: g4(run),
            "G5": lambda: g5(run, data), "G6": lambda: g6(run, data, "--skip-urls" not in sys.argv),
            "G7": lambda: g7(run, data), "G8": lambda: g8(run),
        }
        for name, gate in gates.items():
            if wanted and name not in wanted:
                continue
            try:
                gate()
            except Exception as error:
                run.record(name, [f"the check itself broke: {str(error)[:300]}"], "error")
        failed = [name for name, result in run.results.items() if not result["pass"]]
        (OUT / "gates.json").write_text(json.dumps(run.results, indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"gates: {len(run.results) - len(failed)}/{len(run.results)} pass" + (f", failed: {', '.join(failed)}" if failed else ""), flush=True)
        sys.stdout.flush()
        os._exit(len(failed))  # leaving the browser block can hang on Windows; everything is written by now


if __name__ == "__main__":
    main()
