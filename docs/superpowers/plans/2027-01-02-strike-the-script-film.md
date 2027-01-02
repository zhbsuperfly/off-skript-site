# "Strike the script" brand film: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Render Offskript's 15 s brand film ("launch ads people ~~skip~~ rewatch" → footage → the os mark → end card) as a 9:16 and a 4:5 MP4, plus posters, from the site's own material renderers.

**Architecture:** A hidden Vite page `film/` lays out DOM elements and drives them as pure functions of time `t`, using the site's `Material` (strikes, pour, glass frame, accent word), `intro.js`'s mark score and `GL`'s mark. A frame clock steps the renderers by exactly 1/30 s per frame in a new "fixed" render mode, so frames are deterministic. A Node script captures each frame with Playwright's Chromium (WebGL2 via SwiftShader), synthesises a sound bed from the same cue times, and encodes with ffmpeg.

**Tech Stack:** vanilla JS (ES modules), three.js 0.180, Vite 7, Node 22 (`node --test` for unit tests), Playwright (pre-installed, loaded with `createRequire`), ffmpeg.

**Spec:** `docs/superpowers/specs/2027-01-02-strike-the-script-video-design.md`

## Global Constraints

- 30 fps, 15.0 s, 450 frames. Formats: `9x16` = 1080 × 1920, `4x5` = 1080 × 1350, DPR 1.
- Safe zones (all text boxes must sit inside): `9x16` x 90–990, y 260–1480. `4x5` x 60–1020, y 80–1270.
- Shot windows (s): 1 strike 0–2, 2 pour 2–5, 3 work 5–9, 4 mark 9–12, 5 end 12–15 (frames 405–449 hold still; frame 449 is the poster).
- Palette: ink `#0b0b0b`, milk `#f4f2ee`, coral `#ff6b5b`. Type: "Fraunces Variable" headlines (`"SOFT" 100, "opsz" 144`, weight 560, letter-spacing -.025em), "Figtree Variable" small text. Headline about 118 px in 9:16, scaled by the frame's short side.
- Copy, exactly: `launch ads people` / `skip.` / `rewatch.` (baked `/mat/word-i-rewatch.webp`) / `Launch Ad & Page Sprint · 5–7 days` / `offskript.studio`. No price, no client logos, no G-Star material.
- Every object (strike, pour, frame, drop) goes through `Material`; no CSS gradients for shine. Ink is coral; milk for the pour; clear glass for the footage frame.
- No new runtime dependencies. The live site's behaviour is unchanged: render mode is off unless the film page switches it on.
- `film/` page: `<meta name="robots" content="noindex, nofollow">`, not linked, not in `public/sitemap.xml`. Outputs go to `film/out/` (git-ignored).
- Encode: H.264 High, `yuv420p`, CRF 16, 30 fps, `-movflags +faststart`, AAC 192k, 48 kHz.
- Headless Chromium launch args: `--use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`.

## Review Focus

1. **Frame 0 rendered before fonts, textures or footage are ready**: expect Fraunces, the baked word and a real footage frame on the first frame captured. Pinned in Task 3 (`fonts + assets ready`) and Task 5 (`footage frame is not black`).
2. **Material's pixel budget skipping objects on a frame** (pop-in or flicker in the export): expect every visible object redrawn every frame in fixed mode. Pinned in Task 2 (`fixed mode redraws every visible item`).
3. **Seeking backwards giving a different frame than rendering straight through** (the GL fluid and `Material.time` carry history): expect identical pixels. Pinned in Task 3 (`determinism`).
4. **The live site changing behaviour** because of the shared-renderer edits: expect `/` to load with no console errors, fixed mode off and identical strike geometry. Pinned in Task 2 (`home unchanged`, `strikePts matches the old inline strike`).
5. **Text under the platform UI in either format**: expect every `[data-text]` box inside the format's safe zone at each shot's settled frame. Pinned in Task 3 (the check) and Task 9 (run on both formats, every shot).

---

## File map

