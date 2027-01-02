// The pen stroke shared by the site and the film: a line of coral pulled across words. It follows a loose curve and
// is a little fatter where the hand is. Returns flat [x, y, radius, ...] points for a Material line (shape 1),
// in the struck element's own pixels. k is how far the pen has travelled, 0..1.
export function strikePts(w, h, i, k) {
  k = Math.round(k * 200) / 200; const pts = [];
  if (k > 0) for (let j = 0; j <= 18; j++) { const t = (j / 18) * k, bow = [-1, 1, -1, 1][i % 4]; pts.push(-8 + t * (w + 16), h * (0.56 + bow * 0.16 * Math.sin(t * Math.PI) + 0.05 * Math.sin(t * 9 + i)), h * 0.115 * (0.75 + 0.35 * Math.sin(t * 5 + i) ** 2) + (j > 16 ? 1.2 : 0)); }
  return pts;
}
