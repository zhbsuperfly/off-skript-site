// The film's sound bed, synthesised from the picture's own cues (src/film/timeline.js CUES): typing ticks, the pen
// scratch of the strike, the pour, two drops, a low swell under the footage and one low hit when the coral drop lands.
// Seeded, so the same cues always give the same samples.
//   node tools/film/sound.mjs [out.wav]      (default film/out/sound.wav)
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { CUES, DURATION } from "../../src/film/timeline.js";

const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const TAU = Math.PI * 2;

// each voice writes into out from sample i0, at rate R, with its own noise source
const VOICES = {
  keys(out, i0, R, rnd) {                                   // a soft key tick: 12 ms of band-passed noise
    const n = Math.floor(0.012 * R), g = 0.16 + rnd() * 0.06; let lp = 0, prev = 0;
    for (let i = 0; i < n && i0 + i < out.length; i++) { const x = rnd() * 2 - 1; lp += (x - lp) * 0.35; const bp = lp - prev; prev = lp; out[i0 + i] += bp * g * 3 * Math.exp(-i / (0.003 * R)); }
  },
  pen(out, i0, R, rnd) {                                    // a felt pen dragged across: high-passed noise, scratchy
    const n = Math.floor(0.5 * R); let prev = 0;
    for (let i = 0; i < n && i0 + i < out.length; i++) { const t = i / R, x = rnd() * 2 - 1, hp = x - prev; prev = x;
      const env = Math.min(1, t / 0.02) * Math.min(1, (0.5 - t) / 0.12), wob = 0.55 + 0.45 * Math.abs(Math.sin(TAU * 23 * t + Math.sin(TAU * 3 * t) * 2));
      out[i0 + i] += hp * 0.2 * env * wob; }
  },
  pour(out, i0, R, rnd) {                                   // milk pouring: low-passed noise opening up, a few bubbles
    const n = Math.floor(1.8 * R); let lp = 0, lp2 = 0;
    for (let i = 0; i < n && i0 + i < out.length; i++) { const t = i / R, fc = 400 + 1400 * Math.min(1, t / 1.2), a = 1 - Math.exp(-TAU * fc / R);
      lp += (rnd() * 2 - 1 - lp) * a; lp2 += (lp - lp2) * a;
      const env = Math.min(1, t / 0.15) * Math.min(1, (1.8 - t) / 0.6);
      out[i0 + i] += lp2 * 0.9 * env; }
    for (let k = 0; k < 7; k++) { const at = i0 + Math.floor((0.3 + rnd() * 1.2) * R), f = 500 + rnd() * 500;
      for (let i = 0; i < 0.04 * R && at + i < out.length; i++) { const t = i / R; out[at + i] += Math.sin(TAU * f * (1 + 2 * t) * t) * 0.05 * Math.exp(-t * 80); } }
  },
  drop(out, i0, R) {                                        // a single drop: a sine blip falling 900 → 300 Hz
    const n = Math.floor(0.09 * R); let ph = 0;
    for (let i = 0; i < n && i0 + i < out.length; i++) { const t = i / R, f = 900 * Math.pow(300 / 900, t / 0.09); ph += TAU * f / R; out[i0 + i] += Math.sin(ph) * 0.42 * Math.exp(-t * 30) * Math.min(1, t / 0.002); }
  },
  swell(out, i0, R) {                                       // a low swell under the footage
    const n = Math.floor(3 * R);
    for (let i = 0; i < n && i0 + i < out.length; i++) { const t = i / R, env = Math.sin(Math.PI * t / 3) ** 2; out[i0 + i] += (Math.sin(TAU * 55 * t) * 0.24 + Math.sin(TAU * 110 * t) * 0.06) * env; }
  },
  hit(out, i0, R, rnd) {                                    // the landing: a low sine hit, pitch settling 75 → 55 Hz, plus a click
    const n = Math.floor(2.4 * R); let ph = 0;
    for (let i = 0; i < n && i0 + i < out.length; i++) { const t = i / R, f = 55 + 20 * Math.exp(-t * 12); ph += TAU * f / R;
      out[i0 + i] += Math.sin(ph) * 0.75 * Math.exp(-t * 3.2) * Math.min(1, t / 0.004) + (t < 0.03 ? (rnd() * 2 - 1) * 0.35 * (1 - t / 0.03) : 0); }
  },
};

export function synth(cues = CUES, { rate = 48000, dur = DURATION } = {}) {
  const out = new Float32Array(Math.round(dur * rate)), rnd = rng(1729);
  for (const c of cues) VOICES[c.kind]?.(out, Math.floor(c.t * rate), rate, rnd);
  let peak = 0; for (const v of out) peak = Math.max(peak, Math.abs(v));
  if (peak > 0.89) { const k = 0.89 / peak; for (let i = 0; i < out.length; i++) out[i] *= k; }
  return out;
}

export function writeWav(path, samples, rate = 48000) {
  const b = Buffer.alloc(44 + samples.length * 2);
  b.write("RIFF", 0); b.writeUInt32LE(36 + samples.length * 2, 4); b.write("WAVE", 8); b.write("fmt ", 12);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write("data", 36); b.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, samples[i])) * 32767), 44 + i * 2);
  mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, b);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const path = process.argv[2] || fileURLToPath(new URL("../../film/out/sound.wav", import.meta.url));
  writeWav(path, synth()); console.log("wrote " + path);
}
