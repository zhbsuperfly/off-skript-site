// Which object gets which finish. This file is the design system for materials: change a finish here, not in CSS.
//   milk   solid objects: main buttons, process slabs, the stream, tags
//   glass  clear glass: quiet pills, labels, number orbs, frames round footage
//   coral  the accent: sticker, cursor, strikes, progress, one word per heading
//   lime   one object only: the last sticker on the one line
import { Material } from "./material.js";
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export async function skin({ projects }) {
  const M = await new Material().ready();
  const onDark = (el) => (el.closest("[data-theme]")?.dataset.theme === "light" ? 0 : 1);
  const add = (el, o) => { el.classList.add("mat-host"); return M.add(el, { dark: onDark(el), ...o }); };
  const parts = { nav: [], orbs: [], strikes: [], M };
  // a picture or film sealed in glass: the case-study frames (src/work-grid.js adds them on open, removes them on close)
  // (its own copy of the texture: a film draws its frames into the one it holds, and the cards hold the same poster)
  parts.frame = async (el, src, video) => { const url = src + (video?.src ? "#film" : "#still"), img = await M.image(url), small = Math.min(el.offsetWidth, el.offsetHeight) < 320;
    return add(el, { mat: "glass", img, url, video: video?.src ? video : undefined, live: !!video?.src, r: small ? 34 : 48, b: small ? 20 : 30, wob: small ? 2 : 4, shadow: 24, dmax: 1.5, dark: 1 }); };

  parts.pill = (el) => add(el, { mat: "milk", hover: "coral", shadow: 7, b: 17 });   // a button made after the page was skinned

  // pills, labels, tags
  $$(".pill").forEach((el) => {
    const quiet = el.matches(".ghost, .logo-pill"), it = add(el, { mat: quiet ? "glass" : "milk", hover: el.matches(".logo-pill") ? null : quiet ? "milk" : "coral", shadow: quiet ? 4 : 7, b: 17 });
    if (el.closest(".nav")) parts.nav.push(it);
  });
  $$(".label, .svc-pill").forEach((el) => add(el, { mat: "glass", r: 30, b: 15, shadow: 4 }));
  $$(".tag-pill").forEach((el) => add(el, { mat: "milk", shadow: 7, b: 15 }));
  $$(".toast").forEach((el) => add(el, { mat: "milk", shadow: 10, b: 20 }));

  const st = document.querySelector(".stream canvas"); if (st) M.stream(st);   // path and progress come from main.js

  // the hero design agent: a liquid arrow and tag, and a glass palette with three finish orbs
  const ARROW = [7, 6, 0, 7, 37, 0, 15.5, 29.5, 0, 30, 28.5, 0, 7, 6, 0].map((v, i) => (i % 3 === 2 ? 5.2 : v));
  parts.tags = [];
  $$(".crew-c").forEach((c) => { const m = c.dataset.m;
    add(c.querySelector(".crew-arrow"), { mat: m, shape: 1, pts: ARROW, blobs: [[13, 23, 7.5]], shadow: 5, pad: 14, calm: 0.4 });
    parts.tags.push(add(c.querySelector(".crew-tag"), { mat: c.dataset.tag || m, hover: c.dataset.to || null, b: 13, shadow: 6, calm: 0.6 })); });
  $$(".crew-pal").forEach((el) => add(el, { mat: "glass", b: 14, shadow: 10 }));
  $$(".crew-pal i").forEach((el) => add(el, { mat: el.dataset.fin, shadow: 4, calm: 0.3 }));
  $$(".hl-old").forEach((el) => (parts.heroStrike = add(el, { mat: "coral", shape: 1, over: true, shadow: 4, pad: 26, pts: [] })));

  // small objects
  $$(".scroll-hint").forEach((el) => add(el, { mat: "glass", shadow: 8 }));
  $$(".scroll-hint i").forEach((el) => add(el, { mat: "milk", shadow: 3 }));
  $$(".cursor .bead").forEach((el) => add(el, { mat: "coral", shadow: 8, calm: 0.4, seed: 9.1 }));
  $$(".blob-btn").forEach((el) => (parts.drop = add(el, { mat: "milk", hover: "coral", shape: 3, wob: 4, shadow: 20, b: 78, live: true, calm: 0.5 })));

  // the strike cards, and the glass line that crosses each one out
  // the one line: strikes across each safe line, stickers for the replacements, doodles that pour themselves in
  $$(".ol-line .qt").forEach((el, i) => parts.strikes.push(add(el, { mat: "coral", shape: 1, over: true, shadow: 5, pad: 30, pts: [], seed: i + 3 })));
  $$(".stk-in").forEach((el, i) => add(el, { mat: el.dataset.mat, b: 22, wob: 2, shadow: 14, calm: 1, seed: 2 + i * 2.3 }));
  parts.doodles = $$(".doodle").map((el, i) => add(el, { mat: el.dataset.mat, shape: 1, shadow: 4, pad: 24, pts: [], seed: 7 + i }));
  $$(".progress").forEach((el) => add(el, { mat: "glass", shadow: 0, pad: 4 }));
  $$(".progress i").forEach((el) => (parts.bar = add(el, { mat: "coral", shadow: 0, pad: 4, fill: 0 })));

  // process: milk slabs, and a glass orb that fills a quarter more at each step
  $$(".card").forEach((el, i) => add(el, { mat: "milk", r: 68, b: 52, wob: 4, shadow: 26, seed: 5 + i * 1.9 }));
  $$(".offer-slab").forEach((el) => add(el, { mat: "milk", r: 68, b: 52, wob: 4, shadow: 26, seed: 7.3 }));
  $$(".offer-n").forEach((el, i) => add(el, { mat: "glass", shadow: 10, seed: 3 + i * 2.1 }));
  // process stages: a glass lens, milk tags, and the pours (coral on the light cards, milk into the dark tray)
  $$(".lens").forEach((el) => add(el, { mat: "glass", over: true, shadow: 12, b: 44 }));
  $$(".ctag").forEach((el) => add(el, { mat: "milk", b: 16, shadow: 8, dark: 0 }));
  parts.pours = $$(".pour-c").map((c) => M.stream(c, { mat: c.dataset.mat, dark: c.dataset.mat === "milk" ? 1 : 0, whole: true, seed: 11, live: c.dataset.mat === "milk" }));
  parts.orbs = $$(".num").map((el, i) => add(el, { mat: "glass", shadow: 14, level: [0.24, 0.47, 0.7, 0.96][i] ?? 0.5, live: true, dmax: 1.5, seed: 3 + i * 2.1 }));

  // about page: the cast cards (a glass pane over each portrait, milk stand-in figures), the struck job titles,
  // the rules (won'ts struck in coral, wills as milk pills) and the studio facts in glass orbs that fill on scroll
  $$(".cast-card").forEach((el, i) => add(el, { mat: "milk", r: 44, b: 40, wob: 3, shadow: 24, seed: 4 + i * 1.7 }));
  $$(".cast-photo").forEach((el, i) => add(el, { mat: "glass", over: true, r: 30, b: 28, shadow: 0, seed: 8 + i }));
  $$(".ph-head").forEach((el, i) => add(el, { mat: "milk", shape: 3, wob: 2.5, shadow: 16, b: 60, live: true, calm: 0.5, seed: 3 + i }));
  $$(".ph-body").forEach((el, i) => add(el, { mat: "milk", b: 60, wob: 3, shadow: 16, seed: 6 + i }));
  $$(".cast-orb").forEach((el, i) => add(el, { mat: el.dataset.fin, shadow: 6, calm: 0.4, seed: 3 + i }));
  parts.roles = $$(".role-old").map((el, i) => add(el, { mat: "coral", shape: 1, over: true, shadow: 4, pad: 26, pts: [], seed: i + 5 }));
  parts.wont = $$(".wont .rl").map((el, i) => add(el, { mat: "coral", shape: 1, over: true, shadow: 5, pad: 34, pts: [], seed: i + 11 }));
  $$(".will .pl").forEach((el, i) => add(el, { mat: "milk", b: 20, shadow: 10, seed: 2 + i }));
  parts.facts = $$(".fact-orb").map((el, i) => add(el, { mat: "glass", shadow: 16, level: 0.001, live: true, dmax: 1.5, seed: 2 + i * 1.3 }));

  // accent words, marquee and footage: these need a texture, fetched after everything above has painted
  const word = async (el, file, o = {}) => { const img = await M.image(`/mat/word-${file}.webp`); return add(el, { mat: "coral", shape: 2, word: { ...img, pad: 0.42 }, shadow: 7, ...o }); };
  parts.late = (async () => {
    for (const el of $$(".project-media")) { const p = projects[+el.closest(".project").dataset.index]; if (!p?.media) continue; const img = await M.image(p.media.poster); add(el, { mat: "glass", img, video: el.querySelector("video"), live: true, r: 72, b: 46, wob: 5, shadow: 30, dmax: 1.5 }); }
    for (const el of $$(".hl-new")) await word(el, "i-rewatch", { shadow: 6 });
    for (const [s, f] of [[".work-title em", "i-work"], [".make h2 em", "i-make"], [".offer h2 em", "i-sprint"], [".process h2 em", "i-off-script"], [".ol-line .hop", "i-off"], [".cta .off", "i-off"], [".ab-title em", "i-person"], [".cast h2 em", "i-cast"], [".rules h2 em", "i-rules"], [".facts h2 em", "i-studio"]]) for (const el of $$(s)) await word(el, f);
    for (const [s, f, mat, bead] of [[".mrow.one", "n-go-off-script", "milk", "coral"], [".mrow.two", "i-off-skript", "coral", "glass"]]) {
      const twin = (els) => els.slice(1).map((e) => { const c = document.createElement("canvas"); c.className = "mat-c"; e.classList.add("mat-host"); e.prepend(c); return c; });
      const w = $$(s + " .mw"), b = $$(s + " b"); if (!w.length) continue;
      await word(w[0], f, { mat, still: true, clones: twin(w), shadow: 0, dmax: 1.25 });
      add(b[0], { mat: bead, still: true, clones: twin(b), shadow: 0, pad: 4 });
    }
  })().catch((e) => console.warn("material: some objects kept their fallback", e));
  document.body.classList.add("mat-on");
  return parts;
}
