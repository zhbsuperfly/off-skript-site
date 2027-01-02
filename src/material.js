// off skript material: one substance, one light. Every object on the page (stickers, pills, slabs, strikes, the
// stream, accent words) is drawn by this one shader, so it sits in the same room as the logo.
//
//   finishes  milk, glass (clear), coral, lime. The base shading of milk and coral is not invented: /mat/caps.webp
//             holds what the logo artwork itself looks like for every surface direction (see tools/README.md).
//   light     a tall window up and to the left, a strip on the right. Its reflection slides a little with the
//             pointer and with where the object sits on screen.
//   how       one hidden WebGL2 canvas renders an object, then the pixels are copied to a small 2D canvas inside that
//             element. The object is therefore a normal part of the page: it stacks, clips and transforms with it.
//             Only visible objects whose light or shape changed are redrawn, inside a per-frame pixel budget.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const MATS = { milk: 0, glass: 1, coral: 2, lime: 3 };
const MAXP = 64;

const VERT = `#version 300 es
in vec2 a; uniform vec4 uQuad; void main(){ gl_Position = vec4(mix(uQuad.xy, uQuad.zw, a), 0., 1.); }`;

const FRAG = /* glsl */ `
precision highp float;
uniform vec2 uSize, uL, uOrg, uVp; uniform float uH, uDpr, uR, uB, uMat, uMat2, uMix, uSeed, uWob, uShadow, uDark, uCalm, uLevel, uTime, uImgAsp, uEm, uSlosh, uPool;
uniform sampler2D uCaps, uTex; uniform vec3 uPts[${MAXP}]; uniform int uN; uniform vec3 uBlob[4]; uniform int uNB; uniform float uBK;
out vec4 o;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p), u = f*f*(3.-2.*f); return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y); }
float fbm(vec2 p){ float s = 0., a = .5; for(int i = 0; i < 4; i++){ s += a*vn(p); p = p*2.03+17.1; a *= .5; } return s; }
vec3 irid(float t){ return .5 + .5*cos(6.2831*(t+vec3(0., .33, .67))); }
// a pool of milk filling a tray: its surface line (px from the top), with a slow swell, and a meniscus up both walls
float surf(float x){ return uPool + sin(x*.019+uTime*1.7)*3.2 + sin(x*.043-uTime*2.5+1.)*1.5 - 11.*exp(-x/16.) - 11.*exp(-(uSize.x-x)/16.); }
vec3 cap(vec2 n, float k){ vec2 q = clamp(n*.46, -.45, .45); return texture(uCaps, vec2((q.x+.5+k)/3., .5-q.y)).rgb; }

// signed distance (negative inside) and local thickness
vec2 field(vec2 p){
#if SHAPE == 0                                   // slab, pill, orb
  vec2 q = p - uSize*.5; q += uWob*vec2(sin(p.y*.011+uSeed*3.), cos(p.x*.009+uSeed*5.));
  vec2 a = abs(q) - uSize*.5 + uR + uWob; return vec2(length(max(a, 0.)) + min(max(a.x, a.y), 0.) - uR, uB);
#elif SHAPE == 1                                 // poured line, with pools
  float d = 1e4, r = uB;
  for(int i = 0; i < uN-1; i++){ vec2 a = uPts[i].xy, pa = p-a, ba = uPts[i+1].xy-a; float h = clamp(dot(pa, ba)/max(dot(ba, ba), 1e-3), 0., 1.), rr = mix(uPts[i].z, uPts[i+1].z, h), e = length(pa-ba*h)-rr; if(e < d){ d = e; r = rr; } }
  for(int i = 0; i < uNB; i++){ float br = uBlob[i].z; if(br < 1.) continue; float e = length(p-uBlob[i].xy)-br, k = uBK, h = clamp(.5+.5*(e-d)/k, 0., 1.); d = mix(e, d, h)-k*h*(1.-h); r = mix(br, r, h); }
  if(uPool > 0.){ float e = surf(p.x)-p.y, k = 26., h = clamp(.5+.5*(e-d)/k, 0., 1.); d = mix(e, d, h)-k*h*(1.-h); r = mix(30., r, h); }
  return vec2(d, r);
#elif SHAPE == 2                                 // lettering, from a baked map
  if(p.x < 0. || p.y < 0. || p.x > uSize.x || p.y > uSize.y) return vec2(99., uB);
  return vec2(-(texture(uTex, p/uSize).b*2.-1.)*.1*uEm, uB);
#else                                            // drop with a living edge
  vec2 q = p-uSize*.5; float t = atan(q.y, q.x), w = uWob*(sin(t*2.+uTime*1.3+uSeed)+.7*sin(t*3.-uTime*.9)+.4*sin(t*5.+uTime*1.7));
  return vec2(length(q)-(uR+w), uB);
#endif
}
float height(vec2 p){ vec2 f = field(p); float t = clamp(-f.x/f.y, 0., 1.); return f.y*sqrt(max(0., 1.-(1.-t)*(1.-t))); }

void main(){
  vec2 fc = gl_FragCoord.xy-uVp; vec2 p = vec2(fc.x, uH-fc.y)/uDpr + uOrg;
  float d = field(p).x, m = 1.-smoothstep(-.7, .7, d);
  // contact shadow: milk and slabs throw a soft grey one, coloured glass throws its own light
  vec4 sh = vec4(0.);
  if(uShadow > 0.){
    vec2 off = vec2(.35, .8)*uShadow; float s = 1.-smoothstep(-uShadow*.9, uShadow*1.15, field(p-off).x), s2 = 1.-smoothstep(-4., uShadow*.45, field(p-off*.3).x);
    bool tint = uMat > 1.5; vec3 tc = uMat > 2.5 ? vec3(.62, .74, .12) : vec3(.86, .22, .17);
    float a = (s*s*.30+s2*.16)*(uDark > .5 && !tint ? 1.5 : 1.)*(uMat > .5 && uMat < 1.5 ? .6 : 1.); a = min(a, .8);
    sh = vec4((tint ? tc*(uDark > .5 ? .6 : .75) : vec3(.05, .045, .05))*a, a);
  }
  if(m <= 0.){ o = sh; return; }

  vec3 n;
#if SHAPE == 2
  vec2 t = texture(uTex, p/uSize).rg*2.-1.; n = vec3(t, sqrt(max(.02, 1.-dot(t, t))));
#else
  float e = 1.; vec2 g = vec2(height(p+vec2(e, 0.))-height(p-vec2(e, 0.)), height(p+vec2(0., e))-height(p-vec2(0., e)))/(2.*e);
  float big = 0.;
  #if SHAPE == 0
  big = smoothstep(150., 320., min(uSize.x, uSize.y));
  #endif
  g += (vec2(vn(p*.007+uSeed), vn(p*.007+uSeed+9.))-.5)*mix(.18, .10, big);          // hand-poured, never machined flat
  #if SHAPE == 1
  float deep = 0.; vec2 gsP = vec2(0.);
  if(uPool > 0.){                                // the open pool: a rolling swell, and rings from where the pour lands
    deep = smoothstep(4., 34., p.y-surf(p.x));
    vec2 land = vec2(uPts[0].x, surf(uPts[0].x)), w0 = vec2(uTime*.10, -uTime*.16);
    #define SWELL(q) ((vn((q)*vec2(.0055, .011)+w0)+vn((q)*vec2(.012, .021)-w0*1.4+7.)*.35)*26. + sin(length(((q)-land)*vec2(1., 1.9))*.06-uTime*3.4)*exp(-length((q)-land)*.009)*3.)
    float s0 = SWELL(p); vec2 gs = vec2(SWELL(p+vec2(3., 0.))-s0, SWELL(p+vec2(0., 3.))-s0)/3.;
    g = g*mix(1., .35, deep) + gs*deep; gsP = gs*deep;          // the open milk is smooth: big slow swells, no hand-poured grain
  }
  #endif
  n = normalize(vec3(-g, 1.)); n.y = -n.y;
#endif
#if SHAPE == 2
  float big = 0.;
#endif
  float l = length(n.xy), rim = 1.-n.z, edge = smoothstep(.35, 1., rim); vec2 dir = n.xy/max(l, 1e-4);
  // the room
  vec2 kd = normalize(vec2(-.62, .785)+uL*.9), sd = normalize(vec2(.70, -.71)-uL*.7);
  float diag = (p.x/uSize.x+p.y/uSize.y)*.5+uL.x*.12-uL.y*.08;
  float tl = mix(1., 1.-smoothstep(.16, .42, diag), big), br = mix(1., smoothstep(.58, .84, diag), big), sh0 = uL.y*.05;
  float pane = smoothstep(.62, .80, dot(dir, kd));
  float key = smoothstep(.32+sh0, .39+sh0, l)*(1.-smoothstep(.62+sh0, .74+sh0, l))*pane*tl*mix(.72, 1., smoothstep(.3, .7, l));
  float soft = smoothstep(.1, .6, l)*(1.-smoothstep(.7, .95, l))*smoothstep(.2, .95, dot(dir, kd))*tl;
  float strip = smoothstep(.72, .79, l)*(1.-smoothstep(.85, .94, l))*smoothstep(.66, .92, dot(dir, sd))*br;
  float n1 = fbm(p*.0062+uSeed*2.), n2 = fbm(p*.010+n1*2.4+uSeed);
  vec3 ir = irid(rim*1.1+dot(n.xy, vec2(.35, .5)+uL*.4)+n1*.5);

  vec4 c1, c2;
  #define MILK(C) { vec3 c = cap(n.xy, 0.); c = pow(c, vec3(1.25))*1.03; c *= 1.-.16*smoothstep(.45, 1., rim)*(.6-.6*dot(dir, kd)); c = mix(c, vec3(.985, .98, .972), big*.5*(1.-smoothstep(.1, .5, l))); c *= mix(1.01, .94, big*clamp((p.x/uSize.x*.5+p.y/uSize.y)*.75+(n1-.5)*.4, 0., 1.)); c += soft*.05+key*.16+strip*.13; C = vec4(min(c, vec3(1.)), 1.); }
  #define CLEAR(C) { float e2 = smoothstep(.10, .78, rim), line = smoothstep(.66, .93, rim); vec3 c = mix(uDark > .5 ? vec3(.80, .84, .87) : vec3(.47, .52, .57), ir, .26*e2); float under = smoothstep(.25, .9, l)*smoothstep(.1, .95, dot(dir, sd)); \\
    c = mix(c, vec3(1.), under*.55); float a = (uDark > .5 ? .06 : .05)+.38*e2+.05*n1+under*.22; c = mix(c, uDark > .5 ? vec3(.95) : vec3(.36, .40, .45), line*.55); a += line*.22; \\
    float w = clamp(key*.85+strip*.8+soft*.16, 0., 1.); c = mix(c, vec3(1.), w); a = max(a, w*.92); C = vec4(c, clamp(a, 0., .96)); }
  #define TINTED(C, k) { vec2 fold = (vec2(n1, n2)-.47)*mix(1.5, .5, uCalm); vec3 c = cap(n.xy*1.06+fold*(1.-.6*edge), 1.); float dp = clamp((p.x/uSize.x*.45+p.y/uSize.y*.9)*.78+(n2-.5)*.55, 0., 1.); vec3 deep = mix(vec3(1., .66, .59), vec3(.93, .35, .29), smoothstep(.05, .85, dp)); deep = mix(deep, vec3(1., .80, .50), smoothstep(.55, .8, n1)*.45); c = mix(c, deep, uCalm*.70*(1.-smoothstep(.12, .5, l))); \\
    c = mix(vec3(dot(c, vec3(.3, .59, .11))), c, 1.34); c = mix(c, c*vec3(1.03, .72, .70), .55); \\
    if(k > 2.5){ float y = dot(c, vec3(.36, .52, .12)), hot = clamp((c.g-c.b)*2.2, 0., 1.); c = mix(mix(vec3(.42, .54, .05), vec3(.82, .93, .30), smoothstep(.25, .62, y)), vec3(.97, 1., .82), smoothstep(.66, .95, y)); c = mix(c, vec3(.99, .98, .52), hot*.35); } \\
    c = mix(c, c*.62+ir*.36, edge*.5); c += smoothstep(.86, .99, rim)*.12; c = mix(c, vec3(1., .985, .975), clamp(key*.82+strip*.7+soft*.12, 0., 1.)); C = vec4(clamp(c, 0., 1.), .965); }
  if(uMat < .5) MILK(c1) else if(uMat < 1.5) CLEAR(c1) else TINTED(c1, uMat)
#if SHAPE == 1
  if(uPool > 0. && uMat < .5){ float y = p.y-surf(p.x); c1.rgb *= 1.-.075*deep*smoothstep(0., uSize.y*.9, y)-.03*deep*(fbm(p*.006+uTime*.05)-.5);
    c1.rgb = mix(c1.rgb, vec3(1.), deep*smoothstep(30., 0., y-6.)*.25);
    // the window caught on the swells: soft glints where the surface tips toward the light, darker in the troughs
    float tilt = dot(gsP*vec2(1., -1.), normalize(vec2(-.62, .785)+uL*.9));
    c1.rgb += smoothstep(.04, .14, tilt)*.09 - smoothstep(-.04, -.16, tilt)*.05; }
#endif
  if(uMix > .002){ if(uMat2 < .5) MILK(c2) else if(uMat2 < 1.5) CLEAR(c2) else TINTED(c2, uMat2) c1 = mix(c1, c2, uMix); }
#if SHAPE == 0
  if(uLevel > 0.){                               // a glass vessel, part filled with coral
    float cx = p.x-uSize.x*.5, sl = uSlosh+uL.x*.12;
    float y = uSize.y*(1.-uLevel)+sin(p.x*.035+uTime*1.6+uSeed)*2.4+sin(p.x*.071-uTime*2.3+uSeed*2.)*1.1+sl*cx+sin(uTime*2.7+uSeed)*abs(uSlosh)*9.;
    y += cx*cx/uSize.x*.035;                                                  // meniscus: the liquid climbs the glass
    float inl = smoothstep(-.8, .8, p.y-y)*(1.-smoothstep(-uB*.10, -uB*.10+1.5, d+uB*.16));
    TINTED(c2, 2.)
    float sw = fbm(vec2(p.x*.03+uTime*.25, p.y*.05-uTime*.4)+uSeed);          // slow swirl inside the liquid
    c2.rgb = mix(c2.rgb, vec3(1., .78, .45), smoothstep(.55, .8, sw)*.35); c2.rgb *= .9+.2*smoothstep(y, uSize.y, p.y)*0.+.1*sw;
    for(int i = 0; i < 4; i++){ float fi = float(i), bx = uSize.x*(.3+.4*hash(vec2(fi, uSeed))), by = uSize.y-mod(uTime*(9.+6.*fi)+fi*37., uSize.y*uLevel+6.), br = 1.4+fi*.5;
      float q = length(p-vec2(bx+sin(uTime*2.+fi)*2., by)); c2.rgb = mix(c2.rgb, vec3(1., .93, .88), smoothstep(br+.8, br-.4, q)*smoothstep(br-1.8, br-.6, q)*.8*step(y+3., by)); }
    c1 = mix(c1, c2, inl*.97); c1 = mix(c1, vec4(1., .86, .80, 1.), smoothstep(2.2, 0., abs(p.y-y-1.))*.75*(1.-smoothstep(-uB*.2, 0., d)));
  }
#endif
#ifdef IMG                                       // footage sealed in the slab, bent only where the edge turns
  { float k = rim*rim; vec2 q = p-n.xy*vec2(1., -1.)*30.*k, ca = n.xy*vec2(1., -1.)*1.6*k; float asp = uSize.x/uSize.y; vec2 s = (asp > uImgAsp ? vec2(1., uImgAsp/asp) : vec2(asp/uImgAsp, 1.))*.965;
    #define U(v) clamp(((v)/uSize-.5)*s+.5, .002, .998)
    vec3 im = vec3(texture(uTex, U(q+ca)).r, texture(uTex, U(q)).g, texture(uTex, U(q-ca)).b);
    im *= 1.-.35*smoothstep(.12, .6, rim); im = mix(im, im*.5+ir*.30, edge*.6); im = mix(im, vec3(1.), clamp(key*.72+strip*.6+soft*.07, 0., 1.)); im += smoothstep(.8, .98, rim)*.22; c1 = vec4(im, 1.); }
#elif SHAPE != 1 && SHAPE != 2                   // trapped bubbles, as in the logo glass
  if((uMat > .5 || uMix > .5) && uB > 20.) for(int i = 0; i < 9; i++){
    vec2 c = vec2(hash(vec2(float(i), uSeed)), hash(vec2(uSeed, float(i)+3.)))*uSize; float r = 1.2+3.4*pow(hash(vec2(float(i)*3.1, uSeed)), 2.), q = length(p-c);
    if(q < r+2. && field(c).x < -12.){ vec2 v = (p-c)/r; float ring = smoothstep(1.2, 0., abs(q-r)), up = dot(normalize(v+1e-4), vec2(-.6, -.8)); c1.rgb = mix(c1.rgb, mix(vec3(.35, .2, .2), vec3(1.), smoothstep(-.4, .5, up)), ring*.6); c1.rgb = mix(c1.rgb, vec3(1.), smoothstep(.45, 0., length(v+vec2(.3, .4)))*.9); c1.a = max(c1.a, ring*.55); }
  }
#endif
  c1.rgb += (hash(fc)-.5)*.012;       // a breath of grain, so no gradient bands
  float a = clamp(c1.a, 0., 1.)*m; vec3 rgb = clamp(c1.rgb, 0., 1.)*a;
  bool clearG = uMat > .5 && uMat < 1.5 && uMix < .5;
  o = vec4(rgb, a) + sh*(1.-a)*(clearG ? 1.-m : 1.);
}`;

