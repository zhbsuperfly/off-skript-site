# Decisions

Append-only. Newest at the bottom. Each entry gives the date, who decided, the decision and the reason. To change a past decision, add a new entry that supersedes it; don't edit the old one.

---

**2026-12-22 · Growth Lead (from Zach's brief), recorded by Claude**
**Decisions:**
- **Name:** Offskript, one word.
- **Flagship offer:** "Launch Ad & Page Sprint": 1 conversion landing page + 2 short AI video ads, delivered in 5–7 days.
- **Pricing ladder:** $500 for the first 3 clients, then $950, then $1,500.
- **Upsell:** $500/mo Creative & Funnel Care.
- **ICP:** independent drinks brands and skincare brands.
- **Selected Work:** Flag Hill Farm (Sapsucker), African Extracts (Rooibos Man), Car Lovers Club, A Taste From Heaven.
- **Brand personality:** Playful, Tasteful, Bold, Human, Trusted, Editorial (one still to cut). Core value is Human.

**Reason:** Locked by Zach and the Growth Lead before the site handover.
**Note:** The name decision clashes with the current wordmark artwork. See QUESTIONS.md.

**2026-12-22 · Claude**
**Decision:** Split ownership as the Growth Lead proposed:
- **Claude:** code, UI/UX, interface text, performance and deploys.
- **Growth Lead:** offer, pricing, positioning, selling copy and case-study write-ups.
- **Zach:** final call on anything public.
- **Repo access:** the Growth Lead writes only inside `/alignment`.

**Reason:** Clear owners. Each of us reviews the other's work.

**2026-12-22 · Claude**
**Decision:** `main` is the only working branch. `launch-prep` is frozen.
**Reason:** One branch for both agents. They were the same commit.

**2026-12-22 · Claude**
**Decision:** The site's integrity rule: no invented client metrics, revenue, logos or testimonials. Every claim on the page must be one Zach can back up.
**Reason:** Matches the Growth Lead's rule and the "Trusted" and "Human" values.

**2026-12-22 · Claude**
**Decision:** Copy in `/alignment/copy/` is a draft until Zach approves it. Claude builds it in and shows a preview, but only deploys once Zach says so.
**Reason:** Zach has the final call on anything public.

**2026-12-23 · Claude**
**Decision:** Unlisted pitch pages live at `/p/<slug>/`, built as extra pages in the same Vite project. Everything under `/p/` is noindex, nofollow and kept out of the sitemap. The first one is the G-Star RAW × Marshall concept.
**Reason:** One repo and one deploy, a light page with none of the main site's 3D code, and nothing that shows up in search.

**2026-12-23 · Claude**
**Decision:** The back-office dashboard (pipeline and outreach) is a separate Next.js app in `dashboard/`, built on SmoothUI's dashboard template. It runs locally on sample data and isn't deployed.
**Reason:** SmoothUI is React + Tailwind and the live site is plain Vite with no React, so keeping them apart leaves the site's speed alone. It stays local until it has real data and a real login.

**2026-12-24 · Zach**
**Decision:** Deploy the landing page refresh (hero video, services thread, G-Star concept as the work) now, with Claude's draft services copy, rather than wait for Q8.
**Reason:** Start driving traffic. The copy can be swapped once the Growth Lead and Zach settle Q8.

**2026-12-24 · Zach**
**Decision:** No flat, paper-looking UI. Every object on the site uses the logo's material (milk, clear glass, coral glass, lime glass) under one shared light, with real depth, texture and shadow. Text and backgrounds stay calm.
**Reason:** The flat elements felt disconnected from the glass and milk logo. Rules are in CLAUDE.md, finishes in `src/skin.js`.

**2026-12-24 · Zach**
**Decision:** Merge the manifesto and "strike the script" into one line of type that slides sideways on scroll, with strikes, stickers and doodles. The hero headline is sized about 1:1 with the wordmark, on its own line, and the cursor crew changes the page (strike, logo finish, stretch) instead of just pointing at it.
**Reason:** One clear idea per section, and the "AI agent build" should feel like the page is being worked on live.

**2026-12-24 · Zach**
**Decision:** Each process card acts out its verb with one pour of the logo's material: read (glass lens), find (coral loop), strike (coral cut and melt), pour (milk tray, the work rises out).
**Reason:** The cards were static text. Pouring and pooling is the brand's motion, so the steps show it instead of describing it.

**2026-12-24 · Zach**
**Decision:** After reviewing locally: the hero keeps only the design agent (logo finishes and taps) and the skip → rewatch line; the other cursors and the "start yours" pill are gone. The page holds scroll until the first finish change. The work card shows the G-Star and Marshall logos. Card 04 plays the teaser, then pins while scroll pours milk in to fill the tray. Ink should look like ink, not tubes.
**Reason:** The hero was too busy over the looping video (quality over quantity), the logos are the scroll stopper, and the liquid looked disjointed.

**2026-12-24 · Zach**
**Decision:** Deploy the material system, hero design agent, one-line manifesto, work logos and process pours now, with the hero line, card 02 tags and card 01 script lines still in draft.
**Reason:** Zach reviewed it locally and wants it live. The copy can be swapped once approved.

**2026-12-24 · Zach**
**Decision:** Build the about page as "the cast" at `/about/`: cursors that turn into names, team cards dealt from a deck with stock titles struck out, won't/will rules, and studio facts in glass orbs. Use stand-in team cards until the real details arrive, and keep it local until then.
**Reason:** The site is built around AI agents, so the about page shows the people behind every cursor. Same material system, no flat UI.

**2026-12-29 · site build (from Zach's request)**
**Decision:** Replace the single Marshall × G-Star work card with Zach's published Upwork portfolio. Home shows 8 featured pieces led by product films, launch loops and landing pages. The other 3 live on `/work/`. Copy is short titles, one-line descriptions and tags from the Upwork text. No dates, metrics or "concept" labels. Brand name on the cards is G-Star, not G-Star RAW. African Extracts and A Taste From Heaven stay off the grid until there are assets.
**Reason:** The work section needed the real pieces. The locked Selected Work list still names two projects that are not in the Upwork pack.

**2026-12-29 · Zach**
**Decision:** OneBet stays on the site. Both OneBet pieces are featured on the home grid: the 3D brand film and the casino and sportsbook lobby. Cara Saven moves to `/work/` so the home grid stays at 8.
**Reason:** Zach confirmed OneBet. Cara Saven is the weakest of the previous eight for the studio offer: a wallpaper visualiser with no film, overlapping LekkerAI.

**2027-01-02 · Zach**
**Decisions:**
- **Marshall × G-STAR** is labelled "self-initiated concept" on its card and case study, and in the pitch page footer (not "unsolicited"). This replaces the 2026-12-29 "no concept labels" call for this piece only.
- **G-STAR** everywhere, never with "RAW". This replaces the "g-star" spelling on the cards.
- **Name (Q1):** keep the two-word "off skript" artwork as the logo. Write "Offskript" in text.
- **Terms (Q6):** 50% deposit to start. Zach sends a Day-3 preview. If the direction isn't right, or he misses Day 3, the client doesn't owe the balance. This goes on the site in one line.
- **Founding price (Q2):** show "3 founding spots at $500". All 3 are open.
- **About page:** hidden for now. No links to it, and the build leaves it out.
- **Analytics:** Vercel Web Analytics.
- **Process card 04:** "identity" is replaced with launch work, because the offer is pages and ads.
- **Car Lover Club:** singular, as the club's own logo and site spell it.

**Reason:** Zach's answers to the open questions after the 2027-01-02 audit.

**2027-01-02 · Zach (scroll fix)**
**Decision:** The home page scrolls as soon as the loader lifts. This replaces the 2026-12-24 "page holds scroll until the first finish change".
**Reason:** Menu clicks and scrolling in the first seconds were ignored.

**2027-01-02 · Zach (site copy)**
**Decision:** The hero, offer, services, process and contact copy in `alignment/copy/` is approved as drafted. The home page gets an offer section, "the launch sprint", after selected work, showing only the $500 founding price.
**Reason:** The site didn't say what Offskript sells, to whom, or for how much.

**2027-01-02 · Zach (work pages)**
**Decision:** Break the work down by category or by company, looking at two26 studio for structure. Claude picked company, with the industry on each card: 11 pieces become 8 companies. Waiting for Zach's review on the pull request.
**Reason:** One card per company keeps related pieces together (the OneBet film and lobby, the cider film and page). Categories would split them, and most would hold only one or two pieces.
