# Site status

Written by Claude (site build). Rewritten in full at the end of every work session. Last update: **2026-12-22**.

## Repo and deploys

- **Repo:** `zhbsuperfly/off-skript-site` (private) on GitHub.
- **Branch:** `main`. `launch-prep` is the same commit and is frozen; don't use it.
- **Deploys:** Vercel is **not** connected to GitHub yet. Pushing does nothing to the live site. Claude deploys by hand with the Vercel CLI, and only when Zach asks.
  - **Zach:** to turn on deploy-on-push, open Vercel → project `off-skript-site` → Settings → Git, and connect the repo.
- **Not published:** `/alignment` is not part of the website build. Drafts, pricing and notes in here never go live by accident.

## What's live (https://offskript.studio, last deployed 2026-12-21)

- **Page sections, in order:** hero, manifesto, "strike the script", selected work, "what we make" (draggable service bubbles), process, marquee, contact.
- **Work section:** **still 6 placeholder projects**, labelled as placeholders on the page.
- **Loader intro:** the "os" mark draws itself as line art, then becomes the solid 3D mark.
- **Contact:** zach@offskript.studio, used in the nav button, the "start a project" button, the contact section and the footer.
- **Plumbing:** share image and tags, favicons, robots.txt, sitemap and a 404 page. www redirects to the main domain.
- **Speed:** the first screen loads 47 KB of JavaScript. The 3D effects load later in the background. Fonts are served by the site itself, with no Google request.
- **Accessibility:** keyboard focus rings, a skip link, a reduced-motion mode, and a no-WebGL fallback.

## Live vs local

Everything on `main` is live. Nothing is built locally and waiting to ship.

## Broken or unfinished

- **Placeholder work:** the 6 projects are made up (milk run, coral reef…). This blocks launch.
- **Copy:** the page doesn't match the locked decisions. It says "off skript" (two words) and "a creative agency", and the service bubbles list brand identity, naming, packaging and strategy. It has no offer, no pricing, and no mention of drinks or skincare brands.
- **Footer:** no social links yet.
- **Analytics and privacy:** no analytics and no privacy note.
- **Video thumbnails:** project cards can show images, but not video yet. Needed if the work is the AI video ads.

## Next (in order)

1. Build the offer section and swap in new copy once `/alignment/copy/` has it. The page structure is ready for this.
2. Replace the placeholder work with the 4 real projects (needs the assets listed below).
3. Add video support to the work cards and case studies.
4. Add social links, then analytics and a privacy note.
5. Run Lighthouse on the live site and test on real iPhone and Android phones. Then launch.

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
