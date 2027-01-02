// off skript intro: the os mark drawn as line art while the page loads, then poured solid.
// Beats (seconds): a spark at the heart, swells and bursts; three emissaries fly out to the seams; the two
// counters of the o draw from both ends, then the silhouette; a light runs once round the contour; the
// rendered mark pours in under the lines; a small lock pulse; the loader fades and the hero mark sits exactly
// underneath. Every value is a pure function of time. The SVG is laid over the hero mark's own box, so the
// hand-over is a straight cross-fade with nothing moving.
import { MARK_W, MARK_H, OUTER, COUNTERS } from "./mark-path.js";

const NS = "http://www.w3.org/2000/svg";
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const outCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
const gauss = (x, s) => Math.exp(-(x * x) / (2 * s * s));

// cubic-bezier(x1, y1, x2, y2), solved for x by Newton steps with a bisection fallback
const bezier = (x1, y1, x2, y2) => {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = (t) => ((ax * t + bx) * t + cx) * t, Y = (t) => ((ay * t + by) * t + cy) * t, dX = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) { const d = dX(t); if (Math.abs(d) < 1e-6) break; t -= (X(t) - x) / d; }
    if (!(t >= 0 && t <= 1 && Math.abs(X(t) - x) < 1e-4)) { let lo = 0, hi = 1; t = x; for (let i = 0; i < 30; i++) { if (X(t) < x) lo = t; else hi = t; t = (lo + hi) / 2; } }
    return Y(t);
  };
};
const drawEase = bezier(0.7, 0.02, 0.16, 1);     // ink: commit, glide, land
const sweepEase = bezier(0.6, 0.05, 0.25, 1);

// the whole score
const S = {
  heart: { t0: 0.04, dur: 0.30, burst: 0.40 },
  fly: { dur: 0.34, stagger: 0.06, swing: 2.2 },
  strokes: [{ t0: 0.66, dur: 0.56 }, { t0: 0.74, dur: 0.56 }, { t0: 0.80, dur: 0.86 }],   // counter, counter, silhouette
  sweep: { t0: 1.50, dur: 0.55, frac: 0.16 },
  pour: { t0: 1.62, dur: 0.48 },
  lines: { t0: 1.86, dur: 0.34 },
  lock: 2.02,
  end: 2.2,
};
export const INTRO_LENGTH = S.end;

const el = (tag, attrs, parent) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  parent?.appendChild(e);
  return e;
};

// show only the arc [start, start + len] of a closed path of length L, wrapping across its start point
const arc = (p, L, start, len) => {
  len = clamp(len, 0, L); start = ((start % L) + L) % L;
  p.style.visibility = len <= 0.01 ? "hidden" : "visible";            // a zero dash with round caps is still a dot
  if (len <= 0.01) return;
  if (start + len <= L) { p.style.strokeDasharray = `${len} ${L * 2}`; p.style.strokeDashoffset = -start; }
  else { const e = start + len - L; p.style.strokeDasharray = `${e} ${start - e} ${L * 2}`; p.style.strokeDashoffset = 0; }
};

