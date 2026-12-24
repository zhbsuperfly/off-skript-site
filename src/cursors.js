// The hero's "agent build": named cursors work on the page together. One selects "skip", one strikes it, one
// pours in "rewatch", one nudges the mark, and finally "you" arrives. It plays once, loops quietly after a pause,
// and stops as soon as the visitor scrolls. Draft copy only (not approved): the line lives in index.html.
const CREW = [
  { name: "zach", mat: "milk" }, { name: "copy agent", mat: "coral" },
  { name: "design agent", mat: "glass" }, { name: "motion agent", mat: "lime" }, { name: "you", mat: "coral" },
];
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function cursors({ hero, reduce, touch, sound }) {
  const line = hero.querySelector(".hero-line"), old = line.querySelector(".hl-old"), neu = line.querySelector(".hl-new");
  const mark = hero.querySelector(".hero-mark"), word = hero.querySelector(".hero-word");
  const finish = () => { old.classList.add("struck", "gone"); neu.textContent = "rewatch"; line.classList.add("done"); };
  if (reduce) { finish(); return { step() {} }; }
  const layer = document.createElement("div"); layer.className = "crew"; layer.setAttribute("aria-hidden", "true"); hero.append(layer);
  const cs = CREW.map((c, i) => {
    const el = document.createElement("div"); el.className = `crew-c m-${c.mat}`;
    el.innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 3 L 20 11 L 12.5 13 L 9 20.5 Z" /></svg><span>${c.name}</span>`;
    layer.append(el); return { el, x: innerWidth * (i % 2 ? 1.1 : -0.1), y: innerHeight * (0.2 + i * 0.15), tx: 0, ty: 0 };
  });
  const H = () => hero.getBoundingClientRect();
  const at = (el, fx = 0.5, fy = 0.5) => { const r = el.getBoundingClientRect(), h = H(); return [r.left - h.left + r.width * fx, r.top - h.top + r.height * fy]; };
  const move = (c, [x, y], dur = 0.9) => new Promise((res) => {
    const x0 = c.x, y0 = c.y, bend = (Math.random() - 0.5) * 120, t0 = performance.now();
    const f = (now) => { const k = Math.min(1, (now - t0) / (dur * 1000)), e = ease(k), s = Math.sin(Math.PI * e) * bend;
      c.x = x0 + (x - x0) * e + s * 0.4; c.y = y0 + (y - y0) * e + s; draw(c); if (alive && k < 1) requestAnimationFrame(f); else res(); };
    requestAnimationFrame(f);
  });
  const draw = (c) => (c.el.style.transform = `translate(${c.x}px, ${c.y}px)`);
  const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));
  const click = (c) => { c.el.classList.add("tap"); setTimeout(() => c.el.classList.remove("tap"), 260); sound?.pop(1.4); };
  let alive = true, shown = 1;
  cs.forEach(draw);

  const film = async () => {
    const [zach, copy, design, motion, you] = cs;
    layer.classList.add("on");
    old.classList.remove("struck", "gone", "sel"); neu.textContent = ""; line.classList.remove("done");
    await Promise.all([move(zach, at(old, 0, 1.1), 1.1), move(design, at(mark, 0.85, 0.2), 1.3), move(motion, at(word, 0.1, 0.9), 1.4)]);
    if (!alive) return;
    old.classList.add("sel"); await move(zach, at(old, 1, 1.1), 0.5); click(zach);                         // zach selects "skip"
    await move(copy, at(old, 0.5, 0.55), 0.8); click(copy); old.classList.remove("sel"); old.classList.add("struck");  // copy strikes it
    await wait(0.35); old.classList.add("gone");
    for (const ch of "rewatch") { if (!alive) return; neu.textContent += ch; sound?.blip(700 + Math.random() * 200, 0.02); await wait(0.07); }   // and types the new word
    line.classList.add("done");
    click(design); mark.classList.add("nudge"); setTimeout(() => mark.classList.remove("nudge"), 700);     // design nudges the mark
    await move(motion, at(line, 0.5, 1.6), 0.8); click(motion);
    await move(you, at(line, 1.02, 0.2), 1.2);                                                             // and the visitor arrives
    await wait(1.4);
    await Promise.all(cs.map((c, i) => move(c, [i % 2 ? innerWidth + 140 : -180, c.y + 60], 1.1)));
  };
  (async () => { await wait(0.9); while (alive) { await film(); await wait(9); } })();
  return {
    step(hp) {                                     // scrolling away hides the crew; it pauses once fully gone
      const o = Math.max(0, 1 - hp * 3); if (Math.abs(o - shown) > 0.01) { layer.style.opacity = o; shown = o; }
      if (hp > 0.6 && alive && !touch) { alive = false; finish(); layer.remove(); }
    },
  };
}
