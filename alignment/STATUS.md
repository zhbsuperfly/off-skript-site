# Site status

Written by Claude (site build). Rewritten in full at the end of every work session. Last update: **2026-12-24**.

## Repo and deploys

- **Repo:** `zhbsuperfly/off-skript-site` (private) on GitHub.
- **Branch:** `main`. `launch-prep` is the same commit and is frozen; don't use it.
- **Deploys:** Vercel is **not** connected to GitHub yet. Pushing does nothing to the live site. Claude deploys by hand with the Vercel CLI, and only when Zach asks.
  - **Zach:** to turn on deploy-on-push, open Vercel → project `off-skript-site` → Settings → Git, and connect the repo.
- **Not published:** `/alignment` is not part of the website build. Drafts, pricing and notes in here never go live by accident.

## What's live (https://offskript.studio, last deployed 2026-12-24)

- **Page sections, in order (live version):** hero, manifesto, "strike the script", selected work, "what we make" (services drawn along a scroll thread), process, marquee, contact.
- **Work section:** the G-Star RAW × Marshall concept (the placeholders are gone).
- **Loader intro:** the "os" mark draws itself as line art, then becomes the solid 3D mark.
- **Contact:** zach@offskript.studio, used in the nav button, the "start a project" button, the contact section and the footer.
- **Plumbing:** share image and tags, favicons, robots.txt, sitemap and a 404 page. www redirects to the main domain.
- **Speed:** the first screen loads 47 KB of JavaScript. The 3D effects load later in the background. Fonts are served by the site itself, with no Google request.
- **Accessibility:** keyboard focus rings, a skip link, a reduced-motion mode, and a no-WebGL fallback.

## Also live: the G-Star RAW × Marshall pitch page

- **URL:** https://offskript.studio/p/gstar-x-marshall/ (unlisted concept pitch, deployed 2026-12-23).
- **Hidden from search:** noindex in the page and in an `X-Robots-Tag` header for everything under `/p/`, and it isn't in the sitemap.
- **Contact:** the "Book 15 minutes" button emails gary@offskript.studio. **Zach:** check that mailbox exists in Zoho.
- **Copy:** Claude's draft, not Growth Lead copy. The boards are AI renders with small text slips (for example "AMEAK POWER").
- **Adding more pitch pages:** each one is a folder in `p/<slug>/` plus an entry in `vite.config.js`. Media goes in `public/p/<slug>/`.

## Built locally, not deployed: the back-office dashboard

- **Where:** `dashboard/`, a separate Next.js app (SmoothUI + Tailwind). It isn't part of the website build and never ships with it.
- **Run it:** `npm --prefix dashboard run dev -- -p 4330`, then open http://localhost:4330.
- **Screens:** Overview (KPIs, sales funnel, follow-ups, drinks vs skincare, sequences), Pipeline (deal table with stage tabs, search, vertical filter and row actions), Outreach (sequence stats, outreach funnel, next sends, sequence cards with pause switches), plus Profile and Settings from the template.
- **Data:** **all sample data**, in `dashboard/components/smoothui/dashboard-template/pipeline-data.ts`. Every brand, contact and number is made up, and each screen shows a "Sample data" badge. Only the offer, the price ladder and the target customers are real (from DECISIONS.md).
- **Checked 2026-12-23:** all three screens work on desktop and at phone width, with a clean console. The type check and production build pass. Lint flags 19 issues, all in SmoothUI's own components and the template's shell and settings screens, none in the Offskript screens.
- **Not safe to put online yet:** the sign-in screens are template UI with no real login behind them. Before real leads go in, it needs a real data source (CRM, Notion or a sheet) and real auth, or it stays local.

## Landing page refresh (live since 2026-12-24)

Deployed by Zach's call on 2026-12-24, before the draft copy was approved (Q8 is still open).

