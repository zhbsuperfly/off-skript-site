import { test } from "node:test";
import assert from "node:assert/strict";
import { FPS, DURATION, FRAMES, SHOTS, local, springAt, FORMATS, CUES } from "../../../src/film/timeline.js";

test("shots cover 0–15 with no gaps", () => {
  assert.equal(SHOTS[0].t0, 0);
  for (let i = 0; i < SHOTS.length - 1; i++) assert.equal(SHOTS[i].t1, SHOTS[i + 1].t0);
  assert.equal(SHOTS.at(-1).t1, DURATION);
  assert.equal(FRAMES, FPS * DURATION);
  assert.deepEqual(SHOTS.map((s) => s.id), ["strike", "pour", "work", "mark", "end"]);
});

test("local is clamped", () => {
  assert.equal(local(0, "pour"), 0);
  assert.equal(local(3.5, "pour"), 0.5);
  assert.equal(local(14, "pour"), 1);
});

test("springAt settles", () => {
  assert.equal(springAt(0), 0);
  assert.ok(Math.abs(springAt(3) - 1) < 0.001);
  let max = 0; for (let t = 0; t <= 1; t += 0.005) max = Math.max(max, springAt(t));
  assert.ok(max > 1, "overshoots");
});

test("safe zones sit inside their frames", () => {
  for (const f of Object.values(FORMATS)) {
    const { x0, x1, y0, y1 } = f.safe;
    assert.ok(0 < x0 && x0 < x1 && x1 < f.w); assert.ok(0 < y0 && y0 < y1 && y1 < f.h);
  }
  assert.deepEqual(FORMATS["9x16"], { w: 1080, h: 1920, safe: { x0: 90, x1: 990, y0: 260, y1: 1480 } });
  assert.deepEqual(FORMATS["4x5"], { w: 1080, h: 1350, safe: { x0: 60, x1: 1020, y0: 80, y1: 1270 } });
});

test("cues are sorted and inside the film", () => {
  for (let i = 1; i < CUES.length; i++) assert.ok(CUES[i].t >= CUES[i - 1].t);
  for (const c of CUES) assert.ok(c.t >= 0 && c.t < DURATION);
  assert.ok(CUES.some((c) => c.kind === "hit" && c.t === 11.2));
});
