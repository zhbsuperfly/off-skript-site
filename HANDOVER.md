# Handover: off skript site (as of 2026-12-21)

Paste this file into a new Claude session to pick up where we left off.

## Where things are

- **Live site:** https://offskript.studio (also www.). Hosted on Vercel, team `blueberry-ed60`, project `off-skript-site`.
- **Code:** `/Users/zachary/Documents/Zach/OFFSkript/site2`
  - `06_Personal_Brand/recovered-offskript/site2` is only a shortcut (symlink) to this folder.
- **GitHub:** https://github.com/zhbsuperfly/off-skript-site (private)
  - `launch-prep` and `main` are in sync. The live site was last deployed from `launch-prep` before 2026-12-21.
- **Stack:** Vite + three.js (WebGL) + Lenis. No framework.
  - `index.html`: all copy and sections
  - `src/main.js`: motion. The `PROJECTS` array at the top drives the work grid.
  - `src/gl.js`: WebGL
  - `src/style.css`: styles
- **Contact:** zach@offskript.studio, with email hosted on Zoho.
- **DNS:** at name.com. A `@` → `76.76.21.21`, CNAME `www` → `77c5e425dc4531bb.vercel-dns-017.com`.
  - Keep name.com's nameservers. Moving the DNS to Vercel would break the Zoho email.

## Run, build, deploy

```bash
cd /Users/zachary/Documents/Zach/OFFSkript/site2
npm install
npm run dev                       # http://localhost:4320
npm run build                     # outputs dist/
npx vercel@latest deploy --prod -y --scope blueberry-ed60   # update the live site
```

The Vercel CLI is logged in as `zhbsuperfly`. Git commits use `zhbsuperfly <zhbsuperfly@users.noreply.github.com>`, set for this repo only.

## Done so far

- Contact email wired into the "start a project" button, the contact section, the footer, and the pop-up message.
- Share tags and a 1200×630 share image (`public/og-image.png`). Favicons, `robots.txt`, `sitemap.xml` and `404.html` added.
- Brand images converted to WebP: 4.1 MB down to 0.56 MB. Full-size PNG originals are in `brand-source/`.
- UX sweep fixes:
  - The closed case study no longer leaks its subtitle onto the page.
  - Browser Back closes an open case study.
  - `#work/<id>` links open that case study directly.
  - Keyboard focus rings, a skip link, and focus stays inside the open case study.
  - The nav logo is visible over light sections.
  - Footer section links added.
- See `LAUNCH_TODO.md` for the full checklist.

## Next steps (in order)

1. **Add real projects.** Zach will send these last. For each project: name, tags, an image or video, and the client, year and story for the case study.
   - Replace the `PROJECTS` array in `src/main.js`. Each entry takes optional `client`, `year` and `story`, which the case study reads.
   - Drop `placeholder: true` from each entry. Once none are left, all the "placeholder" wording disappears by itself. The work count `(06)` is computed automatically.
   - Video thumbnails aren't supported yet. The WebGL card uses `mark` as an image texture.
2. **Deploy** when Zach asks. `main` and `launch-prep` are in sync (merged 2026-12-21).
3. **Connect GitHub in Vercel** (Settings → Git) so each push deploys automatically. Zach has to do this in the dashboard, because Vercel's GitHub app isn't installed yet.
4. **Still open (waiting on Zach):**
   - Social links (LinkedIn URL) for the footer.
   - Analytics: Plausible or Vercel Web Analytics, plus a privacy note.

Done 2026-12-21: www → main domain redirect (`vercel.json`), three.js lazy-loaded (first-screen JS is 41 KB), the loader capped at 2.2 s, self-hosted fonts, a shorter bubbles area on mobile, and case studies that read from each project.

## Notes for the next Claude

- Draft external content for Zach to review. Don't publish anything external without asking.
- Deploy to production only when Zach asks.
- If the local dev server hangs at "0" on the loader, the Vite cache is stale: run `npm run dev -- --force`.
