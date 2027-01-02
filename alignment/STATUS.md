# Site status

Written by the site build. Rewritten in full at the end of every work session. Last update: **2027-01-02**.

## Repo and deploys

- **Repo:** `zhbsuperfly/off-skript-site` (private) on GitHub.
- **Branches:** PR 2 (real work section) and PR 3 (scroll fix, analytics) are approved by Zach and merged into `main` on 2027-01-02. `launch-prep` is frozen.
- **Deploys:** Vercel is **not** connected to GitHub. Pushing does nothing to the live site. Deploy only when Zach asks.
- **Not published:** `/alignment` is not part of the website build.

## What's live (https://offskript.studio)

`main` up to PR 4: the real work section, `/work/`, the scroll fix, analytics, the launch sprint offer and the approved copy. Seen live on 2027-01-02.

## On a pull request, not merged or deployed: the work pages by company (2027-01-02)

- **Grid:** one card per company with its industry, in a wide, 5/7, 7/5 rhythm that always ends on a full row. Home shows 6 companies, `/work/` shows all 8 (11 pieces).
- **Case studies:** a full-screen page that scrolls: film or main still, role, story, every still uncropped, then the next company. Companies with two pieces get two chapters. Films have a play/pause button.
- **`/work/` ending:** the approved contact heading, email, "start a project" and a link to the sprint.
- **Pitch page:** each product detail has its own picture, in place of the two text-heavy boards. The film runs full width.
- **Images:** black and blue bars cropped off the film stills. Pitch-page and studio-site screenshots retaken.
- **Checked in Chrome:** 1440, 390 and 360 wide (pitch page at 1440, 820 and 390), no WebGL, reduced motion, open / next / Escape / back / forward / direct links. **Not checked:** WebKit or a real phone.

## Also live: the Marshall × G-Star pitch page

- **URL:** https://offskript.studio/p/gstar-x-marshall/ (unlisted, noindex).
- The text and logo say G-STAR. "RAW" is still on the strap in the teaser (Q12).

## Built locally, not deployed: the about page and the dashboard

Unchanged from 2026-12-26. The about page is now hidden: nothing links to it and the build leaves it out. Dashboard is local only.

## Updated 2027-01-02 (Zach's answers)

Marshall × G-STAR carries a "self-initiated concept" label. Text says Offskript, artwork stays "off skript". Process card 04 says launch pages, video ads and film. Fixed the case study's "see the full pitch" / "see the live page" button, which was invisible because setting its text deleted its material. Checked in Chrome at 1440, 390 and 360 wide, plus `?nogl` and reduced motion; not in WebKit or on a real phone. Live.

## Scroll fix and analytics (2027-01-02, stacked on PR 2)

- The home page scrolls and menu clicks work as soon as the loader lifts. Before, both were ignored until the design agent had changed the logo (up to 4.5 s).
- Scrolling away while the agent is rewriting the hero line no longer leaves "rewatch." missing when you come back.
- Vercel Web Analytics is in the home, work and pitch pages, and turned on for the Vercel project. It counts since the 2027-01-02 deploy.
- Checked in Chrome: menu click and wheel at 1440, menu tap at 390, scroll-away during the strike, the analytics request on all three pages. **Not checked:** WebKit, a real phone, or real visits in the Vercel dashboard.

## Approved copy and the offer section (2027-01-02, live)

- New "the launch sprint" section after selected work: what you get, $500 founding price, 3 spots, the terms line and the care line. New hero line, hero button, menu link, contact line, page title and description.
- The offer button opens an email to zach@ with blanks for brand, product, launch date and website.
- **By hand:** "3 founding spots" appears twice in `index.html` (offer and contact). Update both as spots sell.
- Checked in Chrome at 1440, 390 and 360 wide, `?nogl` and reduced motion. **Not checked:** WebKit or a real phone.

## Live vs local

Only the work pages pull request, the hidden about page and the dashboard are not live.

## Broken or unfinished

- **Copy:** about-page drafts still wait on Q10. Three offer questions are open in Q13.
- **Footer:** no social links yet.
- **Privacy note:** none yet.
- **About page:** stand-in team.

## Next (in order)

1. Zach reviews the work pages pull request and answers Q14. Merge and deploy when he says so.
2. About page: hidden until Zach sends team details. Q10 copy still needs approval.
3. Answer Q13 (when the 5–7 days start, what happens after a day-3 stop, services outside the sprint).
4. Social links, privacy note.
5. Real-phone check after deploy.

## What I need

**From Zach:**
- Whether African Extracts and A Taste From Heaven should join the grid once assets exist.
- The newer G-STAR renders from the Lovable project (Q12), and the three checks in Q14.
- Live page URLs for OneBet, the films and the kinetic pieces, if he wants "see the live page" buttons.
- About-page team details, footer socials, GitHub-to-Vercel, domain auto-renew.

**From Growth Lead:**
- Approve or rewrite Q10.
- Case-study copy in `/alignment/copy/` if the short Upwork-based lines should be replaced. Drafts in the asset pack still say "studio concept" and ask Zach to confirm years, so they were not used.
