// Tekan: pick a complaint, see the points on the body, follow the pressing guide.
// This file is the pages and the session. body.js draws the 3D figure; data.js holds the content.
import { VERSION, POINTS, SOURCES, AILMENTS, SAFETY } from "./data.js";
import { STR } from "./strings.js";
import { createBody } from "./body.js";

const query = new URLSearchParams(location.search);
const store = {
  get(key) {
    try {
      return localStorage.getItem(`tekan.${key}`);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(`tekan.${key}`, value);
    } catch {
      /* private mode: the choice just lasts for this visit */
    }
  },
};

const FIND_SECONDS = 20; // time to find the point before pressing starts by itself
const LINK_SECONDS = 3.2; // how long the wide picture of a far point and its line stays
const SWITCH_SECONDS = 4;
const SPEED = Math.max(1, Math.min(60, Number(query.get("speed")) || 1)); // for the checks only

let lang = ["en", "id"].includes(query.get("lang"))
  ? query.get("lang")
  : store.get("lang") || ((navigator.language || "").toLowerCase().startsWith("id") ? "id" : "en");
let pregnant = store.get("pregnant") === "1";
let body = null;
let session = null;
let route = { ailment: null, sub: null };
let startFrom = 0;
let idleClock = 0;

const app = document.getElementById("app");
const panel = document.getElementById("panel");
const stage = document.getElementById("stage");
const safetyDialog = document.getElementById("safety");
const aboutDialog = document.getElementById("about");

const text = (key, values = {}) =>
  (STR[lang][key] ?? STR.en[key] ?? key).replace(/\{(\w+)\}/g, (_, name) => values[name] ?? "");
const say = (pair) => pair[lang] ?? pair.en;
const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const ailmentOf = (id) => AILMENTS.find((ailment) => ailment.id === id);
const sidesOf = (point) => (point.side === "mid" ? ["M"] : ["L", "R"]);

function stepsFor(ailment) {
  return ailment.points
    .filter((entry) => !(pregnant && POINTS[entry.id].pregnancy === "skip"))
    .map((entry) => ({ ...entry, point: POINTS[entry.id], sides: sidesOf(POINTS[entry.id]) }));
}

function minutesFor(steps) {
  const seconds = steps.reduce(
    (sum, step) => sum + step.point.seconds * step.sides.length + FIND_SECONDS + (step.sides.length - 1) * SWITCH_SECONDS,
    0,
  );
  return Math.max(1, Math.round(seconds / 60));
}

function levelChip(level) {
  return `<span class="level ${level}" title="${escapeHtml(text(`${level}Help`))}"><i></i>${escapeHtml(text(level))}</span>`;
}

function pointName(point) {
  return `<span class="hanzi" lang="zh">${point.hanzi}</span> ${escapeHtml(point.pinyin)}`;
}

/** The pressing thumb, and for a measured point the ruler from its landmark. */
function showThumb(id, side, technique, direction) {
  if (!body) return;
  body.setThumb(id, side, technique, direction);
  const guide = id ? POINTS[id].guide : null;
  body.setGuide(guide ? id : null, side, guide ? say(guide.label) : "", guide ? guide.ticks : 0);
}

// ---------- pages ----------
function renderHome() {
  const rows = AILMENTS.map((ailment, index) => {
    const steps = stepsFor(ailment);
    return `<li><a href="#/${ailment.id}">
      <span class="num">${String(index + 1).padStart(2, "0")}</span>
      <span class="name">${escapeHtml(say(ailment.name))}</span>
      ${levelChip(ailment.evidence.level)}
      <span class="meta">${text("points", { n: ailment.points.length })} · ${text("minutes", { n: minutesFor(steps) })}</span>
    </a></li>`;
  }).join("");
  panel.innerHTML = `
    <p class="eyebrow">${escapeHtml(text("tagline"))}</p>
    <h1 class="title">${escapeHtml(text("homeTitle"))}</h1>
    <p class="lead">${escapeHtml(text("homeLead"))}</p>
    <ol class="index">${rows}</ol>
    <ul class="legend">
      ${["studied", "mixed", "traditional"].map((level) => `<li>${levelChip(level)}: ${escapeHtml(text(`${level}Help`))}</li>`).join("")}
    </ul>`;
  if (!body) return;
  body.setPoints(Object.entries(POINTS).map(([id, point]) => ({ id, side: point.side, label: "" })));
  body.setActive(null);
  body.setRegion(null);
  body.setLink(null);
  showThumb(null);
  body.overview();
}

