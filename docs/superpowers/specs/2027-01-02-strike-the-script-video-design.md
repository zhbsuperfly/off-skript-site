# "Strike the script": Offskript brand film (design)

Date: 2027-01-02 · Approved by Zach in chat ("It's for socials and outreach, go ahead").

## Why

Offskript needs its own launch creative to post on socials and send in outreach to drinks and skincare brands. The film works as proof: a studio that sells launch ads people rewatch shows one made in its own material, light and motion, frame-matched to offskript.studio. It's also the studio's pitch in 15 seconds: strike the safe script, pour in something worth rewatching, show the work, sign off.

## Goals

- One 15 s film, on brand to the site: the logo's milk, clear glass and coral glass under the one window light (up and to the left), pour/pool/spring motion, coral pen strikes.
- Built for phones first: **9:16, 1080 × 1920** master (Reels, TikTok, Shorts, Stories, WhatsApp/DM outreach).
- A **4:5, 1080 × 1350** cut (Instagram and LinkedIn feed, LinkedIn outreach).
- A **poster JPG** per format (the end card), for email outreach where video can't autoplay.
- Reads with the sound off (feeds autoplay muted). Sound adds to it but nothing depends on it.
- Made fully in code and reproducible: the same commit renders the same frames.

## Non-goals

- A 16:9 or 30 s version, 6 s cuts, or an email GIF. Easy follow-ups once the master is right.
- Licensed music. We ship a sound-design bed (pen, pour, drop, low hit); Zach can lay music over it in the app he posts from.
- Changes to the live site. The film page is never linked or deployed.

## Anti-goals (fails even if it renders)

- Looks like generic "AI motion slop": floating gradient blobs, purple glow, stock 3D, fake glassmorphism made with CSS gradients.
- Flat, paper-looking objects. Anything that acts like an object uses the site's material renderer.
- Invented claims: no metrics, client logos or testimonials. The G-Star × Marshall concept is not used.
- Text hidden under the TikTok/Reels UI (see safe zones).

## Shot list (15.0 s at 30 fps = 450 frames)

