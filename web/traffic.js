// Routes completes, voitures, et camions qui partent vers les vrais pays contactes par les applis.
import * as THREE from "three";
import * as FLAGS from "country-flag-icons/string/3x2";
import { U, A, FAR, rnd } from "./city.js";
import { Q } from "./quality.js";
import { cutout, texture } from "./signs.js";

/* ---------- Trajets : virages arrondis, points a distance egale ---------- */
const N = 256, Y = 1.08;
function route(pts) {
  const curve = new THREE.CurvePath(), v = pts.map((p) => new THREE.Vector3(...p));
  let from = v[0];
  for (let i = 1; i < v.length - 1; i++) {
    const r = Math.min(1.6, v[i].distanceTo(v[i - 1]) / 2, v[i].distanceTo(v[i + 1]) / 2);
    const a = v[i].clone().lerp(v[i - 1], r / v[i].distanceTo(v[i - 1])), b = v[i].clone().lerp(v[i + 1], r / v[i].distanceTo(v[i + 1]));
    curve.add(new THREE.LineCurve3(from, a)); curve.add(new THREE.QuadraticBezierCurve3(a, v[i], b)); from = b;
  }
  curve.add(new THREE.LineCurve3(from, v.at(-1)));
  curve.arcLengthDivisions = 400;
  const len = curve.getLength(), at = [];
  for (let i = 0; i < N; i++) at.push(curve.getPointAt(i / (N - 1)));
  return { at, len };
}
// Aucune route ne s'arrete a l'ecran : elles finissent dans la brume, hors champ ou de l'autre cote du pont
const toBridge = [[-13, Y, -3], [A.x, A.y, A.z], [FAR.x, FAR.y, FAR.z]];
const ROUTES = [
  route([[-5, Y, -185], [-5, Y, -3], ...toBridge]),
  route([[115, Y, -3], ...toBridge]),
  ...[-15, -5, 5, 15, 25, 35, 45].map((x) => route([[x, Y, -185], [x, Y, 17], [115, Y, 17]])),
  ...[7, -13, -23, -33].map((z) => route([[115, Y, z], [-25, Y, z], [-25, Y, -185]])),
  route([[115, Y, 17], [-25, Y, 17], [-25, Y, -185]]),
];
const EXIT = route([[-5, Y, -45], [-5, Y, -3], ...toBridge]);

