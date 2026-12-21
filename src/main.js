// off skript v2: boot, one render loop, and every section's motion. Scroll is Lenis; WebGL lives in gl.js,
// which (with three.js) is loaded on demand so the first screen doesn't wait for it.
import Lenis from "lenis";
import { intro } from "./intro.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const touch = matchMedia("(hover: none)").matches;
let vw = innerWidth, vh = innerHeight;
let seed = 11;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

/* ================================================================== projects
   Each project: id, name, tags, mark (image), bg (3 colours). Optional for the case study: client, year, story.
   placeholder: true shows the "placeholder" labels; drop it once the real work is in. */
const PROJECTS = [
  { id: "milk-run", name: "milk run", tags: "brand • identity • motion", mark: "/brand/mark-milk.webp", bg: ["#1d1b19", "#4a433c", "#8d877f"], placeholder: true },
  { id: "coral-reef", name: "coral reef", tags: "campaign • film • social", mark: "/brand/mark-coral.webp", bg: ["#fde9e3", "#ffb3a5", "#d8f25c"], placeholder: true },
  { id: "glass-house", name: "glass house", tags: "web • 3d • development", mark: "/brand/mark-glass.webp", bg: ["#0e1620", "#28405a", "#ff6b5b"], placeholder: true },
  { id: "soft-serve", name: "soft serve", tags: "packaging • brand", mark: "/brand/mark-milk.webp", bg: ["#ff6b5b", "#ff9a8a", "#ffd9cf"], placeholder: true },
  { id: "night-shift", name: "night shift", tags: "campaign • ooh • motion", mark: "/brand/mark-coral.webp", bg: ["#0b0b0b", "#2e1613", "#ff6b5b"], placeholder: true },
  { id: "loop-the-loop", name: "loop the loop", tags: "naming • identity • web", mark: "/brand/mark-glass.webp", bg: ["#1b1530", "#3d2b6b", "#d8f25c"], placeholder: true },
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
    <div class="project-media" style="--bgA:${p.bg[0]}"><div class="fallback"><img src="${p.mark}" alt="" /></div></div>
    <div class="project-foot">
      <div class="line-1">${p.placeholder ? `<span class="ph">placeholder</span>` : ""}<span class="tags" data-text="${p.tags}"></span></div>
      <div class="line-2"><svg class="arrow" viewBox="0 0 24 24"><path d="M3 12 H 19 M13 6 Q 16 9 20 12 Q 16 15 13 18" /></svg><span class="name" aria-label="${p.name}">${letters}</span></div>
    </div>`;
  list.appendChild(a);
});
const projectEls = $$(".project");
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
const mouse = { x: vw / 2, y: vh / 2, sx: vw / 2, sy: vh / 2, on: 0 };
addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = e.pointerType === "mouse" ? 1 : 0; }, { passive: true });
document.addEventListener("pointerleave", () => (mouse.on = 0));
document.addEventListener("pointerover", (e) => {
  const h = e.target.closest("[data-cursor]");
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
let gl = null;                                                          // set only once WebGL is fully ready; until then the DOM fallback shows

/* ================================================================== manifesto words */
const wordsEl = $(".manifesto .words");
(() => {
  const out = [];
  wordsEl.childNodes.forEach((n) => {
    if (n.nodeType === 3) n.textContent.split(/(\s+)/).forEach((w) => out.push(/^\s+$/.test(w) || !w ? document.createTextNode(w) : Object.assign(document.createElement("span"), { className: "w", textContent: w })));
    else out.push(Object.assign(document.createElement("span"), { className: "w hop", textContent: n.textContent }));
  });
  wordsEl.replaceChildren(...out);
})();
const words = $$(".manifesto .w");
let hopFired = false;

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
const caseEl = $(".case"), caseTitle = $(".case-title"), caseMeta = $(".case-meta"), caseTag = $(".case-tag"), caseCopy = $(".case-copy");
const CASE_COPY_DEFAULT = caseCopy.textContent;
let caseIndex = -1, caseBusy = false, wantClose = false, caseGL = null;   // caseGL: whether this case opened through WebGL
const openCase = async (i) => {
  if (caseBusy || caseIndex >= 0) return; caseBusy = true; caseIndex = i;
  const p = PROJECTS[i];
  if (location.hash !== `#work/${p.id}`) history.pushState({ case: i }, "", `#work/${p.id}`);
  caseTitle.textContent = p.name;
  caseTag.textContent = p.placeholder ? "placeholder case study" : "case study";
  caseMeta.textContent = [p.client, p.year, p.tags].filter(Boolean).join(" • ");
  caseCopy.textContent = p.story || CASE_COPY_DEFAULT;
  lenis.stop(); Sound.swoosh(0.9, 200, 1800);
  caseEl.hidden = false;
  caseGL = gl;
  if (caseGL) {
    canvas.classList.add("front");
    const done = caseGL.open(i);
    setTimeout(() => caseEl.classList.add("open"), 700);
    await done;
  } else {
    caseEl.style.background = p.bg[0]; caseEl.classList.add("open");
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
    const f = $$("button", caseEl), first = f[0], end = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); end.focus(); }
    else if (!e.shiftKey && document.activeElement === end) { e.preventDefault(); first.focus(); }
  }
});
addEventListener("popstate", () => {                                   // browser back closes the case; forward reopens it
  const i = PROJECTS.findIndex((p) => location.hash === `#work/${p.id}`);
  if (i < 0) closeCase(); else if (caseIndex < 0) openCase(i);
});

