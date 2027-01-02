import { test } from "node:test";
import assert from "node:assert/strict";
import { synth } from "../sound.mjs";
import { CUES } from "../../../src/film/timeline.js";

const R = 48000, rms = (a, t0, t1) => { let s = 0, n = 0; for (let i = Math.floor(t0 * R); i < Math.floor(t1 * R); i++) { s += a[i] * a[i]; n++; } return Math.sqrt(s / n); };
const out = synth(CUES);

test("length", () => assert.equal(out.length, 15 * R));
test("peak", () => { let m = 0; for (const v of out) m = Math.max(m, Math.abs(v)); assert.ok(m <= 0.89 && m > 0.2, "peak " + m); });
test("silent before the first cue", () => assert.ok(rms(out, 0, 0.1) < 1e-4));
test("energy at the hit", () => assert.ok(rms(out, 11.2, 11.5) > 10 * rms(out, 14.5, 15)));
test("deterministic", () => assert.deepStrictEqual(synth(CUES), out));