function pointRow(ailment, entry) {
  const point = POINTS[entry.id];
  const skipped = pregnant && point.pregnancy === "skip";
  const flag = point.pregnancy === "skip" ? ` · <span class="tag warn">${escapeHtml(text("notPregnant"))}</span>` : "";
  return `<li class="${skipped ? "skipped" : ""}"><a href="#/${ailment.id}/${entry.id}">
    <span class="code">${point.code}</span>
    <span class="pn">${escapeHtml(say(point.name))}</span>
    <span class="pm">${pointName(point)} · <span class="tag">${escapeHtml(text(entry.kind))}</span>${flag}</span>
  </a></li>`;
}

function showAilmentOnBody(ailment) {
  if (!body) return;
  body.setPoints(ailment.points.map((entry) => ({ id: entry.id, side: POINTS[entry.id].side, label: POINTS[entry.id].code })));
  body.setRegion(ailment.target, text("feltHere"));
}

function frameAilment(ailment) {
  const ids = ailment.points.map((entry) => entry.id);
  const facingBack = ids.filter((id) => body.normalZ(id) < -0.3).length > ids.length / 2;
  body.frame(ids, ailment.target, { back: facingBack });
}

function renderAilment(ailment) {
  const steps = stepsFor(ailment);
  const source = SOURCES[ailment.evidence.source];
  const hasFlag = ailment.points.some((entry) => POINTS[entry.id].pregnancy === "skip");
  panel.innerHTML = `
    <a class="back" href="#/">‹ ${escapeHtml(text("allComplaints"))}</a>
    <h1 class="title">${escapeHtml(say(ailment.name))}</h1>
    <p class="sub">${text("points", { n: steps.length })} · ${text("minutes", { n: minutesFor(steps) })}</p>
    <a class="primary" id="start" href="#/${ailment.id}/go" ${steps.length ? "" : 'aria-disabled="true"'}>${escapeHtml(text("start"))}</a>
    ${steps.length ? "" : `<p class="sub" style="margin-top:10px">${escapeHtml(text("nothingLeft"))}</p>`}
    <div class="section">
      <h3>${escapeHtml(text("view"))}</h3>
      <p>${escapeHtml(say(ailment.view))}</p>
    </div>
    <div class="section">
      <h3>${escapeHtml(text("thePoints"))}</h3>
      <ul class="pointlist">${ailment.points.map((entry) => pointRow(ailment, entry)).join("")}</ul>
      ${
        hasFlag
          ? `<label class="check"><input type="checkbox" id="pregnant" ${pregnant ? "checked" : ""}>${escapeHtml(text("pregnantToggle"))}</label>`
          : ""
      }
    </div>
    <div class="box">
      <h3>${escapeHtml(text("evidence"))} ${levelChip(ailment.evidence.level)}</h3>
      <p>${escapeHtml(say(ailment.evidence.text))}</p>
      <p class="fine">${escapeHtml(text("comboNote"))}</p>
      <a class="src" href="${source.url}" target="_blank" rel="noopener">${escapeHtml(
        text(ailment.evidence.level === "traditional" ? "background" : "source"),
      )}: ${escapeHtml(source.label)}</a>
    </div>
    <div class="box doctor">
      <h3>${escapeHtml(text("doctor"))}</h3>
      <p>${escapeHtml(say(ailment.doctor))}</p>
    </div>`;
  panel.querySelector("#pregnant")?.addEventListener("change", (event) => {
    pregnant = event.target.checked;
    store.set("pregnant", pregnant ? "1" : "0");
    renderAilment(ailment);
  });
  if (!body) return;
  showAilmentOnBody(ailment);
  body.setActive(null);
  body.setLink(null);
  showThumb(null);
  frameAilment(ailment);
}

