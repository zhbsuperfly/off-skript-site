// about page: the cast. Same light, scroll and materials as the home page (src/skin.js, src/material.js), with its
// own short hero film and scroll steps. WebGL (three.js) is only used for the coral mark by the contact section,
// so it loads once the page is idle.
//   hero    the home page's agent cursors drift in; each taps its tag, and the tag soaks from glass into the
//           person's finish as the role turns into a name
//   cast    cards are dealt from a deck as you scroll; each stock job title is struck in coral ink and the real
//           role lands as a sticker
//   rules   the won'ts are struck one by one (drips hang from the line); the wills pop in as milk pills
//   studio  facts in glass orbs that fill with coral as they pass
import Lenis from "lenis";
import { skin } from "./skin.js";
import { Sound } from "./sound.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const backOut = (t) => { const c = 1.9; return t <= 0 ? 0 : 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const touch = matchMedia("(hover: none)").matches;
const nogl = /[?&]nogl/.test(location.search);
let vw = innerWidth, vh = innerHeight;
const phone = () => vw <= 760;

$(".sound").addEventListener("click", () => Sound.toggle());

/* ------------------------------------------------------------------ cursor and the one light */
const cur = $(".cursor"), curLabel = $(".cursor span"), nav = $(".nav");
const light = { x: -0.2, y: 0.3 }, mouse = { x: vw / 2, y: vh / 2, sx: vw / 2, sy: vh / 2, on: 0 };
addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = e.pointerType === "mouse" ? 1 : 0; }, { passive: true });
document.addEventListener("pointerleave", () => (mouse.on = 0));
document.addEventListener("pointerover", (e) => {
  const h = e.target.closest("[data-cursor]");
  cur.classList.toggle("hide", !!e.target.closest(".pill, .blob-btn"));
  cur.classList.toggle("big", !!h); curLabel.textContent = h ? h.dataset.cursor : "";
  if (h && h !== Sound.lastHover) { Sound.blip(480 + Math.random() * 200, 0.03); Sound.lastHover = h; }
  if (!h) Sound.lastHover = null;
});

/* ------------------------------------------------------------------ scroll */
const lenis = new Lenis({ autoRaf: false, lerp: reduce ? 1 : 0.1, wheelMultiplier: 1 });
window.__os = { lenis };
$$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
  const id = a.getAttribute("href"), t = id === "#top" ? 0 : $(id); if (t === null) return;
  e.preventDefault(); lenis.scrollTo(t, { duration: 1.4 });
  if (a.classList.contains("skip")) { t.tabIndex = -1; t.focus({ preventScroll: true }); }
}));

/* ------------------------------------------------------------------ WebGL (the contact mark) and materials */
let gl = null, mat = null;
const webglOK = () => { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; } };
if (webglOK() && !reduce && !nogl) (window.requestIdleCallback || setTimeout)(() => import("./gl.js").then(async ({ GL }) => {
  const g = new GL($("#gl")); await g.load(["/brand/mark-coral.webp"], () => {});
  $$("[data-gl=mark]").forEach((el) => g.addMark(el)); g.resize(); g.warm(); gl = g; document.body.classList.add("gl-on");
}).catch((e) => console.warn("WebGL off:", e)), { timeout: 2500 });
const matReady = nogl ? Promise.resolve() : document.fonts.ready.then(() => skin({ projects: [] })).then((s) => { mat = s; window.__os.mat = s;
  cs?.forEach((c) => c.el.classList.contains("named") && s.tags?.[c.i] && (s.tags[c.i].mixT = 1)); }).catch((e) => console.warn("materials off:", e));

// a line of coral ink pulled through a word: lands thin, full in the stroke, eases off at the tip; drips hang from it
const inkLine = (it, k, seed, drips = 0) => {
  k = Math.round(k * 200) / 200; if (it.k === k && it.kw === it.w) return; it.k = k; it.kw = it.w; const pts = [], blobs = [];
  if (k > 0) for (let j = 0; j <= 18; j++) { const u = j / 18, t = u * k; pts.push(-8 + t * (it.w + 16), it.h * (0.56 + 0.06 * Math.sin(t * 6 + seed)), it.h * 0.065 * (0.45 + 0.55 * Math.min(1, u / 0.14)) * (j === 18 ? 0.8 : 1)); }
  for (let d = 0; d < drips; d++) { const x = it.w * (0.3 + d * 0.38), f = clamp((k * (it.w + 16) - 8 - x) / (it.w * 0.35)); if (f > 0) blobs.push([x, it.h * 0.6 + easeOut(f) * it.h * (0.16 + d * 0.08), it.h * (0.018 + 0.022 * easeOut(f))]); }
  mat.M.set(it, { pts, blobs, bk: it.h * 0.09 });
};