export function intro({ loader, target, src, reduce, manual = false }) {
  const svg = el("svg", { class: "intro", viewBox: `0 0 ${MARK_W} ${MARK_H}`, "aria-hidden": "true" });
  loader.prepend(svg);
  const place = () => {                                   // sit exactly on the hero mark's box
    const r = target.getBoundingClientRect();
    Object.assign(svg.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
  };
  place(); addEventListener("resize", place);

  const defs = el("defs", {}, svg);
  const f = el("filter", { id: "introGlow", x: "-20%", y: "-20%", width: "140%", height: "140%" }, defs);
  el("feGaussianBlur", { stdDeviation: "7" }, f);
  const img = el("image", { href: src, width: MARK_W, height: MARK_H, opacity: 0 }, svg);
  const gGhost = el("g", { class: "i-ghost" }, svg);
  const gGlow = el("g", { class: "i-glow", filter: "url(#introGlow)" }, svg);
  const gLine = el("g", { class: "i-line" }, svg);
  const gDots = el("g", { class: "i-dot" }, svg);

  if (reduce) {                                           // no film: the finished mark, straight away
    img.setAttribute("opacity", 1);
    return { done: Promise.resolve(), stop() { removeEventListener("resize", place); } };
  }

  const HX = MARK_W / 2, HY = MARK_H / 2;                 // the heart
  const strokes = [...COUNTERS, OUTER].map((d, i) => {
    const ghost = el("path", { d }, gGhost), glow = el("path", { d }, gGlow), line = el("path", { d }, gLine);
    const L = line.getTotalLength();
    // the seam (where both ends start) is the top of each loop; the ends meet at the far side
    let seam = 0, top = Infinity;
    for (let k = 0; k < 160; k++) { const q = line.getPointAtLength((L * k) / 160); if (q.y < top) { top = q.y; seam = (L * k) / 160; } }
    const sp = line.getPointAtLength(seam);
    const tips = [0, 1].map(() => ({ halo: el("circle", { r: 15 }, gGlow), core: el("circle", { r: 5.5 }, gDots) }));
    const fly = { halo: el("circle", { r: 18 }, gGlow), core: el("circle", { r: 6.5 }, gDots) };
    return { ghost, glow, line, L, seam, sx: sp.x, sy: sp.y, ang: Math.atan2(sp.y - HY, sp.x - HX), rad: Math.hypot(sp.x - HX, sp.y - HY), tips, fly, ...S.strokes[i] };
  });
  const sweep = el("path", { d: OUTER, class: "i-sweep" }, gGlow);
  const heart = { halo: el("circle", { cx: HX, cy: HY, r: 0 }, gGlow), core: el("circle", { cx: HX, cy: HY, r: 0 }, gDots) };
  const dot = (c, x, y, r, o) => { c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", r); c.style.opacity = o; };

  const render = (t) => {
    // heart: swells out of the dark, draws a breath in, bursts
    const hIn = outCubic((t - S.heart.t0) / S.heart.dur), squeeze = 1 - 0.2 * smooth((t - (S.heart.burst - 0.12)) / 0.12), spend = 1 - smooth((t - S.heart.burst) / 0.16);
    const hr = 9 * hIn * squeeze * spend;
    dot(heart.core, HX, HY, hr, hr > 0.2 ? 1 : 0); dot(heart.halo, HX, HY, hr * 3, hr > 0.2 ? 0.7 : 0);

    const lineOut = 1 - smooth((t - S.lines.t0) / S.lines.dur);
    const lock = gauss(t - S.lock, 0.09);
    strokes.forEach((s, i) => {
      // emissary: spirals out from the heart to this stroke's seam and waits there, beating, for its pen
      const uf = clamp((t - S.heart.burst - i * S.fly.stagger) / S.fly.dur), ef = outCubic(uf);
      const a = s.ang - (1 - ef) * S.fly.swing, r = s.rad * (0.04 + 0.96 * ef);
      const fo = t >= S.heart.burst && t < s.t0 + 0.12 ? smooth(uf * 5) * (1 - smooth((t - s.t0) / 0.12)) * (uf >= 1 ? 0.8 + 0.2 * Math.sin(t * 30 + i) : 1) : 0;
      dot(s.fly.core, HX + Math.cos(a) * r, HY + Math.sin(a) * r, 6.5, fo); dot(s.fly.halo, HX + Math.cos(a) * r, HY + Math.sin(a) * r, 18, fo * 0.6);

      // the pen: two ends run out from the seam and meet on the far side
      const u = clamp((t - s.t0) / s.dur), p = drawEase(u), half = (s.L * p) / 2;
      arc(s.line, s.L, s.seam - half, half * 2);
      if (p < 0.999) arc(s.glow, s.L, s.seam - half, half * 2); else s.glow.style.strokeDasharray = "none";
      s.line.style.opacity = lineOut;
      s.glow.style.opacity = (p < 0.999 ? 0.35 : 0.18 + 0.5 * lock) * lineOut;
      s.ghost.style.opacity = 0.09 * smooth((t - S.heart.burst - 0.2) / 0.3) * lineOut;
      const tipO = u > 0 && u < 1 ? smooth(u * 8) * (1 - smooth((u - 0.9) / 0.1)) : 0;
      [s.seam - half, s.seam + half].forEach((len, k) => {
        const q = s.line.getPointAtLength(((len % s.L) + s.L) % s.L);
        dot(s.tips[k].core, q.x, q.y, 5.5, tipO); dot(s.tips[k].halo, q.x, q.y, 15, tipO * 0.7);
      });
    });

    // a light runs once round the silhouette
    const su = clamp((t - S.sweep.t0) / S.sweep.dur), so = strokes[2];
    const w = so.L * S.sweep.frac;
    arc(sweep, so.L, so.seam + so.L * sweepEase(su) - w / 2, w);
    sweep.style.opacity = su > 0 && su < 1 ? Math.pow(Math.sin(Math.PI * su), 0.7) : 0;

    // the mark pours in under the lines
    img.setAttribute("opacity", smooth((t - S.pour.t0) / S.pour.dur).toFixed(3));
    svg.style.transform = `scale(${1 + 0.014 * lock})`;
  };

  if (manual) return { render, done: Promise.resolve(), stop() { removeEventListener("resize", place); } };   // the film drives it frame by frame
  let raf = 0, stopped = false;
  const freeze = parseFloat(new URLSearchParams(location.search).get("introAt"));   // ?introAt=1.2 holds that frame, for review
  if (!Number.isNaN(freeze)) { render(freeze); return { done: new Promise(() => {}), stop() {} }; }
  const done = new Promise((res) => {
    const t0 = performance.now();
    const tick = (now) => {
      if (stopped) return res();
      const t = (now - t0) / 1000;
      render(t);
      if (t >= S.end) { render(S.end); return res(); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  });
  return { done, stop() { stopped = true; cancelAnimationFrame(raf); removeEventListener("resize", place); } };
}
