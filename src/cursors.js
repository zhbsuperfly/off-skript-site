// The hero's design agent: one cursor that works on the page, where every click changes something.
//   1. it taps the os mark, a glass palette opens, and it soaks the mark into glass. The page waits for this one.
//   2. it pulls a coral strike through "skip.", the letters drop out, and "rewatch." pours in
//   3. it comes back for one more finish (coral), then leaves
// While the hero stays on screen it drops by now and then to try the next finish. Visitors can click the mark
// too. It plays once on touch screens and stops for good once the visitor scrolls away.
// The line is draft copy (not approved); it lives in index.html.
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ORDER = ["milk", "glass", "coral"];

export function cursors({ hero, reduce, touch, sound, strike, swapLogo, fin, onFirst }) {
  const $ = (s) => hero.querySelector(s);
  const layer = $(".crew"), pal = $(".crew-pal"), orbs = [...pal.children], ring = $(".crew-ring");
  const c = { el: $(".crew-c"), x: innerWidth + 90, y: innerHeight * 0.3, rot: 0 }, arrow = c.el.querySelector(".crew-arrow"), tag = c.el.querySelector(".crew-tag");
  const old = $(".hl-old"), neu = $(".hl-new"), mark = $(".hero-mark");
  old.innerHTML = [...old.textContent].map((ch) => `<span class="ch">${ch}</span>`).join("");
  const chars = [...old.querySelectorAll(".ch")];
  const reveal = (k) => (neu.style.clipPath = `inset(-60% ${((1 - k) * 100).toFixed(1)}% -60% -30%)`);
  let first = false; const freed = () => { if (!first) { first = true; onFirst?.(); } };
  const finish = () => { chars.forEach((ch) => (ch.style.opacity = 0)); old.classList.add("gone"); strike(1); reveal(1); freed(); };
  if (reduce) { finish(); return { step() {}, resize() {} }; }

  // the cursor leans into its direction of travel and its tag stays on screen
  const draw = () => {
    c.el.style.transform = `translate(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px)`; arrow.style.rotate = `${c.rot.toFixed(2)}deg`;
    const f = c.x + (c.tw ||= tag.offsetWidth || 120) + 40 > innerWidth; if (f !== c.f) c.el.classList.toggle("flip", (c.f = f));
  };
  draw();
  const H = () => hero.getBoundingClientRect();
  const at = (el, fx = 0.5, fy = 0.5) => { const r = el.getBoundingClientRect(), h = H(); return [r.left - h.left + r.width * fx, r.top - h.top + r.height * fy]; };
  let alive = true, shown = 1, hp = 0;
  const tween = (dur, fn) => new Promise((res) => { const t0 = performance.now(); const f = (now) => { const k = clamp((now - t0) / (dur * 1000)); fn(k); if (alive && k < 1) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
  const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));
  // a gentle arc, a lean that follows the speed, and a small settle on arrival
  const move = ([x, y], dur = 0.9, arc = 1) => { const x0 = c.x, y0 = c.y, bend = (Math.random() < 0.5 ? -1 : 1) * (30 + Math.random() * 40) * arc; let px = x0;
    return tween(dur, (k) => { const e = ease(k), s = Math.sin(Math.PI * e) * bend; c.x = x0 + (x - x0) * e + s * 0.3; c.y = y0 + (y - y0) * e + s;
      c.rot += (clamp((c.x - px) * 0.9, -9, 9) - c.rot) * 0.25; px = c.x; draw(); }).then(() => tween(0.25, () => { c.rot *= 0.7; draw(); })); };
  const press = (on) => c.el.classList.toggle("tap", on);
  // a tap: the arrow squishes and a glass ripple spreads from the point
  const tap = ([x, y]) => { press(true); setTimeout(() => press(false), 170); sound?.pop(1.4);
    ring.style.left = `${x}px`; ring.style.top = `${y}px`; ring.classList.remove("go"); void ring.offsetWidth; ring.classList.add("go"); };
  // the palette opens by the tap; the agent hovers the finish, picks it, and the mark soaks from where it was tapped
  const pick = async (f, t) => {
    const h = H(); pal.style.left = `${t[0] + 26}px`; pal.style.top = `${t[1] + 30}px`;
    orbs.forEach((o) => o.classList.toggle("cur", o.dataset.fin === fin())); pal.classList.add("on"); sound?.blip(520, 0.04);
    await wait(0.5); const o = orbs.find((x) => x.dataset.fin === f);
    await move(at(o, 0.5, 0.55), 0.5, 0.25); o.classList.add("hov"); await wait(0.18);
    tap(at(o, 0.5, 0.55)); o.classList.remove("hov"); o.classList.add("pick"); setTimeout(() => o.classList.remove("pick"), 320);
    const soak = swapLogo(f, t[0] + h.left, t[1] + h.top);
    setTimeout(() => pal.classList.remove("on"), 380);
    return soak;
  };
  // letters that fall out of the line once it is struck
  const drop = () => { const fall = chars.map((ch, i) => ({ ch, x: 0, y: 0, r: 0, vx: (i - 1.5) * 50 + (Math.random() - 0.5) * 60, vy: -220 - Math.random() * 160, vr: (Math.random() - 0.5) * 600 }));
    return tween(1.4, (k) => { for (const q of fall) { q.vy += 2200 * 0.016; q.x += q.vx * 0.016; q.y += q.vy * 0.016; q.r += q.vr * 0.016; q.ch.style.transform = `translate(${q.x}px, ${q.y}px) rotate(${q.r}deg)`; q.ch.style.opacity = 1 - clamp((k - 0.5) / 0.5); } }); };
  const leave = () => move([innerWidth + 120, c.y - 50], 1.0);

  const film = async () => {
    layer.classList.add("on");
    // 1. the mark, into glass (the page can scroll once the soak is well under way)
    const t1 = at(mark, 0.7, 0.34); await move(t1, 1.0); await wait(0.1); tap(t1);
    const soak = pick("glass", t1); await wait(0.75); freed(); await soak; if (!alive) return;
    // 2. the line: a coral strike pulled through "skip.", the letters drop, "rewatch." pours in
    const [sx, sy] = at(old, -0.06, 0.58), [ex] = at(old, 1.06, 0.58);
    await move([sx, sy], 0.85); press(true); await wait(0.08);
    await tween(0.55, (k) => { const e = ease(k); strike(e); c.x = sx + (ex - sx) * e; c.y = sy - Math.sin(e * Math.PI) * 3; c.rot = -4 * Math.sin(e * Math.PI); draw(); });
    press(false); sound?.swoosh(0.25, 1800, 3200, 0.08);
    await wait(0.12); old.classList.add("gone"); drop(); await wait(0.3);
    const [, ny] = at(neu, 0, 1.0);
    await tween(0.8, (k) => { const e = ease(k); reveal(e); if (Math.random() < 0.25) sound?.blip(700 + Math.random() * 200, 0.02); c.x = at(neu, e, 0)[0] + 4; c.y = ny + 6; draw(); });
    await wait(0.7); if (!alive) return;
    // 3. one more finish, then it goes
    const t2 = at(mark, 0.36, 0.62); await move(t2, 0.9); await wait(0.1); tap(t2); await pick("coral", t2);
    await wait(0.4); await leave();
  };
  // later visits: drop in, try the next finish, go
  const visit = async () => { const t = at(mark, 0.3 + Math.random() * 0.4, 0.3 + Math.random() * 0.35); await move(t, 1.0); await wait(0.1); tap(t);
    await pick(ORDER[(ORDER.indexOf(fin()) + 1) % 3], t); await wait(0.3); await leave(); };
  (async () => { await wait(0.3); await film(); freed(); if (touch) return;
    while (alive) { await wait(9); if (alive && hp < 0.05) await visit(); } })();
  return {
    resize() {},
    step(p) {                                      // scrolling away fades the agent, then retires it
      hp = p; const o = Math.max(0, 1 - p * 3); if (Math.abs(o - shown) > 0.01) { layer.style.opacity = o; shown = o; }
      if (p > 0.6 && alive) { alive = false; finish(); layer.remove(); }
    },
  };
}
