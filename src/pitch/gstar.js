// G-STAR × Marshall pitch: small behaviour, no libraries beyond the visit counter.
import "../analytics.js";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
/* cover loop: plays muted; the sound pill unmutes it. Reduced motion keeps the poster still. */
const cover = $(".cover-video"), sound = $(".sound"), soundLabel = $(".sound-label");
if (reduce) { cover.removeAttribute("autoplay"); cover.pause(); cover.poster = "/p/gstar-x-marshall/img/teaser-poster-1280.jpg";   /* the film opens on black */ }
sound.addEventListener("click", () => {
  const on = cover.muted;                                   // muted now → turning sound on
  cover.muted = !on;
  if (on) { cover.play().catch(() => {}); film.pause(); }
  sound.setAttribute("aria-pressed", on);
  soundLabel.textContent = on ? "Sound on" : "Sound off";
});
// stop paying for the loop once it's off screen
new IntersectionObserver(([e]) => { if (reduce) return; e.isIntersecting ? cover.play().catch(() => {}) : cover.pause(); }, { threshold: 0.05 }).observe(cover);

/* film: one big play button, then native controls */
const film = $(".film-video"), frame = $(".film-frame");
$(".film-play").addEventListener("click", () => {
  cover.muted = true; sound.setAttribute("aria-pressed", "false"); soundLabel.textContent = "Sound off";
  film.controls = true; frame.classList.add("playing");
  film.play().catch(() => {});
  film.focus({ preventScroll: true });
});
film.addEventListener("ended", () => { frame.classList.remove("playing"); film.controls = false; film.currentTime = 0; film.load(); });

/* lightbox for the product image */
const box = $(".lightbox"), boxImg = $(".lightbox img");
$$(".zoom").forEach((b) => b.addEventListener("click", () => {
  const img = $("img", b);
  boxImg.src = b.dataset.full; boxImg.alt = img.alt;
  box.showModal();
}));
$(".lightbox-close").addEventListener("click", () => box.close());
box.addEventListener("click", (e) => { if (e.target === box || e.target === boxImg) box.close(); });

/* reveal on scroll */
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
$$(".reveal").forEach((el) => io.observe(el));

/* top bar: reading progress and the current section */
const bar = $(".bar-progress"), links = $$(".bar-nav a");
const secs = links.map((a) => $(a.getAttribute("href")));
const onScroll = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  let cur = -1;
  secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) cur = i; });
  links.forEach((a, i) => a.classList.toggle("on", i === cur));
};
addEventListener("scroll", onScroll, { passive: true });
onScroll();
