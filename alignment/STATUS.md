# Site status

Written by the site build. Rewritten in full at the end of every work session. Last update: **2027-01-02**.

## Repo and deploys

- **Repo:** `zhbsuperfly/off-skript-site` (private) on GitHub.
- **Branches:** PR 2 (real work section) and PR 3 (scroll fix, analytics) are approved by Zach and merged into `main` on 2027-01-02. `launch-prep` is frozen.
- **Deploys:** Vercel is **not** connected to GitHub. Pushing does nothing to the live site. Deploy only when Zach asks. Last deploy: 2027-01-02, commit 71c6e21, from `main`.
- **Not published:** `/alignment` is not part of the website build.

## What's live (https://offskript.studio, last deployed 2027-01-02)

Home (real work grid, launch sprint offer, approved copy, scroll fix), `/work/` with all 11 pieces, and the G-STAR pitch page. Checked after the deploy: all three load, `/about/` is a 404 as intended, and the analytics script is served. **Not checked:** Safari or a real phone.

## Live: real selected work (2026-12-29)

- **Home work section:** 8 featured projects from Zach's published Upwork portfolio. No placeholders.
- **All work:** `/work/` lists all 11 pieces, with the same cards, loops and case overlay.
- **Featured, in order:** sapsucker (3d product loop), flag hill farm (cider landing page), marshall × g-star (renders, film, pitch page), onebet film (3d brand film), onebet lobby (casino and sportsbook web app), car lover club (3d gallery), kinetic type (explainer series), lekkerai (wallpaper preview site).
- **On `/work/` only:** Offskript site, cara saven, type breakdown.
- **OneBet:** Zach confirmed both OneBet pieces stay. The lobby now sits next to the film on the home grid. Cara Saven moved to `/work/` to keep the home grid at 8.
- **Media:** webp stills in `public/work/`. Four muted loops (sapsucker, onebet film, kinetic type, type breakdown) plus the existing Marshall teaser. Videos load when a card is on screen. Cards and the case overlay play them with a poster, `playsinline`, muted and looping.
- **Copy:** short titles, one-line descriptions and tags drawn from the Upwork text. No dates, metrics, testimonials or invented results. Case studies are labelled "selected work".
- **Not used:** African Extracts and A Taste From Heaven. Draft case copy was in the asset pack, but there are no images or films for them, and they are not in the 11 Upwork pieces.
- **Checked:** `npm run build`. Desktop 1440, phone 390 and 360. Work cards, sapsucker overlay, Marshall overlay, `/work/`. Phone audit in WebKit at 390 and 360 on `/` and `/work/`: no sideways scroll, no console errors. The only flag is the small "(08)" / "(11)" count, which was already there. **Not checked:** a real phone.

## Also live: the Marshall × G-Star pitch page

- **URL:** https://offskript.studio/p/gstar-x-marshall/ (unlisted, noindex).
- On `main` the text and logo say G-STAR. "RAW" is still baked into the renders (Q12).

## Built locally, not deployed: the about page and the dashboard

Unchanged from 2026-12-26. The about page is now hidden: nothing links to it and the build leaves it out. Dashboard is local only.

## Updated 2027-01-02 (Zach's answers)

Marshall × G-STAR carries a "self-initiated concept" label. Text says Offskript, artwork stays "off skript". Process card 04 says launch pages, video ads and film. Fixed the case study's "see the full pitch" / "see the live page" button, which was invisible because setting its text deleted its material. Checked in Chrome at 1440, 390 and 360 wide, plus `?nogl` and reduced motion; not in WebKit or on a real phone. Live.

## Scroll fix and analytics (2027-01-02, stacked on PR 2)

- The home page scrolls and menu clicks work as soon as the loader lifts. Before, both were ignored until the design agent had changed the logo (up to 4.5 s).
- Scrolling away while the agent is rewriting the hero line no longer leaves "rewatch." missing when you come back.
- Vercel Web Analytics is in the home, work and pitch pages, and turned on for the Vercel project. It counts from the 2027-01-02 deploy.
- Checked in Chrome: menu click and wheel at 1440, menu tap at 390, scroll-away during the strike, the analytics request on all three pages. **Not checked:** WebKit, a real phone, or real visits in the Vercel dashboard.

## Approved copy and the offer section (2027-01-02, live)

- New "the launch sprint" section after selected work: what you get, $500 founding price, 3 spots, the terms line and the care line. New hero line, hero button, menu link, contact line, page title and description.
- The offer button opens an email to zach@ with blanks for brand, product, launch date and website.
- **By hand:** "3 founding spots" appears twice in `index.html` (offer and contact). Update both as spots sell.
- Checked in Chrome at 1440, 390 and 360 wide, `?nogl` and reduced motion. **Not checked:** WebKit or a real phone.

## Live vs local

Live matches `main` at 71c6e21. The about page is hidden and the dashboard is local only.

## Broken or unfinished

- **Copy:** about-page drafts still wait on Q10. Three offer questions are open in Q13.
- **Footer:** no social links yet.
- **Privacy note:** none yet.
- **About page:** stand-in team.

## Next (in order)

1. Work page layout pass (Zach, 2027-01-02: it should do the work justice).
2. About page: hidden until Zach sends team details. Q10 copy still needs approval.
3. Answer Q13 (when the 5–7 days start, what happens after a day-3 stop, services outside the sprint).
4. Social links, privacy note.
5. Real-phone check of the live site.

## What I need

**From Zach:**
- Whether African Extracts and A Taste From Heaven should join the grid once assets exist.
- Whether to re-render the G-STAR images that still show "RAW" (Q12).
- Live page URLs for OneBet, the films and the kinetic pieces, if he wants "see the live page" buttons.
- About-page team details, footer socials, GitHub-to-Vercel, domain auto-renew.

**From Growth Lead:**
- Approve or rewrite Q10.
- Case-study copy in `/alignment/copy/` if the short Upwork-based lines should be replaced. Drafts in the asset pack still say "studio concept" and ask Zach to confirm years, so they were not used.
