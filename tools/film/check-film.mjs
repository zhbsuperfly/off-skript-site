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

// pixels that read as the coral ink (red high, green and blue well below it)
async function coralPx(browser, png) {
  const p = await browser.newPage();
  const n = await p.evaluate(async (s) => { const bm = await createImageBitmap(await (await fetch("data:image/png;base64," + s)).blob()); const c = new OffscreenCanvas(bm.width, bm.height), x = c.getContext("2d"); x.drawImage(bm, 0, 0); const d = x.getImageData(0, 0, bm.width, bm.height).data; let k = 0; for (let i = 0; i < d.length; i += 4) k += d[i] > 180 && d[i + 1] < 160 && d[i] - d[i + 2] > 60; return k; }, png.toString("base64"));
  await p.close(); return n;
}

// mean and standard deviation of luminance (0..1)
async function lumStats(browser, png) {
  const p = await browser.newPage();
  const r = await p.evaluate(async (s) => { const bm = await createImageBitmap(await (await fetch("data:image/png;base64," + s)).blob()); const c = new OffscreenCanvas(bm.width, bm.height), x = c.getContext("2d"); x.drawImage(bm, 0, 0); const d = x.getImageData(0, 0, bm.width, bm.height).data; let a = 0, b = 0, n = 0; for (let i = 0; i < d.length; i += 4) { const l = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255; a += l; b += l * l; n++; } const m = a / n; return { mean: m, sd: Math.sqrt(Math.max(0, b / n - m * m)) }; }, png.toString("base64"));
  await p.close(); return r;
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

    // a direct seek (no paint between the stepped frames), screenshotted straight away as the render does: the strike shows
    await page.evaluate(() => window.film.seek(55));
    const clip = await page.evaluate(() => { const r = document.querySelector(".w-skip").getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; });
    const coral = await coralPx(browser, await page.screenshot({ clip }));
    ok(`${f}: strike drawn on a direct seek`, coral > 500, coral + " coral px");
    await page.reload({ waitUntil: "load" }); await page.evaluate(() => window.film.ready);
    await page.evaluate(() => window.film.seek(60)); const A = await page.screenshot();
    await page.evaluate(() => window.film.seek(90)); await page.evaluate(() => window.film.seek(60)); const B = await page.screenshot();
    const d = await diff(browser, A, B);
    ok(`${f}: determinism`, d <= 1 / 255, "mean diff " + d.toFixed(5));

    // shot 3: the footage plays inside the glass (a real frame of it, not an empty slab)
    await page.evaluate(() => window.film.seek(210));
    const st = await lumStats(browser, await page.screenshot({ clip: { x: fmt.w / 2 - 100, y: (fmt.safe.y0 + fmt.safe.y1) / 2 - 100, width: 200, height: 200 } }));
    ok(`${f}: footage frame is not black`, st.mean > 0.08 && st.sd > 0.03, `mean ${st.mean.toFixed(3)} sd ${st.sd.toFixed(3)}`);

    for (const [shot, n] of Object.entries(SETTLED)) {
      await page.evaluate((n) => window.film.seek(n), n);
      const boxes = await page.evaluate(() => [...document.querySelectorAll("[data-text]")].filter((e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); let o = 1; for (let a = e; a; a = a.parentElement) o *= +getComputedStyle(a).opacity; return s.visibility === "visible" && o > 0.05 && r.width > 0 && !e.closest("[hidden]"); }).map((e) => { const r = e.getBoundingClientRect(); return { t: e.textContent.trim().slice(0, 40), x0: r.left, x1: r.right, y0: r.top, y1: r.bottom }; }));
      const s = fmt.safe, out = boxes.filter((b) => b.x0 < s.x0 || b.x1 > s.x1 || b.y0 < s.y0 || b.y1 > s.y1);
      if (shot === "end") ok(`${f}: end card shows the offer and the address`, boxes.some((b) => /Launch Ad & Page Sprint/.test(b.t)) && boxes.some((b) => /offskript\.studio/.test(b.t)), boxes.map((b) => b.t).join(" | "));
      ok(`${f}: safe zones at ${shot} (frame ${n}, ${boxes.length} text)`, out.length === 0, out.map((b) => `${b.t} [${b.x0 | 0},${b.y0 | 0}–${b.x1 | 0},${b.y1 | 0}]`).join(" | "));
    }
    ok(`${f}: no errors`, errs.length === 0, errs.slice(0, 3).join(" | "));
    await page.close();
  }
}
