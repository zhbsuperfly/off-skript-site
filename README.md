# Offskript: offskript.studio

Studio site for Offskript. Vite (multi-page) + vanilla JS + three.js (WebGL) + Lenis (smooth scroll). No framework.

```bash
npm install
npm run dev      # http://localhost:4320
npm run build    # outputs dist/
```

- **Coding agents (Codex, Claude, Lovable, Cursor):** start with `AGENTS.md` (rules), then `HANDOVER.md` (how it all works and what's left).
- **Status:** `alignment/STATUS.md` says what's live, what's local and what's next.
- **Previews:** `?nogl` on any URL shows the no-WebGL fallback. `?introAt=1.2` freezes the loader intro at that second.
- **Deploy:** Vercel project `off-skript-site` (team `blueberry-ed60`). Not connected to GitHub yet, so deploys go through the CLI and only when Zach asks: `npx vercel@latest deploy --prod -y --scope blueberry-ed60`.
