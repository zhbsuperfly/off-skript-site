// "Strike the script": the film page. Every shot is a pure function of time; this file is the clock.
//   window.film.seek(frame) steps the materials and the WebGL layer by exactly 1/30 s per frame from where they are
//   (or replays from frame 0 when asked to go back), so a frame is the same however you arrive at it.
import { FPS, FRAMES, FORMATS } from "./timeline.js";
import { Material } from "../material.js";
import { GL } from "../gl.js";
import * as strike from "./shots/strike.js";
import * as pour from "./shots/pour.js";
import * as work from "./shots/work.js";
import * as mark from "./shots/mark.js";
import * as end from "./shots/end.js";

const SHOT_MODULES = [strike, pour, work, mark, end];
const GL_URLS = ["/brand/mark-glass.webp"];

const q = new URLSearchParams(location.search);
const format = FORMATS[q.get("format")] ? q.get("format") : "9x16";
const fmt = FORMATS[format];
const css = document.documentElement.style;
Object.entries({ "--fw": fmt.w, "--fh": fmt.h, "--sx0": fmt.safe.x0, "--sx1": fmt.safe.x1, "--sy0": fmt.safe.y0, "--sy1": fmt.safe.y1 }).forEach(([k, v]) => css.setProperty(k, v + "px"));
css.setProperty("--u", Math.min(fmt.w, fmt.h) / 1080);
document.documentElement.dataset.format = format;

// the pointer held at centre, so the window light stays fixed up and to the left (src/material.js lightAt)
export const LIGHT = { x: 0, y: 0 };
const root = document.getElementById("film");
const raf = () => new Promise((r) => requestAnimationFrame(() => r()));

let M = null, gl = null, runs = [], frame = -1;

async function build() {
  if (M) { M.gl.getExtension("WEBGL_lose_context")?.loseContext(); M.cv?.remove(); }
  if (gl) { gl.renderer.dispose(); gl.renderer.forceContextLoss(); }
  root.replaceChildren();
  const old = document.getElementById("gl"), glCanvas = old.cloneNode(false); old.replaceWith(glCanvas);   // a lost context can't be reused
  M = await new Material().ready(); M.fixed = true;
  gl = new GL(glCanvas); await gl.load(GL_URLS); gl.fixed = true; gl.resize();
  const add = (el, o) => { el.classList.add("mat-host"); return M.add(el, { dark: 1, ...o }); };
  const ctx = { root, fmt, format, M, gl, add, shots: {} };   // shots: what each earlier shot hands on (by id)
  runs = [];
  for (const mod of SHOT_MODULES) { const r = await mod.make(ctx); ctx.shots[mod.ID] = r; runs.push(r); }
  frame = -1;
}

async function step(f) {
  const t = f / FPS;
  for (const r of runs) await r.before?.(t);
  for (const r of runs) r.run(t);
  M.update(1 / FPS, LIGHT, false);
  gl.update(1 / FPS, { light: LIGHT });
  frame = f;
}

let chain = Promise.resolve();
const ready = (async () => { await document.fonts.ready; await document.fonts.load('140px "Fraunces Variable"'); await build(); })();

window.film = {
  ready, format, frames: FRAMES, fps: FPS,
  get frame() { return frame; },
  seek(n) {
    n = Math.max(0, Math.min(FRAMES - 1, Math.round(n)));
    chain = chain.then(async () => {
      await ready;
      if (n < frame) await build();
      for (let f = frame + 1; f <= n; f++) await step(f);
      await raf(); await raf();
    });
    return chain;
  },
};
