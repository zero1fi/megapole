// Le dernier etage de chaque tour : un bloc de verre sombre avec le logo retroeclaire sur sa facade,
// et le nom de l'appli en lettres verticales, plaque contre l'immeuble.
import * as THREE from "three";

const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d", { willReadFrequently: true })]; };
export const texture = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// L'icone sans ses marges vides, centree dans un carre, jamais deformee
export function cutout(icon, name) {
  const [c, x] = canvas(256, 256);
  x.imageSmoothingQuality = "high";
  if (!icon) {
    x.fillStyle = "#f3ead9"; x.font = "900 230px Segoe UI, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText((name[0] || "?").toUpperCase(), 128, 140);
    return [c, x];
  }
  const { w, h, data } = icon, [t, tx] = canvas(w, h);
  tx.putImageData(new ImageData(data, w, h), 0, 0);
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (data[(j * w + i) * 4 + 3] > 40) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); }
  const iw = x1 - x0 + 1, ih = y1 - y0 + 1, k = 256 / Math.max(iw, ih);
  if (iw > 0) x.drawImage(t, x0, y0, iw, ih, 128 - (iw * k) / 2, 128 - (ih * k) / 2, iw * k, ih * k);
  return [c, x];
}

// Couleur dominante (creme si l'icone est grise), et forme : tuile pleine ou logo decoupe
function study(x) {
  const d = x.getImageData(0, 0, 256, 256).data, color = new THREE.Color("#ffdca6");
  let r = 0, g = 0, b = 0, n = 0, area = 0;
  for (let i = 0; i < d.length; i += 16) {
    const hi = Math.max(d[i], d[i + 1], d[i + 2]), sat = hi - Math.min(d[i], d[i + 1], d[i + 2]), k = (d[i + 3] / 255) * sat * hi;
    area += d[i + 3] / 255; r += d[i] * k; g += d[i + 1] * k; b += d[i + 2] * k; n += k;
  }
  if (n / (area || 1) > 2200) { color.setRGB(r / n / 255, g / n / 255, b / n / 255, THREE.SRGBColorSpace); const h = {}; color.getHSL(h); color.setHSL(h.h, Math.max(0.6, Math.min(h.s, 0.95)), 0.5); }
  return { color, tile: area / (d.length / 16) > 0.82 };
}

export function shortName(name) {
  name = name.replace(/[®™]/g, "").trim();
  if (name.length <= 11) return name.toUpperCase();
  let w = name.split(/[ ._]/)[0];
  if (w.length > 11) w = w.replace(/([a-z])([A-Z])/g, "$1 $2").split(" ").pop();
  return w.slice(0, 11).toUpperCase();
}