function renderPoint(ailment, entry) {
  const point = POINTS[entry.id];
  const list = ailment.points;
  const index = list.findIndex((item) => item.id === entry.id);
  const before = list[(index + list.length - 1) % list.length];
  const after = list[(index + 1) % list.length];
  const skipped = pregnant && point.pregnancy === "skip";
  const seconds = point.side === "mid" ? text("oneSpot", { s: point.seconds }) : text("eachSide", { s: point.seconds });
  panel.innerHTML = `
    <a class="back" href="#/${ailment.id}">‹ ${escapeHtml(say(ailment.name))}</a>
    <div class="point-head">
      <span class="code">${point.code}</span>
      <span class="hanzi" lang="zh">${point.hanzi}</span>
      <span class="pinyin">${escapeHtml(point.pinyin)}</span>
    </div>
    <h1 class="title" style="font-size:24px">${escapeHtml(say(point.name))}</h1>
    <p class="sub"><span class="tag">${escapeHtml(text(entry.kind))}</span> · ${escapeHtml(seconds)}</p>
    ${
      point.pregnancy === "skip"
        ? `<div class="box doctor" style="margin-top:0"><h3>${escapeHtml(text("notPregnant"))}</h3><p>${escapeHtml(text("pregnantNote"))}</p></div>`
        : ""
    }
    <div class="section"><h3>${escapeHtml(text("where"))}</h3><p>${escapeHtml(say(point.find))}</p></div>
    <div class="section"><h3>${escapeHtml(text("how"))}</h3><p>${escapeHtml(say(point.press))}</p></div>
    <div class="section"><h3>${escapeHtml(text("why"))}</h3><p>${escapeHtml(say(entry.why))}</p>
      <p class="sub" style="margin-top:8px">${escapeHtml(text(`${entry.kind}Help`))}</p></div>
    <button class="primary" id="start-here" style="margin-top:18px" ${skipped ? "disabled" : ""}>${escapeHtml(text("startHere"))}</button>
    <div class="pager">
      <a class="secondary" style="text-align:center;text-decoration:none;color:inherit;display:grid;place-items:center" href="#/${ailment.id}/${before.id}">‹ ${POINTS[before.id].code}</a>
      <a class="secondary" style="text-align:center;text-decoration:none;color:inherit;display:grid;place-items:center" href="#/${ailment.id}/${after.id}">${POINTS[after.id].code} ›</a>
    </div>`;
  panel.querySelector("#start-here").addEventListener("click", () => {
    startFrom = Math.max(0, stepsFor(ailment).findIndex((step) => step.id === entry.id));
    location.hash = `#/${ailment.id}/go`;
  });
  if (!body) return;
  const side = sidesOf(point)[0];
  showAilmentOnBody(ailment);
  body.setActive(entry.id, side);
  body.setLink(entry.kind === "distal" ? entry.id : null, side, ailment.target);
  const direction = body.focus(entry.id, side);
  showThumb(entry.id, side, point.technique, direction);
  idleClock = 0;
}

// ---------- the guided session ----------
function pressCurve(technique, time) {
  const ease = (value) => value * value * (3 - 2 * value);
  if (technique === "circle") {
    const depth = ease(Math.min(1, time / 1.5));
    return { depth, angle: (time * Math.PI * 2) / 1.7, cue: time % 10 < 4 ? "circleIn" : "circleOut" };
  }
  // A slow breath: in for four counts of the hold, out for six.
  const [rise, hold, fall] = technique === "squeeze" ? [1.5, 10, 1.5] : [2, 10, 2];
  const phase = time % (rise + hold + fall);
  if (phase < rise) return { depth: ease(phase / rise), angle: 0, cue: technique === "squeeze" ? "squeezeIn" : "pressIn" };
  if (phase < rise + hold) return { depth: 1, angle: 0, cue: phase < rise + hold * 0.4 ? "holdIn" : "holdOut" };
  return { depth: 1 - ease((phase - rise - hold) / fall), angle: 0, cue: "easeOff" };
}

function sideLabel(side) {
  return text(side === "L" ? "leftSide" : side === "R" ? "rightSide" : "midline");
}