/* ---------- Voitures : tout est calcule par la carte graphique ---------- */
function cars(scene) {
  const MAX = Math.round(520 * Q.cars), data = new Float32Array(N * ROUTES.length * 4);
  ROUTES.forEach((r, j) => r.at.forEach((p, i) => data.set([p.x, p.y, p.z, 1], (j * N + i) * 4)));
  const tex = new THREE.DataTexture(data, N, ROUTES.length, THREE.RGBAFormat, THREE.FloatType); tex.needsUpdate = true;
  const g = new THREE.InstancedBufferGeometry(), b = new THREE.BoxGeometry(0.42, 0.3, 0.9);
  g.index = b.index; g.setAttribute("position", b.attributes.position);
  const o = [], c = [], paint = ["#e8e4da", "#20242b", "#a82c22", "#8c949c", "#28406b", "#d7a03c"].map((k) => new THREE.Color(k));
  for (let i = 0; i < MAX; i++) {
    const r = i % 6 === 0 ? i % 12 ? 1 : 0 : 2 + Math.floor(rnd(0, ROUTES.length - 2));
    o.push(r, rnd(), rnd(3, 5) / ROUTES[r].len, rnd() < 0.5 ? 1 : -1);
    c.push(...paint[Math.floor(rnd(0, 6))].toArray());
  }
  g.setAttribute("o", new THREE.InstancedBufferAttribute(new Float32Array(o), 4));
  g.setAttribute("c", new THREE.InstancedBufferAttribute(new Float32Array(c), 3));
  g.instanceCount = 80;
  const m = new THREE.ShaderMaterial({
    uniforms: { time: U.time, night: U.night, routes: { value: tex } },
    vertexShader: `attribute vec4 o; attribute vec3 c; uniform float time; uniform sampler2D routes; varying vec3 vC, vP;
      vec3 at(float t){ float x = clamp(t, 0., 1.) * ${N - 1}.; int i = min(int(x), ${N - 2}); return mix(texelFetch(routes, ivec2(i, int(o.x)), 0).xyz, texelFetch(routes, ivec2(i + 1, int(o.x)), 0).xyz, x - float(i)); }
      void main(){ float t = fract(o.y + time * o.z); if (o.w < 0.) t = 1. - t;
        vec3 p = at(t), f = normalize(at(t + .003) - at(t - .003)) * o.w, r = normalize(vec3(-f.z, 0., f.x)), u = cross(r, f);
        float s = smoothstep(0., .012, t) * smoothstep(1., .988, t);
        vC = c; vP = position;
        gl_Position = projectionMatrix * viewMatrix * vec4(p + r * .55 + (r * position.x + u * position.y + f * position.z) * s, 1.); }`,
    fragmentShader: `uniform float night; varying vec3 vC, vP;
      void main(){ vec3 col = vC * mix(.75, .04, night) * (vP.y > .1 ? 1. : .7);
        if (vP.z > .44) col = mix(col, vec3(3.2, 2.6, 1.7), night * .95); if (vP.z < -.44) col = mix(col, vec3(3., .2, .1), night * .95);
        gl_FragColor = vec4(col, 1.); }`,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; scene.add(mesh);
  return (k) => (g.instanceCount = Math.round(MAX * Math.max(0.1, Math.min(1, k))));
}

/* ---------- Drapeaux ---------- */
const flagCache = new Map();
function flag(code) {
  if (!flagCache.has(code)) flagCache.set(code, new Promise((ok) => {
    const svg = FLAGS[code];
    if (!svg) return ok(null);
    const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null);
    i.src = "data:image/svg+xml;utf8," + encodeURIComponent(svg.replace("<svg ", '<svg width="342" height="228" '));
  }));
  return flagCache.get(code);
}
const region = new Intl.DisplayNames([navigator.language], { type: "region" });
export const country = (c) => { try { return region.of(c); } catch { return c; } };
const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
function drawFlag(x, img, l, t, w, h) { if (img) x.drawImage(img, l, t, w, h); else { x.fillStyle = "#777"; x.fillRect(l, t, w, h); } }

/* ---------- Le panneau au bord de l'eau ---------- */
function board(scene) {
  const [c, x] = canvas(640, 440), tex = texture(c), g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ map: tex });
  const steel = new THREE.MeshStandardMaterial({ color: "#6d737b", roughness: 0.5, metalness: 0.4 });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(10.2, 7), mat); face.position.set(0, 5.6, 0.12);
  const back = new THREE.Mesh(new THREE.BoxGeometry(10.4, 7.2, 0.2), steel); back.position.y = 5.6; back.castShadow = true;
  for (const s of [-3.6, 3.6]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 5.6, 8), steel); p.position.set(s, 2.8, -0.2); g.add(p); }
  g.add(face, back); g.position.set(20, 0.8, 18.7); g.rotation.y = -0.1; g.scale.setScalar(0.72); scene.add(g);
  const fr = navigator.language.startsWith("fr");
  let key = "";
  return {
    light: (night) => mat.color.setScalar(0.92 - night * 0.4),
    async set(home, list) {
      const k = home + list.map((d) => d.code + d.n).join();
      if (k === key) return;
      key = k;
      const rows = list.slice(0, 4), img = await Promise.all([home, ...rows.map((d) => d.code)].map(flag));
      if (k !== key) return;
      x.fillStyle = "#12428f"; x.fillRect(0, 0, 640, 440);
      x.strokeStyle = "#fff"; x.lineWidth = 8; x.beginPath(); x.roundRect(12, 12, 616, 416, 22); x.stroke();
      x.textBaseline = "middle"; x.fillStyle = "#fff";
      x.font = "700 46px 'Segoe UI'"; drawFlag(x, img[0], 40, 42, 75, 50); x.fillStyle = "#fff"; x.fillText(`${fr ? "Départ" : "From"} ${country(home)}`, 136, 69, 470);
      x.fillRect(36, 116, 568, 5);
      rows.forEach((d, i) => { const y = 164 + i * 70; drawFlag(x, img[i + 1], 78, y - 24, 72, 48); x.fillStyle = "#fff"; x.font = "700 44px 'Segoe UI'"; x.fillText("←", 30, y - 3); x.font = "600 46px 'Segoe UI'"; x.fillText(country(d.code), 172, y, 430); });
      if (!rows.length) { x.font = "600 44px 'Segoe UI'"; x.fillText(fr ? "Aucun départ à l'étranger" : "No trips abroad", 44, 200, 550); }
      tex.needsUpdate = true;
    },
  };
}