const plane = new THREE.PlaneGeometry(1, 1), cube = new THREE.BoxGeometry(1, 1, 1);
const steel = new THREE.MeshStandardMaterial({ color: "#3a3d44", roughness: 0.6, metalness: 0.5 });
const wash = (() => { const [c, x] = canvas(128, 128), g = x.createRadialGradient(64, 64, 8, 64, 64, 64); g.addColorStop(0, "#fff"); g.addColorStop(0.45, "#555"); g.addColorStop(1, "#000"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return texture(c); })();

export const CROWN = 4.7; // hauteur du dernier etage

// W, D : largeur et profondeur du bloc
export function makeSigns(name, icon, forced, W, D) {
  const [logo, lx] = cutout(icon, name), s = study(lx), color = forced || s.color, css = `#${color.getHexString()}`;
  const crown = new THREE.Group(), blade = new THREE.Group(), mats = [], texs = [];
  const keep = (m) => (mats.push(m), m);
  const box = (parent, m, x, y, z, w, h, d) => { const k = new THREE.Mesh(cube, m); k.position.set(x, y, z); k.scale.set(w, h, d); parent.add(k); return k; };
  const flat = (parent, map, opts, w, h, x, y, z) => { const m = keep(new THREE.MeshBasicMaterial({ map, ...opts })), p = new THREE.Mesh(plane, m); p.scale.set(w, h, 1); p.position.set(x, y, z); parent.add(p); return m; };

  /* Le bloc */
  const wall = keep(new THREE.MeshStandardMaterial({ color: color.clone().multiplyScalar(0.07).add(new THREE.Color("#0b0e15")), roughness: 0.3, metalness: 0.5 }));
  const led = keep(new THREE.MeshBasicMaterial({ color }));
  const b = box(crown, wall, 0, CROWN / 2, 0, W, CROWN, D); b.castShadow = b.receiveShadow = true;
  box(crown, led, 0, CROWN, 0, W + 0.16, 0.1, D + 0.16); box(crown, led, 0, 0.04, 0, W + 0.16, 0.1, D + 0.16);
  box(crown, steel, 0, CROWN + 0.3, -0.2, W * 0.55, 0.55, D * 0.5); box(crown, steel, W * 0.25, CROWN + 1, -0.4, 0.07, 1.6, 0.07);

  /* Le logo, en relief devant le mur */
  const z = D / 2, S = s.tile ? 3.5 : 3.7, full = (S * 320) / 256, cy = CROWN / 2 + 0.02;
  const washMat = flat(crown, wash, { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }, W - 0.1, CROWN - 0.15, 0, cy, z + 0.02);
  const [sil, sx] = canvas(320, 320);
  sx.drawImage(logo, 32, 32); sx.globalCompositeOperation = "source-in"; sx.fillStyle = "#fff"; sx.fillRect(0, 0, 320, 320);
  const grow = (r) => { const [c, x] = canvas(320, 320); for (let i = 0; i < 24; i++) x.drawImage(sil, Math.cos((i / 24) * 6.2832) * r, Math.sin((i / 24) * 6.2832) * r); const t = texture(c); texs.push(t); return t; };
  const rim = grow(s.tile ? 4 : 6);
  const side = color.clone().multiplyScalar(0.22);
  for (let i = 0; i < 3; i++) flat(crown, rim, { alphaTest: 0.5, color: side }, full, full, 0, cy, z + 0.08 + i * 0.06);
  const rimMat = flat(crown, rim, { alphaTest: 0.5 }, full, full, 0, cy, z + 0.26);
  const face = texture(logo); texs.push(face);
  const faceMat = flat(crown, face, { transparent: true, alphaTest: 0.04 }, S, S, 0, cy, z + 0.3);

  /* Le nom */
  const text = [...shortName(name)], n = text.length, [bc, bx] = canvas(96, n * 80 + 48);
  bx.fillStyle = "#0a0c14"; bx.fillRect(0, 0, 96, bc.height);
  bx.strokeStyle = css; bx.lineWidth = 5; bx.strokeRect(7, 7, 82, bc.height - 14);
  bx.font = "800 60px 'Segoe UI', sans-serif"; bx.textAlign = "center"; bx.textBaseline = "middle"; bx.fillStyle = "#fff6e6"; bx.shadowColor = css; bx.shadowBlur = 14;
  text.forEach((ch, i) => bx.fillText(ch, 48, 24 + 80 * i + 44, 68));
  const bt = texture(bc); texs.push(bt);
  const bladeH = bc.height / 96, bladeMat = flat(blade, bt, {}, 1, bladeH, 0, 0, 0.13);
  box(blade, steel, 0, 0, 0, 1.08, bladeH + 0.08, 0.24);

  return {
    crown, blade, bladeH, color,
    paint(night) {
      led.color.copy(color).multiplyScalar(0.6 + night * 1.2);
      rimMat.color.copy(color).multiplyScalar(0.75 + night * 0.6);
      faceMat.color.setScalar(0.95 - night * 0.15);
      washMat.color.copy(color).multiplyScalar(0.12 + night * 0.4);
      bladeMat.color.setScalar(0.85 + night * 0.2);
    },
    dispose() { for (const t of texs) t.dispose(); for (const m of mats) m.dispose(); },
  };
}