export class Material {
  constructor() {
    const cv = (this.cv = document.createElement("canvas"));
    const gl = (this.gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: "high-performance" }));
    if (!gl) throw new Error("no webgl2");
    this.items = []; this.progs = {}; this.tex = {}; this.time = 0; this.avg = 16; this.budget = 9e5; this.queue = []; this.sx = this.sy = this.sh = 0; this.dead = false; this.turn = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = 1200; cv.height = 900;
    cv.addEventListener("webglcontextlost", () => (this.dead = true));      // what is already drawn stays on the page
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.SCISSOR_TEST);
    this.io = new IntersectionObserver((es) => es.forEach((e) => { const it = e.target.__mat; if (it) it.vis = e.isIntersecting; }), { rootMargin: "160px" });
    this.ro = new ResizeObserver((es) => es.forEach((e) => e.target.__mat && this._size(e.target.__mat)));
  }
  _prog(shape, img) {
    const key = shape + (img ? "i" : ""); if (this.progs[key]) return this.progs[key];
    const gl = this.gl, pr = gl.createProgram(), mk = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(pr, x); return x; };
    mk(gl.VERTEX_SHADER, VERT); const f = mk(gl.FRAGMENT_SHADER, `#version 300 es\n#define SHAPE ${shape}\n${img ? "#define IMG\n" : ""}${FRAG}`);
    gl.bindAttribLocation(pr, 0, "a"); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getShaderInfoLog(f) || gl.getProgramInfoLog(pr));
    const u = {}; for (let i = 0; i < gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(pr, i).name.replace("[0]", ""); u[n] = gl.getUniformLocation(pr, n); }
    gl.useProgram(pr); gl.uniform1i(u.uCaps, 0); if (u.uTex) gl.uniform1i(u.uTex, 1);
    return (this.progs[key] = { pr, u });
  }
  _texture(src) {
    const gl = this.gl, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); return t;
  }
  async image(url) { return (this.tex[url] ??= (async () => { const im = new Image(); im.src = url; await im.decode(); return { t: this._texture(im), w: im.naturalWidth, h: im.naturalHeight }; })()); }
  async ready() { this.caps = (await this.image("/mat/caps.webp")).t; return this; }

  /* add(el, options): puts a canvas behind the element's content and keeps it lit.
     mat / hover: finish names · shape: 0 slab, 1 line, 2 lettering, 3 drop · r radius · b edge thickness · wob edge
     wobble · shadow · calm 0..1 (how still the coloured glass is under text) · dark (sits on a dark ground) · level
     (liquid) · word {t, pad} · img texture + video · live (redraw every frame while visible) · over (above content) */
  add(el, opt) {
    const c = document.createElement("canvas"); c.className = "mat-c" + (opt.over ? " over" : ""); c.setAttribute("aria-hidden", "true");
    const it = { el, c, x: c.getContext("2d"), mat: "milk", shape: 0, wob: 0, shadow: 14, calm: 0, dark: 1, level: 0, fill: 1, seed: this.items.length * 1.7 + 1, mix: 0, mixT: 0, vis: false, key: "", ...opt };
    it.pad = opt.pad ?? Math.ceil(it.shadow * 2.1 + 6 + it.wob * 3);
    el.__mat = it; el.prepend(c);
    if (it.hover) { const h = opt.hoverEl || el; h.addEventListener("pointerenter", () => (it.mixT = 1)); h.addEventListener("pointerleave", () => (it.mixT = 0)); }
    this.items.push(it); this._size(it); this.io.observe(el); this.ro.observe(el);
    return it;
  }
  remove(it) {
    const i = this.items.indexOf(it); if (i < 0) return;
    this.items.splice(i, 1); this.turn = 0; this.io.unobserve(it.el); this.ro.unobserve(it.el); it.c.remove(); it.el.classList.remove("matted"); delete it.el.__mat;
    if (it.url && !this.items.some((o) => o.img === it.img)) { this.gl.deleteTexture(it.img.t); delete this.tex[it.url]; }   // pictures only a closed case study used
  }
  set(it, o) { let ch = false; for (const k in o) if (it[k] !== o[k]) { it[k] = o[k]; ch = true; } if (ch) it.key = ""; }
  _size(it) {
    let w = it.el.offsetWidth, h = it.el.offsetHeight; if (!w || !h) return;
    if (it.word) { it.em = parseFloat(getComputedStyle(it.el).fontSize); const p = it.word.pad * it.em; it.bx = p; it.by = p - (h - it.em) / 2; it.w = w + p * 2; it.h = it.em + p * 2; it.pad = 0; }
    else { it.w = w; it.h = h; it.bx = it.by = it.pad; }
    const W = it.w + it.pad * 2, H = it.h + it.pad * 2, area = W * H, cap = area > 4e5 ? 1.25 : area > 1.6e5 ? 1.5 : 2;
    it.d = Math.min(this.dpr, it.dmax || cap); const pw = Math.ceil(W * it.d), ph = Math.ceil(H * it.d);
    if (this.dead) { it.el.classList.remove("matted"); it.c.hidden = true; return; }
    if (it.c.width !== pw || it.c.height !== ph) { it.c.width = pw; it.c.height = ph; it.key = ""; }
    Object.assign(it.c.style, { width: W + "px", height: H + "px", left: -it.bx + "px", top: -it.by + "px" });
  }
  // objects drawn in the same frame share the hidden canvas (packed in rows), so it is only read back once per flush
  _room(w, h) {
    const cv = this.cv;
    if (cv.width < w || cv.height < h) { this._flush(); cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, h); }
    if (this.sx + w > cv.width) { this.sx = 0; this.sy += this.sh; this.sh = 0; }
    if (this.sy + h > cv.height) this._flush();
    const at = [this.sx, this.sy]; this.sx += w; this.sh = Math.max(this.sh, h); return at;
  }
  _flush() {
    const H = this.cv.height;
    for (const [x, w, h, ox, oy, after] of this.queue) { x.clearRect(0, 0, w, h); x.drawImage(this.cv, ox, H - oy - h, w, h, 0, 0, w, h); after?.(); }
    this.queue.length = 0; this.sx = this.sy = this.sh = 0;
  }
  _begin(it, w, h, L) {
    const gl = this.gl, [ox, oy] = (this.at = this._room(w, h));
    const { pr, u } = this._prog(it.shape, !!it.img); gl.useProgram(pr);
    gl.viewport(ox, oy, w, h); gl.scissor(ox, oy, w, h); gl.uniform2f(u.uVp, ox, oy); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.caps);
    const f = (k, v) => u[k] && gl.uniform1f(u[k], v);
    const mn = Math.min(it.w, it.h), R = Math.min(it.r ?? 1e4, mn / 2), k = it.mix * it.mix * (3 - 2 * it.mix);
    f("uH", h); f("uDpr", it.d); f("uR", it.shape === 3 ? mn / 2 - it.wob * 2.2 : R); f("uB", it.b ?? Math.min(R, 60)); f("uMat", MATS[it.mat]); f("uMat2", MATS[it.hover] ?? 0); f("uMix", k);
    f("uSeed", it.seed); f("uWob", it.wob); f("uShadow", it.shadow); f("uDark", it.dark); f("uCalm", it.calm); f("uLevel", it.level); f("uTime", it.live ? this.time : 0); f("uEm", it.em || 1); f("uSlosh", it.level ? this.slosh || 0 : 0); f("uPool", it.pool || 0);
    gl.uniform2f(u.uL, L[0], L[1]);
    return u;
  }
  _draw(it, L) {
    const gl = this.gl, w = it.c.width, h = it.c.height; if (!w || !h) return;
    const u = this._begin(it, w, h, L);
    gl.uniform2f(u.uSize, it.fill < 1 ? Math.max(it.h, it.w * it.fill) : it.w, it.h); gl.uniform2f(u.uOrg, -it.pad, -it.pad);
    if (it.word || it.img) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, (it.word || it.img).t); }
    if (it.img) {
      const v = it.video;
      if (v && v.readyState >= 2 && !v.paused && v.videoWidth) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v); it.asp = v.videoWidth / v.videoHeight; }
      gl.uniform1f(u.uImgAsp, it.asp || it.img.w / it.img.h);
    }
    if (it.shape === 1) { const P = it.pts || [], B = it.blobs || []; gl.uniform1f(u.uBK, it.bk || 34); gl.uniform1i(u.uN, P.length / 3); gl.uniform1i(u.uNB, B.length); if (B.length) gl.uniform3fv(u.uBlob, B.flat()); if (P.length) gl.uniform3fv(u.uPts, P); }
    gl.uniform4f(u.uQuad, -1, -1, 1, 1);
    if (it.shape !== 1 || it.pts?.length) gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    this.queue.push([it.x, w, h, ...this.at, () => this._after(it, w, h)]);
  }
  _after(it, w, h) {
    for (const c of it.clones || []) { if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } c.style.cssText = it.c.style.cssText; const x = c.getContext("2d"); x.clearRect(0, 0, w, h); x.drawImage(it.c, 0, 0); c.parentElement.classList.add("matted"); }
    if (!it.done) { it.done = true; it.el.classList.add("matted"); }
  }

  /* the poured stream: a screen-sized sticky canvas. Drawn in strips so each pixel only looks at the few points near it. */
  // a liquid canvas: the services stream (tall, drawn in strips) or a small pour inside a card (drawn whole, any shape)
  stream(canvas, o = {}) { const s = { c: canvas, x: canvas.getContext("2d"), shape: 1, mat: "milk", wob: 0, shadow: 0, calm: 0, dark: 1, level: 0, seed: 2, mix: 0, key: "", w: 1, h: 1, ...o }; if (!this.st && !o.whole) this.st = s; return s; }
  drawStream(pts, blobs, top, w, h, L, s = this.st) {
    if (!s || this.dead || !this.caps) return;
    const d = (s.d = Math.min(this.dpr, 1.5)), pw = Math.ceil(w * d), ph = Math.ceil(h * d); if (!pw || !ph) return;
    if (s.c.width !== pw || s.c.height !== ph) { s.c.width = pw; s.c.height = ph; }
    s.w = w; s.h = h;
    const gl = this.gl, u = this._begin(s, pw, ph, L), step = 48; gl.uniform1f(u.uBK, 34); gl.uniform2f(u.uSize, w, h); gl.uniform2f(u.uOrg, 0, top);
    const n = pts.length / 3; let i0 = 0;
    if (s.whole) {
      const bl = blobs.filter((b) => b[2] > 1).slice(0, 4);
      if (n >= 2 && n <= MAXP || bl.length) { gl.uniform3fv(u.uPts, n >= 2 ? pts : [0, -999, 0, 0, -999, 0]); gl.uniform1i(u.uN, Math.max(2, n)); gl.uniform1i(u.uNB, bl.length); if (bl.length) gl.uniform3fv(u.uBlob, bl.flat()); gl.uniform4f(u.uQuad, -1, -1, 1, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      this.queue.push([s.x, pw, ph, ...this.at]); this._flush(); return;
    }
    for (let y = top; y < top + h; y += step) {
      while (i0 < n - 2 && pts[(i0 + 1) * 3 + 1] < y - 70) i0++;
      let i1 = i0; while (i1 < n - 1 && pts[i1 * 3 + 1] < y + step + 70) i1++;
      let P = pts.slice(i0 * 3, (i1 + 1) * 3), bl = blobs.filter((b) => b[2] > 1 && b[1] + b[2] + 60 > y && b[1] - b[2] - 60 < y + step).slice(0, 4);
      if (P.length < 6 && !bl.length) continue;
      if (P.length / 3 > MAXP) { const Q = [], m = P.length / 3; for (let k = 0; k < MAXP; k++) { const j = Math.round((k / (MAXP - 1)) * (m - 1)) * 3; Q.push(P[j], P[j + 1], P[j + 2]); } P = Q; }
      let a = 1e9, b = -1e9; for (let k = 0; k < P.length; k += 3) { a = Math.min(a, P[k]); b = Math.max(b, P[k]); } for (const q of bl) { a = Math.min(a, q[0] - q[2]); b = Math.max(b, q[0] + q[2]); }
      a -= 30; b += 30;
      gl.uniform3fv(u.uPts, P); gl.uniform1i(u.uN, P.length / 3); gl.uniform1i(u.uNB, bl.length); if (bl.length) gl.uniform3fv(u.uBlob, bl.flat());
      gl.uniform4f(u.uQuad, (a / w) * 2 - 1, 1 - ((y - top) / h) * 2, (b / w) * 2 - 1, 1 - ((y + step - top) / h) * 2);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    this.queue.push([s.x, pw, ph, ...this.at]); this._flush();
  }

  /* light for something centred at (cx, cy) on screen: the window is fixed in the room, so its reflection shifts */
  lightAt(cx, cy, light) { return [light.x * 0.22 - (cx / innerWidth - 0.5) * 0.45, light.y * 0.16 + (cy / innerHeight - 0.5) * 0.45]; }
  update(dt, light, still) {
    if (this.dead || !this.caps) return;
    this.time += dt; this.avg += (dt * 1000 - this.avg) * 0.05;
    if (this.avg > 23) this.budget = Math.max(5e5, this.budget * 0.985); else if (this.avg < 18) this.budget = Math.min(9e5, this.budget * 1.01);
    let px = 0; const n = this.items.length, from = this.turn;
    for (let k = 0; k < n; k++) {
      const i = (from + k) % n, it = this.items[i];
      if (it.mix !== it.mixT) { const q = it.mix + (it.mixT - it.mix) * Math.min(1, dt * 11); it.mix = Math.abs(q - it.mixT) < 0.01 ? it.mixT : q; it.key = ""; }
      if (!it.vis && it.done) continue;
      const area = it.c.width * it.c.height;
      if (px && px + area > this.budget) { this.turn = i; break; }
      let L = [0, 0];
      if (!still && !it.still) { const r = it.el.getBoundingClientRect(); L = this.lightAt(r.left + r.width / 2, clamp(r.top + r.height / 2, -200, innerHeight + 200), light); }
      const q = area > 4e5 ? 26 : 48, key = `${Math.round(L[0] * q)},${Math.round(L[1] * q)}`, moving = it.live && !still && (!it.video || !it.video.paused);
      if (key === it.key && !moving) continue;
      if (!it.vis && px > 5e5) continue;                                   // off screen first paints happen in the gaps
      it.key = key; px += area;
      try { this._draw(it, L); } catch (e) { console.warn("material:", e.message); this.items.splice(i, 1); it.c.remove(); break; }   // that object keeps its CSS fallback
    }
    this._flush();
  }
}