/* ---------- Les camions ---------- */
function trucks(scene, getIcon) {
  const MAX = 6, SPEED = 4.2, list = [], icons = new Map();
  const tire = new THREE.MeshStandardMaterial({ color: "#14161a" }), white = new THREE.MeshStandardMaterial({ color: "#e9e4da", roughness: 0.5 });
  const tail = new THREE.MeshBasicMaterial({ color: "#ff2a18" }), head = new THREE.MeshBasicMaterial({ color: "#fff0cc" });
  const mesh = (g, m, w, h, d, x, y, z) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); k.position.set(x, y, z); g.add(k); return k; };
  for (let i = 0; i < MAX; i++) {
    const [fc, fx] = canvas(192, 128), ft = texture(fc), [lc, lx] = canvas(512, 112), lt = texture(lc);
    const g = new THREE.Group(), box = new THREE.MeshBasicMaterial({ map: ft });
    mesh(g, box, 1.25, 1.3, 2.5, 0, 1.0, -0.3); mesh(g, tire, 1.1, 0.35, 3.4, 0, 0.18, 0.1); mesh(g, white, 1.15, 1.05, 0.85, 0, 0.8, 1.45);
    for (const s of [-0.42, 0.42]) { mesh(g, tail, 0.22, 0.12, 0.05, s, 0.3, -1.62); mesh(g, head, 0.22, 0.14, 0.05, s, 0.5, 1.9); }
    const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: lt, transparent: true, depthTest: false, fog: false }));
    label.scale.set(8.2, 1.8, 1); label.position.y = 3.3; label.renderOrder = 5; g.add(label);
    g.visible = false; scene.add(g);
    list.push({ g, fx, ft, lx, lt, label, box, d: -(i / MAX) * EXIT.len, trip: null });
  }
  let trips = [], next = 0, home = "FR";
  async function load(t, trip) {
    t.trip = trip;
    const key = trip.app.path;
    if (!icons.has(key)) icons.set(key, getIcon(key, trip.app));
    const [img, icon] = await Promise.all([flag(trip.code), icons.get(key)]);
    if (t.trip !== trip) return;
    drawFlag(t.fx, img, 0, 0, 192, 128); t.ft.needsUpdate = true;
    const x = t.lx; x.clearRect(0, 0, 512, 112);
    x.font = "700 50px 'Segoe UI'"; x.textBaseline = "middle";
    const name = country(trip.code), w = Math.min(x.measureText(name).width, 250), all = 24 + 64 + 62 + 84 + 18 + w + 28, l = (512 - all) / 2;
    x.fillStyle = "#0a1020e0"; x.beginPath(); x.roundRect(l, 10, all, 92, 14); x.fill();
    x.drawImage(cutout(icon, trip.app.name)[0], l + 20, 24, 64, 64);
    x.fillStyle = "#fff6e6"; x.fillText("→", l + 92, 52); drawFlag(x, img, l + 150, 28, 84, 56); x.fillStyle = "#fff6e6"; x.fillText(name, l + 252, 56, 250);
    t.lt.needsUpdate = true;
  }
  const point = (d) => { const f = Math.max(0, Math.min(1, d / EXIT.len)) * (N - 1), i = Math.min(N - 2, Math.floor(f)); return EXIT.at[i].clone().lerp(EXIT.at[i + 1], f - i); };
  // Le camion ne montre son etiquette qu'une fois sorti des immeubles
  const start = 45, end = EXIT.len - 45, dir = new THREE.Vector3(), p2 = new THREE.Vector3();
  return {
    set(h, t) { home = h; trips = t; },
    light(night) { for (const t of list) { t.box.color.setScalar(0.95 - night * 0.35); t.label.material.color.setScalar(0.95 - night * 0.1); } },
    tick(dt) {
      for (const t of list) {
        t.d += SPEED * dt;
        if (t.d > EXIT.len) { t.d -= EXIT.len; t.trip = null; }
        if (!t.trip) { if (t.d >= 0 && t.d < EXIT.len * 0.9 && trips.length) load(t, trips[next++ % trips.length]); else { t.g.visible = false; continue; } }
        t.g.visible = t.d >= 0;
        const p = point(t.d); dir.copy(point(t.d + 1)).sub(point(t.d - 1)).normalize();
        p.x -= dir.z * 0.6; p.z += dir.x * 0.6; p.y -= 0.12;
        t.g.position.copy(p); t.g.lookAt(p2.copy(p).add(dir));
        t.label.material.opacity = THREE.MathUtils.smoothstep(t.d, start, start + 5) * (1 - THREE.MathUtils.smoothstep(t.d, end, end + 12));
      }
    },
    // Premier coup d'oeil : des camions sont deja sur le pont
    spread() { list.forEach((t, i) => (t.d = ((i + 0.6) / MAX) * EXIT.len)); },
    hit(camera, x, y) {
      for (const t of list) {
        if (!t.g.visible || !t.trip || t.label.material.opacity < 0.3) continue;
        p2.copy(t.g.position); p2.y += 2; p2.project(camera);
        if (Math.hypot(((p2.x + 1) / 2) * innerWidth - x, ((1 - p2.y) / 2) * innerHeight - y) < 34) return `${t.trip.app.name} : ${country(home)} → ${country(t.trip.code)}`;
      }
    },
  };
}

export function buildTraffic(scene, getIcon) {
  const count = cars(scene), sign = board(scene), fleet = trucks(scene, getIcon);
  fleet.spread();
  return {
    data(d) {
      count(0.12 + Math.log10(1 + d.net / 5000) * 0.28);
      const home = d.home || new Intl.Locale(navigator.language).maximize().region, by = new Map(), trips = [];
      // Un pays apres l'autre plutot que tous ceux de la meme appli a la suite
      for (let k = 0; k < 12; k++) for (const app of d.apps) { const code = app.countries.filter((c) => c !== home)[k]; if (code) { trips.push({ app, code }); by.set(code, (by.get(code) || 0) + 1); } }
      sign.set(home, [...by].map(([code, n]) => ({ code, n })).sort((a, b) => b.n - a.n || a.code.localeCompare(b.code)));
      fleet.set(home, trips);
    },
    light(night) { sign.light(night); fleet.light(night); },
    tick: fleet.tick,
    hit: fleet.hit,
  };
}
