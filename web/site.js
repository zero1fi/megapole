// La ville dans la page du site : le defilement change l'heure et la camera.
import { createCity } from "./scene.js";
import { demo, demoIcon } from "./demo.js";

const $ = (s) => document.querySelector(s), all = (s) => [...document.querySelectorAll(s)];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const small = () => innerWidth < 820;
const stage = $("#ville");
let paused = false, city;

function size() {
  const k = Math.min(devicePixelRatio, small() ? 1.5 : 1.25) * scale;
  return [stage.clientWidth * k, stage.clientHeight * k];
}
let scale = 1;

/* ---------- Plans de camera, un par section ---------- */
const nums = (s) => s.split(",").map(Number);
const shots = all("[data-eye]").map((el) => ({ el, eye: nums(el.dataset.eye), look: nums(el.dataset.look), hour: +el.dataset.hour, side: +(el.dataset.side || 0) }));
const now = { eye: [...shots[0].eye], look: [...shots[0].look], hour: shots[0].hour, side: shots[0].side };
const goal = structuredClone(now);
const ease = (t) => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;

function aim() {
  const mid = scrollY + innerHeight / 2, at = shots.map((s) => s.el.offsetTop + s.el.offsetHeight / 2);
  let i = 0;
  while (i < at.length - 2 && mid > at[i + 1]) i++;
  const a = shots[i], b = shots[i + 1] || a;
  // La camera reste posee au milieu d'une section et voyage entre deux
  const t = ease(Math.max(0, Math.min(1, ((mid - at[i]) / (at[i + 1] - at[i] || 1) - 0.25) / 0.5)));
  const far = small() ? 1.18 : 1;
  for (let k = 0; k < 3; k++) {
    goal.look[k] = mix(a.look[k], b.look[k], t);
    goal.eye[k] = goal.look[k] + (mix(a.eye[k], b.eye[k], t) - goal.look[k]) * far;
  }
  goal.hour = mix(a.hour, b.hour, t);
  goal.side = mix(a.side, b.side, t);
}

/* ---------- Heure ---------- */
let shown = -9, shownAt = -1e9;
function daylight(t) {
  if (Math.abs(now.hour - shown) < 0.04 || t - shownAt < 90) return;
  shown = now.hour; shownAt = t;
  const h = now.hour % 24, d = new Date(2026, 11, 8, Math.floor(h), (h % 1) * 60);
  city.setDate(d);
}

/* ---------- Boucle ---------- */
let last = 0, count = 0, since = 0, slow = 0;
const fps = $("#fps");
function frame(dt) {
  const k = dt ? 1 - Math.exp(-dt * 5) : 1;
  for (let i = 0; i < 3; i++) { now.eye[i] = mix(now.eye[i], goal.eye[i], k); now.look[i] = mix(now.look[i], goal.look[i], k); }
  now.hour = mix(now.hour, goal.hour, k); now.side = mix(now.side, goal.side, k);
  city.shot = { eye: now.eye, look: now.look };
  // Le panneau prend un cote de l'ecran : on pousse la ville de l'autre
  const { x: w, y: h } = { x: stage.clientWidth, y: stage.clientHeight };
  const dx = small() ? 0 : now.side * w * 0.17, dy = small() ? h * mix(-0.1, 0.17, Math.min(1, Math.abs(now.side))) : 0;
  city.camera.setViewOffset(w, h, dx, dy, w, h);
  daylight(performance.now());
  city.draw(dt);
  count++;
}
function loop(t) {
  requestAnimationFrame(loop);
  if (t - since > 1000) {
    const v = Math.round((count * 1000) / (t - since));
    if (fps) fps.textContent = v;
    // Machine qui peine : on baisse la definition, jusqu'a deux fois
    if (!paused && since && document.hasFocus() && v < 20) { if (++slow > 2 && scale > 0.5) { slow = 0; scale *= 0.72; city.resize(...size()); } } else slow = 0;
    count = 0; since = t;
  }
  if (paused) { last = t; return; }
  const dt = (t - last) / 1000;
  if (dt < 1 / 32) return;
  last = t;
  frame(Math.min(dt, 0.08));
}

/* ---------- Applis de demonstration ---------- */
const apps = demo().apps;
let n = apps.length - 2, cpu = 25;
const send = () => city.data({ ...demo(cpu), apps: apps.slice(0, n) });

function controls() {
  const add = $("#ouvrir"), del = $("#fermer"), name = $("#appli"), wheel = $("#cpu");
  const show = () => { add.disabled = n >= apps.length; del.disabled = n <= 3; if (name) name.textContent = n; };
  add.onclick = () => { n++; send(); show(); poke(); };
  del.onclick = () => { n--; send(); show(); poke(); };
  wheel.oninput = () => { cpu = +wheel.value; $("#cpuv").textContent = cpu + " %"; send(); poke(); };
  show();
  const win = $("#fenetre"), toggle = (on) => { paused = on; win.hidden = !on; $("#pause").setAttribute("aria-pressed", on); $("#pause").textContent = on ? window.TXT.pauseOff : window.TXT.pauseOn; };
  $("#pause").onclick = () => toggle(!paused);
  win.querySelector("button").onclick = () => toggle(false);
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && paused) toggle(false); }).observe($("#jeu"));
}
// Mouvement reduit : la ville ne s'anime pas, elle saute a son nouvel etat
const poke = () => { if (still) { for (let i = 0; i < 120; i++) city.draw(0.08); frame(0); } };

try {
  city = createCity({ parent: stage, quality: "normal", getIcon: demoIcon, width: size()[0], height: size()[1] });
  const c = city.renderer.domElement;
  city.resize(...size());
  aim(); Object.assign(now, structuredClone(goal));
  send(); controls();
  daylight(performance.now());
  let w = innerWidth;
  addEventListener("resize", () => {
    // Sur telephone la barre d'adresse change la hauteur sans arret : on l'ignore
    if (innerWidth === w && small()) return aim();
    w = innerWidth; city.resize(...size()); aim(); if (still || paused) frame(0);
  });
  addEventListener("scroll", () => { aim(); if (still) frame(0); }, { passive: true });
  c.addEventListener("webglcontextlost", () => stage.classList.remove("ok"));
  if (still) setTimeout(() => { poke(); stage.classList.add("ok"); }, 300);
  else { requestAnimationFrame(loop); setTimeout(() => stage.classList.add("ok"), 250); }
  window.mega = city;
} catch (e) {
  // Pas de WebGL : l'image fixe reste en place
  document.documentElement.classList.add("sans3d");
  console.warn(e);
}
