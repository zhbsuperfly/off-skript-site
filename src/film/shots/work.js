// Shot 3 (5–9 s): a square of clear glass rises out of the milk with the hero loop (drinks can + skincare bottle)
// sealed inside it. The milk drains away under it, the footage plays, then the frame drops out of shot.
import { span, ease, springAt, FPS } from "../timeline.js";

export const ID = "work";
export const T = { rise: 5.0, play: [5.0, 9.0], out: [8.4, 9.0] };
export const SRC = { video: "/media/hero-loop.mp4", poster: "/media/hero-still.jpg", from: 2.0, rate: 1.35 };   // plays 2 s → 7.4 s of the loop (stops before it cuts to a close-up)

const once = (el, ev) => new Promise((r) => el.addEventListener(ev, r, { once: true }));

export async function make({ root, fmt, M, add, shots }) {
  const u = Math.min(fmt.w, fmt.h) / 1080;
  const sec = document.createElement("section"); sec.className = "shot"; sec.dataset.shot = "work";
  const frame = document.createElement("div"); frame.className = "work-frame";
  const video = document.createElement("video"); Object.assign(video, { src: SRC.video, muted: true, playsInline: true, preload: "auto" });
  frame.append(video); sec.append(frame); root.append(sec);
  if (video.readyState < 2) await once(video, "loadeddata");
  const img = await M.image(SRC.poster);
  add(frame, { mat: "glass", img, video, live: true, r: 72 * u, b: 46 * u, wob: 5, shadow: 30, dmax: 1.5, seed: 6 });

  const box = frame.getBoundingClientRect(), surface = shots.pour.surface;
  const sunk = surface + 60 * u - box.top;                             // start with the frame's top just under the milk
  const vt = (t) => Math.min(video.duration - 1 / FPS, SRC.from + Math.max(0, t - T.play[0]) * SRC.rate);

  return {
    async before(t) {
      if (t < T.play[0] || t >= T.play[1]) return;
      const want = vt(t);
      if (Math.abs(video.currentTime - want) > 1e-3) { const s = once(video, "seeked"); video.currentTime = want; await s; }
    },
    run(t) {
      const on = t >= T.rise && t < T.play[1];
      sec.classList.toggle("on", on);
      if (!on) return;
      const up = springAt(t - T.rise, 38, 9), out = ease.in(span(t, ...T.out));
      const y = (1 - up) * sunk + out * 420 * u, s = 1 - 0.14 * out;
      frame.style.transform = `translateY(${y.toFixed(1)}px) scale(${s.toFixed(4)})`;
      frame.style.opacity = (1 - ease.in(span(t, T.out[0] + 0.25, T.out[1]))).toFixed(3);
    },
  };
}