function startSession(ailment) {
  const steps = stepsFor(ailment);
  if (!steps.length) {
    location.replace(`#/${ailment.id}`);
    return;
  }
  session = {
    ailment,
    steps,
    index: Math.min(startFrom, steps.length - 1),
    side: 0,
    stage: "find",
    clock: 0,
    animation: 0,
    paused: false,
    flown: false,
    began: performance.now(),
    cue: "",
    wakeLock: null,
  };
  startFrom = 0;
  navigator.wakeLock
    ?.request("screen")
    .then((lock) => {
      if (session) session.wakeLock = lock;
      else lock.release();
    })
    .catch(() => {});
  showAilmentOnBody(ailment);
  enterStep();
}

function endSession() {
  session?.wakeLock?.release?.().catch(() => {});
  session = null;
}

function enterStep() {
  const step = session.steps[session.index];
  const side = step.sides[session.side];
  session.clock = 0;
  session.cue = "";
  session.flown = true;
  stage.dataset.mark = step.point.hanzi;
  body?.setActive(step.id, side);
  body?.setLink(step.kind === "distal" ? step.id : null, side, session.ailment.target);
  if (session.stage === "find" && step.kind === "distal" && body) {
    session.flown = false;
    showThumb(null);
    body.frameLink(step.id, side, session.ailment.target);
  } else if (body) {
    const direction = body.focus(step.id, side);
    showThumb(step.id, side, step.point.technique, direction);
  }
  renderSession();
}

function renderSession() {
  const { steps, index, ailment, stage } = session;
  const step = steps[index];
  const point = step.point;
  const side = step.sides[session.side];
  const bars = steps.map((_, at) => `<i class="${at < index ? "done" : at === index ? "now" : ""}"></i>`).join("");
  const finding = stage === "find";
  panel.innerHTML = `
    <div class="session-top">
      <span class="step">${escapeHtml(text("step", { i: index + 1, n: steps.length }))}</span>
      <button class="link" id="end">${escapeHtml(text("end"))}</button>
    </div>
    <div class="bars">${bars}</div>
    <div class="point-head">
      <span class="code">${point.code}</span>
      <span class="hanzi" lang="zh" style="font-size:26px">${point.hanzi}</span>
      <span class="pinyin">${escapeHtml(point.pinyin)}</span>
      <span class="tag">${escapeHtml(text(step.kind))}</span>
    </div>
    <div class="coach">
      <div class="ring" aria-hidden="true">
        <svg viewBox="0 0 120 120"><circle class="track" cx="60" cy="60" r="52"/><circle class="fill" id="ring" cx="60" cy="60" r="52" stroke-dasharray="326.7" stroke-dashoffset="326.7"/></svg>
        <span class="time" id="time"></span>
      </div>
      <div>
        <p class="side" id="side">${escapeHtml(sideLabel(side))}</p>
        <p class="cue" id="cue" aria-live="polite"></p>
      </div>
    </div>
    <p class="tell"><b>${escapeHtml(text(finding ? "where" : "how"))}.</b> ${escapeHtml(say(finding ? point.find : point.press))}</p>
    <p class="tell"><b>${escapeHtml(text("why"))}.</b> ${escapeHtml(say(step.why))}</p>
    <div class="controls">
      <button class="secondary" id="previous">‹ ${escapeHtml(text("previous"))}</button>
      <button class="primary" id="main"></button>
      <button class="secondary" id="next">${escapeHtml(text("next"))} ›</button>
    </div>`;
  panel.scrollTop = 0;
  panel.querySelector("#end").addEventListener("click", () => {
    location.hash = `#/${ailment.id}`;
  });
  panel.querySelector("#previous").addEventListener("click", () => moveStep(-1));
  panel.querySelector("#next").addEventListener("click", () => moveStep(1));
  panel.querySelector("#main").addEventListener("click", () => {
    if (session.stage === "find") beginPress();
    else {
      session.paused = !session.paused;
      paintSession();
    }
  });
  paintSession();
}

