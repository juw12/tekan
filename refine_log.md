# Tekan refine log

Goal: a TCM acupressure app. Pick what ails you, see the points on a 3D body, follow an animated guide for pressing each one,
and read how the point is said to help and what studies found. Plus a Telegram bot with the same content.
Goal beyond the goal: someone with a headache opens it and correctly finds and presses the right point within a minute,
and trusts it because it says what is tradition and what is evidence.

Rubric: tekan_v1 (frozen 2026-12-07 before any UI was written). MAX_ROUNDS 5, DONE 8.5, keep-best.

## Run queue

- [x] 1. Mesh, point placement (26 points, 9 regions) -> points_geo.js
- [x] 2. Content (data.js): 26 points, 13 complaints, 6 sources, EN + ID
- [x] 3. App: index.html, styles.css, app.js, manifest, service worker, icons, version history
- [x] 4. Gates G1-G8 (tools/gates.py), captures at 390 and 1440, v0 score, rounds
- [x] 5. Point pictures for the bot (shots/<point>.jpg)
- [x] 6. Repo juw12/tekan, security audit, Pages, live check, four versions
- [x] 7. Bot in juw12/bots: bot + checks + README + version, PR, merge, deploy (#97, 0.52.0; waits for its token)
- [x] 8. Sync: repo facts (unchanged), profile README (juw12/juw12 c9230ac), portfolio card (art 5eba1f9, catalog
       juw12/projects 398dd09, sync run 47975647366), landing page juw12.github.io/p/tekan/ (site 081469b),
       signing list (web-shells-signing 4c6f5d5), Obsidian and Cairn through remember.py
- [x] 9. Final report

## Assumptions

- Assumed: the app is called Tekan ("press" in Indonesian). Repo juw12/tekan, static PWA with no build step, on GitHub Pages.
- Assumed: public repo. GitHub Pages on a free account needs it, and the content is general self-care, nothing private.
- Assumed: English + Bahasa Indonesia, with hanzi and pinyin for every point name.
- Assumed: 13 everyday complaints for version 1 (headache, nausea, sleep, stress, neck, low back, period pain, digestion,
  constipation, blocked nose, tired eyes, fatigue, common cold). No serious disease is offered.
- Assumed: the app never says "cure". Each complaint shows the traditional view apart from what studies found,
  with a source whose title, journal and year were checked against PubMed or the DOI registry, and when to see a doctor.
- Assumed: the body is the MakeHuman base mesh (CC0). three.js r160 (MIT) is vendored so the app works offline.
- Assumed: point locations follow the WHO standard (2008), placed by proportional cun measured on this mesh
  (tools/place_points.py) and checked by eye on gridded pictures.
- Assumed: the bot lives in the private monorepo juw12/bots as a new bot (earlier decision: one Worker, each bot its own
  id, address and token). Its BotFather token can only come from Juwen, so the bot ships deployed and waiting for it.
- Assumed: like Juwen's other bots, the Tekan bot answers in one linked place (a group or his own chat), not to anyone
  who finds it. A bot open to the public is a different design (no link code) and is left for him to ask for.
- Assumed: the bots repo's rule "no line longer than 90 characters" is not asked of Tekan's answers: they are
  sentences (where a point is, how to press), Telegram wraps them. Their length is checked instead (a message, a caption).
- Assumed: the bot's clock round is ten past and twenty to the hour outside 10:00-19:00, the only slot that kept the
  Worker under its 50 questions to D1 a round once the sell bot (merged the same morning) had taken five past.
- Assumed: the open Dependabot pull request in juw12/tekan (workflow action bumps) is left for Juwen to merge.
- Assumed: the profile's "58 projects in progress" was a stale count (63 bullets, and the group headings add up to 63);
  with Tekan it is set to 64, the number of bullets.
- Assumed: look = warm paper and ink, cinnabar red accent, jade secondary, system serif headings, no web fonts.

## Rubric tekan_v1 (frozen)

Hard gates (pass or fail, checked by tools/gates.py unless noted):

- G1 no console errors or failed requests at 390 and 1440 wide
- G2 every complaint opens; every point has geometry within 3 mm of the mesh surface, in the expected body region;
  left and right are mirror images
- G3 the guided session runs: camera moves to the point, the press animation plays, the timer advances,
  next and back work, the done screen shows
- G4 no horizontal overflow at 320, 390, 768, 1024 and 1440; tap targets at least 44 px
- G5 safety: disclaimer before the first session, doctor text for every complaint, pregnancy flag on LI4, SP6, GB21
  and the belly and low-back points, word scan finds no "cure" or "heals" claim
- G6 every evidence line cites a source from SOURCES and every source URL answers
- G7 EN and ID complete with the same keys; PWA: manifest standalone, apple-touch-icon, service worker works offline
- G8 text contrast AA
- G9 bot: every command answered in checks, no token in the repo, security audit passes
- Ship gates: security_v1, four versions, version history in the app, five sync surfaces

Soft criteria (0-10, anchors at 4 / 7 / 10; 10 = what the best team in the field would ship):

- C1 30% point accuracy and clarity on the 3D body. 4 = dots roughly in the area; 7 = on the right landmark and easy to
  see from the default view; 10 = a stranger finds the point on their own body from the picture alone
- C2 25% guidance and animation. 4 = text steps and a static dot; 7 = camera flies to the point, press rhythm and timer
  are clear; 10 = feels like a calm coach, the pace matches breathing, nothing to work out
- C3 20% honesty and usefulness of the explanation. 4 = generic claims; 7 = traditional view and evidence apart, sourced;
  10 = a sceptic and a believer both find it fair, and it says when to stop and see a doctor
- C4 15% visual identity. 4 = default template; 7 = consistent and its own; 10 = recognisable from a screenshot
- C5 10% phone ergonomics. 4 = works; 7 = one-thumb use, body and text both visible; 10 = nothing gets in the way

## Rounds

| round | version | gates | C1 | C2 | C3 | C4 | C5 | total | judge | kept | note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | v0 | 8/8 | 7 | 8 | 8 | 7 | 7 | 7.45 | council-judged (3 judges: Pega-Vision, Pega-Thinking, GLM-5.3-Flash) | yes | baseline; judge totals 7.45 to 8.25, no split criteria |
| 1 | v1 | 8/8 | 8 | 9 | 9 | 9 | 8 | 8.60 | council-judged (3 judges, same three) | yes | finger-width ruler from a landmark on 10 points; finding stage 12 s -> 20 s; breath 4 s in / 6 s out; "Studied" -> "Some evidence" and "Tekan cites no trial" said in words; point name in brush script behind the body; taller 3D view and pinned session buttons on phone; judge totals 8.2 to 8.9, no split criteria |

stop: target met after round 1 (8.60 >= DONE 8.5). Kept v1. Rounds used 1 of 5.

Judges disagreed with a choice I kept: one v0 judge wanted bigger home markers; they stay small so 26 points remain readable.

Left by the judges for a later version (not done, not claimed): a ruler for the other 16 points; an "I need more time"
button and a ring that grows and shrinks with the breath; a line saying the multi-point routines were not tested as
combinations; a back-view hint for BL23, GB20 and Anmian; adjustable breath pace.

## Round 2: closing the unverified items (8 Dec 2026)

Not a scored round. No judge ran, so the score stays 8.60 for v1. This round only checked what the first report listed
as not verified, and fixed what the checks found. Site version 1.0.1, desktop shell 1.0.1, bot 0.52.1.

| item | what was done | result |
|---|---|---|
| point texts | every location line compared with the WHO 2008 standard text | 23 standard points agree; HT7, SI3 and Yintang lines made more exact; Yintang, Taiyang and Anmian are extra points outside that standard; ST25 may sit up to 8 mm too far out, BL23 height cannot be counted on this body; see docs/point-audit.md |
| practitioner review | not done | still open; docs/point-audit.md has an empty column for it |
| sources | all six read (PubMed abstracts, Hsieh in full) | nausea now cites the 2025 Cochrane update (77 trials, low confidence), not the 2015 one; wording fixed for nausea, stress, back and cold; the seven "Traditional use" links are labelled "Background" |
| routines | not tested as combinations, and cannot be by me | the app and the bot now say so under every complaint |
| body model licence | LICENSE.md of MakeHuman read; assets/body.bin rebuilt from the base mesh | CC0 confirmed; rebuild is byte-identical |
| gates | moved to a GitHub Windows runner, run on every change (.github/workflows/gates.yml) | 8/8 on 1.0.1 |
| Windows app | released 1.0.0 file started plainly on Juwen's Windows 10 PC | BUG: showed "can't reach the internet" behind the company proxy while the window could load the site. Fixed: the window decides, no separate request. The build of the fix (run 47981472852) opened Tekan on the same PC |
| smoke test | it skipped the code path that failed | now makes the app's own request fail in every run, plus an offline run; passes on Windows, macOS Apple silicon and macOS Intel runners |
| macOS app | started on GitHub's Mac runners only | not started on a person's Mac; a handoff to the MacBook is waiting |
| Android app | emulator only | not started on a real phone (no phone connected here) |
| bot pictures | all 26 picture links fetched through the bot's own code against the live site | 26/26 answer as JPEG, same bytes as the repo |
| bot in a real chat | not done | needs the BotFather token, which only Juwen can create |
| signing-key repo | security audit run on juw12/web-shells-signing | gates pass; one medium finding by design (the keystore itself, private repo); Dependabot alerts turned on |

- Assumed: the WHO wording was taken from quotes of the WHO PDF found by web search, not from a printed copy.
- Assumed: citing the 2025 Cochrane update in place of the 2015 review is what Juwen wants, since PubMed marks the old
  one as updated.
- Assumed: turning on Dependabot alerts for the signing-key repo falls under the standing security gate.
- Assumed: the gates may run on a GitHub runner instead of this PC, because the PC was over its load limit.
- Assumed: one 12.7 MB download and app starts of about 15 s count as light work on this PC.
- Assumed: the exact reason the packed app's own request failed behind the proxy does not need pinning down, since the
  fix removes that request from the decision.
- Assumed: the desktop shell fix is recorded as a line in the 1.0.1 entry of the version history, not as a new site
  version, because the site itself did not change.