/* ------------------------------------------------------------------ hero: the cursors are people */
const hero = $(".ab-hero"), crew = $(".ab-crew"), ring = $(".crew-ring", crew);
const cs = $$(".crew-c", crew).map((el, i) => ({ el, i, x: i % 2 ? vw + 90 : -90, y: vh * (0.3 + i * 0.2), rot: 0, arrow: $(".crew-arrow", el), tag: $(".crew-tag", el), bx: 0, by: 0 }));
const REST = [[0.64, 0.3], [0.5, 0.62], [0.82, 0.74]], REST_M = [[0.58, 0.22], [0.62, 0.8], [0.12, 0.87]];
const restOf = (i) => { const r = hero.getBoundingClientRect(), f = (phone() ? REST_M : REST)[i]; return [r.width * f[0], r.height * f[1]]; };
const drawC = (c) => { c.el.style.transform = `translate(${(c.x + c.bx).toFixed(1)}px, ${(c.y + c.by).toFixed(1)}px)`; c.arrow.style.rotate = `${c.rot.toFixed(2)}deg`;
  const f = c.x + (c.tw ||= c.tag.offsetWidth || 120) + 40 > vw; if (f !== c.f) c.el.classList.toggle("flip", (c.f = f)); };
const tween = (dur, fn) => new Promise((res) => { const t0 = performance.now(); const f = (now) => { const k = clamp((now - t0) / (dur * 1000)); fn(k); k < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });
const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));
const move = (c, [x, y], dur = 1) => { const x0 = c.x, y0 = c.y, bend = (c.i % 2 ? 1 : -1) * 50; let px = x0;
  return tween(dur, (k) => { const e = ease(k), s = Math.sin(Math.PI * e) * bend; c.x = x0 + (x - x0) * e + s * 0.3; c.y = y0 + (y - y0) * e + s; c.rot += (clamp((c.x - px) * 0.9, -9, 9) - c.rot) * 0.25; px = c.x; drawC(c); })
    .then(() => tween(0.3, () => { c.rot *= 0.7; drawC(c); })); };
const name = (c) => { c.el.classList.add("named"); const it = mat?.tags?.[c.i]; if (it) it.mixT = 1; c.tw = 0; };
let floating = false;
const heroFilm = async () => {
  cs.forEach(drawC); crew.classList.add("on");
  if (reduce) { cs.forEach((c) => { [c.x, c.y] = restOf(c.i); drawC(c); name(c); }); return; }
  await wait(0.5);
  await Promise.all(cs.map((c, i) => wait(i * 0.25).then(() => move(c, restOf(i), 1.2))));
  for (const c of cs) {                                // each one taps its own tag, and the role becomes a name
    await wait(0.3); const t = c.tag.getBoundingClientRect(), h = hero.getBoundingClientRect(), tx = t.left - h.left + t.width * 0.35, ty = t.top - h.top + t.height * 0.5, [x0, y0] = [c.x, c.y];
    await tween(0.4, (k) => { const e = ease(k); c.x = x0 + (tx - x0) * e; c.y = y0 + (ty - y0) * e; drawC(c); });
    c.el.classList.add("tap"); setTimeout(() => c.el.classList.remove("tap"), 170); Sound.pop(1.3);
    ring.style.left = `${tx}px`; ring.style.top = `${ty}px`; ring.classList.remove("go"); void ring.offsetWidth; ring.classList.add("go");
    name(c); Sound.blip(620 + c.i * 140, 0.04);
    await tween(0.45, (k) => { const e = ease(k); c.x = tx + (x0 - tx) * e; c.y = ty + (y0 - ty) * e; drawC(c); });
  }
  floating = true;
};

