// Le fond d'ecran.
import * as THREE from "three";
import { createCity } from "./scene.js";
import { Q, LEVELS, levelFor } from "./quality.js";
import { country } from "./traffic.js";
import { demo, demoIcon } from "./demo.js";

const T = window.__TAURI__, q = new URLSearchParams(location.search);
const fr = navigator.language.startsWith("fr");
const tip = document.getElementById("tip"), card = document.getElementById("card");

/* ---------- Icones : toujours rendues en pixels ---------- */
async function getIcon(path) {
  if (!T) return demoIcon(path);
  const i = await T.core.invoke("icon", { path }).catch(() => null);
  if (!i) return null;
  if (i.rgba) return { w: i.w, h: i.h, data: Uint8ClampedArray.from(atob(i.rgba), (k) => k.charCodeAt(0)) };
  return new Promise((ok) => {
    const img = new Image();
    img.onerror = () => ok(null);
    img.onload = () => {
      const c = document.createElement("canvas"); c.width = c.height = 256;
      const x = c.getContext("2d"), iw = img.width || 256, ih = img.height || 256, k = 256 / Math.max(iw, ih);
      x.drawImage(img, 128 - (iw * k) / 2, 128 - (ih * k) / 2, iw * k, ih * k);
      ok({ w: 256, h: 256, data: x.getImageData(0, 0, 256, 256).data });
    };
    img.src = i.url;
  });
}

