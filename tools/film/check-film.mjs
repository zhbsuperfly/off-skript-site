// Checks for the film page, per format: ready, frame count, determinism, safe zones, no errors.
import { FORMATS } from "../../src/film/timeline.js";
import { watchErrors } from "./browser.mjs";

// settled frame of each shot: where its text must sit inside the safe zone
const SETTLED = { strike: 60, pour: 140, work: 240, mark: 350, end: 449 };

// mean absolute difference (0..1) between two PNG buffers, decoded by the browser
async function diff(browser, a, b) {
  const p = await browser.newPage();
  const d = await p.evaluate(async ([a, b]) => {
    const px = async (s) => { const bm = await createImageBitmap(await (await fetch("data:image/png;base64," + s)).blob()); const c = new OffscreenCanvas(bm.width, bm.height), x = c.getContext("2d"); x.drawImage(bm, 0, 0); return x.getImageData(0, 0, bm.width, bm.height).data; };
    const A = await px(a), B = await px(b); if (A.length !== B.length) return 1; let s = 0; for (let i = 0; i < A.length; i++) s += Math.abs(A[i] - B[i]); return s / A.length / 255;
  }, [a.toString("base64"), b.toString("base64")]);
  await p.close(); return d;
}

export async function film(browser, url, only, ok) {
  for (const f of only ? [only] : Object.keys(FORMATS)) {
    const fmt = FORMATS[f], page = await browser.newPage({ viewport: { width: fmt.w, height: fmt.h } });
    page.setDefaultTimeout(120000);
    const errs = watchErrors(page), bad = [];
    page.on("requestfailed", (r) => bad.push(r.url())); page.on("response", (r) => r.status() >= 400 && bad.push(r.status() + " " + r.url()));
    await page.goto(`${url}/film/?format=${f}`, { waitUntil: "load" });
    await page.evaluate(() => window.film.ready);
    ok(`${f}: fonts + assets ready`, (await page.evaluate(() => document.fonts.check('118px "Fraunces Variable"'))) && bad.length === 0, bad.slice(0, 3).join(" | "));
    ok(`${f}: frames`, (await page.evaluate(() => window.film.frames)) === 450);

    await page.evaluate(() => window.film.seek(60)); const A = await page.screenshot();
    await page.evaluate(() => window.film.seek(90)); await page.evaluate(() => window.film.seek(60)); const B = await page.screenshot();
    const d = await diff(browser, A, B);
    ok(`${f}: determinism`, d <= 1 / 255, "mean diff " + d.toFixed(5));

    for (const [shot, n] of Object.entries(SETTLED)) {
      await page.evaluate((n) => window.film.seek(n), n);
      const boxes = await page.evaluate(() => [...document.querySelectorAll("[data-text]")].filter((e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return s.visibility === "visible" && +s.opacity > 0.05 && r.width > 0 && !e.closest("[hidden]"); }).map((e) => { const r = e.getBoundingClientRect(); return { t: e.textContent.trim().slice(0, 24), x0: r.left, x1: r.right, y0: r.top, y1: r.bottom }; }));
      const s = fmt.safe, out = boxes.filter((b) => b.x0 < s.x0 || b.x1 > s.x1 || b.y0 < s.y0 || b.y1 > s.y1);
      ok(`${f}: safe zones at ${shot} (frame ${n}, ${boxes.length} text)`, out.length === 0, out.map((b) => `${b.t} [${b.x0 | 0},${b.y0 | 0}–${b.x1 | 0},${b.y1 | 0}]`).join(" | "));
    }
    ok(`${f}: no errors`, errs.length === 0, errs.slice(0, 3).join(" | "));
    await page.close();
  }
}
