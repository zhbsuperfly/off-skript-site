// off skript v2: boot, one render loop, and every section's motion. Scroll is Lenis; WebGL lives in gl.js,
// which (with three.js) is loaded on demand so the first screen doesn't wait for it.
import Lenis from "lenis";
import { intro } from "./intro.js";
import { skin } from "./skin.js";
import { cursors } from "./cursors.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - Math.pow(1 - t, 3), easeIn = (t) => t * t;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const touch = matchMedia("(hover: none)").matches;
let vw = innerWidth, vh = innerHeight;

/* ================================================================== projects
   Each project: id, name, tags. Either mark + bg (3 colours) for the WebGL liquid card, or media (poster + video)
   for real footage, shown as a DOM card. Optional for the case study: client, year, story, link.
   placeholder: true shows the "placeholder" labels. */
const PROJECTS = [
  {
    id: "gstar-x-marshall", name: "g-star raw × marshall", tags: "concept • product renders • film • pitch page",
    client: "self-initiated concept", year: "2026", tag: "concept",
    media: { poster: "/p/gstar-x-marshall/img/teaser-poster-1280.jpg", video: "/p/gstar-x-marshall/media/teaser-loop.mp4" },
    bg: ["#0b0b0b", "#2a2620", "#b8954f"],
    story: "a special-edition marshall speaker dressed in g-star raw denim, pitched to both brands without a brief. we made all of it: the idea, the product renders, an 8-second film and the pitch page. it's a concept, not affiliated with either brand.",
    link: "/p/gstar-x-marshall/",
    // both brands' own logos over the footage (single-colour SVG masks, coloured in style.css)
    lockup: `<i class="lk lk-gstar"></i><b class="lk-x">×</b><i class="lk lk-marshall"></i>`,
  },
];
const list = $(".project-list");
PROJECTS.forEach((p, i) => {
  const a = document.createElement("a");
  a.className = "project"; a.href = `#work/${p.id}`; a.dataset.index = i; a.dataset.cursor = "view";
  const letters = [...p.name].map((ch, k, arr) => {
    const mid = (arr.length - 1) / 2;
    return `<span class="l" style="transition-delay:${(Math.abs(k - mid) / arr.length * 0.5).toFixed(3)}s">${ch === " " ? " " : ch}</span>`;
  }).join("");
  a.innerHTML = `
    <div class="project-media" style="--bgA:${p.bg[0]}">${p.media
      ? `<div class="shot"><img src="${p.media.poster}" alt="" loading="lazy" /><video muted loop playsinline preload="none" disablepictureinpicture aria-hidden="true" src="${p.media.video}"></video></div>${p.lockup ? `<div class="lockup" role="img" aria-label="${p.name}">${p.lockup}</div>` : ""}${p.tag ? `<span class="tag-pill">${p.tag}</span>` : ""}`
      : `<div class="fallback"><img src="${p.mark}" alt="" /></div>`}</div>
    <div class="project-foot">
      <div class="line-1">${p.placeholder ? `<span class="ph">placeholder</span>` : ""}<span class="tags" data-text="${p.tags}"></span></div>
      <div class="line-2"><svg class="arrow" viewBox="0 0 24 24"><path d="M3 12 H 19 M13 6 Q 16 9 20 12 Q 16 15 13 18" /></svg><span class="name" aria-label="${p.name}">${letters}</span></div>
    </div>`;
  list.appendChild(a);
});
const projectEls = $$(".project");
if (PROJECTS.length === 1) list.classList.add("solo");
// real footage cards: the loop plays only while the card is on screen
const shotIO = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) e.target.classList.add("seen");
  const v = $("video", e.target); if (!v || reduce) return;
  if (e.isIntersecting && !v.dataset.cued) { v.dataset.cued = 1; v.currentTime = 1.8; }   // the teaser opens on dark frames: start on the knobs
  if (e.isIntersecting) v.play().then(() => v.classList.add("on")).catch(() => {}); else v.pause();
}), { threshold: 0.25 });
projectEls.forEach((el, i) => { if (PROJECTS[i].media) shotIO.observe(el); });
$(".work-count").textContent = `(${String(PROJECTS.length).padStart(2, "0")})`;
if (PROJECTS.some((p) => p.placeholder)) $(".work-note").prepend("placeholder projects until the real work lands. ");

/* ================================================================== sound (off until asked) */
const Sound = {
  ctx: null, on: false, last: 0,
  toggle() {
    this.on = !this.on;
    if (this.on && !this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (this.ctx && this.on) this.ctx.resume();
    document.body.classList.toggle("sound-on", this.on);
    $(".sound").setAttribute("aria-pressed", this.on);
    $(".sound-label").textContent = this.on ? "sound on" : "sound off";
    if (this.on) this.blip(660, 0.07);
  },
  env(g, t, a, d, v) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); },
  blip(f = 520, v = 0.05) {
    if (!this.on) return; const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.6, t + 0.09);
    this.env(g, t, 0.005, 0.16, v); o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.2);
  },
  pop(size = 1) {
    if (!this.on) return; const now = performance.now(); if (now - this.last < 45) return; this.last = now;
    const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain(), f = 160 + 240 / size;
    o.type = "sine"; o.frequency.setValueAtTime(f * 1.8, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.06);
    this.env(g, t, 0.002, 0.12, 0.06); o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.15);
  },
  swoosh(dur = 0.6, from = 300, to = 2400, v = 0.12) {
    if (!this.on) return; const c = this.ctx, t = c.currentTime, n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    f.type = "bandpass"; f.Q.value = 1.2; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.value = v; s.buffer = b; s.connect(f).connect(g).connect(c.destination); s.start(t);
  },
};
$(".sound").addEventListener("click", () => Sound.toggle());

