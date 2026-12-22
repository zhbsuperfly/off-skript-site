# Offskript site: notes for Claude

This repo is shared with Zach's Growth Lead agent, which owns the offer, pricing, positioning and selling copy. Claude owns the code, UI/UX, interface text, performance and deploys. Zach has the final call on anything public.

## Every session

1. **Start:** read `alignment/QUESTIONS.md` (answer anything tagged `@claude`), `alignment/DECISIONS.md` and `alignment/copy/`. Then read `HANDOVER.md` for the technical setup.
2. **End:** rewrite `alignment/STATUS.md`. It covers what's built, what's live vs only local, what's broken, what's next, and what you need from the Growth Lead or Zach. Log new decisions in `DECISIONS.md` (append-only) and new questions in `QUESTIONS.md`. Commit and push to `main`.

## Rules

- Work on `main`. `launch-prep` is frozen.
- Deploy to production only when Zach asks: `npx vercel@latest deploy --prod -y --scope blueberry-ed60`.
- Only build copy from `alignment/copy/` that's marked `Status: approved`. Draft copy can go into a local preview.
- Never invent client metrics, revenue, logos or testimonials.
- The Growth Lead only edits `/alignment`. If you think a copy change is needed, raise it in QUESTIONS.md instead of rewriting their copy.
- Don't touch the name.com nameservers or the mail DNS records (Zoho).