function paintSession() {
  // The parts that change many times a second: cue, ring, time, main button.
  if (!session) return;
  const step = session.steps[session.index];
  const point = step.point;
  const cueElement = panel.querySelector("#cue");
  const ring = panel.querySelector("#ring");
  const time = panel.querySelector("#time");
  const main = panel.querySelector("#main");
  if (!cueElement) return;
  let cue = "";
  let fraction = 0;
  let left = point.seconds;
  let button = "";
  if (session.stage === "find") {
    cue = text("findIt");
    button = `${text("startPressing")} · ${Math.max(1, Math.ceil(FIND_SECONDS - session.clock))}`;
  } else if (session.stage === "switch") {
    cue = text("switchSides");
    button = text(session.paused ? "resume" : "pause");
  } else {
    cue = session.paused ? text("paused") : text(pressCurve(point.technique, session.clock).cue);
    fraction = Math.min(1, session.clock / point.seconds);
    left = Math.max(0, Math.ceil(point.seconds - session.clock));
    button = text(session.paused ? "resume" : "pause");
  }
  if (cue !== session.cue) {
    session.cue = cue;
    cueElement.textContent = cue;
  }
  ring.setAttribute("stroke-dashoffset", (326.7 * (1 - fraction)).toFixed(1));
  const clockText = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  if (time.textContent !== clockText) time.textContent = clockText;
  if (main.textContent !== button) main.textContent = button;
}

function beginPress() {
  if (!session.flown && body) {
    const step = session.steps[session.index];
    const side = step.sides[session.side];
    session.flown = true;
    const direction = body.focus(step.id, side);
    showThumb(step.id, side, step.point.technique, direction);
  }
  session.stage = "press";
  session.clock = 0;
  session.paused = false;
  renderSession();
}

function moveStep(by) {
  const target = session.index + by;
  if (target < 0) return;
  if (target >= session.steps.length) {
    finishSession();
    return;
  }
  session.index = target;
  session.side = 0;
  session.stage = "find";
  session.paused = false;
  enterStep();
}

function finishSession() {
  const minutes = Math.max(1, Math.round((performance.now() - session.began) / 60000));
  const count = session.steps.length;
  const ailment = session.ailment;
  endSession();
  navigator.vibrate?.([80, 60, 80]);
  sessionStorage.setItem("tekan.done", JSON.stringify({ count, minutes }));
  location.hash = `#/${ailment.id}/done`;
}

function tickSession(delta) {
  if (!session) {
    // On a point's own page the thumb taps gently to show the spot.
    if (route.sub && route.sub !== "done" && body) {
      idleClock += delta;
      body.pressAt(0.45 * (0.5 - 0.5 * Math.cos((idleClock * Math.PI * 2) / 2.2)), idleClock * 2.4);
    }
    return;
  }
  const step = session.steps[session.index];
  const side = step.sides[session.side];
  session.animation += delta;
  if (!session.paused) session.clock += delta * SPEED;
  if (session.stage === "find") {
    if (!session.flown && session.clock >= LINK_SECONDS) {
      session.flown = true;
      const direction = body.focus(step.id, side);
      showThumb(step.id, side, step.point.technique, direction);
    }
    body?.pressAt(0.4 * (0.5 - 0.5 * Math.cos((session.animation * Math.PI * 2) / 2)), session.animation * 2.4);
    if (session.clock >= FIND_SECONDS) {
      beginPress();
      return;
    }
  } else if (session.stage === "switch") {
    body?.pressAt(0, 0);
    if (session.clock >= SWITCH_SECONDS) {
      session.stage = "press";
      session.clock = 0;
      renderSession();
      return;
    }
  } else {
    const curve = pressCurve(step.point.technique, session.clock);
    if (!session.paused) body?.pressAt(curve.depth, curve.angle);
    if (session.clock >= step.point.seconds) {
      navigator.vibrate?.(70);
      if (session.side + 1 < step.sides.length) {
        session.side += 1;
        session.stage = "switch";
        enterStep();
      } else {
        moveStep(1);
      }
      return;
    }
  }
  paintSession();
}

