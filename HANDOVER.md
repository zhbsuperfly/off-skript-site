# Handover: Offskript site (as of 2026-12-29)

For whoever picks this up next: Claude, Codex, Lovable or a person. Read `AGENTS.md` first (the rules), then this file (how it works), then `alignment/STATUS.md` (what's live and what's next).

## Where things are

- **Live site:** https://offskript.studio. www redirects to it with a 308.
- **Hosting:** Vercel, team `blueberry-ed60`, project `off-skript-site`. The CLI is logged in as `zhbsuperfly`.
- **Code:** GitHub `zhbsuperfly/off-skript-site` (private), branch `main`. Locally at `/Users/zachary/Documents/Zach/OFFSkript/site2`.
- **Contact:** zach@offskript.studio (email hosted on Zoho).
- **DNS:** the domain is registered at Name.com, and DNS has been on **Cloudflare** nameservers since 2026-12-28. `@` A → `76.76.21.21`, `www` CNAME → Vercel. Don't change DNS, nameservers or mail records without Zach: the Zoho email depends on them.
- **Backend:** none. The site is static: contact is `mailto:` links, with no forms, database or API routes. `dashboard/` is a separate Next.js back-office app that only runs locally on sample data (see below).

## Run, build, deploy

```bash
npm install
npm run dev        # http://localhost:4320 (fixed port)
npm run build      # outputs dist/ (home, work, about, pitch)
npx vercel@latest deploy --prod -y --scope blueberry-ed60   # live site, only when Zach asks
```

Pushing to GitHub doesn't deploy, because Vercel isn't connected to the repo yet. Zach can connect it in Vercel → project → Settings → Git. After that, every push to `main` goes live.

## Pages

| URL | File | Script / styles | State |
|---|---|---|---|
| `/` | `index.html` | `src/main.js`, `src/style.css` | live |
| `/work/` | `work/index.html` | `src/work-page.js`, `src/work-grid.js`, `src/projects.js` | on the portfolio branch, not deployed |
| `/about/` | `about/index.html` | `src/about.js`, `src/about.css` (plus `style.css`) | **hidden**: `npm run dev` only, left out of the build, no links to it |
| `/p/gstar-x-marshall/` | `p/gstar-x-marshall/index.html` | `src/pitch/gstar.js`, `src/pitch/gstar.css` | live, unlisted (noindex) |

To add a page: create `<name>/index.html` and add it to `rollupOptions.input` in `vite.config.js`. Pitch pages go in `p/<slug>/`, with media in `public/p/<slug>/`.

## Code map

- **`src/material.js`**: the material renderer. One WebGL2 context draws every "object" (pills, cards, orbs, strikes, liquid) as lit milk, glass, coral or lime. Each object gets its own 2D canvas (`.mat-c`) inside its element. Shapes: 0 slab, 1 line + blobs (ink, liquid), 2 baked word, 3 drop.
- **`src/skin.js`**: the design system for materials. It maps CSS selectors to finishes. **To make a new element look real, add its selector here.** Don't use CSS gradients. Example: `$$(".my-pill").forEach((el) => add(el, { mat: "glass", b: 15, shadow: 4 }));`
- **`src/gl.js`**: three.js logo marks (the 3D "os" logo in the hero, CTA and loader). Loaded lazily after the first screen.
- **`src/main.js`**: home page motion, all in one rAF loop: loader, hero, manifesto line, work grid, services thread, process cards and pour, marquee, CTA.
- **`src/projects.js`**: the portfolio, one entry per company. Each company has one or more pieces, which are the chapters of its case study. `featured: true` is the home grid; `/work/` shows every company.
- **`src/work-grid.js`**: cards, the grid rhythm (wide, 5/7, 7/5), muted loops, typing tags and the scrolling case study, markup included. Used by the home page and `/work/`. Case-study frames get their glass when a case opens and lose it when it closes (`frame` and `pill` in `src/skin.js`, `remove` in `src/material.js`).
- **`src/work-page.js`**: the all-work page.
- **`public/work/`**: webp stills and short mp4 loops.
- **`src/cursors.js`**: the hero's design-agent cursor (taps the logo, changes its finish, strikes "skip." → "rewatch."). It never holds the page: scroll and menu clicks work as soon as the loader lifts.
- **`src/analytics.js`**: Vercel Web Analytics, imported once by each page's script. Skipped on localhost. Turned on for the Vercel project on 2027-01-02, so counting starts with the next deploy.
- **`src/intro.js`, `src/mark-path.js`**: the loader, where the logo draws itself as line art.
- **`src/sound.js`**: the optional sound toggle (shared by home and about).
- **`src/about.js`**: about-page motion (cursors become names, cards dealt from a deck, strikes, pills, orbs).
- **`public/mat/`**: material data. `caps.webp` holds the light/shading sampled from the logo, and `word-*.webp` are baked accent words. New accent words: see `tools/README.md`.
- **`public/brand/`**: web logos. Full-size originals are in `brand-source/`.
- **`alignment/`**: shared with the Growth Lead (copy, decisions, questions, status). Not part of the website build.

Every page also works without WebGL (`?nogl`) and with reduced motion. Keep both working.