/* ================================================================== cursor */
const cur = $(".cursor"), curLabel = $(".cursor span"), nav = $(".nav");
const light = { x: -0.2, y: 0.3 };                                     // the one light: logo and materials both read it
const mouse = { x: vw / 2, y: vh / 2, sx: vw / 2, sy: vh / 2, on: 0 };
addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = e.pointerType === "mouse" ? 1 : 0; }, { passive: true });
document.addEventListener("pointerleave", () => (mouse.on = 0));
document.addEventListener("pointerover", (e) => {
  const h = e.target.closest("[data-cursor]");
  cur.classList.toggle("hide", !!e.target.closest(".pill, .blob-btn"));      // these light up themselves; never cover their label
  cur.classList.toggle("big", !!h); curLabel.textContent = h ? h.dataset.cursor : "";
  if (h && h !== Sound.lastHover) { Sound.blip(480 + Math.random() * 200, 0.03); Sound.lastHover = h; }
  if (!h) Sound.lastHover = null;
});

/* ================================================================== scroll */
const lenis = new Lenis({ autoRaf: false, lerp: reduce ? 1 : 0.1, wheelMultiplier: 1 });
lenis.stop();
window.__os = { lenis };
$$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
  const id = a.getAttribute("href");
  if (id.startsWith("#work/")) return;
  const t = id === "#top" ? 0 : $(id);
  if (t === null) return;
  e.preventDefault(); lenis.scrollTo(t, { duration: 1.4 });
  if (a.classList.contains("skip")) { t.tabIndex = -1; t.focus({ preventScroll: true }); }
}));

/* ================================================================== WebGL */
const canvas = $("#gl");
const webglOK = () => { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; } };
const useGL = webglOK() && !reduce && !/[?&]nogl/.test(location.search);   // ?nogl previews the fallback
let mat = null;                                                         // the materials (src/skin.js); null = CSS fallback
let gl = null;                                                          // set only once WebGL is fully ready; until then the DOM fallback shows

/* ================================================================== work: title, typing, letter drop */
const title = $(".work-title .split");
title.innerHTML = [...title.textContent].map((c, i) => `<span class="ch" style="transition-delay:${(i * 0.035).toFixed(3)}s">${c === " " ? "&nbsp;" : c}</span>`).join("");
const countEl = $(".work-count");
const countText = countEl.textContent; countEl.textContent = "";
const typers = projectEls.map((el) => ({ el: $(".tags", el), text: $(".tags", el).dataset.text, n: -1 }));
const SCRAMBLE = "!#$%&*+-/<=>?@[]^_{|}~abcdefghijklmnopqrstuvwxyz0123456789";
let countN = -1;
const io = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (!e.isIntersecting) return;
  if (e.target.classList.contains("work-title")) { e.target.classList.add("in"); countN = 0; }
  if (e.target.classList.contains("project")) { e.target.classList.add("in"); typers[+e.target.dataset.index].n = 0; }
  io.unobserve(e.target);
}), { threshold: 0.2 });
io.observe($(".work-title")); projectEls.forEach((p) => io.observe(p));
const typeStep = (dt) => {
  for (const ty of typers) {
    if (ty.n < 0 || ty.n > ty.text.length + 5) continue;
    ty.n += dt * 40;
    const k = Math.floor(ty.n), real = ty.text.slice(0, Math.min(k, ty.text.length));
    const tail = Math.min(5, Math.max(0, ty.text.length - k + 5) > 5 ? 5 : ty.text.length + 5 - k);
    let junk = ""; for (let i = 0; i < Math.min(tail, ty.text.length - real.length); i++) junk += SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0];
    ty.el.textContent = real + junk;
  }
  if (countN >= 0 && countN <= countText.length) { countN += dt * 14; countEl.textContent = countText.slice(0, Math.floor(countN)); }
};

/* ================================================================== case study */
const caseEl = $(".case"), caseTitle = $(".case-title"), caseMeta = $(".case-meta"), caseTag = $(".case-tag"), caseCopy = $(".case-copy"), caseLink = $(".case-link");
if (PROJECTS.length < 2) $(".case-next").hidden = true;
const CASE_COPY_DEFAULT = caseCopy.textContent;
let caseIndex = -1, caseBusy = false, wantClose = false, caseGL = null;   // caseGL: whether this case opened through WebGL
const openCase = async (i) => {
  if (caseBusy || caseIndex >= 0) return; caseBusy = true; caseIndex = i;
  const p = PROJECTS[i];
  if (location.hash !== `#work/${p.id}`) history.pushState({ case: i }, "", `#work/${p.id}`);
  caseTitle.textContent = p.name;
  caseTag.textContent = p.tag || (p.placeholder ? "placeholder case study" : "case study");
  caseEl.classList.toggle("media", !!p.media);
  caseMeta.textContent = [p.client, p.year, p.tags].filter(Boolean).join(" • ");
  caseCopy.textContent = p.story || CASE_COPY_DEFAULT;
  caseLink.hidden = !p.link; if (p.link) caseLink.href = p.link;
  lenis.stop(); Sound.swoosh(0.9, 200, 1800);
  caseEl.hidden = false;
  caseGL = gl && gl.cards.some((c) => c.index === i) ? gl : null;    // footage cards open through the DOM
  if (caseGL) {
    canvas.classList.add("front");
    const done = caseGL.open(i);
    setTimeout(() => caseEl.classList.add("open"), 700);
    await done;
  } else {
    caseEl.style.background = p.media ? `${p.bg[0]} url("${p.media.poster}") center / cover no-repeat` : p.bg[0];
    caseEl.classList.add("open");
  }
  caseBusy = false;
  if (wantClose) { wantClose = false; return closeCase(); }          // close clicked mid-open: honour it now
  $(".case-close").focus({ preventScroll: true });
};
const closeCase = async () => {
  if (caseIndex < 0) return;
  if (caseBusy) { wantClose = true; return; }
  caseBusy = true;
  caseEl.classList.remove("open"); Sound.swoosh(0.7, 1800, 250);
  if (caseGL) { await caseGL.close(); canvas.classList.remove("front"); }
  caseEl.style.background = ""; caseEl.hidden = true;
  if (location.hash.startsWith("#work/")) history.replaceState(null, "", "#work");
  const last = caseIndex; caseIndex = -1; caseBusy = false; lenis.start();
  projectEls[last]?.focus({ preventScroll: true });
  return last;
};
projectEls.forEach((el, i) => el.addEventListener("click", (e) => { e.preventDefault(); openCase(i); }));
$(".case-close").addEventListener("click", closeCase);
$(".case-next").addEventListener("click", async () => {
  const last = await closeCase(); if (last == null) return; const next = (last + 1) % PROJECTS.length;
  lenis.scrollTo(projectEls[next], { offset: -vh * 0.18, immediate: true, force: true });
  setTimeout(() => openCase(next), 60);
});
addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeCase();
  if (e.key === "Tab" && caseIndex >= 0) {                              // keep focus inside the open case study
    const f = $$("button:not([hidden]), a[href]:not([hidden])", caseEl), first = f[0], end = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); end.focus(); }
    else if (!e.shiftKey && document.activeElement === end) { e.preventDefault(); first.focus(); }
  }
});
addEventListener("popstate", () => {                                   // browser back closes the case; forward reopens it
  const i = PROJECTS.findIndex((p) => location.hash === `#work/${p.id}`);
  if (i < 0) closeCase(); else if (caseIndex < 0) openCase(i);
});

