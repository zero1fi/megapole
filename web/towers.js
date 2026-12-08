// Les tours : une par appli ouverte. Les petites devant, les grandes derriere.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ROWS, ODD_SLOTS, block, facade } from "./city.js";
import { makeSigns, CROWN } from "./signs.js";

const BASE = 0.85;
const box = (w, y0, y1, d = w, x = 0, z = 0) => new THREE.BoxGeometry(w, y1 - y0, d).translate(x, (y0 + y1) / 2, z).toNonIndexed();

// Un prisme qui se tord ou se resserre en montant (hauteur 1)
function prism(sides, radius, turn) {
  const n = 36, pos = [], uv = [], side = Math.round((2 * radius(0.5) * Math.sin(Math.PI / sides)) / 0.42) * 0.42;
  const at = (i, k) => { const t = i / n, r = radius(t), a = (k / sides + 0.5 / sides) * 6.28319 + turn * (t - 1); return [Math.sin(a) * r, t, Math.cos(a) * r]; };
  for (let i = 0; i < n; i++) for (let k = 0; k < sides; k++) {
    const a = at(i, k), b = at(i, k + 1), c = at(i + 1, k + 1), d = at(i + 1, k), u = side * k, w = u + side;
    pos.push(...a, ...b, ...c, ...a, ...c, ...d);
    for (const e of [u, w, w, u, w, u]) uv.push(e, 0);
  }
  for (let k = 0; k < sides; k++) pos.push(...at(n, k), ...at(n, k + 1), 0, 1, 0), uv.push(0, 0, 0, 0, 0, 0);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

// Forme, largeur et profondeur du dernier etage, et si les fenetres suivent le deroule
const SHAPES = [
  { g: mergeGeometries([box(5.4, 0, 0.45), box(4.9, 0.45, 0.78), box(4.5, 0.78, 1)]), w: 4.7, d: 4.7, u: 0 },
  { g: prism(4, () => 3.35, 0.55), w: 4.9, d: 4.9, u: 1 },
  { g: prism(8, (t) => 2.95 - 0.55 * t * t, 0), w: 4.7, d: 4.5, u: 1 },
  { g: mergeGeometries([box(2, 0, 1, 4.2, -1.55), box(2, 0, 1, 4.2, 1.55), box(1.2, 0.6, 0.66, 2.4), box(1.2, 0.3, 0.35, 2.4)]), w: 5.3, d: 4.4, u: 0 },
  { g: prism(4, (t) => 3.7 - 0.45 * t ** 1.5, 0), w: 4.8, d: 4.8, u: 1 },
  { g: prism(6, (t) => 2.75 + 0.35 * Math.sin(t * 3.14), 0.5), w: 4.9, d: 4.6, u: 1 },
];
const TONES = ["#8d949c", "#b9b2a4", "#6d5846", "#42566e", "#cfc8ba", "#5f7078"];
// Hauteur mini et maxi de chaque rangee : le dernier etage depasse toujours de la rangee de devant
const RANGE = [[5, 11], [10, 16], [15.5, 24], [22.5, 35]];

function hash(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }

export class Towers {
  constructor(scene, getIcon) { this.scene = scene; this.getIcon = getIcon; this.all = new Map(); this.night = 0; this.key = ""; }

  // Range les applis par memoire, de la rangee de devant a celle du fond
  layout() {
    const live = [...this.all.values()].filter((t) => !t.dead);
    const normal = live.filter((t) => !t.app.odd).sort((a, b) => a.app.mem - b.app.mem), total = ROWS.flat().length;
    const rowOf = ROWS.flatMap((r, j) => r.map(() => j)), want = ROWS.map(() => []);
    normal.slice(-total).forEach((t, i, l) => want[rowOf[Math.floor(((i + 0.5) * total) / l.length)]].push(t));
    want.forEach((list, j) => {
      const row = ROWS[j].map(String), kept = new Set();
      // Celles qui sont deja dans la bonne rangee ne bougent pas
      for (const t of list) if (row.includes(t.slot)) kept.add(t.slot);
      const free = row.filter((s) => !kept.has(s)).sort((a, b) => Math.abs(parseInt(a) - 1) - Math.abs(parseInt(b) - 1));
      for (const t of list) { if (!row.includes(t.slot)) t.slot = free.shift() || ""; t.row = j; }
    });
    const odd = ODD_SLOTS.map(String), used = new Set(live.filter((t) => t.app.odd).map((t) => t.slot));
    for (const t of live) if (t.app.odd && !odd.includes(t.slot)) { t.slot = odd.find((s) => !used.has(s)) || ""; used.add(t.slot); }
  }

  async build(t) {
    const a = t.app, icon = await this.getIcon(a.path), h = hash(a.id), shape = SHAPES[h % SHAPES.length];
    if (this.all.get(a.id) !== t) return;
    t.signs = makeSigns(a.name, icon, a.odd ? new THREE.Color("#ff2a1a") : null, shape.w, shape.d);
    t.brand = { color: { value: t.signs.color }, k: { value: 1 }, top: { value: 0 } };
    t.mat = facade({ color: a.odd ? "#14151a" : TONES[(h >>> 4) % TONES.length], roughness: 0.4, metalness: 0.25 }, 0.92, shape.u, t.brand);
    t.body = new THREE.Mesh(shape.g, t.mat); t.body.castShadow = t.body.receiveShadow = true;
    const podium = new THREE.Mesh(new THREE.BoxGeometry(6.2, 1, 6.2).translate(0, 0.5, 0), t.mat); podium.castShadow = true;
    t.beacon = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), new THREE.MeshBasicMaterial({ color: "#ff2a1a" })); t.beacon.position.set(shape.w * 0.25, CROWN + 1.9, -0.4);
    t.signs.crown.add(t.beacon);
    t.signs.blade.position.set(shape.w / 2 - 0.5, 0, shape.d / 2 + 0.12);
    const g = new THREE.Group();
    g.add(t.body, podium, t.signs.crown, t.signs.blade);
    g.visible = false;
    t.group = g; t.at = null; t.h = 0;
    this.scene.add(g); t.signs.paint(this.night);
  }

  light(night) { this.night = night; for (const t of this.all.values()) t.signs?.paint(night); }

  data(apps) {
    const seen = new Set();
    for (const a of apps) {
      seen.add(a.id);
      const t = this.all.get(a.id);
      if (t) { t.app = a; t.dead = false; } else { const k = { app: a, h: 0, goal: 0, slot: "", row: 0, dead: false }; this.all.set(a.id, k); this.build(k); }
    }
    for (const [id, t] of this.all) if (!seen.has(id)) { if (t.group) t.dead = true; else this.all.delete(id); }
    // On ne redistribue les places que si une appli s'ouvre ou se ferme
    const key = [...seen].sort().join();
    if (key !== this.key) { this.key = key; this.layout(); }
    for (const t of this.all.values()) {
      const raw = 5 + 3.6 * Math.log2(1 + t.app.mem / 1048576 / 45), [lo, hi] = RANGE[t.row];
      t.goal = t.app.odd ? 6 : Math.min(hi, Math.max(lo, raw));
    }
  }

  // Renvoie vrai tant que quelque chose bouge : il faut recalculer les ombres
  tick(dt, time) {
    let moving = false;
    for (const [id, t] of this.all) {
      if (!t.group) continue;
      // Changement de place : la tour descend, puis remonte ailleurs
      if ((t.dead || t.at !== t.slot) && t.h < 0.3) {
        moving = true;
        if (t.dead) { this.scene.remove(t.group); t.signs.dispose(); t.mat.dispose(); this.all.delete(id); continue; }
        t.at = t.slot; t.group.visible = !!t.slot;
        if (t.slot) { const [x, z] = block(...t.slot.split(",").map(Number)); t.group.position.set(x, BASE, z); }
      }
      if (!t.at) continue;
      const d = (t.dead || t.at !== t.slot ? 0 : t.goal) - t.h;
      if (Math.abs(d) > 0.02) {
        t.h = Math.max(0, t.h + d * Math.min(1, dt * 1.1) + Math.sign(d) * Math.min(Math.abs(d), dt * 0.5));
        if (Math.abs(d) > 0.3) moving = true;
        t.body.scale.y = Math.max(0.01, t.h); t.signs.crown.position.y = t.h; t.brand.top.value = BASE + t.h;
        const k = Math.min(1, (t.h - 1.2) / t.signs.bladeH);
        t.signs.blade.visible = k > 0.3;
        t.signs.blade.scale.setScalar(Math.max(k, 0.01)); t.signs.blade.position.y = t.h - 0.3 - (t.signs.bladeH * k) / 2;
      }
      t.beacon.visible = Math.sin(time * 2.2 + t.group.position.x) > 0.2;
    }
    return moving;
  }

  hit(ray) {
    let best = null, near = Infinity; const b = new THREE.Box3(), p = new THREE.Vector3();
    for (const t of this.all.values()) {
      if (!t.group?.visible || t.dead) continue;
      const { x, z } = t.group.position;
      b.min.set(x - 2.9, 0, z - 2.9); b.max.set(x + 2.9, t.h + CROWN + BASE, z + 2.9);
      if (ray.intersectBox(b, p)) { const d = p.distanceTo(ray.origin); if (d < near) { near = d; best = t; } }
    }
    return best;
  }
}
