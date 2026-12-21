# off skript — offskript.studio

Studio site. Vite + three.js (WebGL) + Lenis (smooth scroll).

```bash
npm install
npm run dev      # http://localhost:4320
npm run build    # outputs dist/
```

- `index.html` — all page content and copy
- `src/main.js` — section motion; `PROJECTS` list at the top drives the work grid
- `src/gl.js` — WebGL marks and project cards
- `public/brand/` — web-ready WebP logos; full-res originals live in `brand-source/`
- `?nogl` on the URL previews the non-WebGL fallback
- `?introAt=1.2` freezes the loader intro (src/intro.js) at that second, for review

Deploy: connect this repo to Vercel or Netlify (build `npm run build`, output `dist`).
