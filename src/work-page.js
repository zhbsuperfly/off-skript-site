// All-work page: the same cards, loops and case overlay as the home grid, with the full set.
import Lenis from "lenis";
import { skin } from "./skin.js";
import { Sound } from "./sound.js";
import { PROJECTS } from "./projects.js";
import { mountWork } from "./work-grid.js";
import "./analytics.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const lerp = (a, b, t) => a + (b - a) * t;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const nogl = /[?&]nogl/.test(location.search);
let vw = innerWidth, vh = innerHeight;

$(".sound").addEventListener("click", () => Sound.toggle());

const cur = $(".cursor"), curLabel = $(".cursor span"), nav = $(".nav"), talk = $("#talk");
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

const lenis = new Lenis({ autoRaf: false, lerp: reduce ? 1 : 0.1, wheelMultiplier: 1 });
window.__os = { lenis };
$$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
  const id = a.getAttribute("href");
  if (id.startsWith("#work/")) return;
  const t = id === "#top" ? 0 : $(id); if (t === null) return;
  e.preventDefault(); lenis.scrollTo(t, { duration: 1.4 });
  if (a.classList.contains("skip")) { t.tabIndex = -1; t.focus({ preventScroll: true }); }
}));

let mat = null;
const work = mountWork({ projects: PROJECTS, lenis, getMat: () => mat, reduce, Sound });

if (!nogl) document.fonts.ready.then(() => skin({ projects: PROJECTS })).then((s) => { mat = s; window.__os.mat = s; work.skinCase(); }).catch((e) => console.warn("materials off:", e));

let last = performance.now();
const frame = (now) => {
  const dt = Math.min((now - last) / 1000, 0.05); last = now;
  lenis.raf(now);
  mouse.sx = lerp(mouse.sx, mouse.x, 0.2); mouse.sy = lerp(mouse.sy, mouse.y, 0.2);
  cur.style.transform = `translate(${mouse.sx}px, ${mouse.sy}px)`;
  light.x = lerp(light.x, mouse.on ? (mouse.x / vw) * 2 - 1 : -0.2, 0.06);
  light.y = lerp(light.y, mouse.on ? 1 - (mouse.y / vh) * 2 : 0.3, 0.06);
  const onDark = talk.getBoundingClientRect().top < 40;
  nav.classList.toggle("light", !onDark);
  if (mat) for (const it of mat.nav) mat.M.set(it, { dark: onDark ? 1 : 0 });
  work.typeStep(dt);
  mat?.M.update(dt, light, reduce);
  requestAnimationFrame(frame);
};

if ("scrollRestoration" in history) history.scrollRestoration = "manual";
requestAnimationFrame((t) => { last = t; frame(t); });
const deep = work.openFromHash();
if (deep >= 0) { lenis.scrollTo(work.projectEls[deep], { offset: -vh * 0.18, immediate: true, force: true }); setTimeout(() => work.openCase(deep), 200); }