| File | Responsibility |
|---|---|
| `src/film/timeline.js` (new) | Pure: constants, shot windows, per-shot progress, easing, closed-form spring, formats and safe zones, sound cues. |
| `src/ink.js` (new) | Pure: `strikePts`, moved out of `src/main.js` so the film and the site share one pen stroke. |
| `src/material.js`, `src/gl.js`, `src/intro.js` (modify) | Add render-mode hooks, off by default. |
| `film/index.html`, `src/film/film.css`, `src/film/film.js` (new) | The film page: layout per format, frame clock, `window.film`. |
| `src/film/shots/{strike,pour,work,mark,end}.js` (new) | One shot each: builds its DOM and returns `(t) => void`. |
| `tools/film/server.mjs` (new) | Starts Vite's dev server on port 4322 for the scripts and returns `{ url, close }`. |
| `tools/film/check.mjs` (new) | Playwright checks: `home` and `film --format <f>`. Exits non-zero on failure. |
| `tools/film/render.mjs` (new) | Captures PNG frames, encodes the MP4 with sound, writes the poster and a contact sheet. |
| `tools/film/sound.mjs` (new) | Synthesises the sound bed from `CUES`, writes WAV. |
| `tools/film/test/*.test.mjs` (new) | `node --test` unit tests. |

---

### Task 1: Timeline

**Files:**
- Create: `src/film/timeline.js`
- Test: `tools/film/test/timeline.test.mjs`

**Interfaces:**
- Produces:
  - `FPS = 30`, `DURATION = 15`, `FRAMES = 450`
  - `SHOTS: {id: "strike"|"pour"|"work"|"mark"|"end", t0: number, t1: number}[]` (the windows in Global Constraints)
  - `local(t: number, id: string, pad0 = 0, pad1 = 0) => number`: progress 0..1 through shot `id` (clamped), with optional lead-in and lead-out in seconds
  - `clamp`, `lerp`, `smooth(v)`, `ease.draw` (= cubic-bezier(.7,.02,.16,1), the `drawEase` from `src/intro.js`), `ease.out(t)` (cubic out), `ease.inOut(t)`
  - `springAt(t: number, k = 60, d = 12) => number`: closed-form damped spring from 0 to 1 released at t = 0 (0 for t ≤ 0), matching `Spring` in `src/gl.js` (stiffness k, damping d)
  - `FORMATS: { "9x16": {w: 1080, h: 1920, safe: {x0: 90, x1: 990, y0: 260, y1: 1480}}, "4x5": {w: 1080, h: 1350, safe: {x0: 60, x1: 1020, y0: 80, y1: 1270}} }`
  - `CUES: {t: number, kind: "keys"|"pen"|"pour"|"drop"|"swell"|"hit"}[]`: keys 0.15–1.0 (one per typed character), pen 1.2, pour 2.1, drop 3.6, swell 5.2, drop 10.6, hit 11.2

- [ ] **Step 1: Write the failing tests** in `tools/film/test/timeline.test.mjs` (import from `../../../src/film/timeline.js`):
  - `shots cover 0–15 with no gaps`: `SHOTS[0].t0 === 0`, each `t1 === next.t0`, last `t1 === DURATION`, `FRAMES === FPS * DURATION`.
  - `local is clamped`: `local(0, "pour") === 0`, `local(3.5, "pour") === 0.5`, `local(14, "pour") === 1`.
  - `springAt settles`: `springAt(0) === 0`, `springAt(3)` within 0.001 of 1, and max over t in [0, 1] > 1 (it overshoots).
  - `safe zones sit inside their frames`: for each format, `0 < x0 < x1 < w` and `0 < y0 < y1 < h`.
  - `cues are sorted and inside the film`: sorted by `t`, all `0 ≤ t < DURATION`.