/* ================================================================== one line (manifesto + strike the script)
   One sentence slides sideways while the section is pinned. As each safe line crosses the reading point it is
   struck, its replacement lands as a sticker, and the doodles near it pour themselves in. At the end "off" hops
   and the letters of "it." fall out of the line. All scroll-driven, so it plays backwards too. */
const olSec = $(".oneline"), olTrack = $(".ol-track"), olLine = $(".ol-line"), bar = $(".oneline .progress i");
const olQs = $$(".ol-line .q"), olStk = olQs.map((q) => $(".stk", q)), olDood = $$(".doodle"), olHop = $(".ol-line .hop"), olFall = $$(".ol-line .fall span");
const struck = olQs.map(() => false); let olW = 1, hopFired = false;
// each doodle's path, sampled once into points in the doodle's own pixels
const doodPts = olDood.map((el) => { const p = $("path", el), L = p.getTotalLength(), N = 46, out = []; for (let i = 0; i <= N; i++) { const q = p.getPointAtLength((i / N) * L); out.push([q.x / 200, q.y / 120]); } return out; });
// ink weight along a stroke: u is 0..1 along the drawn part. A pen lands thin, swells, and eases off at the tip
const ink = (u, head) => (0.42 + 0.58 * Math.min(1, u / 0.14)) * (head ? 0.78 : 1);
const backOut = (t) => { const c = 1.9; return t <= 0 ? 0 : 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const stepOneLine = () => {
  const r = olSec.getBoundingClientRect(); if (r.bottom < -vh || r.top > vh * 1.5) return;
  const p = clamp(-r.top / (r.height - vh)), pm = clamp(p / 0.86), f = clamp((p - 0.86) / 0.14);
  olTrack.style.transform = `translateX(${lerp(vw * 0.02, -(olW - vw * 0.5), pm).toFixed(1)}px)`;
  if (mat) mat.M.set(mat.bar, { fill: Math.round(p * 1000) / 1000 }); else bar.style.transform = `scaleX(${p})`;
  const reach = (el, span = 0.3) => { const b = el.getBoundingClientRect(); return clamp((vw * 0.78 - (b.left + b.width / 2)) / (vw * span)); };
  olQs.forEach((q, i) => {
    const k = reach(q), kk = clamp(k / 0.5);
    if (mat) strikeLine(mat.strikes[i], i, kk); else q.style.textDecoration = kk > 0.5 ? "line-through var(--coral) .08em" : "";
    q.classList.toggle("struck", kk > 0.5);
    olStk[i].style.transform = `translateX(-50%) scale(${backOut(clamp((k - 0.5) / 0.4)).toFixed(3)})`;
    if (kk > 0.05 && !struck[i]) { struck[i] = true; Sound.swoosh(0.25, 1800, 3200, 0.08); } if (kk <= 0) struck[i] = false;
  });
  olDood.forEach((el, i) => {
    const k = Math.round(reach(el, 0.22) * 60) / 60; el.style.setProperty("--k", (1 - k).toFixed(3));
    const it = mat?.doodles?.[i]; if (!it || it.dk === k && it.dw === it.w) return; it.dk = k; it.dw = it.w;
    const P = doodPts[i], n = Math.ceil(k * (P.length - 1)), th = Math.max(2.4, it.h * 0.034 + 1.8), pts = [];
    if (k > 0) for (let j = 0; j <= n; j++) pts.push(P[j][0] * it.w, P[j][1] * it.h, th * ink(j / (P.length - 1), j === n) * (k === 1 && j > n - 3 ? 0.7 + 0.1 * (n - j) : 1));
    mat.M.set(it, { pts });
  });
  { const on = reach(olHop) > 0.35; olHop.classList.toggle("on", on); if (on && !hopFired) { hopFired = true; Sound.blip(880, 0.06); } if (!on) hopFired = false; }
  olFall.forEach((c, i) => { const t = clamp(f * 1.3 - i * 0.12), y = t * t * vh * (0.75 + i * 0.12);
    c.style.transform = t ? `translate(${(t * (i - 1) * 70).toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(t * (30 + i * 45) * (i % 2 ? -1 : 1)).toFixed(1)}deg)` : ""; });
};

// a line of glass pulled across the words: it follows a loose curve and is a little fatter where the hand is
const strikeLine = (it, i, k) => {
  k = Math.round(k * 200) / 200; if (it.k === k && it.kw === it.w) return; it.k = k; it.kw = it.w; const pts = [];
  if (k > 0) for (let j = 0; j <= 18; j++) { const t = (j / 18) * k, bow = [-1, 1, -1, 1][i % 4]; pts.push(-8 + t * (it.w + 16), it.h * (0.56 + bow * 0.16 * Math.sin(t * Math.PI) + 0.05 * Math.sin(t * 9 + i)), it.h * 0.115 * (0.75 + 0.35 * Math.sin(t * 5 + i) ** 2) + (j > 16 ? 1.2 : 0)); }
  mat.M.set(it, { pts });
};

/* ================================================================== services: the thread
   A curve is built through every badge (on resize). On scroll its tip follows a line at 80% of the screen
   height, and each service springs in once the tip passes its badge. Pure rAF + stroke-dashoffset. */
const threads = $(".threads"), threadSvg = $(".thread"), threadLine = $(".thread-line"), streamBox = $(".stream"), streamCv = $(".stream canvas");
const svcs = $$(".svc"), svcBadges = svcs.map((el) => $(".svc-badge", el));
let threadLUT = [], threadH = 1, svcAt = [], pour = [], pools = [], streamUp = 0, streamKey = "";
const buildThread = () => {
  const box = threads.getBoundingClientRect(), w = box.width, h = threads.offsetHeight;
  threadH = h; threadSvg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  // badge centres, read without their entrance transform (scale doesn't move the centre)
  const pts = svcBadges.map((b) => { const r = b.getBoundingClientRect(); return [r.left - box.left + r.width / 2, r.top - box.top + r.height / 2]; });
  // between two rows the thread drops out of a badge, crosses over in the gap between the rows, and drops into
  // the next badge, so it never runs through a heading. On phones the badges share a column: a straight run.
  const rows = svcs.map((el) => { const r = el.getBoundingClientRect(); return [r.top - box.top, r.bottom - box.top]; });
  const [x0] = pts[0];
  streamUp = w > 700 ? threads.offsetTop : 30;                           // desktop: it pours in from the top edge of the section
  let d = `M ${x0} ${-streamUp} L ${x0} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x1] = pts[i - 1], [x2, y2] = pts[i], a = rows[i - 1][1] + 8, b = Math.min(rows[i][0], y2), g = b - a;
    d += ` L ${x1} ${a} C ${x1} ${a + g * 0.85}, ${x2} ${a + g * 0.15}, ${x2} ${b} L ${x2} ${y2}`;
  }
  const [xl, yl] = pts[pts.length - 1];
  const tail = parseFloat(getComputedStyle(threads.parentElement).paddingBottom) || 0;
  d += ` L ${xl} ${Math.max(yl, h) + tail}`;                            // and runs on under the next sheet
  threadH = h + tail; streamBox.style.top = -streamUp + "px"; streamBox.style.bottom = -tail + "px";
  threadLine.setAttribute("d", d);
  // y -> share of the length, sampled once so the scroll handler never measures the path
  const len = threadLine.getTotalLength(), N = 240; threadLUT = [];
  for (let k = 0; k <= N; k++) { const pt = threadLine.getPointAtLength((k / N) * len); threadLUT.push([pt.y, k / N]); }
  for (let k = 1; k <= N; k++) threadLUT[k][0] = Math.max(threadLUT[k][0], threadLUT[k - 1][0]);   // keep it monotonic
  svcAt = pts.map(([, y]) => y);
  const R = w > 700 ? 9.5 : 6, count = Math.ceil(len / 16); pour = [];
  for (let k = 0; k <= count; k++) { const pt = threadLine.getPointAtLength((k / count) * len); pour.push([pt.x, Math.max(pt.y, k ? pour[k - 1][1] : -1e9), R * (1 + 0.24 * Math.sin(k * 0.21) + 0.12 * Math.sin(k * 0.53 + 1))]); }
  for (let n = 0; n < 9; n++) pour = pour.map((p, k) => (k && k < pour.length - 1 ? [(pour[k - 1][0] + p[0] * 2 + pour[k + 1][0]) / 4, (pour[k - 1][1] + p[1] * 2 + pour[k + 1][1]) / 4, p[2]] : p));   // liquid has no elbows
  streamKey = "";
  pools = pts.map(([x, y], i) => ({ x, y, r: svcBadges[i].offsetWidth / 2 + 3, s: pools[i]?.s ?? 0, v: 0 }));
};
const threadAtY = (y) => {
  if (y <= -streamUp) return 0; if (y >= threadH) return 1;
  let lo = 0, hi = threadLUT.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; threadLUT[m][0] < y ? (lo = m) : (hi = m); }
  const [y0, p0] = threadLUT[lo], [y1, p1] = threadLUT[hi];
  return y1 > y0 ? p0 + (p1 - p0) * (y - y0) / (y1 - y0) : p1;
};
let threadShown = -1;
// the milk: everything already poured, a fat drop at the tip, and a pool that swells round each badge it reaches
const drawStream = (r, tipY, dt) => {
  let moving = 0;
  pools.forEach((q, i) => {
    const to = tipY >= svcAt[i] - 4 ? 1 : 0;
    if (reduce) q.s = to; else { q.v += (to - q.s) * 190 * dt; q.v *= Math.exp(-13 * dt); q.s += q.v * dt; }
    moving += Math.abs(q.v) + Math.abs(to - q.s);
  });
  const c = streamCv.getBoundingClientRect(), top = c.top - r.top, L = mat.M.lightAt(vw / 2, vh / 2, light);
  const key = [top.toFixed(1), tipY.toFixed(1), c.width, Math.round(L[0] * 40), Math.round(L[1] * 40), moving > 0.004 ? performance.now() : 0].join();
  if (key === streamKey) return; streamKey = key;
  const P = [], tip = Math.min(tipY, threadH);
  for (let k = 0; k < pour.length; k++) {
    const [x, y, w] = pour[k], thin = 0.62 + 0.38 * clamp((tip - y) / 150);
    if (y > tip) { const [ax, ay] = pour[k - 1] || pour[0], t = y > ay ? clamp((tip - ay) / (y - ay)) : 1; if (k) P.push(ax + (x - ax) * t, ay + (y - ay) * t, w * 0.7); break; }
    P.push(x, y, w * thin);
  }
  const n = P.length, drop = n && tip < threadH ? [[P[n - 3], P[n - 2], P[n - 1] * 2.1]] : [];
  mat.M.drawStream(P, [...pools.map((q) => [q.x, q.y, q.r * Math.max(0, q.s)]), ...drop], top, c.width, c.height, reduce ? [0, 0] : L);
};
const stepThread = (dt) => {
  const r = threads.getBoundingClientRect();
  if (r.bottom < -vh || r.top > vh * 2) return;                          // far off screen: nothing to do
  const tipY = reduce ? threadH : vh * 0.8 - r.top;
  const p = threadAtY(tipY);
  if (Math.abs(p - threadShown) > 0.0005) { threadLine.style.strokeDashoffset = (1 - p).toFixed(4); threadShown = p; }
  if (mat) drawStream(r, tipY, dt);
  svcs.forEach((el, i) => {
    const on = tipY >= svcAt[i] - 4;
    if (on !== el.classList.contains("service-visible")) { el.classList.toggle("service-visible", on); if (on) Sound.pop(1.2); }
  });
};
$(".svc-list").classList.add("armed");
new ResizeObserver(() => { buildThread(); threadShown = -1; }).observe(threads);   // fonts, images, rotation                                  // without JS the services simply show

/* ================================================================== hero film */
const heroVideo = $(".hero-video");
if (reduce) { heroVideo.removeAttribute("autoplay"); heroVideo.pause(); heroVideo.poster = "/media/hero-still.jpg"; heroVideo.preload = "none"; }
else new IntersectionObserver(([e]) => { e.isIntersecting ? heroVideo.play().catch(() => {}) : heroVideo.pause(); }).observe($(".hero"));

/* ================================================================== process, marquee, cta */
const cards = $$(".card");
/* ================================================================== process stages
   The stack's scroll is split four ways; each card acts out its verb over its share:
   read: a glass lens reads along the script · find: coral pours in and pools round the cliché ·
   strike: the coral cuts through it and the word melts · pour: the work plays in the tray, then card 04 stays pinned
   while milk pours in and the scroll fills the tray to the brim */
const stack = $(".stack"), lens = $(".lens"), lensIn = $(".lens-in"), scriptL = $(".s-read .script-lines");
const sFind = $(".s-find"), hitTag = $(".ctag.hit"), sStrike = $(".s-strike"), melt = $(".melt"), meltCh = $$(".melt span"), sPour = $(".s-pour"), pourVid = $(".pour-vid"), pcards = $$(".stack .card"), card4 = pcards[3], tail = $(".stack-tail");
let vidOn = false;
const stageK = [-1, -1, -1, -1];
const stepProcess = (now) => {
  const R = stack.getBoundingClientRect(); if (R.bottom < -vh || R.top > vh * 1.5) return;
  const t = now / 1000;
  const L = mat ? mat.M.lightAt(vw * 0.7, vh * 0.5, light) : [0, 0];
  // each card plays its verb from when it rises into view until the next card is about to cover it
  const gap = vh * 0.06, K = [0, 1, 2].map((i) => { const c = pcards[i], st = vh * 0.13 + i * 24, h = c.offsetHeight, nt = pcards[i + 1].getBoundingClientRect().top;
    return Math.round(clamp((vh * 0.7 + h + gap - nt) / (vh * 0.7 - st + h * 0.1 + gap)) * 400) / 400; }).concat(0);
  // 01 read: the lens slides along each line of the script, magnifying it
  { const k = K[0], ls = [...scriptL.children], j = Math.min(2, Math.floor(k * 3)), u = k * 3 - j, p = ls[j], lr = lens.offsetWidth / 2;
    const sx = scriptL.offsetLeft, sy = scriptL.offsetTop - scriptL.offsetHeight / 2;
    const cx = sx + p.offsetLeft + u * p.offsetWidth, cy = sy + p.offsetTop + p.offsetHeight / 2, Z = 1.6;
    lens.style.transform = `translate(${(cx - lr).toFixed(1)}px, ${(cy - lr).toFixed(1)}px)`;
    lensIn.style.left = "0px"; lensIn.style.transform = `translate(${(lr - (cx - sx) * Z).toFixed(1)}px, ${(lr - (cy - sy) * Z).toFixed(1)}px) scale(${Z})`; }
  { // card 04's footage plays while it's on screen and the tray isn't full (it runs without WebGL too)
    const c4 = card4.getBoundingClientRect(), tl = tail.getBoundingClientRect(), k = clamp((c4.bottom + vh * 0.06 - tl.top) / (tail.offsetHeight * 0.8));
    const on = !reduce && c4.top < vh && tl.bottom > 0 && k < 1; if (on !== vidOn) { vidOn = on; if (on && !pourVid.dataset.cued) { pourVid.dataset.cued = 1; pourVid.currentTime = 1.8; } on ? pourVid.play().catch(() => {}) : pourVid.pause(); }
    if (!mat?.pours) {                                 // no WebGL: the same pour and fill, drawn in CSS
      sPour.classList.add("css-milk"); const f = clamp((k - 0.05) / 0.85);
      sPour.style.setProperty("--fill", f.toFixed(4)); sPour.style.setProperty("--drop", clamp(k / 0.08).toFixed(4)); sPour.classList.toggle("pouring", k > 0 && k < 0.97); } }
  if (!mat?.pours) return;
  const P = mat.pours, dr = (i, pts, blobs, el, live) => { const key = K[i] + "|" + el.offsetWidth + "|" + Math.round(L[0] * 30) + (live ? "|" + Math.round(t * 30) : ""); if (stageK[i] === key) return; stageK[i] = key; mat.M.drawStream(pts, blobs, 0, el.offsetWidth, el.offsetHeight, L, P[i - 1]); };
  // 02 find: a coral line pours in from the top and loops round the cliché, pooling as it closes
  { const k = K[1], tg = hitTag, cx = tg.offsetLeft + tg.offsetWidth / 2, cy = tg.offsetTop + tg.offsetHeight / 2, rx = tg.offsetWidth / 2 + 22, ry = tg.offsetHeight / 2 + 17;
    // one quick loop of coral ink, the way you'd ring a word on a printout: it starts top right, goes round once
    // and a bit, and the second pass sits a little wider so the overlap reads as a pen, not a seam
    const path = [], N = 44, a0 = Math.PI * 0.28, turn = Math.PI * 2.18;
    for (let j = 0; j <= N; j++) { const u = j / N, a = a0 + u * turn, g = 1 + u * 0.09, w = Math.sin(a * 3 + 1.3) * 2.2;
      path.push([cx + Math.cos(a) * (rx * g + w), cy - Math.sin(a) * (ry * g + w * 0.6) + u * 4]); }
    const n = Math.round(k * N), pts = [];
    for (let j = 0; j <= n && k > 0; j++) pts.push(path[j][0], path[j][1], 4.6 * ink(j / N, j === n) * (k === 1 && j > N - 4 ? 0.62 + 0.1 * (N - j) : 1));
    hitTag.classList.toggle("found", k > 0.97);
    dr(1, pts, [], sFind); }
  // 03 strike: the coral cuts through the word, drips, and the letters melt off
  { const k = K[2], W = sStrike.offsetWidth, my = melt.offsetTop - melt.offsetHeight * 0.5 + melt.offsetHeight * 0.56, x1 = -20 + k * (W + 40), pts = [], blobs = [];
    for (let j = 0; j <= 22 && k > 0; j++) { const u = j / 22, x = -20 + u * (x1 + 20); pts.push(x, my + Math.sin(u * 7 + 0.6) * 2.4, 7 * ink(u, j === 22)); }
    // drips gather under the line where it has passed and hang from it; they never let go
    for (let d = 0; d < 3; d++) { const dx = W * (0.24 + d * 0.21) + d * 9, f = clamp((x1 - dx) / (W * 0.4)); if (f > 0) blobs.push([dx, my + 4 + easeOut(f) * (10 + d * 5), 3.2 + 2.6 * easeOut(f)]); }
    // the struck letters sag and go grey, as if the ink has soaked them; they stay in the word
    const ml = melt.offsetLeft - melt.offsetWidth / 2;
    meltCh.forEach((c, j) => { const m = easeOut(clamp((x1 - (ml + c.offsetLeft + c.offsetWidth / 2)) / (W * 0.3))); c.style.transform = m ? `translateY(${(m * (5 + (j % 3) * 2.5)).toFixed(1)}px) scaleY(${(1 + m * (0.16 + (j % 2) * 0.08)).toFixed(3)})` : ""; c.style.opacity = (1 - m * 0.62).toFixed(3); });
    dr(2, pts, blobs, sStrike); }
  // 04 pour it in. The footage plays while the card is on screen; once the card is pinned, the scroll through the tail
  // below it drives the pour: a stream drops in, the pool rises to the brim, the last of the stream falls in
  { const c4 = card4.getBoundingClientRect(), tl = tail.getBoundingClientRect(), W = sPour.offsetWidth, H = sPour.offsetHeight;
    const k = clamp((c4.bottom + vh * 0.06 - tl.top) / (tail.offsetHeight * 0.8)), pts = [], blobs = [];
    const on = vidOn;
    const fall = clamp(k / 0.08), fill = clamp((k - 0.05) / 0.85), last = clamp((k - 0.9) / 0.1);
    const lvl = H + 8 - fill * (H * 0.965 + 8), sx = W * 0.5 + Math.sin(t * 1.7) * 3;
    P[2].pool = fill > 0 ? lvl : 0;
    if (k > 0) {
      const top = -12 + last * (lvl + 12), tip = fill > 0 ? lvl + 24 : -12 + easeIn(fall) * (H + 30), thin = 1 - last * 0.55;
      for (let j = 0; j <= 10; j++) { const u = j / 10, y = top + (tip - top) * u; pts.push(sx + Math.sin(t * 3.1 + j * 0.9) * 1.4 * u, y, (8.5 - 2.6 * u) * thin); }
      if (fill === 0 && tip < H) blobs.push([sx, tip, 8.5]);                                                        // the head of the stream
      if (fill > 0 && last < 1) blobs.push([sx, lvl + 3, (13 + Math.sin(t * 7) * 2) * (1 - last)]);                 // where it lands
    }
    if (mat.orbs?.[3]) mat.M.set(mat.orbs[3], { level: 0.72 + 0.27 * k });
    K[3] = Math.round(k * 400) / 400; dr(3, pts, blobs, sPour, k > 0 && on || (k >= 1 && c4.bottom > 0 && c4.top < vh)); }
};
const rows = [$(".mrow.one"), $(".mrow.two")];
rows[0].innerHTML = Array(6).fill(`<span><i class="mw">go off script</i></span><b></b>`).join("");
rows[1].innerHTML = Array(6).fill(`<span><i class="mw">off skript</i></span><b></b>`).join("");
const mq = [{ x: 0, dir: -1 }, { x: -200, dir: 1 }];
const btn = $("#startBtn");
let btnHover = 0, btnAmp = 4;
btn.addEventListener("pointerenter", () => (btnHover = 1));
btn.addEventListener("pointerleave", () => (btnHover = 0));

/* scribble transition (round strokes only) */
const scribble = $(".scribble"), toast = $(".toast");
const animate = (dur, fn) => new Promise((res) => { const t0 = performance.now(); const f = (now) => { const k = clamp((now - t0) / (dur * 1000)); fn(k); k < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });
const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
btn.addEventListener("click", async (e) => {
  e.preventDefault(); if (btn.busy) return; btn.busy = true;
  Sound.swoosh(0.6, 300, 2600);
  $(".scribble").classList.add("on");
  if (!reduce) await animate(0.65, (k) => (scribble.style.setProperty("--off", 1 - ease(k))));
  toast.classList.add("show");
  location.href = btn.href;                                           // opens their mail app
  if (!reduce) await animate(0.65, (k) => (scribble.style.setProperty("--off", -ease(k))));
  scribble.style.setProperty("--off", 1);
  $(".scribble").classList.remove("on");
  setTimeout(() => toast.classList.remove("show"), 4000);
  btn.busy = false;
});

/* ================================================================== layout */
let sections = [];
const heroBg = $(".hero-bg"), slosh = { x: 0, v: 0 }; let heroFilm = null;
// the hero logo can change finish (the design agent does it; visitors can click it too)
const LOGOS = { milk: "/brand/mark-milk.webp", glass: "/brand/mark-glass.webp", coral: "/brand/mark-coral.webp" }, heroMark = $(".hero-mark");
let heroFin = "milk";
const swapLogo = (f, x, y) => {
  heroFin = f;
  if (gl) return gl.swapMark(heroMark, LOGOS[f], f, x, y);
  const r = heroMark.getBoundingClientRect(), img = Object.assign(document.createElement("img"), { src: LOGOS[f], alt: "", className: "fallback swap-in" });   // no WebGL: a round reveal
  img.style.cssText = `position:absolute;inset:0;clip-path:circle(0% at ${x - r.left}px ${y - r.top}px);transition:clip-path 1.1s cubic-bezier(.65,0,.35,1)`;
  heroMark.append(img); requestAnimationFrame(() => requestAnimationFrame(() => (img.style.clipPath = `circle(150% at ${x - r.left}px ${y - r.top}px)`)));
  return new Promise((res) => setTimeout(() => { [...heroMark.querySelectorAll(".fallback")].slice(0, -1).forEach((i) => i.remove()); img.style.cssText = ""; res(); }, 1150));
};
heroMark.addEventListener("click", (e) => { const order = ["milk", "glass", "coral"]; swapLogo(order[(order.indexOf(heroFin) + 1) % 3], e.clientX, e.clientY); Sound.blip(600, 0.05); });
heroMark.dataset.cursor = "pour";
// the hero line runs exactly as wide as the wordmark (its slot is sized for "rewatch.", so the swap never moves it)
const heroLine = $(".hero-line"), heroWord = $(".hero-word img");
const fitLine = () => { heroLine.style.fontSize = "100px"; const k = heroWord.getBoundingClientRect().width / heroLine.scrollWidth; heroLine.style.fontSize = Math.max(20, 100 * k).toFixed(2) + "px"; heroFilm?.resize(); };
heroWord.complete ? fitLine() : heroWord.addEventListener("load", fitLine);
document.fonts.ready.then(fitLine);
const heroStage = $(".hero-stage"), heroSub = $(".hero-sub");
const measure = () => {
  vw = innerWidth; vh = innerHeight;
  sections = $$("main > section").map((el) => ({ el, theme: el.dataset.theme }));
  buildThread(); threadShown = -1; fitLine(); olW = olLine.offsetWidth;
  gl?.resize();
};
addEventListener("resize", measure);

/* ================================================================== the loop */
let last = performance.now(), vel = 0;
const frame = (now) => {
  const dt = Math.min((now - last) / 1000, 0.05); last = now;
  lenis.raf(now);
  const sy = lenis.scroll;
  vel = lerp(vel, lenis.velocity || 0, 0.2);

  mouse.sx = lerp(mouse.sx, mouse.x, 0.2); mouse.sy = lerp(mouse.sy, mouse.y, 0.2);
  cur.style.transform = `translate(${mouse.sx}px, ${mouse.sy}px)`;

  // the light leans toward the pointer and rests when there isn't one (so an idle page redraws nothing)
  light.x = lerp(light.x, mouse.on ? (mouse.x / vw) * 2 - 1 : -0.2, 0.06);
  light.y = lerp(light.y, mouse.on ? 1 - (mouse.y / vh) * 2 : 0.3, 0.06);

  // theme: which section is under the nav (pills) and under the middle (GL trail)
  let navTh = "dark", midTh = "dark";
  for (const s of sections) {
    const r = s.el.getBoundingClientRect();
    if (r.top <= 40 && r.bottom > 40) navTh = s.theme;
    if (r.top <= vh * 0.5 && r.bottom > vh * 0.5) midTh = s.theme;
  }
  nav.classList.toggle("light", navTh === "light");
  if (mat) for (const it of mat.nav) mat.M.set(it, { dark: navTh === "light" ? 0 : 1 });

  // hero: the lockup lifts and shrinks away as you leave
  const hp = clamp(sy / vh);
  heroStage.style.transform = `translateY(${-hp * vh * 0.28}px) scale(${1 - hp * 0.25})`;
  heroBg.style.transform = `scale(${1 + hp * 0.12})`; heroBg.style.filter = `blur(${(hp * 14).toFixed(1)}px) brightness(${1 - hp * 0.5})`;   // the film sinks back as the milk sheet rises over it
  heroFilm?.step(hp);
  if (mat) { const tgt = clamp(-vel * 0.004, -0.35, 0.35); slosh.v += (tgt - slosh.x) * 120 * dt; slosh.v *= Math.exp(-6 * dt); slosh.x += slosh.v * dt; mat.M.slosh = slosh.x; }
  heroStage.style.opacity = 1 - clamp((hp - 0.55) / 0.45);
  heroSub.style.opacity = 1 - clamp(hp * 2.2);

  stepOneLine();
  stepProcess(now);

  typeStep(dt);
  stepThread(dt);

  cards.forEach((c, i) => {
    const next = cards[i + 1]; if (!next) return;
    const k = clamp(1 - (next.getBoundingClientRect().top - (vh * 0.13 + i * 24)) / (vh * 0.7));
    c.style.transform = `scale(${1 - k * 0.06}) rotate(${(i % 2 ? 1 : -1) * k * 1.4}deg)`;
    c.style.filter = `brightness(${1 - k * 0.12})`;
  });

  const sp = Math.abs(vel);
  rows.forEach((el, i) => {
    const m = mq[i], half = el.scrollWidth / 2;
    if (!reduce) m.x += (1 + sp * 0.35) * m.dir * (vel < 0 ? -1 : 1);
    if (m.x < -half) m.x += half; if (m.x > 0) m.x -= half;
    el.style.transform = `translateX(${m.x}px) skewX(${clamp(-vel * 0.25, -8, 8)}deg)`;
  });

  btnAmp = lerp(btnAmp, btnHover ? 7.5 : 4, 0.08); if (mat) mat.drop.wob = btnAmp;
  { const r = btn.getBoundingClientRect(), dx = mouse.sx - (r.left + r.width / 2), dy = mouse.sy - (r.top + r.height / 2), pull = touch ? 0 : clamp(1 - Math.hypot(dx, dy) / 260) * 0.35; btn.style.transform = `translate(${dx * pull}px, ${dy * pull}px)`; }

  mat?.M.update(dt, light, reduce);
  if (gl) { gl.setMouse(mouse.x, mouse.y, mouse.on); gl.update(dt, { light, scrollVel: vel, dark: midTh === "dark" ? 1 : 0 }); }
  requestAnimationFrame(frame);
};

/* ================================================================== boot: an honest count, then hand over */
const loaderEl = $(".loader"), countN2 = $(".loader-count");
const boot = async () => {
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  scrollTo(0, 0);
  measure();
  // the os mark draws itself over the hero mark's spot while everything loads (see intro.js)
  const film = intro({ loader: loaderEl, target: $(".hero-mark"), src: "/brand/mark-milk.webp", reduce });
  let pAssets = 0, pFonts = 0, shown = 0;
  const urls = [...new Set([...Object.values(LOGOS), ...$$("[data-gl=mark]").map((e) => e.dataset.src), ...PROJECTS.map((p) => p.mark)].filter(Boolean))];
  // WebGL: fetch three.js + textures in the background. If it isn't ready by the cap, the page opens on the
  // DOM fallback and WebGL takes over once it lands.
  const glReady = !useGL ? Promise.resolve(null) : import("./gl.js").then(async ({ GL }) => {
    const g = new GL(canvas);
    await g.load(urls, (p) => (pAssets = p));
    return g;
  }).catch((err) => { console.warn("WebGL off:", err); return null; });
  if (!useGL) pAssets = 1;
  glReady.then(() => (pAssets = 1));
  document.fonts.ready.then(() => (pFonts = 1));
  if (!/[?&]nogl/.test(location.search)) document.fonts.ready.then(() => skin({ projects: PROJECTS })).then((s) => { mat = s; window.__os.mat = s; }).catch((e) => console.warn("materials off:", e));
  const t0 = performance.now(), CAP = 2200;                           // the loader never holds the door longer than this
  await new Promise((res) => {
    const tick = () => {
      const capped = performance.now() - t0 > CAP;
      const real = capped ? 1 : pAssets * 0.75 + pFonts * 0.25;       // the count never passes what has really loaded
      const timed = clamp((performance.now() - t0) / (reduce ? 200 : 1300));
      shown = lerp(shown, Math.min(real, timed), 0.2);
      if (real >= 1 && timed >= 1 && shown > 0.98) shown = 1;
      countN2.textContent = Math.round(shown * 100);
      shown >= 1 ? res() : requestAnimationFrame(tick);
    };
    tick();
  });
  await film.done;                                                    // the film is shorter than the cap, so this costs nothing extra
  film.stop();
  const attachGL = (g) => {
    if (!g) return;
    $$("[data-gl=mark]").forEach((el) => g.addMark(el));
    projectEls.forEach((el, i) => { if (!PROJECTS[i].media) g.addCard(el, PROJECTS[i], i); });
    g.resize();
    g.warm();                                                         // compile shaders now, not mid-scroll
    gl = g;
    document.body.classList.add("gl-on");
  };
  glReady.then(attachGL);                                             // already loaded: runs before the first frame
  measure();
  requestAnimationFrame((t) => { last = t; frame(t); });
  // the page waits until the design agent has soaked the mark into glass (capped, in case anything stalls)
  let freed = false; const free = () => { if (!freed) { freed = true; lenis.start(); } }; setTimeout(free, 4500);
  heroFilm = cursors({ hero: $(".hero"), reduce, touch, sound: Sound, swapLogo, fin: () => heroFin, onFirst: free,
    strike: (k) => { if (mat?.heroStrike) strikeLine(mat.heroStrike, 0, k); else $(".hl-old").style.textDecoration = k > 0.5 ? "line-through var(--coral) .12em" : ""; } });
  loaderEl.classList.add("out");
  document.body.classList.remove("loading");
  document.body.classList.add("ready");
  setTimeout(() => loaderEl.remove(), 1000);
  const deep = PROJECTS.findIndex((p) => location.hash === `#work/${p.id}`);   // shared case-study links open straight away
  if (deep >= 0) { lenis.scrollTo(projectEls[deep], { offset: -vh * 0.18, immediate: true, force: true }); setTimeout(() => openCase(deep), 400); }
};
boot();
