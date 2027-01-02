// Work cards, typing tags, muted loops and the case-study overlay.
// Used by the home page (featured) and /work/ (the full set).
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const letters = (name) => [...name].map((ch, k, arr) => {
  const mid = (arr.length - 1) / 2;
  return `<span class="l" style="transition-delay:${(Math.abs(k - mid) / arr.length * 0.5).toFixed(3)}s">${ch === " " ? " " : ch}</span>`;
}).join("");

export function renderProjects(list, projects) {
  list.innerHTML = "";
  projects.forEach((p, i) => {
    const a = document.createElement("a");
    a.className = "project"; a.href = `#work/${p.id}`; a.dataset.index = i; a.dataset.cursor = "view";
    const video = p.media?.video
      ? `<video muted loop playsinline preload="none" disablepictureinpicture aria-hidden="true" data-src="${p.media.video}"></video>`
      : "";
    a.innerHTML = `
      <div class="project-media" style="--bgA:${p.bg[0]}">${p.media
        ? `<div class="shot"><img src="${p.media.poster}" alt="" loading="lazy" decoding="async" />${video}</div>${p.lockup ? `<div class="lockup" role="img" aria-label="${p.name}">${p.lockup}</div>` : ""}${p.label ? `<span class="tag-pill">${p.label}</span>` : ""}`
        : `<div class="fallback"><img src="${p.mark}" alt="" /></div>`}</div>
      <div class="project-foot">
        <div class="line-1"><span class="tags" data-text="${p.tags}"></span></div>
        <div class="line-2"><svg class="arrow" viewBox="0 0 24 24"><path d="M3 12 H 19 M13 6 Q 16 9 20 12 Q 16 15 13 18" /></svg><span class="name" aria-label="${p.name}">${letters(p.name)}</span></div>
        ${p.desc ? `<p class="project-desc">${p.desc}</p>` : ""}
      </div>`;
    list.appendChild(a);
  });
  if (projects.length === 1) list.classList.add("solo");
  else list.classList.remove("solo");
  return $$(".project", list);
}

export function mountWork({ projects, lenis, getGl = () => null, canvas, reduce, Sound }) {
  const list = $(".project-list");
  const projectEls = renderProjects(list, projects);
  const countEl = $(".work-count");
  if (countEl) countEl.textContent = `(${String(projects.length).padStart(2, "0")})`;

  const shotIO = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) e.target.classList.add("seen");
    const v = $("video", e.target); if (!v || reduce) return;
    const i = +e.target.dataset.index, cue = projects[i]?.media?.cue;
    if (e.isIntersecting) {
      if (!v.src && v.dataset.src) v.src = v.dataset.src;
      if (cue && !v.dataset.cued) { v.dataset.cued = 1; v.currentTime = cue; }
      v.play().then(() => v.classList.add("on")).catch(() => {});
    } else v.pause();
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
    projectEls.forEach((el, i) => { el.classList.add("in"); $(".tags", el).textContent = projects[i].tags; });
  }

  const caseEl = $(".case"), caseTitle = $(".case-title"), caseMeta = $(".case-meta"), caseTag = $(".case-tag"), caseCopy = $(".case-copy"), caseLink = $(".case-link"), caseVideo = $(".case-video");
  if (projects.length < 2) $(".case-next").hidden = true;
  const CASE_COPY_DEFAULT = caseCopy?.textContent || "";
  let caseIndex = -1, caseBusy = false, wantClose = false, caseGL = null;

  const stopCaseVideo = () => {
    if (!caseVideo) return;
    caseVideo.pause(); caseVideo.removeAttribute("src"); caseVideo.load(); caseVideo.classList.remove("on");
  };

  const openCase = async (i) => {
    if (caseBusy || caseIndex >= 0) return; caseBusy = true; caseIndex = i;
    const p = projects[i];
    if (location.hash !== `#work/${p.id}`) history.pushState({ case: i }, "", `#work/${p.id}`);
    caseTitle.textContent = p.name.replace("G-STAR", "G\u2060-\u2060STAR");   // word joiners: never break the name at its hyphen
    caseTag.textContent = p.label || "selected work";
    caseEl.classList.toggle("media", !!p.media);
    caseMeta.textContent = [p.role, p.tags].filter(Boolean).join(" • ");
    caseCopy.textContent = p.story || CASE_COPY_DEFAULT;
    const external = p.link && /^https?:/.test(p.link);
    caseLink.hidden = !p.link;
    if (p.link) {
      caseLink.href = p.link;
      $("span", caseLink).textContent = p.linkLabel || "see the project";   // the span, not the link: the link also holds its material canvas
      if (external) { caseLink.target = "_blank"; caseLink.rel = "noopener noreferrer"; }
      else { caseLink.removeAttribute("target"); caseLink.removeAttribute("rel"); }
    }
    lenis.stop(); Sound.swoosh(0.9, 200, 1800);
    caseEl.hidden = false;
    const gl = getGl();
    caseGL = gl && gl.cards.some((c) => c.index === i) ? gl : null;
    if (caseGL) {
      canvas.classList.add("front");
      const done = caseGL.open(i);
      setTimeout(() => caseEl.classList.add("open"), 700);
      await done;
    } else {
      caseEl.style.background = p.media ? `${p.bg[0]} url("${p.media.poster}") center / cover no-repeat` : p.bg[0];
      if (caseVideo && p.media?.video && !reduce) {
        caseVideo.src = p.media.video;
        caseVideo.play().then(() => caseVideo.classList.add("on")).catch(() => {});
      }
      caseEl.classList.add("open");
    }
    caseBusy = false;
    if (wantClose) { wantClose = false; return closeCase(); }
    $(".case-close").focus({ preventScroll: true });
  };

  const closeCase = async () => {
    if (caseIndex < 0) return;
    if (caseBusy) { wantClose = true; return; }
    caseBusy = true;
    caseEl.classList.remove("open"); Sound.swoosh(0.7, 1800, 250);
    stopCaseVideo();
    if (caseGL) { await caseGL.close(); canvas.classList.remove("front"); }
    caseEl.style.background = ""; caseEl.hidden = true;
    if (location.hash.startsWith("#work/")) history.replaceState(null, "", "#work");
    const last = caseIndex; caseIndex = -1; caseBusy = false; lenis.start();
    projectEls[last]?.focus({ preventScroll: true });
    return last;
  };

  projectEls.forEach((el, i) => el.addEventListener("click", (e) => { e.preventDefault(); openCase(i); }));
  $(".case-close").addEventListener("click", closeCase);
  $(".case-next").addEventListener("click", async () => {
    const last = await closeCase(); if (last == null) return; const next = (last + 1) % projects.length;
    lenis.scrollTo(projectEls[next], { offset: -innerHeight * 0.18, immediate: true, force: true });
    setTimeout(() => openCase(next), 60);
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeCase();
    if (e.key === "Tab" && caseIndex >= 0) {
      const f = $$("button:not([hidden]), a[href]:not([hidden])", caseEl), first = f[0], end = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); end.focus(); }
      else if (!e.shiftKey && document.activeElement === end) { e.preventDefault(); first.focus(); }
    }
  });
  addEventListener("popstate", () => {
    const i = projects.findIndex((p) => location.hash === `#work/${p.id}`);
    if (i < 0) closeCase(); else if (caseIndex < 0) openCase(i);
  });

  const openFromHash = () => {
    const i = projects.findIndex((p) => location.hash === `#work/${p.id}`);
    return i;
  };

  return { projectEls, typeStep, openCase, closeCase, openFromHash };
}
