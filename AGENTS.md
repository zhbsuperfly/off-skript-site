# Offskript site: rules for any coding agent

These rules apply to Claude Code, Codex, Lovable, Cursor or any other agent working here. `CLAUDE.md` imports this file. Read `HANDOVER.md` next for how the code works.

This repo is shared with Zach's Growth Lead agent, which owns the offer, pricing, positioning and selling copy. The coding agent owns the code, UI/UX, interface text, performance and deploys. Zach has the final call on anything public.

## Every session

1. **Start:** read `alignment/QUESTIONS.md` (answer anything tagged `@claude` or `@agent`), `alignment/DECISIONS.md` and `alignment/copy/`. Then read `HANDOVER.md`.
2. **End:** rewrite `alignment/STATUS.md`. It covers what's built, what's live vs only local, what's broken, what's next, and what you need from the Growth Lead or Zach. Log new decisions in `DECISIONS.md` (append-only) and new questions in `QUESTIONS.md`. Run `npm run build`, then commit and push to `main`.

## Stack: keep it

Vite (multi-page) + vanilla JS + three.js + Lenis. No framework, no Tailwind, no TypeScript. **Don't convert the site to React or Next.js**, and don't swap the WebGL material system for CSS. The look depends on it. (`dashboard/` is a separate Next.js app and is the one exception.)

## Look: materials (locked by Zach, 2026-12-24)

- **No flat, paper-looking UI.** Zach: "The realism is a must with lighting, textures, depth." Anything that acts like an object (button, tag, badge, card, sticker, line, cursor, media frame, accent word) is made of the logo's material: lit, thick, with edges, reflections and a contact shadow. Body text and section backgrounds stay calm.
- Finishes, set in `src/skin.js`: **milk** = solid objects and main buttons. **Clear glass** = quiet pills, labels, number orbs, footage frames. **Coral glass** = the accent, one word per heading. **Lime glass** = the last sticker on the manifesto line.
- One light: a window up and to the left, shared by `src/material.js` and the logo in `src/gl.js`. Don't fake shine with a CSS gradient on a new element; add the element to `src/skin.js`. The `--m-*` gradients in `style.css` are only the no-WebGL fallback.
- A new accent word needs a baked map: see `tools/README.md`.
- Ink (strikes, doodles, rings) is coral and drawn like a pen: thin where it lands, full in the stroke, easing off at the tip. No fat bead at the end, no pipes from off-screen.
- Motion: things pour, pool, soak and spring. Liquid moves under the same light as everything else. Scroll animations run in each page's single rAF loop and must play backwards when you scroll up. Reduced motion shows the finished state.

## Rules

- Work on `main`. `launch-prep` is frozen.
- Deploy to production only when Zach asks: `npx vercel@latest deploy --prod -y --scope blueberry-ed60`.
- Only build copy from `alignment/copy/` that's marked `Status: approved`. Draft copy can go into a local preview.
- Never invent client metrics, revenue, logos or testimonials.
- The Growth Lead only edits `/alignment`. If you think a copy change is needed, raise it in QUESTIONS.md instead of rewriting their copy.
- Don't touch the nameservers (Cloudflare) or the mail DNS records (Zoho).
- Never commit `.env*` or `.vercel/` (both are git-ignored).
- Before you finish, check a phone width (390 and 360 wide) as well as desktop. `tools/qa/mobile-audit.mjs` does this; see `HANDOVER.md`.
