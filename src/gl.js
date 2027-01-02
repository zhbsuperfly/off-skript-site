// off skript WebGL layer. One fixed canvas, an orthographic camera in CSS pixels, and quads that copy the rects of
// DOM elements every frame (the DOM is the layout, WebGL is the mirror). Pieces:
//   Fluid    a low-res velocity field painted by the pointer (advected, decaying): bends the marks and cards,
//            and shows as a faint iridescent trail on dark sections.
//   Mark     a logo PNG lit live: normals come from its blurred alpha, so a moving specular and an iridescent rim
//            ride over the rendered finish (milk / coral / glass) and it tilts toward the pointer.
//   Card     a work thumbnail: liquid gradient + mark with depth parallax, spring zoom, focus pull, chromatic jolt,
//            scroll ripple and a rounded, wobbling edge; it can grow to fill the screen for the case study.
import * as THREE from "three";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const expoOut = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const cubicInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// a damped spring: smooth chase with a soft, short settle
class Spring {
  constructor(v = 0, k = 60, d = 12) { this.x = v; this.v = 0; this.k = k; this.d = d; this.t = v; }
  step(dt) { this.v += (this.t - this.x) * this.k * dt; this.v *= Math.exp(-this.d * dt); this.x += this.v * dt; return this.x; }
}

const VERT = /* glsl */ `
  varying vec2 vUv; varying vec2 vScreen;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    vScreen = gl_Position.xy / gl_Position.w * 0.5 + 0.5;
  }`;

const NOISE = /* glsl */ `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = p * 2.03 + 17.1; a *= 0.5; } return s; }
  vec3 irid(float t) { return 0.5 + 0.5 * cos(6.2831 * (t + vec3(0.0, 0.33, 0.67))); }
`;

// normals from the alpha channel: a weighted ring of taps acts as a blurred gradient (a soft "inflated" dome)
const ALPHA_NORMAL = /* glsl */ `
  vec3 alphaNormal(sampler2D tex, vec2 uv, vec2 texel, float k) {
    vec2 g = vec2(0.0);
    for (int i = 0; i < 12; i++) {
      float a = float(i) * 0.5236;
      vec2 dir = vec2(cos(a), sin(a));
      g += texture2D(tex, uv + dir * texel * 7.0).a * dir * 0.6;
      g += texture2D(tex, uv + dir * texel * 16.0).a * dir * 0.4;
    }
    return normalize(vec3(-g * k, 1.0));
  }
`;

