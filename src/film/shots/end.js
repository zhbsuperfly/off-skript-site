// Shot 5 (12–15 s): the mark (and its coral bead) eases into the lockup, the wordmark wipes in beside it, then the
// offer line and the address in a milk pill. From 13.5 s everything holds; frame 449 is the poster.
import { span, ease, springAt } from "../timeline.js";

export const ID = "end";
export const T = { move: [12.0, 12.6], word: [12.5, 13.0], offer: [12.9, 13.3], url: 13.3 };
// where the mark sits in the lockup: centre (px) and width, per format
const LOCK = { "9x16": { x: 540, y: 640, w: 440 }, "4x5": { x: 250, y: 560, w: 300 } };

export async function make({ root, fmt, format, add, shots }) {
  const u = Math.min(fmt.w, fmt.h) / 1080, { box } = shots.mark;
  const sec = document.createElement("section"); sec.className = "shot"; sec.dataset.shot = "end";
  const word = document.createElement("div"); word.className = "f-word"; word.setAttribute("role", "img"); word.setAttribute("aria-label", "off skript");
  const offer = document.createElement("p"); offer.className = "f-offer"; offer.dataset.text = ""; offer.textContent = "Launch Ad & Page Sprint · 5–7 days";
  const url = document.createElement("p"); url.className = "f-url"; url.dataset.text = ""; url.textContent = "offskript.studio";
  sec.append(word, offer, url); root.append(sec);
  sec.classList.add("on"); add(url, { mat: "milk", shadow: 7, b: 17 * u, seed: 2 }); sec.classList.remove("on");

  const b = box.getBoundingClientRect(), L = LOCK[format];
  const dx = L.x * u - (b.left + b.width / 2), dy = L.y * u - (b.top + b.height / 2), k = (L.w * u) / b.width;

  return {
    run(t) {
      const on = t >= T.move[0];
      sec.classList.toggle("on", on);
      if (!on) return;
      const m = ease.inOut(span(t, ...T.move));
      box.style.transform = `translate(${(dx * m).toFixed(1)}px, ${(dy * m).toFixed(1)}px) scale(${(1 + (k - 1) * m).toFixed(4)})`;
      const w = ease.out(span(t, ...T.word));                             // the wordmark wipes in from the mark's side
      word.style.clipPath = `inset(-10% ${((1 - w) * 100).toFixed(2)}% -10% -10%)`;
      word.style.opacity = Math.min(1, w * 3).toFixed(3);
      const o = ease.out(span(t, ...T.offer));
      offer.style.opacity = o.toFixed(3); offer.style.transform = `translateY(${((1 - o) * 12 * u).toFixed(1)}px)`;
      const p = springAt(t - T.url, 70, 10);
      url.style.opacity = t >= T.url ? "1" : "0";
      url.style.transform = `scale(${(0.6 + 0.4 * p).toFixed(4)})`;
    },
  };
}
