// "Strike the script": the film's clock. Pure functions of time, no DOM, so Node can test them and the sound bed
// can be cut to the same cues as the picture.
export const FPS = 30, DURATION = 15, FRAMES = FPS * DURATION;

export const SHOTS = [
  { id: "strike", t0: 0, t1: 2 },     // the safe line types on, coral ink cuts "skip."
  { id: "pour", t0: 2, t1: 5 },       // milk pours in, "skip." melts, "rewatch." rises
  { id: "work", t0: 5, t1: 9 },       // the pool rises into a glass frame of footage
  { id: "mark", t0: 9, t1: 12 },      // the os mark draws, pours solid, a coral drop lands
  { id: "end", t0: 12, t1: 15 },      // lockup, the offer, the address; holds still
];
const byId = Object.fromEntries(SHOTS.map((s) => [s.id, s]));

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };

// progress 0..1 through a shot, optionally starting pad0 s early and ending pad1 s late
export const local = (t, id, pad0 = 0, pad1 = 0) => { const s = byId[id]; return clamp((t - (s.t0 - pad0)) / (s.t1 + pad1 - (s.t0 - pad0))); };
// progress 0..1 between two absolute times
export const span = (t, a, b) => clamp((t - a) / (b - a));

// cubic-bezier(x1, y1, x2, y2), solved for x (the same solver as src/intro.js)
export const bezier = (x1, y1, x2, y2) => {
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

export const ease = {
  draw: bezier(0.7, 0.02, 0.16, 1),                 // ink: commit, glide, land
  out: (t) => 1 - Math.pow(1 - clamp(t), 3),
  in: (t) => Math.pow(clamp(t), 3),
  inOut: (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
};

// a damped spring released from 0 toward 1 at t = 0: x'' = k(1 - x) - d x' (the Spring in src/gl.js)
export const springAt = (t, k = 60, d = 12) => {
  if (t <= 0) return 0;
  const w0 = Math.sqrt(k), z = d / (2 * w0);
  if (z < 1) { const wd = w0 * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + ((z * w0) / wd) * Math.sin(wd * t)); }
  if (z === 1) return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
  const r1 = -w0 * (z - Math.sqrt(z * z - 1)), r2 = -w0 * (z + Math.sqrt(z * z - 1));
  return 1 - (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1);
};

// frame sizes and the boxes text must stay inside (clear of the platforms' own buttons and captions)
export const FORMATS = {
  "9x16": { w: 1080, h: 1920, safe: { x0: 90, x1: 990, y0: 260, y1: 1480 } },
  "4x5": { w: 1080, h: 1350, safe: { x0: 60, x1: 1020, y0: 80, y1: 1270 } },
};

// the headline, typed one character at a time between TYPE.t0 and TYPE.t1
export const HEADLINE = "launch ads people skip.";
export const TYPE = { t0: 0.15, t1: 1.0 };
export const typedAt = (t) => Math.floor(clamp((t - TYPE.t0) / (TYPE.t1 - TYPE.t0)) * HEADLINE.length + 1e-6);

// sound cues, on the same clock as the picture
export const CUES = [
  ...[...HEADLINE].map((ch, i) => ({ t: +(TYPE.t0 + (i / HEADLINE.length) * (TYPE.t1 - TYPE.t0)).toFixed(4), kind: "keys", ch })).filter((c) => c.ch !== " ").map(({ t, kind }) => ({ t, kind })),
  { t: 1.2, kind: "pen" },
  { t: 2.1, kind: "pour" },
  { t: 3.6, kind: "drop" },
  { t: 5.2, kind: "swell" },
  { t: 11.15, kind: "drop" },
  { t: 11.2, kind: "hit" },
];