- **Hero:** a 10 s product loop (drinks can + skincare bottle) plays behind the mark, muted and on repeat, under a dark wash. WebM 307 KB / MP4 542 KB, in `public/media/`. It pauses when scrolled away. With reduced motion it shows a still instead.
- **Services ("what we make"):** the drag-and-throw bubbles are gone. Now five rows zig-zag down the page while a coral thread draws itself through them as you scroll, and each service springs in when the thread reaches it. No animation library: plain rAF and SVG stroke drawing.
- **Selected work:** the 6 placeholder projects are gone. The only card is the G-Star RAW × Marshall concept, playing its teaser loop. It opens a case study labelled "concept", with a "see the full pitch" button to `/p/gstar-x-marshall/`.
- **Draft copy (Claude's, live but still awaiting approval):** the five service names and lines, the services intro, the work note and the G-Star case-study text. See Q8 in QUESTIONS.md.

## Built locally, not deployed: the material system (2026-12-24)

Zach's biggest visual issue was flat, paper-like elements next to a glass and milk logo. Every object on the page now shares the logo's material and light. **Not live yet.**

- **Finishes:** milk, clear glass, coral glass, lime glass. The milk and coral shading is sampled from the logo artwork (`public/mat/caps.webp`).
- **What changed:** nav, labels, sticker, cursor, strike cards and their strike lines, progress bar, accent words, footage frame, process cards, number orbs (they fill with coral from step 1 to step 4), marquee, contact button, toast. The services thread is now poured milk that pools round each icon. The marquee section is dark instead of flat coral.
- **Code:** `src/material.js` (renderer), `src/skin.js` (which object gets which finish), `tools/` (baking).
- **Checked:** headless Chrome at 1440 and 390 wide, reduced motion, no-WebGL fallback, case study, hover. Materials cost about 3 to 9 ms a frame on Zach's Mac. **Not checked:** Safari, Firefox or a real phone.
- **Weight:** about 730 KB of lettering maps, fetched after the first screen.

## Built locally, not deployed: hero, one-line manifesto, process pours (2026-12-24)

Local page order: hero, manifesto line (manifesto and "strike the script" are now one section), selected work, what we make, process, marquee, contact.

- **Hero, one design agent (simplified 2026-12-24 after Zach's review):** a single milk cursor taps the os mark, a glass palette opens, and the mark soaks into glass. The page only lets you scroll once that first soak is under way (about 3 s, capped at 4.5 s). Then it pulls a coral strike through "skip.", the letters drop out and "rewatch." pours in, and it comes back to try coral. Afterwards it drops by every 9 s or so to try the next finish while the hero is on screen. Each tap squishes the arrow and sends a glass ripple out. Visitors can click the mark to change its finish too.
- **Hero sizing:** the headline is set to the width of the wordmark (about 1:1). The mark and wordmark stay on two lines.
- **Manifesto line:** one huge line slides sideways as you scroll. Each safe quote gets struck in coral glass, its answer lands as a sticker (milk, coral, glass, lime), and doodles draw themselves in. "off" hops and the letters of "it." fall.
- **Process cards, one pour per verb:** each card plays its verb while it is fully in view, before the next card covers it. read (a glass lens magnifies a script line), find (one hand-drawn ring of coral ink round "game-changing"), strike (a coral line cuts the word, drips hang from it, and the struck letters sag and grey). pour: the G-Star × Marshall teaser plays in the dark tray as the card arrives, then the card stays pinned while the scroll pours milk in and fills the tray to the brim. The milk is a live pool with slow swells and the window's glints, and the 04 orb fills to the top.
- **Work card:** the G-Star RAW wordmark × the brass Marshall script (the same logos as the pitch page) slide in over the footage, bottom left, as the card arrives. The poster is a knobs frame with no logo, so nothing doubles up.
- **Earlier today, also local:** the "est. 2026" sticker is gone; the manifesto rises over the hero as a milk sheet while the hero blurs behind it; the number orbs have liquid that sloshes when you scroll.
- **Draft copy, needs approval:** the headline "launch ads people skip → rewatch.", the tag words on card 02 (bold, innovative, seamless, next-level, game-changing, authentic) and the small script lines on card 01.
- **Checked:** headless Chrome at 1440 and 390 wide, reduced motion, no-WebGL fallback. Every section holds 60 fps on Zach's Mac (materials 2 to 7.5 ms a frame, median; the milk pour about 6.5 ms). **Not checked:** Safari, Firefox or a real phone.
- **Known small issues:** the lens magnification sits slightly off the line under it. Without WebGL, the pour tray plays the footage with no milk and the hero strike is a plain line.

## Live vs local

The material system, hero design agent, manifesto line, work logos and process pours above are on `main` but not deployed. The rest of the website on `main` is live. The dashboard is local only.

## Broken or unfinished

- **Work section:** only the G-Star concept shows. The 4 real client projects are still needed.
- **www redirect:** www.offskript.studio redirects every path except the homepage, which serves the page itself (the canonical tag points to offskript.studio, so search engines get the right address). The fix is an explicit `/` rule in `vercel.json`, which takes another deploy.
- **Copy:** the hero and the rest of the page don't match the locked decisions. It says "off skript" (two words) and "a creative agency", and the service bubbles list brand identity, naming, packaging and strategy. It has no offer, no pricing, and no mention of drinks or skincare brands.
- **Footer:** no social links yet.
- **Analytics and privacy:** no analytics and no privacy note.
- **Video thumbnails:** done locally: project cards can play a muted loop.

## Next (in order)

1. Zach reviews the local build (material system, hero design agent, manifesto line, work logos, process pours) and approves or rewrites the draft copy listed above. Then a real-phone and Safari check, and the about / team page.
1. Get the draft services copy approved or rewritten (Q8), then redeploy with the final wording.
2. Build the offer section and swap in new copy once `/alignment/copy/` has it. The page structure is ready for this.
3. Add the 4 real projects next to the G-Star concept (needs the assets listed below; work cards can already play video).
4. Add social links, then analytics and a privacy note.
5. Run Lighthouse on the live site and test on real iPhone and Android phones. Then launch.
6. Dashboard (separate track): once Zach picks where the real pipeline lives, connect it and add a real login.

## What I need

**From Growth Lead (put copy in `/alignment/copy/`, one file per section is fine):**
- **Hero:** headline and subline. The current ones are "off skript" and "a creative agency for brands that are done reading from the script."
- **Offer section:** the Launch Ad & Page Sprint. What's included, the 5–7 days, and the process steps if they replace the current 4.
- **Pricing:** what goes public, and how (see QUESTIONS.md).
- **Services:** an updated bubbles list (12 short labels, 1–3 words each) that matches the "we don't do" list.
- **Case studies:** a write-up for each of the 4 projects. Each needs a name, 3 tags, the year, and a story of 40–80 words.
- **Buttons:** wording for the nav button ("let's talk") and the contact section ("got a script? let's go off it.").

**From Zach:**
- **Project assets:** for each of the 4 projects, 1–3 images (at least 1600 px wide) or the ad videos (MP4, under about 10 MB each, or a link), plus the client's OK to show the work.
- **Wordmark:** a decision on "Offskript" vs the current "off skript" artwork (see QUESTIONS.md).
- **Footer:** your LinkedIn URL and any other social links.
- **Analytics:** Vercel Web Analytics (one switch in the dashboard) or Plausible (about $9/mo).
- **GitHub:** connect it in Vercel (see above).
- **Pitch page:** confirm gary@offskript.studio exists in Zoho.
- **Dashboard:** where the real pipeline should live (a CRM, Notion or a Google Sheet) so the dashboard can read it instead of sample data.