/* ------------------------------------------------------------------ the cast */
const castSec = $(".cast"), cards = $$(".cast-card"), N = cards.length, roleNew = $$(".role-new");
// phones have no hover: a tap on the photo flips between portrait and candid
cards.forEach((c) => $(".cast-photo .candid", c) && $(".cast-photo", c).addEventListener("click", (e) => { const ph = e.currentTarget, r = ph.getBoundingClientRect(); ph.style.setProperty("--hx", `${e.clientX - r.left}px`); ph.style.setProperty("--hy", `${e.clientY - r.top}px`); c.classList.toggle("show-candid"); }));
cards.forEach((c) => { const ph = $(".cast-photo", c); c.addEventListener("pointermove", (e) => { const r = ph.getBoundingClientRect(); ph.style.setProperty("--hx", `${e.clientX - r.left}px`); ph.style.setProperty("--hy", `${e.clientY - r.top}px`); }); });
const dealt = cards.map(() => false), named = cards.map(() => false);
const stepCast = () => {
  const r = castSec.getBoundingClientRect(); if (r.bottom < -vh || r.top > vh * 1.5) return;
  const p = clamp(-r.top / Math.max(1, r.height - vh)), gap = Math.min(vw * 0.27, 380);
  cards.forEach((c, i) => {
    let kd, ks, kn;
    if (phone()) { const b = c.getBoundingClientRect(); kd = 1; ks = clamp((vh * 0.75 - b.top) / (vh * 0.3)); kn = clamp((vh * 0.6 - b.top) / (vh * 0.2)); c.style.transform = ""; }
    else {
      const s0 = 0.04 + i * (0.62 / N); kd = clamp((p - s0) / 0.16); ks = clamp((p - s0 - 0.12) / 0.1); kn = clamp((p - s0 - 0.2) / 0.08);
      const mid = i - (N - 1) / 2, e = easeOut(kd), x = mid * gap * e, y = lerp(vh * 0.95, Math.abs(mid) * 22 + 10, e), rot = lerp(-14 + i * 5, mid * 4.5, e) + Math.sin(e * Math.PI) * (mid >= 0 ? 6 : -6);
      c.style.transform = `translate(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px)) rotate(${rot.toFixed(2)}deg)`; c.style.zIndex = 10 + i;
      if (kd > 0.6 && !dealt[i]) { dealt[i] = true; Sound.swoosh(0.3, 600, 2600, 0.06); } if (kd < 0.1) dealt[i] = false;
    }
    if (mat?.roles?.[i]) inkLine(mat.roles[i], ks, i + 2); else c.querySelector(".role-old").style.textDecoration = ks > 0.5 ? "line-through var(--coral) .1em" : "";
    roleNew[i].style.transform = reduce ? "none" : `scale(${backOut(kn).toFixed(3)}) rotate(${(-4 + kn * 2).toFixed(2)}deg)`;
    if (kn > 0.5 && !named[i]) { named[i] = true; Sound.pop(1); } if (kn < 0.1) named[i] = false;
  });
};

/* ------------------------------------------------------------------ the rules */
const wontLis = $$(".wont li"), wontEls = $$(".wont .rl"), willLis = $$(".will li"), popped = willLis.map(() => false);
const stepRules = () => {
  wontLis.forEach((li, i) => { const r = li.getBoundingClientRect(), k = clamp((vh * 0.7 - r.top) / (vh * 0.22));
    if (mat?.wont?.[i]) inkLine(mat.wont[i], k, i * 1.7, 2); else wontEls[i].style.textDecoration = k > 0.5 ? "line-through var(--coral) .08em" : "";
    li.classList.toggle("struck", k > 0.95); });
  willLis.forEach((li, i) => { const r = li.getBoundingClientRect(), k = clamp((vh * 0.78 - r.top) / (vh * 0.14));
    li.style.transform = reduce ? "none" : `scale(${backOut(k).toFixed(3)})`;
    if (k > 0.5 && !popped[i]) { popped[i] = true; Sound.pop(1.2); } if (k < 0.1) popped[i] = false; });
};

/* ------------------------------------------------------------------ the studio */
const orbs = $$(".fact-orb");
const stepFacts = () => orbs.forEach((o, i) => { const r = o.getBoundingClientRect(), k = reduce ? 1 : clamp((vh * 0.9 - r.top) / (vh * 0.45) - i * 0.12), lv = 0.06 + 0.74 * easeOut(k);
  if (mat?.facts?.[i]) mat.M.set(mat.facts[i], { level: Math.round(lv * 300) / 300 }); else o.style.setProperty("--lvl", `${(lv * 100).toFixed(1)}%`); });