- [ ] **Step 2: Run and see it fail.** Run: `node --test tools/film/test/` Expected: FAIL, module not found.
- [ ] **Step 3: Implement `src/film/timeline.js`.** Plain ES module with no DOM access, so Node can import it. Copy the `bezier` solver from `src/intro.js` for `ease.draw`.
- [ ] **Step 4: Run the tests.** Run: `node --test tools/film/test/` Expected: all pass.
- [ ] **Step 5: Commit** `src/film/timeline.js tools/film/test/timeline.test.mjs`: "Film: timeline, easing and formats".

### Task 2: Shared pen stroke and render-mode hooks

**Files:**
- Create: `src/ink.js`, `tools/film/server.mjs`, `tools/film/check.mjs`, `tools/film/test/ink.test.mjs`
- Modify: `src/main.js` (`strikeLine`, around line 230), `src/material.js` (`update`, around line 288), `src/gl.js` (`update`, around line 338), `src/intro.js` (`intro`, the return at the end), `.gitignore` (add `film/out/`)

**Interfaces:**
- Produces:
  - `strikePts(w: number, h: number, i: number, k: number) => number[]`: flat `[x, y, r, …]`, exactly the points `strikeLine` builds today (19 points when k > 0, empty when k = 0; `k` rounded to 1/200 as before).
  - `Material.fixed: boolean` (default `false`). When `true`: the budget is `Infinity` with no adaptation, every visible item redraws on every `update`, and items with a `video` re-upload their texture every frame, paused or not.
  - `GL.fixed: boolean` (default `false`). When `true`: `dpr` stays at the value it has, with no adaptation. Time still advances only through `update(dt)`.
  - `intro({ loader, target, src, reduce, manual })`: with `manual: true`, no rAF starts and it returns `{ render(t: number): void, stop(): void, done: Promise<void> }` (`done` already resolved). Without it, behaviour is unchanged.
  - `startServer(): Promise<{ url: string, close(): Promise<void> }>` in `tools/film/server.mjs` (Vite `createServer`, root = repo, port 4322, `strictPort`).
  - `node tools/film/check.mjs home` exits 0 when `/` loads with no console errors, `window.__mat?.M.fixed === false` if exposed (see Step 5), and the hero strike still draws.

- [ ] **Step 1: Write the failing test** `tools/film/test/ink.test.mjs`:
  - `strikePts matches the old inline strike`: paste the current loop body from `src/main.js` lines 231–233 into the test as `oldPts(w, h, i, k)` and assert `deepStrictEqual(strikePts(w, h, i, k), oldPts(w, h, i, k))` for `(w, h, i, k)` in `[(300, 120, 0, 1), (300, 120, 2, 0.37), (80, 40, 5, 0.999)]`.
  - `k = 0 gives no points`: `strikePts(300, 120, 0, 0).length === 0`.
- [ ] **Step 2: Run and see it fail.** Run: `node --test tools/film/test/ink.test.mjs` Expected: FAIL, module not found.
- [ ] **Step 3: Create `src/ink.js`** and make `strikeLine` in `src/main.js` call `mat.M.set(it, { pts: strikePts(it.w, it.h, i, k) })`, keeping its early-return cache as it is.
- [ ] **Step 4: Run the test.** Run: `node --test tools/film/test/` Expected: all pass.
- [ ] **Step 5: Add the render-mode hooks** to `Material`, `GL` and `intro` as in Interfaces. In `src/main.js`, expose `window.__mat = mat` only when `location.search` contains `qa`, so checks can read it without changing the live page.
- [ ] **Step 6: Write `tools/film/server.mjs` and `tools/film/check.mjs home`.** `check.mjs` loads Playwright with `createRequire(import.meta.url)("playwright")` (set `NODE_PATH=$(npm root -g)` in the command) and launches with the Global Constraints args. Home checks, at 1440 × 900 and 390 × 844:
  - `home unchanged`: no `console.error` and no `pageerror` within 6 s of load of `/?qa`.
  - `window.__mat.M.fixed === false`.
  - `.hl-old .mat-c` has non-zero width after the hero strike (wait up to 8 s).
  - Also add the unit check `fixed mode redraws every visible item`: on `/?qa`, set `__mat.M.fixed = true`, call `__mat.M.update(1/30, {x: 0, y: 0})`, then assert that every item with `vis` has a non-empty `key` and that `M.queue.length === 0` after the flush.
