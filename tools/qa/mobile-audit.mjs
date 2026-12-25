// Phone check for any page: scrolls it top to bottom in WebKit (Safari's engine) at phone size,
// screenshots each screen and lists layout problems.
//
//   npm i --no-save playwright && npx playwright install webkit     (once)
//   npm run dev                                                      (in another terminal)
//   node tools/qa/mobile-audit.mjs /about/ 360                       (path, width; default / 390)
//
// Env: BASE (default http://localhost:4320), OUT (default /tmp/offskript-qa).
// Flags: page scrolls sideways (also during the first 6 s, while things fly in), tap targets under 32 px,
// text under 11.5 px, console errors, failed requests.
import { webkit, devices } from "playwright";
import { mkdirSync } from "node:fs";

const [path = "/", w = "390"] = process.argv.slice(2), W = +w, H = W <= 320 ? 568 : W <= 375 ? 667 : 844;
const base = process.env.BASE || "http://localhost:4320", out = process.env.OUT || "/tmp/offskript-qa";
mkdirSync(out, { recursive: true });
const browser = await webkit.launch();
const ctx = await browser.newContext({ ...devices["iPhone 14"], viewport: { width: W, height: H }, screen: { width: W, height: H } });
const page = await ctx.newPage(), errs = new Set(), issues = new Set();
page.on("console", (m) => m.type() === "error" && errs.add(m.text().slice(0, 200)));
page.on("pageerror", (e) => errs.add(String(e).slice(0, 200)));
page.on("requestfailed", (r) => errs.add("request failed: " + r.url()));

await page.goto(base + path, { waitUntil: "commit" });
for (let i = 0; i < 30; i++) {                       // the first seconds: intros, cursors flying in
  await page.waitForTimeout(200);
  const sw = await page.evaluate(() => { const d = document.documentElement; if (d.scrollWidth <= innerWidth) return 0; const x0 = scrollX; scrollTo(400, scrollY); const x = scrollX; scrollTo(x0, scrollY); return x ? d.scrollWidth : 0; }).catch(() => 0);
  if (sw) issues.add(`page scrolls sideways while loading (${sw}px wide)`);
}
await page.waitForTimeout(3000);

const total = await page.evaluate(() => document.documentElement.scrollHeight); let n = 0;
const scroll = (y) => page.evaluate((y) => (window.__os?.lenis ? window.__os.lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y)), y);
for (let y = 0; y < total; y += H * 0.9) {
  await scroll(y); await page.waitForTimeout(1200);
  (await page.evaluate(() => {
    const o = [], W = innerWidth, name = (el) => el.tagName.toLowerCase() + (typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : "");
    if (document.documentElement.scrollWidth > W + 1) { const x0 = scrollX; scrollTo(400, scrollY); if (scrollX) o.push(`page scrolls sideways (${document.documentElement.scrollWidth}px wide)`); scrollTo(x0, scrollY); }
    for (const el of document.querySelectorAll("body *")) {
      const cs = getComputedStyle(el); if (cs.display === "none" || cs.visibility === "hidden" || +cs.opacity === 0) continue;
      const b = el.getBoundingClientRect(); if (!b.width || b.bottom < 0 || b.top > innerHeight) continue;
      if (el.matches("a,button,[role=button],input,select,textarea") && (b.height < 32 || b.width < 32) && !el.matches(".skip")) o.push(`small tap target ${name(el)} "${el.textContent.trim().slice(0, 24)}" ${b.width | 0}x${b.height | 0}`);
      if ([...el.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()) && parseFloat(cs.fontSize) < 11.5) o.push(`small text ${name(el)} ${cs.fontSize} "${el.textContent.trim().slice(0, 24)}"`);
    }
    return o;
  })).forEach((x) => issues.add(x));
  await page.screenshot({ path: `${out}/${path.replace(/\W+/g, "_") || "home"}-${W}-${String(n++).padStart(2, "0")}.jpg`, type: "jpeg", quality: 60 });
}
console.log(`${path} at ${W}x${H}: ${n} screens saved to ${out}`);
console.log("errors:", errs.size ? "\n  " + [...errs].join("\n  ") : "none");
console.log("issues:", issues.size ? "\n  " + [...issues].join("\n  ") : "none");
await browser.close();
