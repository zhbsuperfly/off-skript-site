// Shot 2 (2–5 s): milk pours in from the upper left and pools across the bottom of the frame. "skip." and its strike
// sink into the pool, "rewatch." (coral glass, the site's baked word) rises out of it where "skip." was, and the
// line re-centres. The headline lifts away at the end; the pool stays for shot 3 to rise out of.
import { span, ease, springAt, clamp, lerp } from "../timeline.js";

export const ID = "pour";
export const T = { head: [2.0, 2.45], rise: [2.3, 3.3], melt: [2.85, 3.7], up: 3.35, centre: [3.45, 4.1], tail: [3.6, 4.0], lift: [4.55, 5.0], drain: [5.45, 6.35] };

// a quadratic curve from a to b through control c, sampled at u
const quad = (a, c, b, u) => [(1 - u) ** 2 * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]];

export async function make({ root, fmt, M, add, shots }) {
  const { H } = shots.strike, W = fmt.w, Hh = fmt.h, u = Math.min(W, Hh) / 1080;
  const sec = document.createElement("section"); sec.className = "shot"; sec.dataset.shot = "pour";
  const cv = document.createElement("canvas"); cv.className = "pour-cv"; sec.append(cv); root.append(sec);
  const stream = M.stream(cv, { mat: "milk", dark: 1, whole: true, live: true, seed: 11 });

  // "rewatch." sits where "skip." starts, on line 2, in the headline's own box
  const line2 = H.h.querySelectorAll(".ln")[1], rw = document.createElement("span");
  rw.className = "rw"; rw.textContent = "rewatch."; rw.dataset.text = ""; rw.style.visibility = "hidden"; H.h.append(rw);
  const hr = H.h.getBoundingClientRect(), sk = H.skip.getBoundingClientRect(), l2 = line2.getBoundingClientRect();
  rw.style.left = sk.left - hr.left + "px"; rw.style.top = l2.top - hr.top + "px";
  const img = await M.image("/mat/word-i-rewatch.webp");
  const word = add(rw, { mat: "coral", shape: 2, word: { ...img, pad: 0.42 }, shadow: 6, seed: 4 });
  const rr = rw.getBoundingClientRect(), people = line2.querySelector(".word").getBoundingClientRect();
  const shift = W / 2 - (people.left + rr.right) / 2;                 // re-centre "people rewatch."
  const em = parseFloat(getComputedStyle(H.h).fontSize);

  const surface = l2.bottom + 26 * u;                                  // where the pool settles, just under line 2
  const land = [Math.max(36 * u, people.left - 90 * u), surface];
  const src = [land[0] - 150 * u, -90 * u], ctl = [land[0] + 30 * u, hr.top - 260 * u];   // poured from above the frame, upper left
  const skipCh = [...H.skip.querySelectorAll(".ch")];

  // the pool rises to just under line 2, then drains away once shot 3's frame has risen out of it
  const poolAt = (t) => { const k = ease.out(span(t, ...T.rise)) - ease.in(span(t, ...T.drain)); return k > 0 ? lerp(Hh + 40 * u, surface, k) : 0; };

  return {
    poolAt, surface,
    run(t) {
      const on = t >= T.head[0] && t < T.drain[1];
      sec.classList.toggle("on", on);
      if (t < T.up) rw.style.visibility = "hidden";
      if (!on) return;
      const pool = poolAt(t), pts = [], blobs = [];
      // the stream: its head falls along the curve (gravity), its tail leaves the spout once the pour is done
      const head = ease.in(span(t, ...T.head)) * 0.85 + span(t, ...T.head) * 0.15, tail = ease.in(span(t, ...T.tail));
      if (head > 0 && tail < 1) {
        const N = 22, a = tail, b = head, end = pool > 0 ? Math.min(1, b) : b;
        for (let j = 0; j <= N; j++) {
          const v = lerp(a, end, j / N), [x, y] = quad(src, ctl, [land[0], pool > 0 ? pool + 20 * u : land[1]], v);
          const thin = 1 - 0.45 * tail, r = (14 - 4 * v) * u * thin;
          pts.push(x + Math.sin(t * 3.1 + j * 0.9) * 1.6 * u * v, y, r);
        }
        if (pool === 0) { const [x, y] = quad(src, ctl, land, head); blobs.push([x, y, 15 * u]); }                 // the head of the stream
        else blobs.push([land[0], pool + 4 * u, (22 + Math.sin(t * 7) * 3) * u * (1 - tail)]);                      // where it lands
      }
      stream.pool = pool;
      if (pts.length < 6) pts.push(W / 2, Hh + 300, 0.1, W / 2 + 1, Hh + 300, 0.1);                               // nothing falling: the pool alone
      M.drawStream(pts, blobs, 0, W, Hh, [0, 0], stream);

      // "skip." sinks, stretching, one letter after another; its strike goes down with it
      const melt = span(t, ...T.melt);
      skipCh.forEach((c, j) => { const m = ease.in(clamp(melt * 1.6 - j * 0.12)); c.style.transform = m ? `translateY(${(m * em * 0.95).toFixed(1)}px) scaleY(${(1 + m * 0.35).toFixed(3)})` : ""; });
      H.skip.style.visibility = melt >= 1 ? "hidden" : "";
      H.skip.style.transform = melt > 0 ? `translateY(${(ease.in(melt) * em * 0.35).toFixed(1)}px)` : "";
      // "rewatch." rises out of the pool and springs into place, then the line re-centres
      const up = springAt(t - T.up, 70, 11);
      rw.style.visibility = t >= T.up ? "inherit" : "hidden";
      const c = ease.inOut(span(t, ...T.centre)) * shift;
      rw.style.transform = `translate(${c.toFixed(1)}px, ${((1 - up) * em * 1.15).toFixed(1)}px)`;
      line2.style.transform = c ? `translateX(${c.toFixed(1)}px)` : "";
      // the line lifts away
      const lift = ease.in(span(t, ...T.lift));
      H.h.style.transform = lift ? `translateY(${(-lift * 520 * u).toFixed(1)}px)` : "";
      H.h.style.opacity = (1 - lift).toFixed(3);
    },
  };
}