| # | Time | What you see | Sound |
|---|---|---|---|
| 1 | 0.0–2.0 | On ink black, "launch ads people skip." types on in Fraunces, milk colour, centred. At 1.2 s a coral pen strike cuts through "skip." (thin where it lands, full in the stroke, easing off at the tip). | keys, pen scratch |
| 2 | 2.0–5.0 | Milk pours in from upper left and pools under the line. "skip." sinks and melts into the pool; "rewatch." rises out of it in coral glass (the baked `word-i-rewatch` map) and springs into place. | pour, a soft drop |
| 3 | 5.0–9.0 | The line lifts away. The pool's surface rises into a clear-glass frame holding the can-and-bottle hero loop (`public/media/hero-loop.mp4`, square), which plays inside the glass. | low swell under the footage |
| 4 | 9.0–12.0 | The frame drains back to black. The os mark draws itself as line art and pours solid (the loader's own score, `src/intro.js`), then turns once under the window light. One coral drop lands on it. | drop, low hit on the lock |
| 5 | 12.0–15.0 | End card: the "off skript" lockup, then "Launch Ad & Page Sprint · 5–7 days" in Figtree, then "offskript.studio". Holds still for the last 1.5 s (this frame is the poster). | tail of the hit |

Easing: pours and springs use the site's curves (`drawEase` for ink, the spring in `src/gl.js`). Nothing linear except the type-on.

## Copy

- "launch ads people ~~skip.~~ rewatch." is **draft** (QUESTIONS.md Q9). It goes in the render, and the film is not posted until Zach approves the line. If the line changes, re-bake the accent word (`tools/README.md`).
- "Launch Ad & Page Sprint" and "5–7 days" come from DECISIONS.md (2026-12-22). No price on screen, because the price steps up after the first 3 clients.
- "offskript.studio" is the live domain.

## Layout and safe zones

- 9:16: keep all text inside x 90–990 and y 260–1480 (clear of the platform's top bar, right-hand buttons and caption area). Headline about 118 px Fraunces.
- 4:5: same shots re-laid, not cropped: each shot reads layout from a `format` value, and type scales from the frame's short side.

## Approaches considered

1. **A film page inside the site project, reusing the site's renderers (chosen).** `film/index.html` plus `src/film/*.js` use `src/material.js` (strikes, pour, glass frame, accent word), `src/intro.js`'s mark score and `src/gl.js`'s mark. A frame clock replaces real time, Playwright screenshots each frame, ffmpeg encodes. *Trade-off:* the renderers were written for a live page (pixel budget, real-time clocks), so they need a small "render mode" switch. *Why:* it's frame-for-frame the site's look, and the brand rules say new objects go through this material system.
2. **A standalone three.js + GSAP scene** (the approach in the bookmarked "one-prompt video" prompts). *Trade-off:* free to do anything, but it would re-invent the milk/glass look and drift from the site. Rejected.
3. **Generative AI video** (Veo/Kling/Runway) from the brand stills. *Trade-off:* photoreal liquid quickly, but no control of type, strikes or timing, and it's the "AI slop" look the brand is defined against. Rejected for this film. May be useful later for product shots inside the frame.

## How it's built (decided)

- `film/index.html` is a Vite page added to `vite.config.js` input, `noindex`, never linked, and not in the sitemap. Query params: `?format=9x16|4x5&frame=N`.
- **Frame clock:** `window.film.seek(frame)` sets t = frame / 30, positions every element as a pure function of t (like `intro.js`), steps the renderers by exactly 1/30 s from the previous frame, and resolves once everything has painted. Seeking backwards replays from frame 0, so any frame can be rendered on its own.
- **Render mode** for the shared renderers, off by default so the live site is unchanged:
  - `Material`: an externally set time, and an unlimited pixel budget so every object redraws every frame.
  - `GL`: a time passed in, not read from the clock.
  - Footage: `video.currentTime` set per frame, and wait for `seeked` before drawing.
- **Capture:** `tools/film/render.mjs` (Node + the pre-installed Playwright Chromium, headless with GPU flags for WebGL2) opens the page at the format's exact size, DPR 1 (checked 2027-01-02: headless Chromium here gets WebGL2 through SwiftShader with `--use-angle=swiftshader --enable-unsafe-swiftshader`, so frames render in software: slow but fine for ~900 frames; load Playwright with `createRequire`, since the global package isn't resolvable from an ES module import), calls `seek` for each frame, saves PNGs, then runs ffmpeg: H.264 High, yuv420p, CRF 16, 30 fps, `+faststart`, AAC audio.
- **Sound:** `tools/film/sound.mjs` writes a 15 s WAV from the same cue times (synthesised pen scratch, pour, drop, low hit); it is muxed in at encode time.
- **Outputs** go to `film/out/` (git-ignored): `offskript-strike-9x16.mp4`, `offskript-strike-4x5.mp4`, and `-poster.jpg` for each. Finished masters are also copied to the scratchpad and sent to Zach. Not committed (size).
- **Review loop:** after each render, make a contact sheet (one frame per 0.5 s) and check it against the site's hero and process pours: one light direction, material edges and shadows present, ink shaped like a pen, text inside safe zones, no frame where an object pops in without motion.

## Constraints

- Keep the stack: vanilla JS, three.js, Vite. No new runtime dependencies. Playwright is used only by the render script and is already installed in the environment.
- The live site's behaviour and performance are unchanged: render mode only switches on from the film page.
- `npm run build` still passes, and the film page builds but isn't linked anywhere.

## Left to the builder

- Exact pour paths, spring constants and type sizes, tuned by eye against the contact sheets.
- How shot 2's melt is staged (strike line widens into the pour, or "skip." fades as the pool rises over it), as long as it reads as liquid under the same light.
- Whether the mark's turn in shot 4 is a real rotation or a light sweep across the flat mark (`gl.js` marks are image-based), whichever looks more physical.
