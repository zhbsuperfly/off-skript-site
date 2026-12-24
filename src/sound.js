// Sound: off until the visitor asks for it. Tiny synthesized blips, pops and swooshes; no files.
const $ = (s) => document.querySelector(s);
export const Sound = {
  ctx: null, on: false, last: 0,
  toggle() {
    this.on = !this.on;
    if (this.on && !this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (this.ctx && this.on) this.ctx.resume();
    document.body.classList.toggle("sound-on", this.on);
    $(".sound").setAttribute("aria-pressed", this.on);
    $(".sound-label").textContent = this.on ? "sound on" : "sound off";
    if (this.on) this.blip(660, 0.07);
  },
  env(g, t, a, d, v) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); },
  blip(f = 520, v = 0.05) {
    if (!this.on) return; const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.6, t + 0.09);
    this.env(g, t, 0.005, 0.16, v); o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.2);
  },
  pop(size = 1) {
    if (!this.on) return; const now = performance.now(); if (now - this.last < 45) return; this.last = now;
    const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain(), f = 160 + 240 / size;
    o.type = "sine"; o.frequency.setValueAtTime(f * 1.8, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.06);
    this.env(g, t, 0.002, 0.12, 0.06); o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.15);
  },
  swoosh(dur = 0.6, from = 300, to = 2400, v = 0.12) {
    if (!this.on) return; const c = this.ctx, t = c.currentTime, n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    f.type = "bandpass"; f.Q.value = 1.2; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.value = v; s.buffer = b; s.connect(f).connect(g).connect(c.destination); s.start(t);
  },
};
