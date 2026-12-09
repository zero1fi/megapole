// La ville vivante du site. Un seul moteur 3D, qui passe d'un cadre a l'autre :
// le cadre le plus visible recoit la ville, les autres gardent leur image fixe.
import { createCity } from "./scene.js";
import { demo, demoIcon } from "./demo.js";

const $ = (s) => document.querySelector(s);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const frames = [...document.querySelectorAll("[data-live]")];
const nums = (s) => s.split(",").map(Number);
let city, canvas, current = null, paused = false, scale = 1;

function size(f) {
  const k = Math.min(devicePixelRatio, innerWidth < 900 ? 1.5 : 1.25) * scale;
  return [Math.max(2, f.clientWidth * k), Math.max(2, f.clientHeight * k)];
}

/* ---------- Le cadre actif ---------- */
function use(f) {
  if (current === f) return;
  current = f;
  if (!f) return;
  canvas.classList.remove("on");
  f.querySelector("img").after(canvas);
  city.resize(...size(f));
  city.shot = { eye: nums(f.dataset.eye), look: nums(f.dataset.look) };
  const h = +f.dataset.hour;
  city.setDate(new Date(2026, 11, 8, Math.floor(h), (h % 1) * 60));
  // Deux images d'avance avant de montrer la toile, pour ne jamais voir de cadre vide
  city.draw(0.05); city.draw(0.05);
  requestAnimationFrame(() => canvas.classList.add("on"));
}
const ratio = new Map();
const pick = () => {
  let best = null, top = 0.18;
  for (const [f, r] of ratio) if (r > top) { top = r; best = f; }
  use(best);
};

/* ---------- Boucle : 30 images/s au plus, rien quand aucun cadre n'est visible ---------- */
let last = 0, count = 0, since = 0, slow = 0;
const fps = $("#fps");
function loop(t) {
  requestAnimationFrame(loop);
  if (t - since > 1000) {
    const v = Math.round((count * 1000) / (t - since));
    if (fps) fps.textContent = paused ? 0 : v;
    // Machine qui peine : on baisse la definition, deux fois au plus
    if (current && !paused && since && document.hasFocus() && v < 20) { if (++slow > 2 && scale > 0.55) { slow = 0; scale *= 0.75; city.resize(...size(current)); } } else slow = 0;
    count = 0; since = t;
  }
  if (!current || paused) { last = t; return; }
  const dt = (t - last) / 1000;
  if (dt < 1 / 31) return;
  last = t;
  city.draw(Math.min(dt, 0.08));
  count++;
}
// Mouvement reduit : la ville ne s'anime pas, elle saute directement a son nouvel etat
const poke = () => { if (still && current) { for (let i = 0; i < 120; i++) city.draw(0.08); } };

/* ---------- Applis de demonstration ---------- */
const apps = demo().apps;
let n = apps.length - 2, cpu = 25;
const send = () => city.data({ ...demo(cpu), apps: apps.slice(0, n) });

function controls() {
  const add = $("#ouvrir"), del = $("#fermer"), count = $("#appli"), wheel = $("#cpu");
  const show = () => { add.disabled = n >= apps.length; del.disabled = n <= 3; count.textContent = n; };
  add.onclick = () => { n++; send(); show(); poke(); };
  del.onclick = () => { n--; send(); show(); poke(); };
  wheel.oninput = () => { cpu = +wheel.value; $("#cpuv").textContent = cpu + " %"; wheel.style.setProperty("--p", cpu + "%"); send(); poke(); };
  show();
  const win = $("#fenetre"), btn = $("#pause");
  const toggle = (on) => { paused = on; win.hidden = !on; btn.setAttribute("aria-pressed", on); btn.firstElementChild.textContent = on ? window.TXT.pauseOff : window.TXT.pauseOn; if (on) fps.textContent = 0; };
  btn.onclick = () => toggle(!paused);
  win.querySelector("button").onclick = () => toggle(false);
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && paused) toggle(false); }).observe($("#jeu"));
}

try {
  if (!frames.length) throw new Error("aucun cadre");
  city = createCity({ parent: frames[0], quality: "normal", getIcon: demoIcon, width: 640, height: 400 });
  canvas = city.renderer.domElement;
  send(); controls();
  // Un cadre devient actif quand il est bien visible
  const io = new IntersectionObserver((es) => { es.forEach((e) => ratio.set(e.target, e.isIntersecting ? e.intersectionRatio : 0)); pick(); }, { threshold: [0, 0.2, 0.4, 0.6, 0.8, 1] });
  frames.forEach((f) => io.observe(f));
  new ResizeObserver(() => { if (current) { city.resize(...size(current)); if (still || paused) city.draw(0); } }).observe(document.body);
  canvas.addEventListener("webglcontextlost", () => canvas.remove());
  if (still) {
    // Une ville deja construite, dessinee seulement quand on change de cadre ou de reglage
    for (let i = 0; i < 200; i++) city.draw(0.08);
  } else requestAnimationFrame(loop);
  window.mega = city;
} catch (e) {
  // Pas de WebGL : les images fixes restent en place
  document.documentElement.classList.add("sans3d");
  console.warn(e);
}
