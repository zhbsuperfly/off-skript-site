// Work cards, typing tags, muted loops and the case study (a full-screen sheet that scrolls).
// Used by the home page (featured) and /work/ (the full set).
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const letters = (name) => [...name].map((ch, k, arr) => {
  const mid = (arr.length - 1) / 2;
  return `<span class="l" style="transition-delay:${(Math.abs(k - mid) / arr.length * 0.5).toFixed(3)}s">${ch === " " ? " " : ch}</span>`;
}).join("");

// The grid's rhythm: one full-width card, then pairs that swap between 5/7 and 7/5, and a full-width card if one is
// left over. Any number of projects ends on a full row.
const span = (i, n) => (i === 0 || (i === n - 1 && n % 2 === 0) ? "wide" : [5, 7, 7, 5][(i - 1) % 4] === 7 ? "big" : "small");

export function renderProjects(list, projects) {
  list.innerHTML = "";
  projects.forEach((p, i) => {
    const a = document.createElement("a");
    a.className = `project ${span(i, projects.length)}`; a.href = `#work/${p.id}`; a.dataset.index = i; a.dataset.cursor = "view";
    const video = p.media?.video
      ? `<video muted loop playsinline preload="none" disablepictureinpicture aria-hidden="true" data-src="${p.media.video}"></video>`
      : "";
    a.innerHTML = `
      <div class="project-media" style="--bgA:${p.bg[0]}">${p.media
        ? `<div class="shot"><img src="${p.media.poster}" alt="" loading="lazy" decoding="async" />${video}</div>${p.lockup ? `<div class="lockup" role="img" aria-label="${p.name}">${p.lockup}</div>` : ""}${p.label ? `<span class="tag-pill">${p.label}</span>` : ""}`
        : `<div class="fallback"><img src="${p.mark}" alt="" /></div>`}</div>
      <div class="project-foot">
        <div class="line-1"><span class="tags" data-text="${p.industry} • ${p.made}"></span></div>
        <div class="line-2"><svg class="arrow" viewBox="0 0 24 24"><path d="M3 12 H 19 M13 6 Q 16 9 20 12 Q 16 15 13 18" /></svg><span class="name" aria-label="${p.name}">${letters(p.name)}</span></div>
        ${p.desc ? `<p class="project-desc">${p.desc}</p>` : ""}
      </div>`;
    list.appendChild(a);
  });
  return $$(".project", list);
}

// One copy of the case-study markup for the home page and /work/.
const CASE = `
  <div class="case" role="dialog" aria-modal="true" aria-labelledby="caseTitle" data-theme="dark" hidden>
    <button class="pill solid case-close" data-cursor="back">close</button>
    <div class="case-scroll" data-lenis-prevent>
      <header class="case-head">
        <p class="case-top"><span class="label"><span class="case-tag"></span></span><span class="case-at"></span></p>
        <h2 id="caseTitle" class="case-title"></h2>
      </header>
      <div class="case-pieces"></div>
      <button class="case-next" data-cursor="next"><span class="case-next-text"><span class="case-next-label">next project</span><span class="case-next-name"></span></span><span class="shot"><img alt="" decoding="async" /></span></button>
    </div>
  </div>`;

// One piece: its film or main still, who did what, the story, then every still.
const PIECE = `
  <h3 class="case-piece-title"></h3>
  <div class="case-stage"><div class="case-hero"><img alt="" decoding="async" /></div></div>
  <div class="case-body">
    <div class="case-facts"><p class="case-role"></p><ul class="case-tags"></ul></div>
    <div class="case-story"><p class="case-copy"></p></div>
  </div>
  <div class="case-gallery"></div>`;

