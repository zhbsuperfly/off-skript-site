// Which object gets which finish. This file is the design system for materials: change a finish here, not in CSS.
//   milk   solid objects: main buttons, process slabs, the stream, tags
//   glass  clear glass: quiet pills, labels, number orbs, frames round footage
//   coral  the accent: sticker, cursor, strikes, progress, one word per heading
//   lime   one object only: the last strike card
import { Material } from "./material.js";
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export async function skin({ projects }) {
  const M = await new Material().ready();
  const onDark = (el) => (el.closest("[data-theme]")?.dataset.theme === "light" ? 0 : 1);
  const add = (el, o) => { el.classList.add("mat-host"); return M.add(el, { dark: onDark(el), ...o }); };
  const parts = { nav: [], orbs: [], strikes: [], M };

  // pills, labels, tags
  $$(".pill").forEach((el) => {
    const quiet = el.matches(".ghost, .logo-pill"), it = add(el, { mat: quiet ? "glass" : "milk", hover: el.matches(".logo-pill") ? null : quiet ? "milk" : "coral", shadow: quiet ? 4 : 7, b: 17 });
    if (el.closest(".nav")) parts.nav.push(it);
  });
  $$(".label, .svc-pill").forEach((el) => add(el, { mat: "glass", r: 30, b: 15, shadow: 4 }));
  $$(".tag-pill").forEach((el) => add(el, { mat: "milk", shadow: 7, b: 15 }));
  $$(".toast").forEach((el) => add(el, { mat: "milk", shadow: 10, b: 20 }));

  M.stream(document.querySelector(".stream canvas"));                    // path and progress come from main.js

  // small objects
  $$(".sticker").forEach((el) => add(el, { mat: "coral", shadow: 16, calm: 0.25, wob: 2, seed: 4.2 }));
  $$(".scroll-hint").forEach((el) => add(el, { mat: "glass", shadow: 8 }));
  $$(".scroll-hint i").forEach((el) => add(el, { mat: "milk", shadow: 3 }));
  $$(".cursor .bead").forEach((el) => add(el, { mat: "coral", shadow: 8, calm: 0.4, seed: 9.1 }));
  $$(".blob-btn").forEach((el) => (parts.drop = add(el, { mat: "milk", hover: "coral", shape: 3, wob: 4, shadow: 20, b: 78, live: true, calm: 0.5 })));

  // the strike cards, and the glass line that crosses each one out
  $$(".note").forEach((el, i) => add(el, { mat: ["milk", "coral", "glass", "lime"][i % 4], r: 58, b: 44, wob: 4, shadow: 20, calm: 1, seed: 2 + i * 2.3 }));
  $$(".old-wrap").forEach((el, i) => parts.strikes.push(add(el, { mat: i === 1 ? "milk" : "coral", shape: 1, over: true, shadow: 4, pad: 26, pts: [], seed: i + 3 })));
  $$(".progress").forEach((el) => add(el, { mat: "glass", shadow: 0, pad: 4 }));
  $$(".progress i").forEach((el) => (parts.bar = add(el, { mat: "coral", shadow: 0, pad: 4, fill: 0 })));

  // process: milk slabs, and a glass orb that fills a quarter more at each step
  $$(".card").forEach((el, i) => add(el, { mat: "milk", r: 68, b: 52, wob: 4, shadow: 26, seed: 5 + i * 1.9 }));
  $$(".num").forEach((el, i) => add(el, { mat: "glass", shadow: 14, level: [0.24, 0.47, 0.7, 0.96][i] ?? 0.5, live: true, dmax: 1.5, seed: 3 + i * 2.1 }));

  // accent words, marquee and footage: these need a texture, fetched after everything above has painted
  const word = async (el, file, o = {}) => { const img = await M.image(`/mat/word-${file}.webp`); return add(el, { mat: "coral", shape: 2, word: { ...img, pad: 0.42 }, shadow: 7, ...o }); };
  parts.late = (async () => {
    for (const el of $$(".project-media")) { const p = projects[+el.closest(".project").dataset.index]; if (!p?.media) continue; const img = await M.image(p.media.poster); add(el, { mat: "glass", img, video: el.querySelector("video"), live: true, r: 72, b: 46, wob: 5, shadow: 30, dmax: 1.5 }); }
    for (const [s, f] of [[".strike h2 em", "i-script"], [".work-title em", "i-work"], [".make h2 em", "i-make"], [".process h2 em", "i-off-script"], [".manifesto .hop", "i-off"], [".cta .off", "i-off"]]) for (const el of $$(s)) await word(el, f);
    for (const [s, f, mat, bead] of [[".mrow.one", "n-go-off-script", "milk", "coral"], [".mrow.two", "i-off-skript", "coral", "glass"]]) {
      const twin = (els) => els.slice(1).map((e) => { const c = document.createElement("canvas"); c.className = "mat-c"; e.classList.add("mat-host"); e.prepend(c); return c; });
      const w = $$(s + " .mw"), b = $$(s + " b");
      await word(w[0], f, { mat, still: true, clones: twin(w), shadow: 0, dmax: 1.25 });
      add(b[0], { mat: bead, still: true, clones: twin(b), shadow: 0, pad: 4 });
    }
  })().catch((e) => console.warn("material: some objects kept their fallback", e));
  document.body.classList.add("mat-on");
  return parts;
}