- [ ] **Step 7: Run everything.** Run: `node --test tools/film/test/ && NODE_PATH=$(npm root -g) node tools/film/check.mjs home && npm run build` Expected: tests pass, `check home: ok`, build succeeds.
- [ ] **Step 8: Commit**: "Share the pen stroke; render-mode hooks for the film (off on the site)".

### Task 3: Film page, frame clock, shot 1 (strike) and the render script

**Files:**
- Create: `film/index.html`, `src/film/film.css`, `src/film/film.js`, `src/film/shots/strike.js`, `tools/film/render.mjs`
- Modify: `vite.config.js` (add input `film: resolve(__dirname, "film/index.html")`), `tools/film/check.mjs` (add `film`)

**Interfaces:**
- Consumes: Task 1 (`FPS`, `FRAMES`, `FORMATS`, `local`, `ease`, `springAt`); Task 2 (`strikePts`, `Material.fixed`, `GL.fixed`, `intro` manual).
- Produces:
  - The page reads `?format=9x16|4x5` (default `9x16`) and sets `<html>` size to the format in CSS px. `--u` = short side / 1080, and every size in `film.css` is in `calc(var(--u) * N)`.
  - `window.film: { ready: Promise<void>, format: string, frames: number, fps: number, seek(frame: number): Promise<void> }`. `ready` waits for `document.fonts.ready`, `Material.ready()`, every `M.image` a shot asks for, and `GL` textures. `seek(n)`: if `n < current`, rebuild renderer state (new `Material` and `GL`, rebuilt shots) and replay from 0. Then step each frame up to `n`: `t = f / FPS`, run every shot's `(t)`, `M.update(1/FPS, LIGHT)`, `gl?.update(1/FPS, { light: LIGHT })`. It resolves after two `requestAnimationFrame`s, so the 2D canvases have painted.
  - `LIGHT = { x: 0, y: 0 }` in `film.js`: the pointer offset that `Material.lightAt` and `GL.update` expect, held at centre so the window light stays fixed up and to the left. Pass it to `GL.update` in the same form `src/main.js` does.
  - Shot contract: `export function make(ctx): (t: number) => void`, where `ctx = { root: HTMLElement, fmt: {w, h, safe}, M: Material, gl: GL | null, add(el, opts): item }`. `add` is a `Material.add` wrapper with `dark: 1`. Each shot owns a `<section class="shot" data-shot="<id>">` and hides it (`visibility: hidden`) outside its window plus any overlap it needs.
  - Text elements carry `data-text`, which the safe-zone check reads.
  - `node tools/film/render.mjs --format 9x16|4x5|all [--from N] [--to N] [--no-encode]` writes `film/out/<fmt>/f0000.png…`, then `film/out/offskript-strike-<fmt>.mp4`, `…-poster.jpg` (frame 449) and `…-contact.jpg` (frames every 0.5 s, tiled 6 across, 270 px wide). It times out at 60 s per frame, and `--from` lets a crashed run resume.