function renderDone(ailment) {
  let done = { count: stepsFor(ailment).length, minutes: minutesFor(stepsFor(ailment)) };
  try {
    done = JSON.parse(sessionStorage.getItem("tekan.done")) || done;
  } catch {
    /* keep the estimate */
  }
  panel.innerHTML = `
    <div class="done-mark" aria-hidden="true">按</div>
    <h1 class="title">${escapeHtml(text("doneTitle"))}</h1>
    <p class="lead">${escapeHtml(text("doneText", { n: done.count, m: done.minutes }))}</p>
    <div class="box doctor" style="margin-top:0"><h3>${escapeHtml(text("doctor"))}</h3><p>${escapeHtml(text("doneCare"))}</p></div>
    <div class="pager" style="margin-top:18px">
      <a class="secondary" style="text-align:center;text-decoration:none;color:inherit;display:grid;place-items:center" href="#/${ailment.id}/go">${escapeHtml(text("again"))}</a>
      <a class="secondary" style="text-align:center;text-decoration:none;color:inherit;display:grid;place-items:center" href="#/">${escapeHtml(text("allComplaints"))}</a>
    </div>`;
  if (!body) return;
  showAilmentOnBody(ailment);
  body.setActive(null);
  body.setLink(null);
  showThumb(null);
  frameAilment(ailment);
}

// ---------- dialogs ----------
function safetyList() {
  return `<ul>${SAFETY[lang].map((line) => `<li>${escapeHtml(line)}</li>`).join("")}</ul>`;
}

function askSafety() {
  return new Promise((resolve) => {
    safetyDialog.innerHTML = `
      <h2 id="safety-title">${escapeHtml(text("safetyTitle"))}</h2>
      ${safetyList()}
      <div class="row">
        <button class="secondary" value="no">${escapeHtml(text("back"))}</button>
        <button class="primary" id="agree" value="yes">${escapeHtml(text("agree"))}</button>
      </div>`;
    const answer = (agreed) => {
      safetyDialog.close();
      resolve(agreed);
    };
    safetyDialog.querySelector("#agree").addEventListener("click", () => answer(true));
    safetyDialog.querySelector('[value="no"]').addEventListener("click", () => answer(false));
    safetyDialog.addEventListener("cancel", () => resolve(false), { once: true });
    safetyDialog.showModal();
  });
}

async function showAbout() {
  let versions = [];
  try {
    versions = await fetch("./versions.json").then((reply) => reply.json());
  } catch {
    /* offline before the first full load: the list is simply left out */
  }
  const sources = Object.values(SOURCES)
    .map((source) => `<li><a href="${source.url}" target="_blank" rel="noopener">${escapeHtml(source.label)}</a></li>`)
    .join("");
  const history = versions
    .map(
      (entry) =>
        `<li><b>${escapeHtml(entry.version)}</b> · ${escapeHtml(entry.date)} · ${escapeHtml(entry.title)}<br><span class="small">${entry.changes.map(escapeHtml).join(" ")}</span></li>`,
    )
    .join("");
  aboutDialog.innerHTML = `
    <h2 id="about-title">Tekan <span class="small">v${VERSION}</span></h2>
    <p>${escapeHtml(text("aboutText"))}</p>
    <h3>${escapeHtml(text("safetyTitle"))}</h3>
    ${safetyList()}
    <h3>${escapeHtml(text("sources"))}</h3>
    <ul>${sources}</ul>
    <h3>${escapeHtml(text("versions"))}</h3>
    <ul class="versions">${history}</ul>
    <p class="small">${escapeHtml(text("credits"))}</p>
    <p class="small">${escapeHtml(text("install"))}</p>
    <div class="row"><button class="primary" id="close-about">${escapeHtml(text("close"))}</button></div>`;
  aboutDialog.querySelector("#close-about").addEventListener("click", () => aboutDialog.close());
  aboutDialog.showModal();
}