/* ================================================================== strike */
const strikeSec = $(".strike"), track = $(".track"), notes = $$(".note"), bar = $(".progress i");
const struck = notes.map(() => false);

/* ================================================================== bubbles */
const tank = $(".tank");
const SERVICES = [
  ["brand identity", "b-milk", 1.25], ["campaigns", "b-coral", 1.1], ["motion", "b-glass", 0.95], ["social", "b-lime", 0.85],
  ["naming", "b-milk", 0.8], ["film", "b-coral", 0.75], ["web & 3d", "b-glass", 1.05], ["strategy", "b-milk", 1.05],
  ["packaging", "b-lime", 0.9], ["launches", "b-coral", 0.85], ["ideas nobody asked for", "b-glass", 1.3], ["os", "b-milk", 0.6],
];
let bubbles = [], tankW = 0, tankH = 0, tankOn = false, tankStarted = false;
const buildBubbles = () => {
  tank.querySelectorAll(".bubble").forEach((b) => b.remove());
  tankW = tank.clientWidth; tankH = tank.clientHeight;
  const base = clamp(Math.min(tankW, 1400) / 11, 50, 118);
  bubbles = SERVICES.map(([t, c, k], i) => {
    const r = base * k, el = document.createElement("div");
    el.className = `bubble ${c}`; el.textContent = t; el.style.width = el.style.height = `${r * 2}px`;
    el.style.fontSize = `${clamp(r / (t.length > 12 ? 4.4 : 3.2), 14, 42)}px`;
    tank.appendChild(el);
    const b = { el, r, x: r + rand() * (tankW - 2 * r), y: -r - i * 90 - rand() * 60, vx: (rand() - 0.5) * 4, vy: 0, drag: false, rot: 0 };
    el.addEventListener("pointerdown", (e) => { b.drag = true; b.px = e.clientX; b.py = e.clientY; el.setPointerCapture(e.pointerId); Sound.pop(b.r / 60); });
    el.addEventListener("pointermove", (e) => { if (!b.drag) return; const dx = e.clientX - b.px, dy = e.clientY - b.py; b.px = e.clientX; b.py = e.clientY; b.x += dx; b.y += dy; b.vx = dx; b.vy = dy; });
    const up = () => (b.drag = false); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    return b;
  });
};
const stepBubbles = () => {
  const tr = tank.getBoundingClientRect(), mx = mouse.x - tr.left, my = mouse.y - tr.top;
  for (const b of bubbles) {
    if (!b.drag) {
      b.vy += 0.45; b.vx *= 0.995; b.vy *= 0.995;
      const dx = b.x - mx, dy = b.y - my, d = Math.hypot(dx, dy);
      if (mouse.on && d < b.r + 30 && d > 0) { const f = (b.r + 30 - d) / (b.r + 30) * 2.2; b.vx += dx / d * f; b.vy += dy / d * f; }
      b.x += b.vx; b.y += b.vy;
    }
    if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * 0.6; }
    if (b.x > tankW - b.r) { b.x = tankW - b.r; b.vx = -Math.abs(b.vx) * 0.6; }
    if (b.y > tankH - b.r) { if (b.vy > 4) Sound.pop(b.r / 60); b.y = tankH - b.r; b.vy = -Math.abs(b.vy) * 0.45; b.vx *= 0.96; }
  }
  for (let it = 0; it < 3; it++) for (let i = 0; i < bubbles.length; i++) for (let j = i + 1; j < bubbles.length; j++) {
    const a = bubbles[i], c = bubbles[j], dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || 0.01, min = a.r + c.r;
    if (d >= min) continue;
    const nx = dx / d, ny = dy / d, o = (min - d) / 2, wa = a.drag ? 0 : c.drag ? 1 : 0.5, wc = 1 - wa;
    a.x -= nx * o * 2 * wa; a.y -= ny * o * 2 * wa; c.x += nx * o * 2 * wc; c.y += ny * o * 2 * wc;
    const rv = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
    if (rv < 0) {
      if (rv < -5 && it === 0) Sound.pop((a.r + c.r) / 120);
      const imp = -rv * 0.75;
      if (!a.drag) { a.vx -= nx * imp * wa * 2; a.vy -= ny * imp * wa * 2; }
      if (!c.drag) { c.vx += nx * imp * wc * 2; c.vy += ny * imp * wc * 2; }
    }
  }
  for (const b of bubbles) {
    b.rot += b.vx * 0.6;
    const sp = Math.min(Math.hypot(b.vx, b.vy) * 0.012, 0.14);
    b.el.style.transform = `translate(${b.x - b.r}px, ${b.y - b.r}px) rotate(${b.rot * 0.2}deg) scale(${1 + sp}, ${1 - sp})`;
  }
};
new IntersectionObserver(([e]) => { tankOn = e.isIntersecting; if (tankOn) tankStarted = true; }, { threshold: 0.25 }).observe(tank);