async function start() {
  /* ---------- Qualite : choisie dans le menu, ou mesuree une fois en auto ---------- */
  const conf = T ? await T.core.invoke("settings") : { quality: q.get("q") || "high", battery: false, real_mouse: true };
  let level = conf.quality, measure = false;
  if (level === "auto") { level = LEVELS[localStorage.auto] ? localStorage.auto : "normal"; measure = !localStorage.auto; }
  if (conf.battery && conf.quality === "auto") { level = "eco"; measure = false; }
  const dpr = devicePixelRatio, W = () => innerWidth * dpr, H = () => innerHeight * dpr;
  const city = createCity({ parent: document.body, quality: level, getIcon, width: W(), height: H() });
  city.renderer.domElement.style.cssText = "display:block;width:100vw;height:100vh";

  /* ---------- L'heure ---------- */
  let skyAt = -Infinity;
  function daylight() {
    skyAt = performance.now();
    const date = new Date();
    if (q.has("h")) { const h = +q.get("h"); date.setHours(Math.floor(h), (h % 1) * 60); }
    city.setDate(date);
  }

  /* ---------- Boucle : zero image en pause ---------- */
  let last = 0, raf = 0, active = true;
  const warm = performance.now() + 9000;
  function loop(now) {
    // Au lancement on laisse quelques secondes a la ville pour se construire, meme sous une fenetre
    if (!active && now > warm) { raf = 0; return; }
    raf = requestAnimationFrame(loop);
    const dt = (now - last) / 1000;
    if (dt < 1 / Q.fps - 0.004) return;
    last = now;
    if (now - skyAt > 120000) daylight();
    city.draw(Math.min(dt, 0.1));
  }
  const play = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const setActive = (on) => { active = on; if (on) play(); else tip.hidden = true; };

  /* ---------- Infos sur une tour ---------- */
  const L = fr
    ? { mem: "Mémoire", cpu: "Processeur", net: "Parle à", none: "personne", close: "Fermer l'appli", sure: "Sûr ?", back: "Retour", odd: "À vérifier : lancée depuis un dossier temporaire ou Téléchargements.", mb: "Mo", gb: "Go" }
    : { mem: "Memory", cpu: "CPU", net: "Talks to", none: "no one", close: "Close app", sure: "Sure?", back: "Back", odd: "Worth a look: running from a temp or Downloads folder.", mb: "MB", gb: "GB" };
  const num = (v, d) => v.toLocaleString(navigator.language, { maximumFractionDigits: d, minimumFractionDigits: d });
  const bytes = (b) => (b > 1 << 30 ? `${num(b / (1 << 30), 1)} ${L.gb}` : `${num(b / (1 << 20), 0)} ${L.mb}`);
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  let open = null, sure = false;
  const at = (x, y) => { ray.setFromCamera(v2.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), city.camera); return city.towers.hit(ray.ray); };
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };

  function fill(a) {
    const dl = el("dl"), rows = [[L.mem, bytes(a.mem)], [L.cpu, `${num(a.cpu, 1)} %`], [L.net, a.countries.map(country).join(", ") || L.none]];
    for (const [k, v] of rows) { const d = el("div"); d.append(el("dt", k), el("dd", v)); dl.append(d); }
    const foot = el("footer");
    if (a.window) { const b = el("button", sure ? L.sure : L.close, "red"); b.dataset.do = "close"; foot.append(b); }
    const back = el("button", L.back); back.dataset.do = "back"; foot.append(back);
    card.replaceChildren(el("h1", a.name), ...(a.odd ? [el("p", L.odd, "odd"), el("p", a.path, "path")] : []), dl, foot);
  }
  function showCard(t, x, y) {
    open = t?.app.id ?? null; sure = false;
    card.hidden = !t;
    if (!t) return;
    fill(t.app);
    card.style.left = Math.max(12, Math.min(x + 18, innerWidth - 290)) + "px";
    card.style.top = Math.max(12, Math.min(y - 60, innerHeight - card.offsetHeight - 70)) + "px";
  }
  // Linux : tous les bureaux n'ont pas de zone de notification, alors clic droit
  function menu(x, y) {
    open = null;
    const names = fr ? { auto: "Automatique", eco: "Économe", normal: "Équilibré", high: "Beau", ultra: "Ultra" } : { auto: "Automatic", eco: "Saver", normal: "Balanced", high: "Pretty", ultra: "Ultra" };
    const list = el("footer"); list.style.flexWrap = "wrap";
    for (const k in names) { const b = el("button", names[k] + (conf.quality === k ? " ✓" : "")); b.dataset.level = k; list.append(b); }
    const foot = el("footer"), quit = el("button", fr ? "Quitter" : "Quit", "red"), back = el("button", L.back);
    quit.dataset.do = "quit"; back.dataset.do = "back"; foot.append(quit, back);
    card.replaceChildren(el("h1", "Mégapole"), list, foot);
    card.hidden = false;
    card.style.left = Math.max(12, Math.min(x, innerWidth - 290)) + "px";
    card.style.top = Math.max(12, Math.min(y, innerHeight - card.offsetHeight - 70)) + "px";
  }
  function cursor([px, py]) {
    const x = px / dpr, y = py / dpr, e = document.elementFromPoint(x, y);
    card.querySelectorAll("button").forEach((b) => b.classList.toggle("over", b === e));
    const text = e?.closest?.("#card") ? null : city.traffic.hit(city.camera, x, y) || at(x, y)?.app.name;
    tip.hidden = !text;
    if (text) { tip.textContent = text; tip.style.left = Math.min(x + 14, innerWidth - tip.offsetWidth - 8) + "px"; tip.style.top = Math.max(4, y - 34) + "px"; }
  }
  function click([px, py]) {
    const x = px / dpr, y = py / dpr, e = document.elementFromPoint(x, y), b = e?.closest?.("button");
    if (b) {
      if (b.dataset.do === "back") return showCard(null);
      if (b.dataset.do === "quit") return T.core.invoke("quit");
      if (b.dataset.level) return T.core.invoke("set_quality", { level: b.dataset.level });
      if (!sure) { sure = true; const t = city.towers.all.get(open); if (t) fill(t.app); return; }
      T?.core.invoke("close_app", { id: open });
      return showCard(null);
    }
    if (!e?.closest?.("#card")) { tip.hidden = true; showCard(at(x, y), x, y); }
  }
  function data(d) {
    city.data(d);
    if (!open) return;
    const t = city.towers.all.get(open);
    if (!t || t.dead) showCard(null); else fill(t.app);
  }

  /* ---------- Depart ---------- */
  addEventListener("resize", () => { city.resize(W(), H()); city.draw(0); });
  // Sous Windows la ville est sous les icones : c'est l'appli qui lui raconte la souris
  if (conf.real_mouse) {
    addEventListener("mousemove", (e) => cursor([e.clientX * dpr, e.clientY * dpr]));
    addEventListener("click", (e) => click([e.clientX * dpr, e.clientY * dpr]));
    addEventListener("contextmenu", (e) => { e.preventDefault(); if (T) menu(e.clientX, e.clientY); });
  }
  daylight(); play();
  if (T) {
    const on = { active: setActive, city: data, cursor, click, reload: () => location.reload() };
    for (const k in on) await T.event.listen(k, (e) => on[k](e.payload));
    T.core.invoke("ready");
    // Une fois les tours debout, on mesure la carte graphique pour choisir le niveau
    if (measure) setTimeout(() => { const ms = city.bench(); localStorage.auto = levelFor(ms); T.core.invoke("log", { text: `auto ${ms.toFixed(1)} ms ${localStorage.auto}` }); if (localStorage.auto !== level) location.reload(); }, 6000);
  } else {
    data(demo());
    window.mega = city;
    // ?ff : avance rapide, pour les captures
    if (q.has("ff")) setTimeout(() => { for (let i = 0; i < 260; i++) city.draw(0.1); document.title = "pret " + city.bench().toFixed(1); }, 1500);
  }
}
start();
