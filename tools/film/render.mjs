// Render the film: PNG frames from the film page, then MP4 (H.264 + AAC), poster and contact sheet.
//   NODE_PATH=$(npm root -g) node tools/film/render.mjs --format 9x16|4x5|all [--from N] [--to N] [--no-encode]
// Frames land in film/out/<format>/f0000.png. --from resumes a broken run (frames before it are stepped, not saved).
import { mkdirSync, existsSync, copyFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { FORMATS, FRAMES, FPS } from "../../src/film/timeline.js";
import { startServer } from "./server.mjs";
import { launch, watchErrors } from "./browser.mjs";
import { synth, writeWav } from "./sound.mjs";

const argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const which = arg("--format", "9x16"), from = +arg("--from", 0), to = Math.min(FRAMES - 1, +arg("--to", FRAMES - 1)), encode = !argv.includes("--no-encode");
const OUT = fileURLToPath(new URL("../../film/out/", import.meta.url));
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { stdio: "inherit" });

// a contact sheet of frames [a, b]: one every 0.5 s, 6 across, 270 px wide
export function contact(dir, a, b, out) {
  const n = Math.floor((b - a) / (FPS / 2)) + 1, rows = Math.ceil(n / 6);
  ff("-framerate", String(FPS), "-start_number", String(a), "-i", `${dir}/f%04d.png`, "-frames:v", String(b - a + 1), "-vf", `select='not(mod(n\\,${FPS / 2}))',scale=270:-1,tile=6x${rows}:padding=4:color=0x333333`, "-frames:v", "1", "-q:v", "3", out);
}

async function renderFormat(browser, url, f) {
  const fmt = FORMATS[f], dir = `${OUT}${f}`; mkdirSync(dir, { recursive: true });
  const page = await browser.newPage({ viewport: { width: fmt.w, height: fmt.h }, deviceScaleFactor: 1 });
  page.setDefaultTimeout(60000);
  const errs = watchErrors(page);
  await page.goto(`${url}/film/?format=${f}`, { waitUntil: "load" });
  await page.evaluate(() => window.film.ready);
  const t0 = Date.now();
  for (let n = from; n <= to; n++) {
    await page.evaluate((n) => window.film.seek(n), n);
    await page.screenshot({ path: `${dir}/f${String(n).padStart(4, "0")}.png` });
    if (n % 30 === 0) process.stdout.write(`${f} frame ${n}/${to} (${((Date.now() - t0) / 1000).toFixed(0)} s)\n`);
  }
  await page.close();
  if (errs.length) console.warn(`${f}: page errors:\n  ` + errs.join("\n  "));
  contact(dir, from, to, `${OUT}offskript-strike-${f}-contact${from || to < FRAMES - 1 ? `-${from}-${to}` : ""}.jpg`);
  if (!encode || from !== 0 || to !== FRAMES - 1) return;
  const name = `${OUT}offskript-strike-${f}`, wav = `${OUT}sound.wav`;
  writeWav(wav, synth()); const sound = existsSync(wav);             // cut from the same cues as the picture
  ff("-framerate", String(FPS), "-i", `${dir}/f%04d.png`, ...(sound ? ["-i", wav] : []),
    "-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p", "-crf", "16", "-r", String(FPS), "-movflags", "+faststart",
    ...(sound ? ["-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest"] : []), `${name}.mp4`);
  ff("-i", `${dir}/f${String(FRAMES - 1).padStart(4, "0")}.png`, "-q:v", "2", `${name}-poster.jpg`);
  console.log(`${f}: ${name}.mp4`);
}

mkdirSync(OUT, { recursive: true });
const server = await startServer(), browser = await launch();
try { for (const f of which === "all" ? Object.keys(FORMATS) : [which]) await renderFormat(browser, server.url, f); }
finally { await browser.close(); await server.close(); }