/* ================================================================== process, marquee, cta */
const cards = $$(".card");
const rows = [$(".mrow.one"), $(".mrow.two")];
rows[0].innerHTML = Array(6).fill(`<span>go off script</span><b></b>`).join("");
rows[1].innerHTML = Array(6).fill(`<span>off skript</span><b></b>`).join("");
const mq = [{ x: 0, dir: -1 }, { x: -200, dir: 1 }];
const btn = $("#startBtn"), blobPath = $("#startBtn path");
const blob = (t, amp) => {
  const n = 8, pts = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, r = 88 + Math.sin(t * 1.3 + i * 1.9) * amp + Math.cos(t * 0.9 + i * 2.7) * amp * 0.6; pts.push([100 + Math.cos(a) * r, 100 + Math.sin(a) * r]); }
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + "Z";
};
let btnHover = 0, btnAmp = 6;
btn.addEventListener("pointerenter", () => (btnHover = 1));
btn.addEventListener("pointerleave", () => (btnHover = 0));

/* scribble transition (round strokes only) */
const scribble = $(".scribble path"), toast = $(".toast");
const animate = (dur, fn) => new Promise((res) => { const t0 = performance.now(); const f = (now) => { const k = clamp((now - t0) / (dur * 1000)); fn(k); k < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });
const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
btn.addEventListener("click", async (e) => {
  e.preventDefault(); if (btn.busy) return; btn.busy = true;
  Sound.swoosh(0.6, 300, 2600);
  $(".scribble").classList.add("on");
  if (!reduce) await animate(0.65, (k) => (scribble.style.strokeDashoffset = 1 - ease(k)));
  toast.classList.add("show");
  location.href = btn.href;                                           // opens their mail app
  if (!reduce) await animate(0.65, (k) => (scribble.style.strokeDashoffset = -ease(k)));
  scribble.style.strokeDashoffset = 1;
  $(".scribble").classList.remove("on");
  setTimeout(() => toast.classList.remove("show"), 4000);
  btn.busy = false;
});

/* ================================================================== layout */
let sections = [];
const heroStage = $(".hero-stage"), heroSub = $(".hero-sub"), floatMark = $(".float-mark");
const measure = () => {
  vw = innerWidth; vh = innerHeight;
  sections = $$("main > section").map((el) => ({ el, theme: el.dataset.theme }));
  if (!tankStarted || Math.abs(tank.clientWidth - tankW) > 40) buildBubbles(); else { tankW = tank.clientWidth; tankH = tank.clientHeight; }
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

  // theme: which section is under the nav (pills) and under the middle (GL trail)
  let navTh = "dark", midTh = "dark";
  for (const s of sections) {
    const r = s.el.getBoundingClientRect();
    if (r.top <= 40 && r.bottom > 40) navTh = s.theme;
    if (r.top <= vh * 0.5 && r.bottom > vh * 0.5) midTh = s.theme;
  }
  nav.classList.toggle("light", navTh === "light" || navTh === "coral");

  // hero: the lockup lifts and shrinks away as you leave
  const hp = clamp(sy / vh);
  heroStage.style.transform = `translateY(${-hp * vh * 0.28}px) scale(${1 - hp * 0.25})`;
  heroStage.style.opacity = 1 - clamp((hp - 0.55) / 0.45);
  heroSub.style.opacity = 1 - clamp(hp * 2.2);

  // manifesto: words light up with the scroll; the glass mark drifts across
  {
    const r = $(".manifesto").getBoundingClientRect(), len = r.height - vh, p = clamp(-r.top / (len * 0.85)), n = words.length;
    words.forEach((w, i) => {
      const k = clamp(p * n - i + 1);
      w.style.opacity = (0.14 + 0.86 * k).toFixed(3);
      if (w.classList.contains("hop")) { const on = k >= 1; w.classList.toggle("on", on); if (on && !hopFired) { hopFired = true; Sound.blip(880, 0.06); } if (!on) hopFired = false; }
    });
    const q = clamp(-r.top / len);
    floatMark.style.transform = `translate(${-q * vw * 0.6}px, ${Math.sin(q * Math.PI) * -vh * 0.45}px) rotate(${-q * 24}deg)`;
  }

  // strike: the pinned run slides sideways; each note is struck as it crosses the reading line
  {
    const r = strikeSec.getBoundingClientRect(), p = clamp(-r.top / (r.height - vh));
    track.style.transform = `translateX(${-p * (track.scrollWidth - vw)}px)`;
    bar.style.transform = `scaleX(${p})`;
    notes.forEach((n, i) => {
      const nr = n.getBoundingClientRect(), k = clamp((vw * 0.82 - (nr.left + nr.width / 2)) / (vw * 0.32));
      const path = $(".old-wrap path", n), neu = $(".new", n), kk = clamp(k / 0.55);
      path.style.strokeDashoffset = (1 - kk).toFixed(3); path.style.opacity = kk > 0 ? 1 : 0;
      const q = easeOut(clamp((k - 0.5) / 0.5));
      neu.style.opacity = q.toFixed(3); neu.style.transform = `translateY(${(1 - q) * 30}px) rotate(${-3 + q * 3}deg)`;
      if (k > 0.05 && !struck[i]) { struck[i] = true; Sound.swoosh(0.25, 1800, 3200, 0.08); } if (k <= 0) struck[i] = false;
    });
  }

  typeStep(dt);
  if (tankStarted && (tankOn || bubbles.some((b) => Math.abs(b.vy) > 0.5))) stepBubbles();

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

  btnAmp = lerp(btnAmp, btnHover ? 13 : 6, 0.08);
  blobPath.setAttribute("d", blob(now / 1000 * (btnHover ? 2.2 : 1), btnAmp));
  { const r = btn.getBoundingClientRect(), dx = mouse.sx - (r.left + r.width / 2), dy = mouse.sy - (r.top + r.height / 2), pull = touch ? 0 : clamp(1 - Math.hypot(dx, dy) / 260) * 0.35; btn.style.transform = `translate(${dx * pull}px, ${dy * pull}px)`; }

  if (gl) { gl.setMouse(mouse.x, mouse.y, mouse.on); gl.update(dt, { scrollVel: vel, dark: midTh === "dark" ? 1 : 0 }); }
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
  const urls = [...new Set([...$$("[data-gl=mark]").map((e) => e.dataset.src), ...PROJECTS.map((p) => p.mark)])];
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
    projectEls.forEach((el, i) => g.addCard(el, PROJECTS[i], i));
    g.resize();
    g.warm();                                                         // compile shaders now, not mid-scroll
    gl = g;
    document.body.classList.add("gl-on");
  };
  glReady.then(attachGL);                                             // already loaded: runs before the first frame
  measure();
  requestAnimationFrame((t) => { last = t; frame(t); });
  loaderEl.classList.add("out");
  document.body.classList.remove("loading");
  document.body.classList.add("ready");
  lenis.start();
  setTimeout(() => loaderEl.remove(), 1000);
  const deep = PROJECTS.findIndex((p) => location.hash === `#work/${p.id}`);   // shared case-study links open straight away
  if (deep >= 0) { lenis.scrollTo(projectEls[deep], { offset: -vh * 0.18, immediate: true, force: true }); setTimeout(() => openCase(deep), 400); }
};
boot();
