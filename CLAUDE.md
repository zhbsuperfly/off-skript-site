# Offskript site: notes for Claude

This repo is shared with Zach's Growth Lead agent, which owns the offer, pricing, positioning and selling copy. Claude owns the code, UI/UX, interface text, performance and deploys. Zach has the final call on anything public.

## Every session

1. **Start:** read `alignment/QUESTIONS.md` (answer anything tagged `@claude`), `alignment/DECISIONS.md` and `alignment/copy/`. Then read `HANDOVER.md` for the technical setup.
2. **End:** rewrite `alignment/STATUS.md`. It covers what's built, what's live vs only local, what's broken, what's next, and what you need from the Growth Lead or Zach. Log new decisions in `DECISIONS.md` (append-only) and new questions in `QUESTIONS.md`. Commit and push to `main`.

## Look: materials (locked by Zach, 2026-12-24)

- **No flat, paper-looking UI.** Anything that acts like an object (button, tag, badge, card, sticker, line, cursor, media frame, accent word) is made of the logo's material: lit, thick, with edges, reflections and a contact shadow. Body text and section backgrounds stay calm.
- Finishes, set in `src/skin.js`: **milk** = solid objects and main buttons. **Clear glass** = quiet pills, labels, number orbs, footage frames. **Coral glass** = the accent, one word per heading. **Lime glass** = the last sticker on the manifesto line.
- One light: a window up and to the left, shared by `src/material.js` and the logo in `src/gl.js`. Don't fake shine with a CSS gradient on a new element; add it to `src/skin.js`. The `--m-*` gradients in `style.css` are only the no-WebGL fallback.
- A new accent word needs a baked map: see `tools/README.md`.
- Ink (strikes, doodles, rings) is coral and drawn like a pen: thin where it lands, full in the stroke, easing off at the tip. No fat bead at the end, no pipes from off-screen.
- Motion: things pour, pool, soak and spring. Liquid moves under the same light as everything else. Scroll animations run in the one rAF loop in `src/main.js` and must play backwards when you scroll up. Reduced motion shows the finished state.

## Rules

- Work on `main`. `launch-prep` is frozen.
- Deploy to production only when Zach asks: `npx vercel@latest deploy --prod -y --scope blueberry-ed60`.
- Only build copy from `alignment/copy/` that's marked `Status: approved`. Draft copy can go into a local preview.
- Never invent client metrics, revenue, logos or testimonials.
- The Growth Lead only edits `/alignment`. If you think a copy change is needed, raise it in QUESTIONS.md instead of rewriting their copy.
- Don't touch the name.com nameservers or the mail DNS records (Zoho).