- Shot 1 content: "launch ads people skip." centred on one line (in 9:16, two lines if it doesn't fit inside the safe width: "launch ads / people skip."). Milk text types on from 0.15 to 1.0 s, one character per cue. The coral strike over "skip." draws with `ease.draw` from 1.2 to 1.75 s (`strikePts` on a `shape: 1, over: true, mat: "coral"` item). The line stays until shot 2 takes over.

- [ ] **Step 1: Write the `film` checks** in `check.mjs` (run against `film/?format=<f>`, default both formats):
  - `fonts + assets ready`: after `await film.ready`, `document.fonts.check('118px "Fraunces Variable"')` is true and no request has failed.
  - `frames`: `film.frames === 450`.
  - `determinism`: `seek(60)` then screenshot A; `seek(90)`, then `seek(60)`, then screenshot B. The mean absolute pixel difference is ≤ 1/255 (compare raw RGBA from `page.screenshot({ type: "png" })`, decoded with the browser's own `createImageBitmap` inside a second page).
  - `safe zones`: at the settled frame of each shot present (`strike`: 60, `pour`: 140, `work`: 240, `mark`: 350, `end`: 449), every visible `[data-text]` bounding box is inside `FORMATS[f].safe`.
  - `no errors`: no `console.error` or `pageerror` during any of the above.
- [ ] **Step 2: Run and see it fail.** Run: `NODE_PATH=$(npm root -g) node tools/film/check.mjs film --format 9x16` Expected: FAIL (404 on `/film/`).
- [ ] **Step 3: Build the page, clock and `strike.js`** per Interfaces.
- [ ] **Step 4: Run the checks.** Same command. Expected: `check film 9x16: ok` (shots not built yet are skipped by the safe-zone check because they have no visible `[data-text]`).
- [ ] **Step 5: Write `render.mjs`** and render shot 1. Run: `NODE_PATH=$(npm root -g) node tools/film/render.mjs --format 9x16 --to 75 --no-encode`, then build a contact sheet of frames 0–75. Expected: 76 PNGs.
- [ ] **Step 6: Review the contact sheet** (open the image) against the checklist:
  - the strike is lit from the upper left, with an edge and a contact shadow
  - it lands thin, is full through the stroke and eases off at the tip
  - the type is Fraunces, and nothing pops in without motion
  Tune, then re-run Steps 4–5 until it passes.
- [ ] **Step 7: Commit**: "Film page, frame clock, render script; shot 1 strike".

### Task 4: Shot 2 (pour, melt, rewatch)

**Files:** Create `src/film/shots/pour.js`; modify `src/film/film.js` (register the shot).

**Interfaces:** Consumes the shot contract (Task 3). Reuses the milk stream: `ctx.M.stream(canvas, { mat: "milk", dark: 1, whole: true, live: true, seed: 11 })` and `M.drawStream(pts, blobs, 0, W, H, L, stream)` with `stream.pool = <surface y px>`, the same way card 04 does in `src/main.js` (around lines 374–391).

Content: from 2.0 s a milk stream enters from the upper left (a curved path, not straight down) and lands under the headline. The pool rises (`ease.out`) to just below the baseline by 3.2 s. "skip." and its strike sink into the pool and fade 2.8–3.6 s: characters drop and stretch as `main.js` melts card 03 (around line 371). "rewatch." (an accent-word item: `M.image("/mat/word-i-rewatch.webp")`, `shape: 2`, `mat: "coral"`, the same options `skin.js` uses for `.hl-new`) rises out of the pool with `springAt` from 3.4 s and settles where "skip." was. The stream thins and stops by 4.0 s. At 4.6–5.0 s the headline lifts up and out.

- [ ] **Step 1: Add the safe-zone expectation** for "rewatch." at frame 140 (already covered by `[data-text]`; give the element `data-text`).
- [ ] **Step 2: Implement `pour.js`.**
- [ ] **Step 3: Run checks and render.** Run: `node tools/film/check.mjs film --format 9x16 && node tools/film/render.mjs --format 9x16 --from 55 --to 155 --no-encode` (both with `NODE_PATH`). Expected: `ok`, 101 PNGs.
- [ ] **Step 4: Review the contact sheet:**
  - the milk reads as liquid, with swells and glints in the pool (the pool shader)
  - the stream comes from the upper left
  - "rewatch." is coral glass with an edge and shadow, and it overshoots once
  - no frame where "skip." and "rewatch." are both fully visible
  Tune until it passes.
- [ ] **Step 5: Commit**: "Film shot 2: pour, melt, rewatch".

### Task 5: Shot 3 (the work, in glass)

**Files:** Create `src/film/shots/work.js`; modify `src/film/film.js`, `tools/film/check.mjs`.

**Interfaces:**
- Consumes: the shot contract and the pool surface from shot 2. Shot 2 exports `poolAt(t) => {y: number, w: number}` so this shot can rise out of it.
- Produces: `ctx.media.video`, a `<video src="/media/hero-loop.mp4" muted playsinline preload="auto">`. Its `currentTime` is set to `(t - 5.0) % 10.0417` before each frame, and `seek` waits for `seeked` when it changes. That wait goes in `film.js`'s step loop through a `beforeFrame(t): Promise<void>` a shot may export.

Content: 5.0–5.8 s, the pool surface rises and rounds into a square clear-glass frame (`mat: "glass", img: poster, video, live: true, r: 72, b: 46, wob: 5, shadow: 30`, as `.project-media` in `skin.js`), about 78% of the frame's short side, centred. 5.8–8.4 s, the footage plays inside. 8.4–9.0 s, the frame drains down and out (scale and opacity with `ease.inOut`, the glass keeping its edge).

- [ ] **Step 1: Write the failing check** `footage frame is not black`: at frame 210, sample the centre 200 × 200 px of the screenshot. The mean luminance is > 0.08 and the standard deviation > 0.03.
- [ ] **Step 2: Run and see it fail.** Run: `node tools/film/check.mjs film --format 9x16` Expected: FAIL on `footage frame is not black`.
- [ ] **Step 3: Implement `work.js`** and the `beforeFrame` hook.
- [ ] **Step 4: Run checks, render 140–275, review:**
  - the glass edge and reflection sit over the footage, light from the upper left
  - the footage isn't stretched
  - the rise from the pool reads as one continuous liquid
- [ ] **Step 5: Commit**: "Film shot 3: footage in a glass frame".

### Task 6: Shot 4 (the mark)

**Files:** Create `src/film/shots/mark.js`; modify `src/film/film.js`.

**Interfaces:** Consumes `intro({ loader: <section>, target: <mark box>, src: "/brand/mark-milk.webp", reduce: false, manual: true })` from Task 2, and `GL.addMark(el)` with `data-src="/brand/mark-glass.webp"` for the lit mark after the pour. `render((t - 9.0) * (INTRO_LENGTH / 1.9))` maps the intro's 2.2 s score onto 9.0–10.9 s. A coral drop (`shape: 3, mat: "coral", wob: 4, live: true`) falls from the upper left and lands at 10.6 s, with a splash ring from `springAt`. 10.9–12.0 s: the light sweep (builder's choice of a real turn or a sweep, per the spec), then a small lock pulse at 11.2 s to match the `hit` cue.

Mark box: 62% of the short side wide, centred, above the safe-zone centre.

- [ ] **Step 1: Implement `mark.js`.**
- [ ] **Step 2: Run checks, render 265–365, review:**
  - the line art reads as a pen
  - the mark that pours in is the glass mark, lit from the upper left
  - the drop lands on the mark's surface, not beside it
  - the mark's hand-over from SVG to GL doesn't jump (compare frames 325–330)
- [ ] **Step 3: Commit**: "Film shot 4: the mark draws, pours and locks".

### Task 7: Shot 5 (end card and poster)

**Files:** Create `src/film/shots/end.js`; modify `src/film/film.js`.

Content: 12.0–12.6 s, the mark eases up and shrinks into the lockup position, and the wordmark `/brand/wordmark-milk.webp` wipes in beside it (9:16: stacked, mark above the wordmark; 4:5: side by side, as in `lockup-coral.png`). 12.8 s: "Launch Ad & Page Sprint · 5–7 days" in Figtree 600, milk, about 40 px × `--u`, fades up 12 px. 13.2 s: "offskript.studio" in a milk pill (`mat: "milk"`, as `.pill.solid` in `skin.js`) springs in. 13.5–15.0 s: everything holds still, except the live material's slow swell.

- [ ] **Step 1: Implement `end.js`.** Give both lines `data-text`.
- [ ] **Step 2: Run checks** (the frame-449 safe-zone check now has text to check) **and render 355–449**, then open `film/out/offskript-strike-9x16-poster.jpg`. Expected: `ok`, and the poster reads on its own as a thumbnail at 270 px wide.
- [ ] **Step 3: Commit**: "Film shot 5: end card and poster".

### Task 8: Sound bed

**Files:** Create `tools/film/sound.mjs`, `tools/film/test/sound.test.mjs`; modify `tools/film/render.mjs` (mux the audio).

**Interfaces:**
- Consumes: `CUES`, `DURATION` (Task 1).
- Produces:
  - `synth(cues, { rate = 48000, dur = 15 }) => Float32Array` (mono, peak ≤ 0.89)
  - `writeWav(path: string, samples: Float32Array, rate: number): void` (16-bit PCM)
  - CLI: `node tools/film/sound.mjs film/out/sound.wav`
- Voices, with a seeded PRNG so output is deterministic:
  - `keys`: 12 ms band-passed noise ticks
  - `pen`: 0.5 s of high-passed noise with a scratchy amplitude wobble
  - `pour`: 1.8 s of low-passed noise, cutoff sweeping 400 → 1800 Hz
  - `drop`: a 90 ms sine blip, 900 → 300 Hz
  - `swell`: 3 s sine at 55 Hz, fading in and out
  - `hit`: 60 Hz sine with a 1.2 s decay, plus a 30 ms noise transient

- [ ] **Step 1: Write the failing tests:**
  - `length`: `synth(CUES).length === 15 * 48000`
  - `peak`: the max absolute value is ≤ 0.89
  - `silent before the first cue`: RMS of samples [0, 0.1 s) is < 1e-4
  - `energy at the hit`: RMS of [11.2, 11.5 s) is > 10× the RMS of [14.5, 15 s)
  - `deterministic`: two calls give equal arrays
- [ ] **Step 2: Run and see it fail.** Run: `node --test tools/film/test/` Expected: FAIL on sound.
- [ ] **Step 3: Implement `sound.mjs`**, and have `render.mjs` write the WAV and mux it (AAC 192k).
- [ ] **Step 4: Run the tests.** Then confirm that `ffprobe` on the MP4 shows one H.264 stream at 30 fps (1080 × 1920) and one AAC stream, and that the duration is 15.0 s ± 0.05.
- [ ] **Step 5: Commit**: "Film: synthesised sound bed, muxed at encode".

### Task 9: Both formats, final review, hand-off

**Files:** Modify `alignment/STATUS.md`, `alignment/DECISIONS.md`, `alignment/QUESTIONS.md`.

- [ ] **Step 1: Run the checks on both formats.** Run: `node --test tools/film/test/ && NODE_PATH=$(npm root -g) node tools/film/check.mjs home && NODE_PATH=$(npm root -g) node tools/film/check.mjs film` Expected: all ok for 9x16 and 4x5.
- [ ] **Step 2: Render everything.** Run: `NODE_PATH=$(npm root -g) node tools/film/render.mjs --format all` Expected: two MP4s, two posters and two contact sheets.
- [ ] **Step 3: Review both contact sheets against the spec's anti-goals and the checklist from Tasks 3–7.** Watch each MP4 at 0.5 s steps around each shot change (2.0, 5.0, 9.0, 12.0 s) for pops. Fix anything, then re-render.
- [ ] **Step 4: Confirm the site is unchanged.** Run: `npm run build` Expected: success, with `dist/film/index.html` built and no link to `/film/` in `dist/index.html` or `public/sitemap.xml`.
- [ ] **Step 5: Update the alignment docs.**
  - `STATUS.md`: the film is built (local only), how to re-render it, and where the outputs are.
  - `DECISIONS.md` (append): the film is made in code from the site's materials, in 9:16 and 4:5, for socials and outreach.
  - `QUESTIONS.md`: a new question for `@growth-lead` and Zach to approve the headline (Q9) before posting, plus the end-card line.
- [ ] **Step 6: Commit and push** to `claude/gifted-sagan-wf3gi5`. Copy the MP4s and posters to the scratchpad and send them to Zach.