// ---------- routing ----------
function readRoute() {
  const [ailment = "", sub = ""] = location.hash.replace(/^#\/?/, "").split("/");
  return { ailment: ailmentOf(ailment) ? ailment : null, sub: sub || null };
}

async function navigate(early = false) {
  const next = readRoute();
  if (session) endSession();
  route = next;
  const ailment = next.ailment ? ailmentOf(next.ailment) : null;
  let view = "home";
  stage.dataset.mark = "按";
  if (!ailment) {
    renderHome();
  } else if (next.sub === "go" && early) {
    view = "ailment";
    renderAilment(ailment);
  } else if (next.sub === "go") {
    if (store.get("safety") !== "1") {
      renderAilment(ailment);
      app.dataset.view = "ailment";
      const agreed = await askSafety();
      if (!agreed) {
        location.replace(`#/${ailment.id}`);
        return;
      }
      store.set("safety", "1");
    }
    view = "session";
    app.dataset.view = view;
    startSession(ailment);
  } else if (next.sub === "done") {
    view = "done";
    renderDone(ailment);
  } else if (next.sub && ailment.points.some((entry) => entry.id === next.sub)) {
    view = "point";
    stage.dataset.mark = POINTS[next.sub].hanzi;
    renderPoint(ailment, ailment.points.find((entry) => entry.id === next.sub));
  } else {
    view = "ailment";
    renderAilment(ailment);
  }
  app.dataset.view = view;
  if (view !== "session") panel.scrollTop = 0;
  document.title = ailment ? `${say(ailment.name)} · Tekan` : `Tekan: ${text("tagline").toLowerCase()}`;
}

function paintChrome() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-t]").forEach((element) => {
    element.textContent = text(element.dataset.t);
  });
  document.getElementById("lang").textContent = text("language");
  document.getElementById("info").setAttribute("aria-label", text("about"));
  document.getElementById("turn").textContent = text("turn");
  document.getElementById("recentre").textContent = text("recentre");
  document.getElementById("hint").textContent = text("dragHint");
}

function pickPoint(id) {
  if (session || !route.ailment) return;
  if (ailmentOf(route.ailment).points.some((entry) => entry.id === id)) location.hash = `#/${route.ailment}/${id}`;
}

async function boot() {
  paintChrome();
  document.getElementById("lang").addEventListener("click", () => {
    lang = lang === "en" ? "id" : "en";
    store.set("lang", lang);
    paintChrome();
    navigate();
  });
  document.getElementById("info").addEventListener("click", showAbout);
  document.getElementById("turn").addEventListener("click", () => body?.turnAround());
  document.getElementById("recentre").addEventListener("click", () => body?.recentre());
  window.addEventListener("hashchange", () => navigate());
  document.addEventListener("keydown", (event) => {
    if (!session || event.target.closest("dialog")) return;
    if (event.key === "ArrowRight") moveStep(1);
    if (event.key === "ArrowLeft") moveStep(-1);
  });

  const shot = query.get("shot");
  if (shot) document.body.classList.add("shot");
  else navigate(true); // the words are there before the 3D body has loaded

  try {
    body = await createBody(document.getElementById("body"), document.getElementById("labels"), {
      onPick: pickPoint,
      onReady: () => {
        document.documentElement.dataset.ready = "1";
      },
    });
    body.onFrame = tickSession;
  } catch (error) {
    console.warn("3D body not available:", error);
    const note = document.getElementById("stage-note");
    note.textContent = text("no3d");
    note.hidden = false;
    document.getElementById("hud").hidden = true;
    document.documentElement.dataset.ready = "1";
    // Without the 3D body the session still needs a clock.
    let before = performance.now();
    const tick = (now) => {
      tickSession(Math.min(0.1, (now - before) / 1000));
      before = now;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  if (shot && body && POINTS[shot]) {
    // One clean picture of a point, for the Telegram bot: ?shot=li4 (close) or ?shot=li4&wide=1 (whole body).
    const point = POINTS[shot];
    const side = sidesOf(point)[0];
    body.setPoints([{ id: shot, side: point.side, label: query.get("wide") ? "" : point.code }]);
    body.setActive(shot, side);
    if (query.get("wide")) body.overview({ back: body.normalZ(shot) < -0.3, instant: true });
    else {
      body.focus(shot, side, { instant: true });
      if (point.guide) body.setGuide(shot, side, say(point.guide.label), point.guide.ticks);
    }
  } else {
    navigate();
  }

  window.tekan = { version: VERSION, body, session: () => session, route: () => route, lang: () => lang };
  if ("serviceWorker" in navigator && (location.protocol === "https:" || query.get("sw")) && !shot) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
}

boot();