export class GL {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "high-performance" });
    this.renderer.setClearColor(0x000000, 0);
    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(0, 1, 0, -1, -2000, 2000);
    this.loader = new THREE.TextureLoader();
    this.textures = {};
    this.marks = [];
    this.cards = [];
    this.time = 0;
    this.mouse = { x: -1e4, y: -1e4, px: -1e4, py: -1e4, on: 0 };
    this.light = new THREE.Vector2(0.3, 0.4);
    this.dark = 1;
    this.selected = -1;
    this.selP = 0;
    this.selAnim = null;
    this.dprMax = Math.min(window.devicePixelRatio || 1, 1.75);
    this.dpr = this.dprMax;
    this.frameAvg = 16;
    this.fixed = false;                  // the film's render mode: hold the resolution, no adapting to frame time
    this._initFluid();
    this._initTrail();
    this.resize();
    for (const rt of [this.fluidA, this.fluidB]) { this.renderer.setRenderTarget(rt); this.renderer.clear(); }
    this.renderer.setRenderTarget(null);
  }

  /* ---------------------------------------------------------------- assets */
  load(urls, onProgress) {
    let done = 0;
    return Promise.all(urls.map((u) => new Promise((res) => {
      this.loader.load(u, (t) => {
        t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
        this.textures[u] = t; done++; onProgress?.(done / urls.length); res(t);
      }, undefined, () => { done++; onProgress?.(done / urls.length); res(null); });
    })));
  }
  warm() { this.renderer.compile(this.scene, this.camera); this.renderer.render(this.scene, this.camera); }

  /* ---------------------------------------------------------------- fluid (pointer velocity field) */
  _initFluid() {
    const opts = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.fluidA = new THREE.WebGLRenderTarget(160, 160, opts);
    this.fluidB = new THREE.WebGLRenderTarget(160, 160, opts);
    this.fluidMat = new THREE.ShaderMaterial({
      uniforms: { uPrev: { value: null }, uMouse: { value: new THREE.Vector2(-1, -1) }, uVel: { value: new THREE.Vector2() }, uAspect: { value: 1 }, uOn: { value: 0 }, uDecay: { value: 0.955 } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D uPrev; uniform vec2 uMouse, uVel; uniform float uAspect, uOn, uDecay; varying vec2 vUv;
        void main() {
          vec2 v = texture2D(uPrev, vUv).xy;
          vec2 adv = texture2D(uPrev, vUv - v * 0.012).xy * uDecay;            // carried along its own flow, fading
          vec2 d = vUv - uMouse; d.x *= uAspect;
          float g = exp(-dot(d, d) / 0.0016);                                // a soft round brush
          adv += uVel * g * uOn;
          gl_FragColor = vec4(clamp(adv, -1.0, 1.0), 0.0, 1.0);
        }`,
      depthTest: false, depthWrite: false,
    });
    this.fluidScene = new THREE.Scene();
    this.fluidCam = new THREE.Camera();
    this.fluidScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.fluidMat));
  }
  _stepFluid(dt) {
    const m = this.mouse, u = this.fluidMat.uniforms;
    const dx = m.x - m.px, dy = m.y - m.py;
    m.px = m.x; m.py = m.y;
    u.uPrev.value = this.fluidA.texture;
    u.uMouse.value.set(m.x / this.w, 1 - m.y / this.h);
    const s = 1 / Math.max(dt * 60, 0.5);
    u.uVel.value.set(clamp(dx * 0.02 * s, -1, 1), clamp(-dy * 0.02 * s, -1, 1));
    u.uOn.value = m.on && Math.abs(dx) + Math.abs(dy) < 300 ? 1 : 0;
    u.uAspect.value = this.w / this.h;
    u.uDecay.value = Math.pow(0.955, dt * 60);
    this.renderer.setRenderTarget(this.fluidB);
    this.renderer.render(this.fluidScene, this.fluidCam);
    this.renderer.setRenderTarget(null);
    [this.fluidA, this.fluidB] = [this.fluidB, this.fluidA];
  }

  /* ---------------------------------------------------------------- trail (visible on dark sections) */
  _initTrail() {
    this.trailMat = new THREE.ShaderMaterial({
      uniforms: { uFluid: { value: null }, uDark: { value: 1 }, uTime: { value: 0 } },
      vertexShader: VERT,
      fragmentShader: /* glsl */ `
        ${NOISE}
        uniform sampler2D uFluid; uniform float uDark, uTime; varying vec2 vUv; varying vec2 vScreen;
        void main() {
          vec2 v = texture2D(uFluid, vScreen).xy;
          float m = smoothstep(0.02, 0.5, length(v));
          vec3 c = mix(vec3(1.0, 0.42, 0.36), irid(atan(v.y, v.x) * 0.16 + uTime * 0.05), 0.45);
          float a = m * 0.32 * uDark;
          gl_FragColor = vec4(c * a, a);
        }`,
      transparent: true, depthTest: false, depthWrite: false, premultipliedAlpha: true,
    });
    this.trail = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.trailMat);
    this.trail.renderOrder = -10;
    this.scene.add(this.trail);
  }

  /* ---------------------------------------------------------------- marks */
  addMark(el) {
    const tex = this.textures[el.dataset.src];
    if (!tex) return;
    const finish = { milk: 0, coral: 1, glass: 2 }[el.dataset.finish] ?? 0;
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        map: { value: tex }, uFluid: { value: null }, uTexel: { value: new THREE.Vector2(1 / tex.image.width, 1 / tex.image.height) },
        uTime: { value: 0 }, uLight: { value: new THREE.Vector2() }, uFinish: { value: finish }, uOpacity: { value: 1 }, uLift: { value: 0 },
        map2: { value: tex }, uTexel2: { value: new THREE.Vector2(1 / tex.image.width, 1 / tex.image.height) }, uFinish2: { value: finish },
        uSwap: { value: 0 }, uOrigin: { value: new THREE.Vector2(0.5, 0.5) }, uAsp: { value: 1 },
      },
      vertexShader: VERT,
      fragmentShader: /* glsl */ `
        ${NOISE}
        ${ALPHA_NORMAL}
        uniform sampler2D map, uFluid, map2; uniform vec2 uTexel, uLight, uTexel2, uOrigin; uniform float uTime, uFinish, uOpacity, uLift, uFinish2, uSwap, uAsp;
        varying vec2 vUv; varying vec2 vScreen;
        vec4 shade(float f, vec3 col, float a, float spec, float rim, vec3 ir) {
          if (f < 0.5) col += spec * 0.5 + rim * ir * 0.05;                         // milk: a sliding gloss
          else if (f < 1.5) col += spec * 0.55 + ir * rim * 0.28;                   // coral glass: gloss + iridescent rim
          else { col += spec * 0.75 + ir * rim * 0.4; a = clamp(a + spec * 0.5 + rim * 0.15 * a, 0.0, 1.0); }   // clear glass
          return vec4(col, a);
        }
        void main() {
          vec2 fl = texture2D(uFluid, vScreen).xy;
          vec2 uv = vUv + fl * 0.05 + vec2(sin(vUv.y * 9.0 + uTime * 1.3), cos(vUv.x * 7.0 + uTime * 1.1)) * 0.0022;
          // a finish change soaks outward from where it was clicked, with a wet, bright front
          float m = 0.0, wet = 0.0;
          if (uSwap > 0.0) {
            float d = length((vUv - uOrigin) * vec2(uAsp, 1.0)) + (fbm(vUv * 5.0 + uTime * 0.4) - 0.5) * 0.22, R = uSwap * 2.0 - 0.06;
            m = 1.0 - smoothstep(R - 0.05, R, d);
            wet = exp(-pow((d - R) / 0.05, 2.0)) * (1.0 - uSwap);
            uv += normalize(vUv - uOrigin + 1e-4) * wet * 0.014;
          }
          vec4 A = texture2D(map, uv), B = texture2D(map2, uv);
          vec4 base = mix(A, B, m);
          if (base.a < 0.003) discard;
          vec3 n = alphaNormal(map, uv, uTexel, 2.6);
          if (m > 0.0) n = normalize(mix(n, alphaNormal(map2, uv, uTexel2, 2.6), m));
          vec3 L = normalize(vec3(uLight * 1.1, 0.75));
          vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
          float spec = pow(max(dot(n, H), 0.0), 90.0);
          float rim = pow(1.0 - n.z, 1.5);
          vec3 ir = irid(rim * 1.6 + dot(n.xy, uLight) * 0.5 + uTime * 0.06);
          vec4 c = shade(uFinish, A.rgb, A.a, spec, rim, ir);
          if (m > 0.0) c = mix(c, shade(uFinish2, B.rgb, B.a, spec, rim, ir), m);
          vec3 col = c.rgb + wet * (0.45 + ir * 0.4); float a = clamp(c.a + wet * 0.5 * max(A.a, B.a), 0.0, 1.0);
          col += uLift * 0.06;
          a *= uOpacity;
          gl_FragColor = vec4(col * a, a);
        }`,
      transparent: true, depthTest: false, depthWrite: false, premultipliedAlpha: true,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    mesh.renderOrder = 5;
    this.scene.add(mesh);
    this.marks.push({ el, mesh, mat, swap: null, tiltX: new Spring(0, 30, 9), tiltY: new Spring(0, 30, 9), lift: new Spring(0, 40, 10) });
  }

  // change a mark's finish (milk / glass / coral): the new one soaks out from (x, y) on screen
  swapMark(el, src, finish, x, y, dur = 1.25) {
    const m = this.marks.find((k) => k.el === el), tex = this.textures[src];
    if (!m || !tex) return Promise.resolve(false);
    if (m.swap) { const u0 = m.mat.uniforms; u0.map.value = u0.map2.value; u0.uTexel.value.copy(u0.uTexel2.value); u0.uFinish.value = u0.uFinish2.value; m.swap.res(); }
    const u = m.mat.uniforms, r = el.getBoundingClientRect();
    u.map2.value = tex; u.uTexel2.value.set(1 / tex.image.width, 1 / tex.image.height); u.uFinish2.value = { milk: 0, coral: 1, glass: 2 }[finish] ?? 0;
    u.uOrigin.value.set(clamp((x - r.left) / r.width), clamp(1 - (y - r.top) / r.height));
    return new Promise((res) => (m.swap = { t: 0, dur, res: () => res(true) }));
  }

  /* ---------------------------------------------------------------- work cards */
  addCard(el, data, index) {
    const tex = this.textures[data.mark];
    if (!tex) return;
    const c = (h) => new THREE.Color(h);
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uMark: { value: tex }, uMarkAspect: { value: tex.image.width / tex.image.height }, uTexel: { value: new THREE.Vector2(1 / tex.image.width, 1 / tex.image.height) },
        uBgA: { value: c(data.bg[0]) }, uBgB: { value: c(data.bg[1]) }, uBgC: { value: c(data.bg[2]) },
        uTime: { value: 0 }, uHover: { value: 0 }, uZoom: { value: 0 }, uFocus: { value: new THREE.Vector2(0.5, 0.5) },
        uRipple: { value: 0 }, uShift: { value: 0 }, uSize: { value: new THREE.Vector2(1, 1) }, uRadius: { value: 40 },
        uOpacity: { value: 0 }, uSeed: { value: index * 3.7 + 1.0 }, uFluid: { value: null }, uFull: { value: 0 },
      },
      vertexShader: VERT,
      fragmentShader: /* glsl */ `
        ${NOISE}
        uniform sampler2D uMark, uFluid; uniform vec2 uTexel, uFocus, uSize; uniform vec3 uBgA, uBgB, uBgC;
        uniform float uMarkAspect, uTime, uHover, uZoom, uRipple, uShift, uRadius, uOpacity, uSeed, uFull;
        varying vec2 vUv; varying vec2 vScreen;
        float sdRound(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
        vec4 markAt(vec2 uv, float scale, vec2 off) {
          float wv = scale;                                       // mark width as a share of the card width
          float hv = scale * (uSize.x / uSize.y) / uMarkAspect;   // its height as a share of the card height
          vec2 m = vec2((uv.x - 0.5 + off.x) / wv + 0.5, (uv.y - 0.5 + off.y) / hv + 0.5);
          if (m.x < 0.0 || m.x > 1.0 || m.y < 0.0 || m.y > 1.0) return vec4(0.0);
          return texture2D(uMark, m);
        }
        void main() {
          // rounded mask whose edge moves like liquid with the scroll ripple (it never gets a corner)
          vec2 px = vUv * uSize;
          float wob = sin(vUv.x * 11.0 + uTime * 3.0) * cos(vUv.y * 9.0 - uTime * 2.3) * uRipple * 26.0;
          float d = sdRound(px - uSize * 0.5, uSize * 0.5 - 1.0, uRadius) + wob;
          float mask = 1.0 - smoothstep(-1.2, 1.2, d);
          if (mask <= 0.0) discard;

          vec2 uv = vUv;
          uv += vec2(sin(uv.y * 10.0 + uTime * 5.0), cos(uv.x * 8.0 + uTime * 4.2)) * uRipple * 0.025;
          uv += texture2D(uFluid, vScreen).xy * 0.035;
          uv = (uv - 0.5) / (1.0 + uZoom * 0.13 + uFull * 0.06) + 0.5;
          vec2 f = (uFocus - 0.5) * uHover;

          // far layer: a slow liquid gradient
          vec2 bu = uv * vec2(uSize.x / uSize.y, 1.0) + f * 0.05;
          float n = fbm(bu * 1.8 + vec2(uTime * 0.05, -uTime * 0.04) + uSeed);
          float n2 = fbm(bu * 2.6 + n * 1.7 + uSeed * 1.9 - uTime * 0.03);
          vec3 bg = mix(uBgA, uBgB, smoothstep(0.25, 0.8, n2));
          bg = mix(bg, uBgC, smoothstep(0.58, 0.95, n) * 0.7);

          // near layer: the mark, moving against the far layer (depth parallax), with a soft shadow
          vec2 off = -f * 0.07;
          float scale = 0.5;
          float sh = 0.0;
          for (int i = 0; i < 6; i++) { float a = float(i) * 1.047; sh += markAt(uv + vec2(cos(a), sin(a)) * 0.012 + vec2(0.0, 0.035), scale, off).a; }
          bg *= 1.0 - sh / 6.0 * 0.28;

          // focus pull: the area the pointer looks at brightens, the rest settles back
          float foc = 1.0 - smoothstep(0.0, 0.75, length((uv - uFocus) * vec2(uSize.x / uSize.y, 1.0)));
          bg *= mix(1.0, 0.86 + 0.24 * foc, uHover);

          vec4 mk = markAt(uv, scale, off);
          float r = markAt(uv + vec2(uShift, 0.0), scale, off).r;
          float b = markAt(uv - vec2(uShift, 0.0), scale, off).b;
          vec3 mc = vec3(r, mk.g, b);
          vec3 col = mix(bg, mc, mk.a);
          col += irid(uv.x * 0.6 + uTime * 0.05) * abs(uShift) * 6.0 * mk.a;
          col *= 1.0 - 0.18 * pow(length(vUv - 0.5) * 1.3, 2.0);   // soft vignette

          float a = mask * uOpacity;
          gl_FragColor = vec4(col * a, a);
        }`,
      transparent: true, depthTest: false, depthWrite: false, premultipliedAlpha: true,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    mesh.renderOrder = 3;
    this.scene.add(mesh);
    const media = el.querySelector(".project-media");
    const card = {
      el, media, mesh, mat, index, show: -1, hover: 0, hoverT: 0,
      zoom: new Spring(0, 55, 10), fx: new Spring(0.5, 22, 8), fy: new Spring(0.5, 22, 8), shift: 0,
    };
    media.addEventListener("pointerenter", () => { if (this.selected < 0) { card.hoverT = 1; card.shift = (Math.random() < 0.5 ? -1 : 1) * 0.012; } });
    media.addEventListener("pointerleave", () => { card.hoverT = 0; });
    this.cards.push(card);
  }

  /* ---------------------------------------------------------------- card -> full screen */
  open(index, dur = 1.25) { this.selected = index; return this._animSel(1, dur); }
  close(dur = 1.0) { return this._animSel(0, dur).then(() => { this.selected = -1; }); }
  _animSel(to, dur) {
    return new Promise((res) => { this.selAnim = { from: this.selP, to, t: 0, dur, res }; });
  }

  /* ---------------------------------------------------------------- frame */
  resize() {
    this.w = window.innerWidth; this.h = window.innerHeight;
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(this.w, this.h, false);
    Object.assign(this.camera, { left: 0, right: this.w, top: 0, bottom: -this.h });
    this.camera.updateProjectionMatrix();
    this.trail.scale.set(this.w, this.h, 1);
    this.trail.position.set(this.w / 2, -this.h / 2, -100);
  }
  setMouse(x, y, on) { const m = this.mouse; if (m.px < -1e3) { m.px = x; m.py = y; } m.x = x; m.y = y; m.on = on; }

  _place(mesh, r, extraX = 0, rot = 0) {
    mesh.scale.set(r.width, r.height, 1);
    mesh.position.set(r.left + r.width / 2 + extraX, -(r.top + r.height / 2), 0);
    mesh.rotation.z = rot;
  }

  update(dt, { scrollVel = 0, dark = 1, light = null } = {}) {
    this.time += dt;
    const t = this.time, W = this.w, H = this.h;
    // adaptive resolution: step down when frames run long, step back up when there's room
    this.frameAvg = mix(this.frameAvg, dt * 1000, 0.05);
    if (this.fixed) {}
    else if (this.frameAvg > 24 && this.dpr > 1) { this.dpr = Math.max(1, this.dpr - 0.25); this.resize(); this.frameAvg = 16; }
    else if (this.frameAvg < 13 && this.dpr < this.dprMax) { this.dpr = Math.min(this.dprMax, this.dpr + 0.25); this.resize(); this.frameAvg = 16; }

    this._stepFluid(dt);
    const fluid = this.fluidA.texture;

    // selection animation
    if (this.selAnim) {
      const a = this.selAnim; a.t += dt;
      const k = clamp(a.t / a.dur);
      this.selP = mix(a.from, a.to, cubicInOut(k));
      if (k >= 1) { this.selAnim = null; a.res(); }
    }
    const others = 1 - this.selP;

    this.dark = mix(this.dark, dark, 0.06);
    this.trailMat.uniforms.uFluid.value = fluid;
    this.trailMat.uniforms.uDark.value = this.dark * others;
    this.trailMat.uniforms.uTime.value = t;

    // the same window as src/material.js: up and to the left, leaning a little with the pointer
    if (light) this.light.set(-0.42 + light.x * 0.35, 0.55 + light.y * 0.25);

    for (const m of this.marks) {
      const r = m.el.getBoundingClientRect();
      const vis = r.bottom > -60 && r.top < H + 60 && r.width > 2;
      m.mesh.visible = vis && others > 0.01;
      if (!vis) continue;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const near = clamp(1 - Math.hypot(this.mouse.x - cx, this.mouse.y - cy) / (Math.max(r.width, r.height) * 1.2));
      m.tiltY.t = this.mouse.on ? clamp((this.mouse.x - cx) / W, -0.5, 0.5) * 0.5 : Math.sin(t * 0.5) * 0.08;
      m.tiltX.t = this.mouse.on ? clamp((this.mouse.y - cy) / H, -0.5, 0.5) * 0.4 : Math.cos(t * 0.4) * 0.06;
      m.lift.t = near;
      m.tiltX.step(dt); m.tiltY.step(dt); m.lift.step(dt);
      this._place(m.mesh, r);
      m.mesh.rotation.y = m.tiltY.x;
      m.mesh.rotation.x = m.tiltX.x;
      m.mesh.position.y += Math.sin(t * 0.9 + r.left * 0.01) * 4;
      const u = m.mat.uniforms;
      u.uFluid.value = fluid; u.uTime.value = t; u.uLight.value.copy(this.light); u.uOpacity.value = others; u.uLift.value = m.lift.x;
      u.uAsp.value = r.width / r.height;
      if (m.swap) {
        const w = m.swap; w.t += dt; const k = clamp(w.t / w.dur); u.uSwap.value = k * k * (3 - 2 * k);
        if (k >= 1) { u.map.value = u.map2.value; u.uTexel.value.copy(u.uTexel2.value); u.uFinish.value = u.uFinish2.value; u.uSwap.value = 0; m.swap = null; w.res(); }
      }
    }

    const ripple = Math.min(0.15, Math.abs(scrollVel) * 0.0055);
    for (const c of this.cards) {
      const r = c.media.getBoundingClientRect();
      const isSel = c.index === this.selected;
      const vis = (r.bottom > -100 && r.top < H + 100) || isSel;
      c.mesh.visible = vis;
      if (!vis) continue;
      if (c.show < 0 && r.top < H * 0.92) c.show = 0;
      if (c.show >= 0) c.show += dt;
      const C = expoOut(clamp(c.show / 2));
      const show = expoOut(clamp(c.show / 1.5));
      const side = (c.index % 2) - 0.5;
      const singleCol = r.width > W * 0.7;
      c.hover = clamp(c.hover + (c.hoverT ? dt : -dt) * 1.4);
      c.zoom.t = c.hoverT ? 1 : 0;
      c.zoom.step(dt);
      if (c.hoverT && this.mouse.on) { c.fx.t = clamp((this.mouse.x - r.left) / r.width); c.fy.t = 1 - clamp((this.mouse.y - r.top) / r.height); }
      else { c.fx.t = 0.5 + Math.cos(t * 0.6 + c.index) * 0.04; c.fy.t = 0.5 + Math.sin(t * 0.5 + c.index) * 0.04; }
      c.fx.step(dt); c.fy.step(dt);
      c.shift *= Math.exp(-7 * dt);

      // rect: the card's own box, or (when selected) eased toward the full screen
      let rect = { left: r.left, top: r.top, width: r.width, height: r.height };
      let radius = singleCol ? 28 : 40;
      let full = 0;
      if (isSel) {
        const p = this.selP;
        rect = { left: mix(r.left, 0, p), top: mix(r.top, 0, p), width: mix(r.width, W, p), height: mix(r.height, H, p) };
        radius = mix(radius, 0, p);
        full = p;
      }
      const ex = singleCol ? 0 : (1 - C) * side * -W * 0.1;
      const rot = singleCol ? 0 : (1 - C) * side * 0.1;
      this._place(c.mesh, rect, isSel ? ex * (1 - this.selP) : ex, isSel ? rot * (1 - this.selP) : rot);
      c.mesh.renderOrder = isSel ? 20 : 3;
      const u = c.mat.uniforms;
      u.uTime.value = t; u.uFluid.value = fluid; u.uHover.value = c.hover; u.uZoom.value = c.zoom.x;
      u.uFocus.value.set(c.fx.x, c.fy.x); u.uRipple.value = ripple * (1 - full); u.uShift.value = c.shift;
      u.uSize.value.set(rect.width, rect.height); u.uRadius.value = radius; u.uFull.value = full;
      u.uOpacity.value = show * (isSel ? 1 : others);
    }

    this.renderer.render(this.scene, this.camera);
  }
}

export function webglOK() {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; }
}