export function mountWork({ projects, lenis, getMat = () => null, reduce, Sound }) {
  document.body.insertAdjacentHTML("beforeend", CASE);
  const list = $(".project-list");
  const projectEls = renderProjects(list, projects);
  const countEl = $(".work-count");
  if (countEl) countEl.textContent = `(${String(projects.length).padStart(2, "0")})`;

  const onScreen = new Set();
  const playCard = (el) => {
    const v = $("video", el), cue = projects[+el.dataset.index].media?.cue; if (!v || reduce) return;
    if (!v.src && v.dataset.src) v.src = v.dataset.src;
    if (cue && !v.dataset.cued) { v.dataset.cued = 1; v.currentTime = cue; }
    v.play().then(() => v.classList.add("on")).catch(() => {});
  };
  const shotIO = new IntersectionObserver((entries) => entries.forEach((e) => {
    const el = e.target;
    if (e.isIntersecting) { el.classList.add("seen"); onScreen.add(el); if (caseIndex < 0) playCard(el); }
    else { onScreen.delete(el); $("video", el)?.pause(); }
  }), { threshold: 0.25, rootMargin: "80px 0px" });
  projectEls.forEach((el, i) => { if (projects[i].media) shotIO.observe(el); });

  const title = $(".work-title .split");
  if (title && !title.dataset.split) {
    title.dataset.split = 1;
    title.innerHTML = [...title.textContent].map((c, i) => `<span class="ch" style="transition-delay:${(i * 0.035).toFixed(3)}s">${c === " " ? "&nbsp;" : c}</span>`).join("");
  }
  const countText = countEl ? countEl.textContent : "";
  if (countEl) countEl.textContent = "";
  const typers = projectEls.map((el) => ({ el: $(".tags", el), text: $(".tags", el).dataset.text, n: -1 }));
  const SCRAMBLE = "!#$%&*+-/<=>?@[]^_{|}~abcdefghijklmnopqrstuvwxyz0123456789";
  let countN = -1;
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    if (e.target.classList.contains("work-title")) { e.target.classList.add("in"); countN = 0; }
    if (e.target.classList.contains("project")) { e.target.classList.add("in"); typers[+e.target.dataset.index].n = 0; }
    io.unobserve(e.target);
  }), { threshold: 0.2 });
  const titleEl = $(".work-title");
  if (titleEl) io.observe(titleEl);
  projectEls.forEach((p) => io.observe(p));

  const typeStep = (dt) => {
    for (const ty of typers) {
      if (ty.n < 0 || ty.n > ty.text.length + 5) continue;
      ty.n += dt * 40;
      const k = Math.floor(ty.n), real = ty.text.slice(0, Math.min(k, ty.text.length));
      const tail = Math.min(5, Math.max(0, ty.text.length - k + 5) > 5 ? 5 : ty.text.length + 5 - k);
      let junk = ""; for (let i = 0; i < Math.min(tail, ty.text.length - real.length); i++) junk += SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0];
      ty.el.textContent = real + junk;
    }
    if (countEl && countN >= 0 && countN <= countText.length) { countN += dt * 14; countEl.textContent = countText.slice(0, Math.floor(countN)); }
  };
  if (reduce) {
    titleEl?.classList.add("in");
    if (countEl) countEl.textContent = countText;
    projectEls.forEach((el, i) => { el.classList.add("in"); $(".tags", el).textContent = $(".tags", el).dataset.text; });
  }

  /* ---------------------------------------------------------------- case study */
  const caseEl = $(".case"), scroller = $(".case-scroll"), pieces = $(".case-pieces"), nextBtn = $(".case-next"), nextShot = $(".case-next .shot img");
  const behind = $$("main, nav.nav");
  nextBtn.hidden = projects.length < 2;
  let caseIndex = -1, busy = false, skins = [];
  const keepTogether = (s) => s.replaceAll("G-STAR", "G\u2060-\u2060STAR");   // word joiners: never break the name at its hyphen
  const make = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; return e; };

  // media frames are glass and buttons are milk, like the rest of the page. They are added when a case opens and removed when it closes.
  const unskin = () => { const M = getMat()?.M; if (M) skins.forEach((it) => M.remove(it)); skins = []; };
  const skinCase = async () => {
    const mat = getMat(), at = caseIndex; if (!mat || at < 0) return;
    unskin();
    skins.push(...$$(".pill", pieces).map((el) => mat.pill(el)));
    for (const el of [...$$(".case-hero, .case-shot", pieces), ...(nextBtn.hidden ? [] : [$(".shot", nextBtn)])]) {
      try { const it = await mat.frame(el, $("img", el).getAttribute("src"), $("video", el)); if (at !== caseIndex || !el.isConnected) { mat.M.remove(it); return; } skins.push(it); }
      catch (e) { console.warn("material: a frame kept its plain picture", e); }
    }
  };

  // films play while they are on screen, unless the visitor paused them
  const filmIO = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting }) => { if (!isIntersecting) v.pause(); else if (!reduce && !v.dataset.held) v.play().catch(() => {}); }), { threshold: 0.2 });
  const film = (p, hero) => {
    const v = Object.assign(make("video"), { muted: true, loop: true, playsInline: true, preload: "none", disablePictureInPicture: true, src: p.video });
    v.setAttribute("aria-hidden", "true");
    const b = make("button", "pill solid case-play"), t = make("span", "", "play film"); b.append(t);
    v.addEventListener("play", () => { t.textContent = "pause film"; v.classList.add("on"); });
    v.addEventListener("pause", () => (t.textContent = "play film"));
    b.addEventListener("click", () => { if (v.paused) { delete v.dataset.held; v.play().catch(() => {}); } else { v.dataset.held = 1; v.pause(); } });
    hero.append(v); hero.after(b); filmIO.observe(v);
  };

  const piece = (p, many) => {
    const el = make("section", "case-piece"); el.id = `piece-${p.id}`; el.innerHTML = PIECE;
    const q = (c) => $(c, el), hero = q(".case-hero"), img = $("img", hero);
    if (many) q(".case-piece-title").textContent = p.title; else q(".case-piece-title").remove();
    img.onload = () => hero.style.setProperty("--ar", (img.naturalWidth / img.naturalHeight).toFixed(4));
    img.alt = p.title || p.tags; img.src = p.poster;
    if (p.video) film(p, hero);
    q(".case-role").textContent = p.role;
    q(".case-tags").append(...p.tags.split(" • ").map((t) => make("li", "", t)));
    q(".case-copy").textContent = keepTogether(p.story);
    if (p.link) {
      const a = make("a", "pill solid case-link"); a.href = p.link; a.dataset.cursor = "open"; a.append(make("span", "", p.linkLabel || "see the project"));
      if (/^https?:/.test(p.link)) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
      q(".case-story").append(a);
    }
    q(".case-gallery").append(...p.shots.map((row) => {
      const r = make("div", "case-row");
      r.append(...row.map(({ src, w, h, alt }) => {
        const f = make("figure", `case-shot${h > w * 1.6 ? " phone" : ""}`), im = new Image(w, h);
        f.style.setProperty("--ar", (w / h).toFixed(4)); im.loading = "lazy"; im.decoding = "async"; im.alt = alt; im.src = src; f.append(im); return f;
      }));
      return r;
    }));
    return el;
  };
  const clear = () => { unskin(); $$("video", pieces).forEach((v) => { filmIO.unobserve(v); v.pause(); v.removeAttribute("src"); v.load(); }); pieces.replaceChildren(); };

  const fill = (i) => {
    const p = projects[i], nx = projects[(i + 1) % projects.length];
    clear(); caseIndex = i;
    caseEl.style.setProperty("--tint", p.bg[2]);
    $(".case-title").textContent = keepTogether(p.name);
    $(".case-tag").textContent = p.label || p.industry;
    $(".case-at").textContent = `${String(i + 1).padStart(2, "0")} / ${String(projects.length).padStart(2, "0")}`;
    pieces.append(...p.pieces.map((x) => piece(x, p.pieces.length > 1)));
    $(".case-next-name").textContent = keepTogether(nx.name);
    nextShot.src = nx.media.poster;
    // a link to one piece opens its company at that piece
    const at = location.hash === `#work/${p.id}` ? 0 : p.pieces.findIndex((x) => location.hash === `#work/${x.id}`);
    scroller.scrollTop = at > 0 ? pieces.children[at].offsetTop - 90 : 0;
  };
  const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));

  const openCase = async (i) => {
    if (busy || caseIndex >= 0) return; busy = true;
    if (openFromHash() !== i) history.pushState({ case: i }, "", `#work/${projects[i].id}`);
    lenis.stop(); Sound.swoosh(0.9, 200, 1800);
    projectEls.forEach((el) => $("video", el)?.pause());
    behind.forEach((el) => (el.inert = true));
    caseEl.hidden = false; fill(i);
    caseEl.offsetWidth;                          // start the rise from its closed position
    caseEl.classList.add("open");
    $(".case-close").focus({ preventScroll: true });
    await wait(700); busy = false; skinCase();
    sync();
  };

  const closeCase = async () => {
    if (caseIndex < 0 || busy) return; busy = true;
    const last = caseIndex;
    caseEl.classList.remove("open"); Sound.swoosh(0.7, 1800, 250);
    behind.forEach((el) => (el.inert = false));
    const el = projectEls[last], r = el.getBoundingClientRect();
    lenis.start();
    if (r.top > innerHeight * 0.7 || r.bottom < innerHeight * 0.3) lenis.scrollTo(el, { offset: -innerHeight * 0.18, immediate: true, force: true });   // after "next", land on the project just seen
    el.focus({ preventScroll: true });
    await wait(600);
    clear(); caseIndex = -1; caseEl.hidden = true; busy = false;
    onScreen.forEach(playCard);
    sync();
  };

  const swapCase = async (i) => {
    if (busy || caseIndex < 0) return; busy = true;
    Sound.swoosh(0.7, 300, 1600); scroller.classList.add("swap"); await wait(320);
    history.replaceState({ case: i }, "", `#work/${projects[i].id}`);
    fill(i); scroller.classList.remove("swap"); $(".case-close").focus({ preventScroll: true });
    await wait(200); busy = false; skinCase();
    sync();
  };

  // the address decides what is open: back, forward and a changed link all end up here (also after an animation that was still running)
  const sync = () => {
    if (busy) return;
    const i = openFromHash();
    if (i < 0) closeCase(); else if (caseIndex < 0) openCase(i); else if (i !== caseIndex) swapCase(i);
  };

  projectEls.forEach((el, i) => el.addEventListener("click", (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); openCase(i); }));
  const leave = () => { history.replaceState(null, "", "#work"); sync(); };   // mid-animation, sync runs again when it ends
  $(".case-close").addEventListener("click", leave);
  nextBtn.addEventListener("click", () => swapCase((caseIndex + 1) % projects.length));
  addEventListener("keydown", (e) => {
    if (caseIndex < 0) return;
    if (e.key === "Escape") leave();
    if (e.key === "Tab") {
      const f = $$("button, a[href]", caseEl).filter((x) => !x.hidden), first = f[0], end = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); end.focus(); }
      else if (!e.shiftKey && document.activeElement === end) { e.preventDefault(); first.focus(); }
    }
  });
  addEventListener("popstate", sync);

  function openFromHash() { const id = location.hash.replace("#work/", ""); return projects.findIndex((p) => p.id === id || p.pieces.some((x) => x.id === id)); }

  return { projectEls, typeStep, openCase, openFromHash, skinCase };
}
