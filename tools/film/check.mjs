// Browser checks for the film and for the site it borrows from.
//   node tools/film/check.mjs home            the live home page still behaves (render mode off, strike draws)
//   node tools/film/check.mjs film [--format 9x16|4x5]
// Exits non-zero on the first failing check. Run with NODE_PATH=$(npm root -g) so Playwright resolves.
import { startServer } from "./server.mjs";
import { launch, watchErrors } from "./browser.mjs";

const [cmd = "home", ...rest] = process.argv.slice(2);
const arg = (k, d) => { const i = rest.indexOf(k); return i >= 0 ? rest[i + 1] : d; };
let failed = 0;
const ok = (name, cond, info = "") => { console.log(`${cond ? "  ok  " : "  FAIL"} ${name}${info ? " — " + info : ""}`); if (!cond) failed++; };

async function home(browser, url) {
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    const errs = watchErrors(page);
    await page.goto(url + "/?qa", { waitUntil: "load" });
    await page.waitForFunction(() => window.__os?.mat?.M, null, { timeout: 20000 });
    const strikeW = await page.waitForFunction(() => { const c = document.querySelector(".hl-old .mat-c"); return c && c.width > 0 && c.width; }, null, { timeout: 20000 }).then((h) => h.jsonValue()).catch(() => 0);
    await page.waitForTimeout(1500);
    ok(`home ${w}: fixed mode off`, (await page.evaluate(() => window.__os.mat.M.fixed)) === false);
    ok(`home ${w}: hero strike draws`, strikeW > 0);
    if (w === 1440) {
      // fixed mode redraws every visible item in one update
      const r = await page.evaluate(() => {
        const M = window.__os.mat.M; for (let i = 0; i < 8; i++) M.update(1 / 30, { x: 0, y: 0 }); let n = 0; const d = M._draw.bind(M); M._draw = (it, L) => { n++; return d(it, L); };
        M.fixed = true; M.update(1 / 30, { x: 0, y: 0 }); M.fixed = false; M._draw = d;
        const want = M.items.filter((it) => it.vis && it.c.width && it.c.height).length;
        return { n, want, queue: M.queue.length };
      });
      ok("fixed mode redraws every visible item", r.n >= r.want && r.want > 0 && r.queue === 0, JSON.stringify(r));
    }
    ok(`home ${w}: no console errors`, errs.length === 0, errs.slice(0, 3).join(" | "));
    await page.close();
  }
}

const server = await startServer();
const browser = await launch();
try {
  if (cmd === "home") await home(browser, server.url);
  else if (cmd === "film") { const { film } = await import("./check-film.mjs"); await film(browser, server.url, arg("--format"), ok); }
  else throw new Error("unknown check: " + cmd);
} finally { await browser.close(); await server.close(); }
console.log(failed ? `check ${cmd}: ${failed} failed` : `check ${cmd}: ok`);
process.exit(failed ? 1 : 0);
