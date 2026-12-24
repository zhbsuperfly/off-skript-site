// The hero's "agent build". Named cursors work on the page, and every click changes something:
//   zach          drags a selection round "skip."
//   copy agent    pulls a coral glass strike through it; the letters drop out; "rewatch." pours in
//   design agent  clicks the logo, a glass palette opens, it tries each finish (milk, glass, coral) on the mark
//   motion agent  grabs the end of the line and stretches it; it springs back
//   you           arrives last, and "start yours" pops out
// It loops with a pause, plays once on touch screens, and stops for good once the visitor scrolls away.
// The line is draft copy (not approved); it lives in index.html.
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const FIN = ["glass", "coral", "milk"];

export function cursors({ hero, reduce, touch, sound, strike, swapLogo }) {
  const $ = (s) => hero.querySelector(s);
  const layer = $(".crew"), sel = $(".crew-sel"), pal = $(".crew-pal"), orbs = [...pal.children], yours = hero.querySelector(".start-yours");
  const heroWord = () => $(".hero-word");
  const line = $(".hero-line"), old = $(".hl-old"), neu = $(".hl-new"), mark = $(".hero-mark");
  old.innerHTML = [...old.textContent].map((c) => `<span class="ch">${c}</span>`).join("");
  const chars = [...old.querySelectorAll(".ch")];
  const reveal = (k) => (neu.style.clipPath = `inset(-60% ${((1 - k) * 100).toFixed(1)}% -60% -30%)`);
  const placeYours = () => { const h = hero.getBoundingClientRect(), r = line.getBoundingClientRect(); yours.style.left = `${r.right - h.left - 70}px`; yours.style.top = `${r.bottom - h.top + 18}px`; };
  const finish = () => { chars.forEach((c) => (c.style.opacity = 0)); old.classList.add("gone"); strike(1); reveal(1); placeYours(); yours.classList.add("on"); yours.tabIndex = 0; };
  if (reduce) { finish(); return { step() {}, resize: placeYours }; }

  const cs = [...layer.querySelectorAll(".crew-c")].map((el, i) => ({ el, x: i % 2 ? innerWidth + 80 : -120, y: innerHeight * (0.25 + i * 0.13) }));
  const draw = (c) => { c.el.style.transform = `translate(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px)`;
    // keep the name tag on screen: it swaps to the left of the arrow near the right edge
    const f = c.x + (c.tw ||= c.el.querySelector(".crew-tag")?.offsetWidth || 120) + 40 > innerWidth; if (f !== c.f) c.el.classList.toggle("flip", (c.f = f)); };
  cs.forEach(draw);
  const H = () => hero.getBoundingClientRect();
  const at = (el, fx = 0.5, fy = 0.5) => { const r = el.getBoundingClientRect(), h = H(); return [r.left - h.left + r.width * fx, r.top - h.top + r.height * fy]; };
  let alive = true, shown = 1;
  const tween = (dur, fn) => new Promise((res) => { const t0 = performance.now(); const f = (now) => { const k = clamp((now - t0) / (dur * 1000)); fn(k); if (alive && k < 1) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
  const move = (c, [x, y], dur = 0.9, arc = 1) => { const x0 = c.x, y0 = c.y, bend = (Math.random() - 0.5) * 140 * arc;
    return tween(dur, (k) => { const e = ease(k), s = Math.sin(Math.PI * e) * bend; c.x = x0 + (x - x0) * e + s * 0.35; c.y = y0 + (y - y0) * e + s; draw(c); }); };
  const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));
  const click = (c) => { c.el.classList.add("tap"); setTimeout(() => c.el.classList.remove("tap"), 220); sound?.pop(1.4); };
  // a spring on the line, for the stretch
  const sp = { x: 1, v: 0, t: 1, on: false };
  const springLoop = () => { if (!sp.on) return; sp.v += (sp.t - sp.x) * 260 * 0.016; sp.v *= 0.86; sp.x += sp.v * 0.016;
    line.style.transform = `scale(${sp.x.toFixed(4)}, ${(1 / Math.sqrt(sp.x)).toFixed(4)})`; if (Math.abs(sp.v) + Math.abs(sp.t - sp.x) < 1e-4 && sp.t === 1) { sp.on = false; line.style.transform = ""; } else requestAnimationFrame(springLoop); };
  const kick = () => { if (!sp.on) { sp.on = true; requestAnimationFrame(springLoop); } };
  // letters that fall out of the line once it is struck
  const drop = () => { const fall = chars.map((c, i) => ({ c, x: 0, y: 0, r: 0, vx: (i - 1.5) * 60 + (Math.random() - 0.5) * 80, vy: -260 - Math.random() * 200, vr: (Math.random() - 0.5) * 720 }));
    return tween(1.5, (k) => { for (const f of fall) { f.vy += 2200 * 0.016; f.x += f.vx * 0.016; f.y += f.vy * 0.016; f.r += f.vr * 0.016; f.c.style.transform = `translate(${f.x}px, ${f.y}px) rotate(${f.r}deg)`; f.c.style.opacity = 1 - clamp((k - 0.55) / 0.45); } }); };
  const reset = () => { chars.forEach((c) => { c.style.transform = ""; c.style.opacity = 1; }); old.classList.remove("gone"); strike(0); reveal(0); };

  const film = async () => {
    const [zach, copy, design, motion, you] = cs;
    reset(); layer.classList.add("on");
    // 1. the crew arrives
    await Promise.all([move(zach, at(old, -0.05, -0.15), 1.2), move(copy, at(line, 0.2, 1.7), 1.3), move(design, at(mark, 1.05, 0.15), 1.4), move(motion, at(line, 1.15, 0.2), 1.5)]);
    if (!alive) return;
    // 2. zach drags a selection round "skip."
    const [sx, sy] = at(old, -0.04, -0.12), [ex, ey] = at(old, 1.04, 1.1); click(zach); sel.classList.add("on");
    await tween(0.7, (k) => { const e = ease(k), x = sx + (ex - sx) * e, y = sy + (ey - sy) * e; zach.x = x; zach.y = y; draw(zach);
      Object.assign(sel.style, { left: `${sx}px`, top: `${sy}px`, width: `${Math.max(2, x - sx)}px`, height: `${Math.max(2, y - sy)}px` }); });
    await wait(0.25); if (!alive) return;
    // 3. copy strikes it; the letters drop out; the new word pours in
    await move(copy, at(old, -0.05, 0.6), 0.7); click(copy);
    const [, cy] = at(old, 0, 0.6); const [cx1] = at(old, 1.05, 0.6);
    await tween(0.45, (k) => { const e = ease(k); strike(e); copy.x += (cx1 - copy.x) * 0.25; copy.y = cy; draw(copy); });
    sound?.swoosh(0.25, 1800, 3200, 0.08); sel.classList.remove("on"); move(zach, at(heroWord(), -0.12, 0.2), 0.9);
    await wait(0.15); old.classList.add("gone"); drop();
    await wait(0.35);
    await tween(0.75, (k) => { reveal(ease(k)); if (Math.random() < 0.3) sound?.blip(700 + Math.random() * 200, 0.02); const [nx, ny] = at(neu, ease(k), 1.05); copy.x = nx; copy.y = ny; draw(copy); });
    if (!alive) return;
    // 4. design tries every finish on the logo
    const tap = at(mark, 0.72, 0.3); await move(design, tap, 0.8); click(design);
    const h = H(); pal.style.left = `${tap[0] + 34}px`; pal.style.top = `${tap[1] + 40}px`; pal.classList.add("on"); sound?.blip(520, 0.04);
    await wait(0.45);
    for (const f of FIN) {
      if (!alive) return; const o = orbs.find((x) => x.dataset.fin === f);
      await move(design, at(o, 0.5, 0.55), 0.55, 0.3); click(design); o.classList.add("pick"); setTimeout(() => o.classList.remove("pick"), 300);
      swapLogo(f, tap[0] + h.left, tap[1] + h.top); await wait(1.35);
    }
    pal.classList.remove("on"); move(design, [design.x + 120, design.y - 60], 0.8);
    // 5. motion stretches the line and lets go
    const [lx, ly] = at(line, 1.0, 0.55); await move(motion, [lx, ly], 0.7); click(motion); sp.t = 1; kick();
    const w = line.getBoundingClientRect().width;
    await tween(0.5, (k) => { sp.t = 1 + ease(k) * 0.12; motion.x = lx + w * 0.12 * ease(k); draw(motion); });
    sp.t = 1; kick(); sound?.pop(0.8);
    // 6. you arrive
    placeYours(); const [yx, yy] = at(yours, 0.6, 0.4);
    await move(you, [yx - 30, yy - 50], 1.1); yours.classList.add("on"); yours.tabIndex = 0; sound?.blip(880, 0.05);
    await move(you, [yx, yy], 0.5, 0.2);
    await wait(1.6);
    await Promise.all(cs.map((c, i) => move(c, [i % 2 ? innerWidth + 160 : -200, c.y + 80], 1.1)));
  };
  (async () => { await wait(0.8); do { await film(); if (touch) break; await wait(8); } while (alive); if (alive) finish(); })();
  return {
    resize: () => yours.classList.contains("on") && placeYours(),
    step(hp) {                                     // scrolling away fades the crew, then retires it
      const o = Math.max(0, 1 - hp * 3); if (Math.abs(o - shown) > 0.01) { layer.style.opacity = o; shown = o; }
      if (hp > 0.6 && alive) { alive = false; finish(); layer.remove(); }
    },
  };
}
