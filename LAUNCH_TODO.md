# Off Skript site: launch to-do

Sweep date: 2026-12-20. Checked: the code, a production build, and the site in a browser on desktop and mobile.

**Working well:** no console errors. No horizontal scroll on mobile. Every image has alt text. The page has one H1. Reduced-motion and no-WebGL fallbacks are built in. The Escape key closes the case study. No vulnerable dependencies.

## 1. Launch blockers: content

- [x] **Add real contact details.** "Start a project" only shows a toast that says *"contact details go here: we didn't invent an address."* Choose an email, a booking link (Cal.com or Calendly), or a form.
- [x] **Point "let's talk" (nav) and "start a project" at that contact.** Both buttons currently link to `#talk`, the section they already sit in.
- [ ] **Replace the 6 placeholder projects.** The work section says *"placeholder projects until the real work lands"*, and every case study says *"placeholder case study"*. Before launch, either add real or concept work, or hide the section.
- [ ] **Decide on the brand spelling.** The wordmark and title use "off skript", while the copy says "go off script". If the pun is deliberate, keep it. Just make sure it reads as intentional.
- [ ] **Add social links** (LinkedIn first) to the footer.

## 2. Before launch: setup

- [ ] **Connect offskript.studio** to hosting (domain owned).
- [ ] **Hosting:** Vercel or Netlify, linked to the GitHub repo so each push deploys automatically. Build command `npm run build`, output folder `dist`.
- [x] **Social share preview.**
  - `og:image` is a relative path, so LinkedIn and X won't show it. Use the full URL and add `og:description`, `og:url`, `og:type` and `twitter:card`.
  - Make a 1200×630 share image.
- [x] **Favicon:** use a small `favicon.ico` or SVG plus a 180×180 `apple-touch-icon`. The tab icon is currently a 670 KB PNG.
- [x] **Add `robots.txt` and `sitemap.xml`**, plus a canonical URL tag.
- [ ] **Analytics:** Plausible, or Vercel Analytics (no cookie banner needed).
- [ ] **Privacy note** for the footer, once a contact form or analytics is added. Needed under UK/EU rules.
- [x] **Branded email:** zach@offskript.studio.

## 3. Performance

- [x] **Compress the brand images.** The 7 PNGs total about 4.1 MB, and each is 460–780 KB. Converting to WebP or AVIF at display size should bring each to about 30–80 KB. This is the biggest speed gain.
- [ ] **Split the JavaScript bundle.** It is 523 KB (136 KB gzipped), mostly three.js. Loading the WebGL code with a dynamic import after first paint would make the first screen appear sooner.
- [ ] **Shorten the loader.** It took about 3.7 s on a local machine and will be slower on 4G. Consider a hard cap of about 2 s, or let people skip it.
- [ ] **Host the fonts yourself.** Fraunces and Figtree currently come from Google Fonts. Self-hosting removes a third-party request and is better for GDPR.
- [ ] **Run Lighthouse on the live URL** and test on a real iPhone and Android phone. Check WebGL heat and battery use on older phones.

## 4. Polish and accessibility

- [ ] **Make the loader screen-reader friendly.** It is `aria-hidden`, so screen-reader users get no feedback while it runs. Make sure focus isn't trapped behind it.
- [x] **Check the custom cursor** with keyboard-only use. Make sure focus outlines show on every pill and button.
- [ ] **Check that the "drag & throw" bubbles tank** doesn't capture scrolling on touch screens. It sets `touch-action: none` on the bubbles.
- [ ] **Make the sound toggle remember its setting**, and check that audio never autoplays.
- [x] **Add a 404 page.**
- [x] **Test the `?nogl` fallback** and reduced-motion mode to confirm they both look finished.

## 5. Housekeeping (any time)

- [x] **Add a short `README.md`** to the repo with how to run, build and deploy.
- [ ] **Update dependencies.** Small updates are available for lenis and three. Vite 8 can wait.
- [ ] **Clear the leftovers in the "Off Skript 15-second motion 2" folder** so there's one source of truth.

## 6. UX sweep fixes (2026-12-20, done)

- [x] Case study overlay no longer leaks its subtitle onto the page when closed (screen readers saw it too).
- [x] Browser Back / phone swipe-back closes an open case study instead of leaving the site.
- [x] `offskript.studio/#work/<project>` links open that case study directly, so case studies can be shared.
- [x] Keyboard: visible coral focus rings, a skip link, and focus stays inside the open case study.
- [x] Nav logo is now visible over light sections.
- [x] Footer section links (mobile had no way to jump to sections).
- [ ] Optional: on phones, the "drag & throw" bubbles take up much of the screen and grab swipes. Consider a shorter tank on mobile.
