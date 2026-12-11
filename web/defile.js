// Defilement du site : inertie avec Lenis, ancres douces, et parallaxe des visuels.
import Lenis from "lenis";

// Les animations jouent toujours, meme si le systeme demande de les reduire
const header = () => document.querySelector("header").offsetHeight;
let lenis = null;

{
  // La molette glisse, le doigt reste natif sur telephone
  lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95, respectReducedMotion: false });
  window.lenis = lenis;
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}

// Ancres : on glisse jusqu'a la section, sous la barre du haut, puis on y met le focus clavier
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.defaultPrevented) return;
  const id = a.getAttribute("href"), el = id.length > 1 && document.querySelector(id);
  if (!el) return;
  e.preventDefault();
  history.replaceState(null, "", id === "#haut" ? location.pathname : id);
  const done = () => el.focus({ preventScroll: true });
  if (lenis) lenis.scrollTo(id === "#haut" ? 0 : el, { offset: -header() + 1, duration: 1.3, onComplete: done });
  else { scrollTo({ top: id === "#haut" ? 0 : el.getBoundingClientRect().top + scrollY - header() + 1 }); done(); }
});

// Parallaxe : chaque image glisse un peu moins vite que sa section. Lecture d'abord, ecriture ensuite.
const items = [...document.querySelectorAll("[data-px]")];
const near = new Set();
if (items.length) {
  const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? near.add(e.target) : near.delete(e.target))), { rootMargin: "20% 0px" });
  items.forEach((el) => io.observe(el.parentElement));
  let queued = false;
  const update = () => {
    queued = false;
    const vh = innerHeight;
    const moves = [...near].map((box) => {
      const r = box.getBoundingClientRect(), el = box.querySelector("[data-px]");
      return [el, ((r.top + r.height / 2 - vh / 2) / vh) * +el.dataset.px * r.height];
    });
    for (const [el, y] of moves) el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  if (lenis) lenis.on("scroll", ask); else addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  ask();
}
