import { test } from "node:test";
import assert from "node:assert/strict";
import { strikePts } from "../../../src/ink.js";

// the strike exactly as src/main.js built it inline before it moved to src/ink.js
const oldPts = (w, h, i, k) => {
  k = Math.round(k * 200) / 200; const pts = [];
  if (k > 0) for (let j = 0; j <= 18; j++) { const t = (j / 18) * k, bow = [-1, 1, -1, 1][i % 4]; pts.push(-8 + t * (w + 16), h * (0.56 + bow * 0.16 * Math.sin(t * Math.PI) + 0.05 * Math.sin(t * 9 + i)), h * 0.115 * (0.75 + 0.35 * Math.sin(t * 5 + i) ** 2) + (j > 16 ? 1.2 : 0)); }
  return pts;
};

test("strikePts matches the old inline strike", () => {
  for (const [w, h, i, k] of [[300, 120, 0, 1], [300, 120, 2, 0.37], [80, 40, 5, 0.999]]) assert.deepStrictEqual(strikePts(w, h, i, k), oldPts(w, h, i, k));
  assert.equal(strikePts(300, 120, 0, 1).length, 19 * 3);
});

test("k = 0 gives no points", () => { assert.equal(strikePts(300, 120, 0, 0).length, 0); });
