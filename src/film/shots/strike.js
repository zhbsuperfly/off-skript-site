// Shot 1 (0–2 s): "launch ads people skip." types on, then a coral pen strike cuts through "skip.".
import { HEADLINE, typedAt, span, ease } from "../timeline.js";
import { strikePts } from "../../ink.js";

export const ID = "strike";
export const LINES = ["launch ads", "people skip."];
export const STRIKE = { t0: 1.2, t1: 1.75 };

// the headline element, shared with shot 2 (which melts "skip." and pours "rewatch." in)
export function headline(root) {
  const sec = document.createElement("section"); sec.className = "shot"; sec.dataset.shot = "strike";
  const safe = document.createElement("div"); safe.className = "safe"; sec.append(safe);
  const h = document.createElement("h1"); h.className = "film-h"; h.dataset.text = ""; safe.append(h);
  let n = 0; const chars = [];
  LINES.forEach((line, li) => {
    const ln = document.createElement("span"); ln.className = "ln"; h.append(ln);
    const words = line.split(" ");
    words.forEach((w, wi) => {
      const word = document.createElement("span"); word.className = "word"; if (w === "skip.") word.classList.add("w-skip"); ln.append(word);
      for (const c of w) { const s = document.createElement("span"); s.className = "ch"; s.textContent = c; s.dataset.i = n++; word.append(s); chars.push(s); }
      if (wi < words.length - 1) { const s = document.createElement("span"); s.className = "ch"; s.textContent = " "; s.dataset.i = n++; ln.append(s); chars.push(s); }
    });
    if (li < LINES.length - 1) n++;                       // the space between the two lines in HEADLINE
  });
  const caret = document.createElement("span"); caret.className = "caret";
  h.append(caret); root.append(sec);
  return { sec, h, chars, caret, skip: h.querySelector(".w-skip") };
}

export async function make({ root, add, M }) {
  const H = headline(root);
  const it = add(H.skip, { mat: "coral", shape: 1, over: true, shadow: 5, pad: 30, pts: [], seed: 3 });
  let typed = -1;
  return {
    H, strike: it,
    run(t) {
      H.sec.classList.toggle("on", t < 2.0 + 3.0);        // the line stays until shot 2 lifts it away
      const n = typedAt(t);
      if (n !== typed) {
        typed = n;
        H.chars.forEach((c) => c.classList.toggle("on", +c.dataset.i < n));
        const last = H.chars.filter((c) => +c.dataset.i < n).at(-1), at = (last ?? H.chars[0]).getBoundingClientRect(), o = H.h.getBoundingClientRect();
        H.caret.style.left = (last ? at.right : at.left) - o.left + "px"; H.caret.style.top = at.top - o.top + "px";
      }
      H.caret.style.opacity = t < 1.15 ? (n < HEADLINE.length ? 1 : (Math.floor(t * 4) % 2 ? 0 : 1)) : 0;
      const k = ease.draw(span(t, STRIKE.t0, STRIKE.t1));
      if (it.w && it.h) M.set(it, { pts: strikePts(it.w, it.h, 0, k) });
    },
  };
}