## Common jobs

### Add the real team to the about page

1. Put photos in `public/about/`: `<name>.jpg` (portrait) and `<name>-candid.jpg`. Use 3:4 or square, at least 1200 px wide, and compress to about 150 KB or less (WebP or JPG).
2. In `about/index.html`, replace each card's stand-in photo block:
   ```html
   <!-- before -->
   <div class="cast-photo stand-in"><i class="ph-head"></i><i class="ph-body"></i><span class="ph-note">photo soon</span></div>
   <!-- after -->
   <div class="cast-photo"><img src="/about/zach.jpg" alt="Zach" /><img class="candid" src="/about/zach-candid.jpg" alt="" /></div>
   ```
   The glass pane, the hover wipe (desktop) and tap-to-flip (phones) are already wired up. This was tested with sample images on 2026-12-26.
3. In the same card, fill in `.cast-name`, the `.stk-in` sticker (real role), `.role-old` (the stock title that gets struck) and `.cast-line`. In the hero, fill in each `.crew-c`'s `.t-role` / `.t-name`. In the facts, replace "city".
4. When it's ready to go live: uncomment the `about` entry in `vite.config.js`, put the about links back in the nav and footer of `index.html` and `work/index.html`, remove `<meta name="robots" content="noindex" />` from `about/index.html`, add `/about/` to `public/sitemap.xml`, and deploy.

Until then the page is hidden (Zach, 2027-01-02): nothing links to it and the build leaves it out, so a deploy can't publish the stand-in team.

### Add a project to the work section

Add a company to `PROJECTS` in `src/projects.js`, or a piece to a company that is already there. The comment at the top of the file lists the fields. Set `featured: true` to put the company on the home grid. Media goes in `public/work/<id>/`. Save films and stills without letterbox bars, and give every gallery image its real `w` and `h`. Videos: MP4, muted loop, under about 10 MB. Do not invent dates, metrics or results.

Each case study has a link: `/work/#work/<company id>`, or `/work/#work/<piece id>` to open at that piece.

### Swap draft copy for approved copy

Copy lives in the HTML files (`index.html`, `about/index.html`) and in `PROJECTS`. Only use copy from `alignment/copy/` marked `Status: approved`. The open drafts are listed in `alignment/QUESTIONS.md` (Q8, Q9, Q10), including their length limits. The hero "rewatch." and the accent words are baked images: changing those words means re-baking (see `tools/README.md`).

## Checking your work

- **Desktop:** `npm run dev`, then open http://localhost:4320.
- **Phones:** `tools/qa/mobile-audit.mjs` scrolls a page at phone size in WebKit (Safari's engine), screenshots each screen and lists problems: sideways scroll, tap targets that are too small, tiny text, console errors and failed requests.
  ```bash
  npm i --no-save playwright && npx playwright install webkit
  node tools/qa/mobile-audit.mjs /about/ 360     # path, width; screenshots go to /tmp/offskript-qa/
  ```
  The last audit (2026-12-29) of `/` and `/work/` at 360 and 390 wide was clean apart from the small "(08)" / "(11)" work count. Earlier audits of the about page still flag the "photo soon" stand-in note.
- **Speed:** materials cost about 2–7 ms a frame, and every section holds 60 fps on Zach's Mac. If you add objects, keep an eye on that.
- **Still never tested:** a real iPhone or Android phone.

## Dashboard (separate app, local only)

`dashboard/` is a Next.js + SmoothUI back office: pipeline, outreach and KPIs. Run it with `npm --prefix dashboard run dev -- -p 4330`. It builds cleanly (checked 2026-12-26). **All data is sample data**, in `dashboard/components/smoothui/dashboard-template/pipeline-data.ts`, and the sign-in screens have no real auth behind them. Don't put it online until it has a real data source and login. It has its own `dashboard/AGENTS.md`.

## Notes for Lovable and Codex

- **Codex:** reads `AGENTS.md` automatically. It's the better fit for this repo as it is.
- **Lovable:** works best with React + Tailwind projects. This site is vanilla JS + WebGL on purpose. If you use Lovable, tell it at the start: "Keep the existing Vite vanilla-JS setup. Don't convert to React or Tailwind. Don't replace the WebGL materials with CSS. Read AGENTS.md." Check the diff after every change, because a "cleanup" that removes `src/skin.js` entries makes things look flat.
- **Either:** after any visual change, check `?nogl` and phone width too.

## Open items (waiting on people)

- **Zach:**
  - about-page team details and photos, and the city
  - review the portfolio work section on the pull request, then deploy if he wants it live
  - assets for African Extracts and A Taste From Heaven, if those should join the grid
  - LinkedIn and socials for the footer
  - a privacy note (analytics is Vercel Web Analytics, which is cookieless)
  - connect GitHub in Vercel
  - confirm the gary@offskript.studio mailbox exists in Zoho (the pitch page uses it)
  - domain auto-renew (Q7)
- **Growth Lead:** approve or rewrite the draft copy in Q8 (services), Q9 (hero and process cards) and Q10 (about page), plus the hero, offer and pricing copy.
- See `alignment/STATUS.md` → "Next" for the order.
