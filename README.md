# Tekan

Acupressure you can follow. Pick what is bothering you, see the points on a 3D body, and follow an animated guide
for pressing each one. Every complaint shows the traditional Chinese medicine view apart from what studies found,
with the source, and says when to see a doctor.

**Open it:** https://juw12.github.io/tekan/

![Tekan on a phone and a desktop](docs/tekan.png)

## What it does

- 13 everyday complaints: tension headache, nausea, trouble falling asleep, stress, stiff neck, lower back ache,
  period cramps, indigestion, constipation, stuffy nose, tired eyes, low energy, common cold.
- 26 points on a 3D body, each with its code, Chinese name and pinyin: 23 by the WHO standard locations (2008) and
  three extra points outside it (Yintang, Taiyang, Anmian) by their usual textbook location.
- A guided session: the camera flies to the point, a thumb shows where and how to press, a ring counts the seconds,
  and the cue follows a slow breath. Left side, then right side, then the next point.
- A dotted line from a far point to where the problem is felt, with the traditional reason for the link.
- A finger-width ruler from a landmark you can feel (wrist crease, kneecap, ankle bone, navel) to the point.
- "Some evidence", "Mixed evidence" or "Traditional use" on every complaint, with a link to the study or review
  and its limits. Where Tekan cites no trial, it says so.
- Points that are traditionally avoided in pregnancy are marked and can be left out with one switch.
- English and Bahasa Indonesia. Works offline once opened.

Tekan is a self-care guide, not medical advice. It does not diagnose and it does not replace treatment.

## Get it

| Device | How |
|---|---|
| iPhone, iPad | Open https://juw12.github.io/tekan/ in Safari, then Share > Add to Home Screen |
| Android | [Tekan-android.apk](https://github.com/juw12/tekan/releases/download/android/Tekan-android.apk): open the file on the phone and allow your browser to install apps once. Or open the link in Chrome and choose Install app |
| Windows | [Tekan-Windows-Setup.exe](https://github.com/juw12/tekan/releases/download/desktop/Tekan-Windows-Setup.exe) (no admin needed; not code-signed, so choose More info > Run anyway), or [Tekan-Windows-Portable.zip](https://github.com/juw12/tekan/releases/download/desktop/Tekan-Windows-Portable.zip) |
| Mac | [Tekan-macOS-AppleSilicon.dmg](https://github.com/juw12/tekan/releases/download/desktop/Tekan-macOS-AppleSilicon.dmg) or [Tekan-macOS-Intel.dmg](https://github.com/juw12/tekan/releases/download/desktop/Tekan-macOS-Intel.dmg) (not notarized: System Settings > Privacy & Security > Open Anyway) |

The Android, Windows and Mac apps are a window around the live site, so they update when the site does.

## Telegram bot

The same content as a chat: pick a complaint, get the points with a picture of each and the steps, and open the 3D
guide from a button. The bot lives in the private bots repository and uses the pictures in `shots/`.

Commands: `/tekan` (the complaints), `/tekan headache`, `/point LI4`, `/safety`; in Indonesian `/keluhan`,
`/titik`, `/aman`. The bot keeps nothing about who asks what. It is built and deployed (8 Dec 2026) but not
started yet: it has no public address until its token is set.

## Privacy

No account and no server of its own. Tekan keeps three choices in your browser (the language, the pregnancy switch,
and that you have read the safety note) and nothing else. The 3D engine and the body model are part of the app, so the
only site it loads from is its own address on GitHub Pages, which sees your IP address like any site you visit.

## Limits

- The points were placed by measurement on this one body model and checked by eye and by the gates. The wording of
  all 23 standard points was compared with the WHO text on 8 Dec 2026 (three lines were made more exact). No
  acupuncturist or other practitioner has reviewed the placement: [docs/point-audit.md](docs/point-audit.md) is the
  list for that review, with two points marked as doubtful (ST25 may sit a little too far out, and the height of
  BL23 cannot be counted on a body with no spine).
- The studies cited tested their own protocols. Tekan's routines were not tested as the combinations shown here,
  and the app says so under every complaint. Seven complaints are marked "Traditional use": Tekan cites no trial
  for them, and the link there is labelled "Background", not "Source".
- The finger-width ruler is drawn for 10 of the 26 points, the ones measured from a landmark.
- The Windows app was started on one real Windows PC on 8 Dec 2026. Version 1.0.0 showed its "can't reach the
  internet" page there, behind a company proxy, although the site was reachable. Version 1.0.1 lets the window itself
  decide and opened Tekan on the same PC. The Mac apps were started only on GitHub's Mac machines and the Android app
  only on an emulator, not yet on a person's Mac or phone. The Telegram bot has not answered a real chat.

## Run it yourself

No build step. Serve the folder and open it:

```
python -m http.server 8000
```

Checks (needs Python with Playwright):

```
python tools/gates.py          # the eight hard gates (also run on every change by .github/workflows/gates.yml)
python tools/shoot.py          # pictures of the main screens
python tools/place_points.py   # re-place the points on the mesh
```

## How the points are placed

`tools/place_points.py` casts a ray at the body surface for each point, using proportional measures taken on the mesh
(forearm 12 cun, lower leg 16 cun, navel to breastbone 8 cun). `tools/gates.py` then checks in the running app that
every point sits within 3 mm of the skin, in the right part of the body, the same on both sides.

## Sources

The evidence lines cite these. Each abstract was read on PubMed (Hsieh in full on PMC) on 8 Dec 2026 and the wording
in the app was set to what it says:

- Lee et al. Cochrane Database of Systematic Reviews, 2025, the update of the 2015 review (cited for nausea)
- Hsieh et al. BMJ, 2006 (cited for lower back ache)
- Zick et al. JAMA Oncology, 2016 (cited for low energy)
- Au et al. Acupuncture in Medicine, 2015 (cited for stress)
- Smith et al. Cochrane Database of Systematic Reviews, 2016 (cited for period cramps)
- Song et al. Complementary Therapies in Medicine, 2015, a systematic review of self-acupressure (background where a
  complaint has little or no research of its own)

Links are in the app under "About and safety".

## Credits and licence

Code: MIT, see [LICENSE](LICENSE). Body model: MakeHuman base mesh, CC0 (read in MakeHuman's own licence file; the
model in the app rebuilds byte for byte from their file). 3D engine: three.js, MIT.
Details in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Version history: [CHANGELOG.md](CHANGELOG.md).