/* ------------------------------------------------------------------ contact button (same as home) */
const btn = $("#startBtn"), scribble = $(".scribble"), toast = $(".toast"); let btnHover = 0, btnAmp = 4;
btn.addEventListener("pointerenter", () => (btnHover = 1)); btn.addEventListener("pointerleave", () => (btnHover = 0));
btn.addEventListener("click", async (e) => {
  e.preventDefault(); if (btn.busy) return; btn.busy = true; Sound.swoosh(0.6, 300, 2600); scribble.classList.add("on");
  if (!reduce) await tween(0.65, (k) => scribble.style.setProperty("--off", 1 - ease(k)));
  toast.classList.add("show"); location.href = btn.href;
  if (!reduce) await tween(0.65, (k) => scribble.style.setProperty("--off", -ease(k)));
  scribble.style.setProperty("--off", 1); scribble.classList.remove("on"); setTimeout(() => toast.classList.remove("show"), 4000); btn.busy = false;
});

/* ------------------------------------------------------------------ the loop */
let sections = [];
const measure = () => { vw = innerWidth; vh = innerHeight; sections = $$("main > section").map((el) => ({ el, theme: el.dataset.theme })); gl?.resize(); if (floating) cs.forEach((c) => { [c.x, c.y] = restOf(c.i); c.tw = 0; drawC(c); }); };
addEventListener("resize", measure);
let last = performance.now(), vel = 0; const slosh = { x: 0, v: 0 };
const frame = (now) => {
  const dt = Math.min((now - last) / 1000, 0.05); last = now;
  lenis.raf(now); vel = lerp(vel, lenis.velocity || 0, 0.2);
  mouse.sx = lerp(mouse.sx, mouse.x, 0.2); mouse.sy = lerp(mouse.sy, mouse.y, 0.2); cur.style.transform = `translate(${mouse.sx}px, ${mouse.sy}px)`;
  light.x = lerp(light.x, mouse.on ? (mouse.x / vw) * 2 - 1 : -0.2, 0.06); light.y = lerp(light.y, mouse.on ? 1 - (mouse.y / vh) * 2 : 0.3, 0.06);
  let navTh = "dark", midTh = "dark";
  for (const s of sections) { const r = s.el.getBoundingClientRect(); if (r.top <= 40 && r.bottom > 40) navTh = s.theme; if (r.top <= vh * 0.5 && r.bottom > vh * 0.5) midTh = s.theme; }
  nav.classList.toggle("light", navTh === "light"); if (mat) for (const it of mat.nav) mat.M.set(it, { dark: navTh === "light" ? 0 : 1 });
  // hero: the crew bobs gently once named, and fades as the cast sheet rises over it
  const hp = clamp(lenis.scroll / vh); crew.style.opacity = 1 - clamp(hp * 2.2);
  if (floating && !reduce) cs.forEach((c) => { c.bx = Math.sin(now / 1400 + c.i * 2) * 5; c.by = Math.cos(now / 1100 + c.i * 1.3) * 4; drawC(c); });
  stepCast(); stepRules(); stepFacts();
  if (mat) { const tgt = clamp(-vel * 0.004, -0.35, 0.35); slosh.v += (tgt - slosh.x) * 120 * dt; slosh.v *= Math.exp(-6 * dt); slosh.x += slosh.v * dt; mat.M.slosh = slosh.x; }
  btnAmp = lerp(btnAmp, btnHover ? 7.5 : 4, 0.08); if (mat?.drop) mat.drop.wob = btnAmp;
  { const r = btn.getBoundingClientRect(), dx = mouse.sx - (r.left + r.width / 2), dy = mouse.sy - (r.top + r.height / 2), pull = touch ? 0 : clamp(1 - Math.hypot(dx, dy) / 260) * 0.35; btn.style.transform = `translate(${dx * pull}px, ${dy * pull}px)`; }
  mat?.M.update(dt, light, reduce);
  if (gl) { gl.setMouse(mouse.x, mouse.y, mouse.on); gl.update(dt, { light, scrollVel: vel, dark: midTh === "dark" ? 1 : 0 }); }
  requestAnimationFrame(frame);
};

if ("scrollRestoration" in history) history.scrollRestoration = "manual";
measure(); requestAnimationFrame((t) => { last = t; frame(t); });
// the film waits for the materials (capped), so the tags can soak as they turn into names
document.fonts.ready.then(() => Promise.race([matReady, wait(1.6)])).then(() => { measure(); heroFilm(); });
