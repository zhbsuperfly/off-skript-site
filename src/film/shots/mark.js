// Shot 4 (9–12 s): the os mark draws itself as line art and pours solid (the site loader's own score, src/intro.js),
// the WebGL glass mark takes over under the lines, then one coral drop falls from the upper left and lands on it:
// the mark ripples where it hits and gives a small pulse (the low hit in the sound).
import { span, ease, springAt, smooth } from "../timeline.js";
import { intro, INTRO_LENGTH } from "../../intro.js";
import { MARK_W, MARK_H, OUTER, COUNTERS } from "../../mark-path.js";

export const ID = "mark";
export const T = { draw: [9.0, 10.9], hand: [10.6, 11.0], fall: [10.85, 11.2], ripple: [11.2, 11.36] };
const SRC = "/brand/mark-glass.webp";

// a point inside the mark's body (not in the o's counters), nearest to (nx, ny) in 0..1 of the mark box
function onMark(nx, ny) {
  const x = new OffscreenCanvas(1, 1).getContext("2d"), outer = new Path2D(OUTER), holes = COUNTERS.map((d) => new Path2D(d));
  const inside = (px, py) => x.isPointInPath(outer, px, py) && !holes.some((h) => x.isPointInPath(h, px, py));
  const cx = nx * MARK_W, cy = ny * MARK_H;
  for (let r = 0; r < 300; r += 4) for (let a = 0; a < 6.283; a += 0.25) { const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r; if (inside(px, py)) return [px / MARK_W, py / MARK_H]; }
  return [nx, ny];
}

export async function make({ root, fmt, add, gl }) {
  const u = Math.min(fmt.w, fmt.h) / 1080;
  const sec = document.createElement("section"); sec.className = "shot"; sec.dataset.shot = "mark";
  const box = document.createElement("div"); box.className = "f-markbox";
  const glEl = document.createElement("div"); glEl.className = "f-mark"; Object.assign(glEl.dataset, { gl: "mark", finish: "glass", src: SRC }); glEl.style.display = "none";
  const drop = document.createElement("div"); drop.className = "f-drop";
  box.append(glEl, drop); sec.append(box); root.append(sec);
  sec.classList.add("on");                                            // measured on screen once, so the line art sits on the box
  const film = intro({ loader: sec, target: box, src: SRC, reduce: false, manual: true });
  const svg = sec.querySelector("svg.intro");
  sec.classList.remove("on");
  gl.addMark(glEl);
  const item = add(drop, { mat: "coral", shape: 3, wob: 3, shadow: 10, live: true, calm: 0.5, seed: 9.1 });

  const [lx, ly] = onMark(0.53, 0.36), b = box.getBoundingClientRect();
  const land = [lx * b.width, ly * b.height], from = [land[0] - 260 * u, -b.top - 80 * u];   // falls in from above the frame, upper left
  drop.style.left = land[0] + "px"; drop.style.top = land[1] + "px";

  return {
    box, glEl, drop, item,
    run(t) {
      const on = t >= T.draw[0];
      sec.classList.toggle("on", on);
      glEl.style.display = on && t >= T.hand[0] ? "" : "none";
      if (!on) { gl.setMouse(-1e4, -1e4, 0); return; }
      film.render((t - T.draw[0]) * (INTRO_LENGTH / (T.draw[1] - T.draw[0])));
      svg.style.opacity = (1 - smooth(span(t, ...T.hand))).toFixed(3);
      // the drop: falls (gravity), lands, squashes and springs back into a bead that stays on the glass
      const f = span(t, ...T.fall), k = ease.in(f), s = springAt(t - T.fall[1], 90, 9);
      const sq = t < T.fall[1] ? 0 : 1 - s;                              // 1 at impact, settles to 0
      drop.style.visibility = t >= T.fall[0] ? "inherit" : "hidden";
      drop.style.transform = `translate(${((1 - k) * (from[0] - land[0])).toFixed(1)}px, ${((1 - k) * (from[1] - land[1])).toFixed(1)}px) scale(${(0.8 + 0.2 * k + 0.5 * sq + 0.2 * s).toFixed(3)}, ${(1.15 - 0.15 * k - 0.45 * sq - 0.15 * s).toFixed(3)})`;
      // the impact: stir the glass where it landed (the mark's own fluid), and a small pulse through the mark
      const rp = span(t, ...T.ripple), r = box.getBoundingClientRect(), px = r.left + land[0], py = r.top + land[1];
      if (rp > 0 && rp < 1) { const a = rp * 9; gl.setMouse(px + Math.cos(a) * 26 * u, py + Math.sin(a) * 18 * u, 1); }
      else gl.setMouse(px, py, 0);
      const pulse = t > T.fall[1] ? 0.03 * Math.sin((t - T.fall[1]) * 18) * Math.exp(-(t - T.fall[1]) * 6) : 0;
      box.style.transform = pulse ? `scale(${(1 + pulse).toFixed(4)})` : "";
    },
  };
}
