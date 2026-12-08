// Le decor : la ville, l'eau, le pont, la grande roue, les voitures.
import * as THREE from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { Q as QUALITY } from "./quality.js";

let seed = 7;
export const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + ((seed - 1) / 2147483646) * (b - a); };
const pick = (l) => l[Math.floor(rnd() * l.length)];
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3();

// Partages par tous les materiaux
export const U = { night: { value: 0 }, lit: { value: 0.5 }, time: { value: 0 }, hor: { value: new THREE.Color() }, deep: { value: new THREE.Color() }, scale: { value: 1080 } };

export const PITCH = 10;
const SHORE = 20;
export const block = (i, j) => [i * PITCH, 12 - j * PITCH];
// Emplacements des tours, de la rangee de devant a celle du fond
export const ROWS = [[[-1, 1], [1, 1], [3, 1]], [[-2, 2], [0, 2], [2, 2], [4, 2]], [[-1, 3], [1, 3], [3, 3]], [[-2, 4], [0, 4], [2, 4], [4, 4]]];
export const ODD_SLOTS = [[4, 1], [5, 2], [4, 3], [5, 1]];
const taken = new Set([...ROWS.flat(), ...ODD_SLOTS, [5, 3]].map(String));

/* ---------- Facades : fenetres dessinees dans le shader, allumees la nuit ---------- */
export function facade(opts = {}, glass = 0.6, unwrap = 0, brand = { color: { value: new THREE.Color() }, k: { value: 0 }, top: { value: 0 } }) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.75, metalness: 0.05, ...opts });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uNight: U.night, uLit: U.lit, uGlass: { value: glass }, uUnwrap: { value: unwrap }, uBrand: brand.color, uK: brand.k, uTop: brand.top });
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vW; varying float vU;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        vec4 wp_ = vec4(transformed, 1.); vU = uv.x;
        #ifdef USE_INSTANCING
          wp_ = instanceMatrix * wp_;
        #endif
        vW = (modelMatrix * wp_).xyz;`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
        varying vec3 vW; varying float vU; uniform float uNight, uLit, uGlass, uUnwrap, uK, uTop; uniform vec3 uBrand;
        float hh(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
        float pane_ = 0., on_ = 0.; vec3 tint_ = vec3(0.);`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        vec3 n_ = normalize(cross(dFdx(vW), dFdy(vW)));
        if (abs(n_.y) < .6) {
          vec3 t_ = normalize(cross(vec3(0., 1., 0.), n_));
          vec2 g = vec2((uUnwrap > .5 ? vU : dot(vW, t_)) / .42, vW.y / .5);
          vec2 id = floor(g), f = fract(g), w = fwidth(g) * .8;
          vec2 a = smoothstep(vec2(.16, .22) - w, vec2(.16, .22) + w, f) * (1. - smoothstep(vec2(.84, .8) - w, vec2(.84, .8) + w, f));
          float far = clamp(max(w.x, w.y) * 1.4 - .3, 0., 1.);
          pane_ = mix(a.x * a.y, .39, far) * step(.9, vW.y);
          vec3 k = vec3(id, uUnwrap > .5 ? 1. : floor(dot(vW, n_) * 1.3 + .37));
          float r = hh(k), fl = hh(vec3(id.y, k.z, 3.));
          on_ = mix(step(1. - uLit * (.55 + .9 * step(.6, fl)), r), uLit * .8, far * .6);
          float c = hh(k + 9.);
          tint_ = c < .7 ? vec3(1., .46, .13) : c < .93 ? vec3(1., .66, .33) : vec3(.5, .75, 1.);
          tint_ = mix(tint_, uBrand * 1.2 + .08, uK * .35);
          tint_ *= .25 + 1.2 * hh(k + 5.);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .52, .6) * (.7 + .5 * hh(k + 2.)), pane_ * uGlass);
          diffuseColor.rgb *= mix(.55, 1., smoothstep(0., 5., vW.y));
        } else diffuseColor.rgb *= .6;`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .08, pane_ * uGlass);")
      .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, .92, pane_ * uGlass);")
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        totalEmissiveRadiance += tint_ * pane_ * on_ * uNight * 1.15;
        if (uK > 0. && abs(n_.y) < .6) {
          float dt_ = max(uTop - vW.y, 0.);
          totalEmissiveRadiance += uBrand * uK * (uNight * .32 * exp(-dt_ * .3) * (1. - pane_) + max(uNight, .12) * 1.3 * smoothstep(.1, .05, abs(dt_ - .35)) + uNight * .7 * smoothstep(.08, .04, abs(mod(dt_, 7.) - 6.)));
        }
        // La rue eclaire le pied des immeubles
        totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .55, .25) * uNight * .9 * exp(-max(vW.y - .8, 0.) * .55);`);
  };
  m.customProgramCacheKey = () => "facade";
  return m;
}

/* ---------- Immeubles ---------- */
function buildings(scene) {
  const boxes = [], tanks = [], trees = [];
  const wall = ["#8f8a83", "#a39a8c", "#6f747c", "#b7a893", "#7d6a5e", "#565d68", "#94745f", "#c2b8a6", "#4d5560"].map((c) => new THREE.Color(c));
  const box = (x, y, z, w, h, d, c) => boxes.push([x, y + h / 2, z, w, h, d, c]);
  for (let j = 0; j < 19; j++) for (let i = -2; i < 15; i++) {
    const [bx, bz] = block(i, j);
    const free = taken.has(String([i, j]));
    if (j === 0 || free) {
      const n = j === 0 ? 11 : 12;
      for (let k = 0; k < n; k++) {
        const a = (k / n) * 6.28, e = free ? 3.4 : rnd(1, 3.4);
        trees.push([bx + Math.cos(a) * e, bz + Math.sin(a) * e * (j ? 1 : 0.8), rnd(0.55, 1)]);
      }
      continue;
    }
    const park = rnd() < 0.07;
    if (park) { for (let k = 0; k < 22; k++) trees.push([bx + rnd(-3.4, 3.4), bz + rnd(-3.4, 3.4), rnd(0.6, 1.2)]); continue; }
    const hump = 15 * Math.exp(-(((bx - 18) / 34) ** 2) - (((bz + 62) / 34) ** 2));
    const [nx, nz] = pick([[2, 2], [2, 2], [1, 2], [2, 1], [3, 2], [2, 3]]);
    const w = 7.2 / nx, d = 7.2 / nz;
    for (let p = 0; p < nx; p++) for (let q = 0; q < nz; q++) {
      const x = bx - 3.6 + w * (p + 0.5), z = bz - 3.6 + d * (q + 0.5);
      const c = pick(wall).clone().multiplyScalar(rnd(0.75, 1.15));
      const ww = w * rnd(0.78, 0.94), dd = d * rnd(0.78, 0.94);
      let h = rnd(2.2, 4.8) + (j > 2 ? rnd(0, 3) : 0) + hump * rnd(0.25, 1.1) * (rnd() < 0.5 ? 1 : 0.5);
      if (rnd() < 0.05) h *= 1.5;
      box(x, 0.8, z, ww, h, dd, c);
      let top = 0.8 + h, tw = ww, td = dd;
      if (h > 7 && rnd() < 0.7) { const k = rnd(1.2, h * 0.35); tw *= 0.7; td *= 0.7; box(x, top, z, tw, k, td, c); top += k; if (rnd() < 0.5) { tw *= 0.6; td *= 0.6; box(x, top, z, tw, k * 0.5, td, c); top += k * 0.5; } }
      const grey = new THREE.Color("#777b80");
      for (let k = 0; k < 3; k++) box(x + rnd(-0.3, 0.3) * tw, top, z + rnd(-0.3, 0.3) * td, rnd(0.2, 0.55), rnd(0.15, 0.4), rnd(0.2, 0.55), grey);
      if (h > 9) box(x, top, z, 0.09, rnd(1.5, 4), 0.09, grey);
      else if (rnd() < 0.25) tanks.push([x + tw * 0.2, top + 0.45, z]);
    }
  }
  // Promenade plantee a la pointe ouest, sauf sous la rampe du pont
  for (let z = 14; z > -110; z -= 1.5) if (Math.abs(z + 3) > 4) trees.push([rnd(-31, -27.6), z, rnd(0.6, 1.1)]);
  const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), facade(), boxes.length);
  boxes.forEach(([x, y, z, w, h, d, c], i) => { inst.setMatrixAt(i, M.compose(P.set(x, y, z), Q.identity(), S.set(w, h, d))); inst.setColorAt(i, c); });
  const tank = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.3, 0.3, 0.6, 8).translate(0, 0.1, 0), new THREE.MeshStandardMaterial({ color: "#6b4a38" }), tanks.length);
  tanks.forEach((t, i) => tank.setMatrixAt(i, M.makeTranslation(...t)));
  const tree = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.62, 1).scale(1, 1.15, 1).translate(0, 1.35, 0), new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), trees.length);
  const green = ["#3d5a34", "#4c6b38", "#2f4a33", "#5d6f35"].map((c) => new THREE.Color(c));
  trees.forEach(([x, z, s], i) => { tree.setMatrixAt(i, M.compose(P.set(x, 0.5, z), Q.identity(), S.setScalar(s))); tree.setColorAt(i, pick(green)); });
  for (const o of [inst, tank, tree]) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; scene.add(o); }
}

/* ---------- Sol et rues ---------- */
function ground(scene) {
  const land = (pts) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))), { depth: 0.9, bevelEnabled: false }).rotateX(-Math.PI / 2);
  const m = new THREE.MeshStandardMaterial({ color: "#8b877f", roughness: 0.95 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uNight = U.night;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vW;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvW = (modelMatrix * vec4(transformed,1.)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vW; uniform float uNight; float road_ = 0., lamp_ = 0.;")
      .replace("#include <color_fragment>", `#include <color_fragment>
        vec2 g = vec2(mod(vW.x - 5. + 5., 10.) - 5., mod(vW.z - 7. + 5., 10.) - 5.);
        float in_ = step(vW.z, 18.2) * step(.85, vW.y);
        vec2 r = 1. - smoothstep(1.1, 1.2, abs(g));
        r.y *= step(-26.2, vW.x); r.x *= step(-26.2, vW.x);
        road_ = max(r.x, r.y) * in_;
        float dash = r.x * (1. - smoothstep(.03, .06, abs(g.x))) * step(.5, fract(vW.z * .7)) + r.y * (1. - smoothstep(.03, .06, abs(g.y))) * step(.5, fract(vW.x * .7));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.07, .075, .085), road_);
        diffuseColor.rgb += dash * in_ * .35;
        lamp_ = pow(.5 + .5 * cos(6.2832 * vW.x / 2.5), 2.) * .6 + pow(.5 + .5 * cos(6.2832 * vW.z / 2.5), 2.) * .6;`)
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1., .5, .2) * uNight * step(.85, vW.y) * (.02 + .09 * road_ + .1 * lamp_ * (.4 + road_));");
  };
  const main = new THREE.Mesh(land([[-32, SHORE], [170, SHORE], [170, -190], [-46, -190], [-41, -120], [-37, -60], [-34, -10]]), m);
  const far = new THREE.Mesh(land([[-78, -80], [-72, -190], [-320, -190], [-320, -64], [-110, -66]]), m);
  main.receiveShadow = true;
  scene.add(main, far);
  // Le petit bourg de l'autre rive
  const n = 260, town = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), facade({ color: "#8d8880" }), n);
  for (let i = 0; i < n; i++) town.setMatrixAt(i, M.compose(P.set(-84 - rnd() ** 1.4 * 150, 0.8, rnd(-84, -185)), Q.identity(), S.set(rnd(2, 4), rnd(1.5, 5) + (rnd() < 0.1 ? 5 : 0), rnd(2, 4))));
  town.frustumCulled = false;
  scene.add(town);
}

/* ---------- Montagnes ---------- */
function mountains(scene) {
  return [[-300, 42, 0.25, 1], [-400, 68, 0.5, 2], [-520, 100, 0.72, 3]].map(([z, h, k, sd]) => {
    const n = 220, pos = [], idx = [];
    const f = (x) => { let y = 0, a = 1, w = 0.008; for (let o = 0; o < 6; o++) { y += a * (1 - Math.abs(Math.sin(x * w + sd * 13.7 * (o + 1)))); a *= 0.5; w *= 2.1; } return y / 2; };
    for (let i = 0; i <= n; i++) {
      const x = -620 + (i / n) * 1240;
      // Plus haut a gauche, derriere le pont
      pos.push(x, -4, z, x, f(x) ** 1.5 * h * (0.55 + 0.6 * Math.exp(-(((x + 170) / 190) ** 2))), z);
      if (i < n) idx.push(2 * i, 2 * i + 2, 2 * i + 1, 2 * i + 1, 2 * i + 2, 2 * i + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const m = new THREE.MeshBasicMaterial({ fog: false, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; scene.add(mesh);
    return { m, k };
  });
}

/* ---------- Eau ---------- */
function water(scene, w, h) {
  const r = new Reflector(new THREE.PlaneGeometry(1000, 500), {
    textureWidth: Math.round(w * QUALITY.mirror), textureHeight: Math.round(h * QUALITY.mirror), multisample: 0, clipBias: 0.001,
    shader: {
      name: "Eau",
      uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, time: { value: 0 }, night: { value: 0 }, hor: { value: new THREE.Color() }, deep: { value: new THREE.Color() } },
      vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
        void main(){ vUv = textureMatrix * vec4(position, 1.); vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `uniform sampler2D tDiffuse; uniform float time, night; uniform vec3 hor, deep; varying vec4 vUv; varying vec3 vW;
        float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
        float ns(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x), mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x), f.y); }
        void main(){
          vec3 v = cameraPosition - vW; float d = length(v); v /= d;
          vec2 p = vW.xz;
          float a = ns(p * vec2(.32, .9) + vec2(time * .25, time * .18)) - .5;
          float b = ns(p * vec2(.9, 2.3) - vec2(time * .3, -time * .35)) - .5;
          float c = ns(p * vec2(.06, .12) + time * .04);
          float amp = mix(.5, 1.15, c) * 34. / (d + 12.);
          vec2 uv = vUv.xy / vUv.w + vec2(a * .006 + b * .004, a * .03 + b * .022) * amp;
          vec3 refl = vec3(0.); float k = 0.;
          for (int i = -3; i <= 3; i++) { float w = 1. - abs(float(i)) * .22; refl += texture2D(tDiffuse, uv + vec2(0., float(i) * .0065)).rgb * w; k += w; }
          refl /= k;
          float fr = mix(.42, .95, pow(1. - max(v.y + (a + b) * .12, 0.), 4.));
          vec3 col = mix(deep, refl * vec3(.86, .93, 1.), fr);
          col += smoothstep(.3, .75, a + b) * .16 * hor * (1. - night * .7) * smoothstep(140., 30., d);
          col = mix(col, hor, 1. - exp(-pow(max(d - 60., 0.) * .0028, 2.)));
          gl_FragColor = vec4(col, 1.);
        }`,
    },
  });
  r.rotation.x = -Math.PI / 2; r.position.set(0, 0, -60);
  // Le reflet bouge lentement : pas besoin de le refaire a chaque image
  const render = r.onBeforeRender; let n = 0;
  r.onBeforeRender = (...a) => { if (n++ % QUALITY.every === 0) render.apply(r, a); };
  scene.add(r);
  return r;
}

/* ---------- Lumieres en points ---------- */
export function glow(scene, pts, additive = true) {
  // pts : [x, y, z, couleur, taille, clignote, visible le jour]
  const g = new THREE.BufferGeometry(), c = new THREE.Color();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pts.flatMap((p) => p.slice(0, 3)), 3));
  g.setAttribute("col", new THREE.Float32BufferAttribute(pts.flatMap((p) => c.set(p[3]).toArray()), 3));
  g.setAttribute("opt", new THREE.Float32BufferAttribute(pts.flatMap((p) => [p[4], p[5] || 0, p[6] || 0]), 3));
  const m = new THREE.ShaderMaterial({
    uniforms: { night: U.night, time: U.time, scale: U.scale }, transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    vertexShader: `attribute vec3 col, opt; uniform float night, time, scale; varying vec3 vC;
      void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p;
        float b = opt.y > 0. ? smoothstep(.3, 1., sin(time * opt.y + position.x)) : 1.;
        vC = col * max(night, opt.z) * b; gl_PointSize = opt.x * scale / -p.z; }`,
    fragmentShader: `varying vec3 vC; void main(){ float d = length(gl_PointCoord - .5) * 2.; if (d > 1.) discard; float a = pow(1. - d, 2.6); gl_FragColor = vec4(vC * (a + pow(a, 5.) * 3.), a); }`,
  });
  const p = new THREE.Points(g, m); p.frustumCulled = false; scene.add(p);
  return p;
}

/* ---------- Pont suspendu ---------- */
export const A = new THREE.Vector3(-30, 5, -3), B = new THREE.Vector3(-82, 5, -75);
// La route continue tout droit apres le pont, jusque hors champ
export const FAR = A.clone().lerp(B, 2);
function bridge(scene, lights) {
  const g = new THREE.Group(), red = new THREE.MeshStandardMaterial({ color: "#b03a2a", roughness: 0.6, emissive: "#b03a2a", emissiveIntensity: 0.12 });
  const len = A.distanceTo(B), add = (x, y, z, w, h, d) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), red); m.position.set(x, y, z); m.castShadow = true; g.add(m); };
  g.position.copy(A); g.position.y = 0;
  g.rotation.y = -Math.atan2(B.z - A.z, B.x - A.x);
  add(len, 4.5, 0, len * 2, 0.6, 3.2);
  for (let x = len + 8; x < len * 2; x += 12) add(x, 2.2, 0, 0.8, 4.4, 2.4);
  // Rampe entre la rue et le pont
  const grey = new THREE.MeshStandardMaterial({ color: "#5d5f64", roughness: 0.9 });
  const ramp = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(17, 3.9) + 0.4, 0.5, 2.6), grey);
  ramp.position.set(-21.5, 2.6, -3); ramp.rotation.z = -Math.atan2(3.9, 17); ramp.castShadow = true;
  const knot = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.6, 24), grey); knot.position.set(A.x, 4.5, A.z);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 4.4, 12), grey); leg.position.set(A.x, 2.2, A.z);
  scene.add(ramp, knot, leg);
  const t1 = len * 0.22, t2 = len * 0.78, top = 19;
  for (const t of [t1, t2]) {
    for (const s of [-1, 1]) add(t, top / 2, s * 1.7, 0.9, top, 0.6);
    for (const y of [8.5, 12.5, 16, 18.6]) add(t, y, 0, 0.7, 0.7, 3.4);
  }
  const y = (x) => x < t1 ? 5 + (top - 5) * (x / t1) ** 1.35 : x > t2 ? 5 + (top - 5) * ((len - x) / (len - t2)) ** 1.35 : 6 + (top - 6) * ((x - len / 2) / (t2 - len / 2)) ** 2;
  g.updateMatrixWorld(true);
  const v = new THREE.Vector3();
  for (const s of [-1, 1]) {
    const pts = []; for (let i = 0; i <= 60; i++) pts.push(new THREE.Vector3((i / 60) * len, y((i / 60) * len), s * 1.7));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.13, 5), red));
    const hang = [];
    for (let i = 1; i < 60; i++) { const x = (i / 60) * len; hang.push(x, 4.8, s * 1.7, x, y(x), s * 1.7); v.set(x, y(x) + 0.15, s * 1.7).applyMatrix4(g.matrixWorld); lights.push([v.x, v.y, v.z, "#ffcf8a", 0.9]); }
    const l = new THREE.BufferGeometry(); l.setAttribute("position", new THREE.Float32BufferAttribute(hang, 3));
    g.add(new THREE.LineSegments(l, new THREE.LineBasicMaterial({ color: "#9a3a2c", transparent: true, opacity: 0.7 })));
  }
  for (const t of [t1, t2]) { v.set(t, top + 0.6, 0).applyMatrix4(g.matrixWorld); lights.push([v.x, v.y, v.z, "#ff3020", 2.6, 1.6, 0.4]); }
  scene.add(g);
}

/* ---------- Grande roue : tourne avec le processeur ---------- */
function wheel(scene) {
  const g = new THREE.Group(), rot = new THREE.Group(), R = 5.6;
  const steel = new THREE.MeshStandardMaterial({ color: "#d9d4ca", roughness: 0.5 }), neon = new THREE.MeshBasicMaterial({ color: "#ffd9a0" });
  for (const z of [-0.5, 0.5]) { const t = new THREE.Mesh(new THREE.TorusGeometry(R, 0.09, 6, 64), neon); t.position.z = z; rot.add(t); const u = new THREE.Mesh(new THREE.TorusGeometry(R * 0.55, 0.05, 6, 48), neon); u.position.z = z; rot.add(u); }
  const sp = []; for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.2832; for (const z of [-0.5, 0.5]) sp.push(0, 0, z * 0.6, Math.cos(a) * R, Math.sin(a) * R, z); }
  const l = new THREE.BufferGeometry(); l.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
  const spokes = new THREE.LineBasicMaterial({ color: "#e8dcc6", transparent: true, opacity: 0.75 });
  rot.add(new THREE.LineSegments(l, spokes));
  const cabins = [], cg = new THREE.SphereGeometry(0.42, 10, 8), cols = ["#e2483a", "#f2b45a", "#f3ead9", "#4f8fc0"];
  const cm = cols.map((c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0 }));
  for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.2832, c = new THREE.Mesh(cg, cm[i % 4]); c.position.set(Math.cos(a) * R, Math.sin(a) * R, 0); rot.add(c); cabins.push(c); }
  rot.position.y = R + 2.2; g.add(rot);
  for (const z of [-0.9, 0.9]) for (const s of [-1, 1]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, R + 2.8, 6), steel); leg.position.set(s * 1.75, (R + 2.2) / 2, z * 1.3); leg.rotation.z = s * 0.37; g.add(leg); }
  g.position.set(34, 0.8, 15.5); g.rotation.y = -0.3;
  scene.add(g);
  return { rot, cm, neon, spokes };
}

/* ---------- Cheminees : fument avec le processeur ---------- */
function factory(scene, lights) {
  const at = [[47.5, -16], [51, -16.5]], n = 70, seedA = [], pos = [];
  for (const [x, z] of at) for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.62 - k * 0.04, 0.66 - k * 0.04, 1.7, 14), new THREE.MeshStandardMaterial({ color: k % 2 ? "#d8d2c6" : "#b03a2a", roughness: 0.8 })); m.position.set(x, 1.6 + k * 1.7, z); m.castShadow = true; scene.add(m); }
  const hall = new THREE.Mesh(new THREE.BoxGeometry(9, 3, 4), facade({ color: "#7d6a5e" })); hall.position.set(49.5, 2.3, -19.5); scene.add(hall);
  for (const [x, z] of at) lights.push([x, 11.2, z, "#ff3020", 2, 1.3, 0.3]);
  for (let i = 0; i < n; i++) { const [x, z] = at[i % 2]; pos.push(x, 10.8, z); seedA.push(rnd()); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("s", new THREE.Float32BufferAttribute(seedA, 1));
  const m = new THREE.ShaderMaterial({
    uniforms: { time: U.time, scale: U.scale, amount: { value: 0.2 }, hor: U.hor }, transparent: true, depthWrite: false,
    vertexShader: `attribute float s; uniform float time, scale, amount; varying float vA;
      void main(){ float t = fract(time * .07 + s); vec3 p = position + vec3(t * 7. + sin(s * 40. + time * .4) * t, t * 8., sin(s * 70.) * t * 1.5);
        vec4 q = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * q; gl_PointSize = (2. + t * 8.) * scale / -q.z; vA = smoothstep(0., .1, t) * (1. - t) * amount; }`,
    fragmentShader: `uniform vec3 hor; varying float vA; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(hor * .8 + .08, smoothstep(1., 0., d) * vA * .4); }`,
  });
  const p = new THREE.Points(g, m); p.frustumCulled = false; scene.add(p);
  return m.uniforms.amount;
}

function boats(scene) {
  const hull = new THREE.MeshStandardMaterial({ color: "#e8e2d6", roughness: 0.5 }), dark = new THREE.MeshStandardMaterial({ color: "#7c2a20" });
  const lamp = new THREE.MeshBasicMaterial({ color: "#ffc878" });
  return [[-8, 37, 0.3, 1], [-58, 2, -0.22, 1.2], [22, 48, -0.35, 0.8]].map(([x, z, v, s]) => {
    const g = new THREE.Group(), add = (geo, m, px, py) => { const k = new THREE.Mesh(geo, m); k.position.set(px, py, 0); g.add(k); };
    add(new THREE.BoxGeometry(3, 0.5, 1), dark, 0, 0.2); add(new THREE.BoxGeometry(2.9, 0.15, 1.05), hull, 0, 0.5); add(new THREE.BoxGeometry(1.3, 0.6, 0.8), hull, -0.4, 0.85);
    add(new THREE.BoxGeometry(1.32, 0.16, 0.82), lamp, -0.4, 0.9); add(new THREE.SphereGeometry(0.09), lamp, 1.3, 0.9); add(new THREE.CylinderGeometry(0.03, 0.03, 1.6), hull, -0.4, 1.8);
    g.scale.setScalar(s); g.position.set(x, 0, z); if (v < 0) g.rotation.y = Math.PI; scene.add(g);
    return { g, x, v };
  });
}

/* ---------- Faisceaux dans le ciel, la nuit ---------- */
function beams(scene) {
  const geo = new THREE.ConeGeometry(7, 120, 24, 1, true).translate(0, -60, 0).rotateX(Math.PI);
  const mat = new THREE.ShaderMaterial({
    uniforms: { night: U.night }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: `varying float vY; varying vec3 vN, vV; void main(){ vY = position.y / 120.; vec4 p = modelViewMatrix * vec4(position, 1.); vN = normalMatrix * normal; vV = -p.xyz; gl_Position = projectionMatrix * p; }`,
    fragmentShader: `uniform float night; varying float vY; varying vec3 vN, vV; void main(){ float f = pow(abs(dot(normalize(vN), normalize(vV))), 2.5); gl_FragColor = vec4(vec3(1., .86, .62) * f * pow(1. - vY, 1.6) * .16 * night, 1.); }`,
  });
  return [[-12, -95, 0.11], [58, -90, 0.083], [26, -120, 0.067]].slice(0, QUALITY.beams).map(([x, z, v]) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, 4, z); m.renderOrder = 1; scene.add(m); return { m, v }; });
}

export function buildCity(scene, w, h) {
  const lights = [];
  for (let x = -31; x < 110; x += 2.6) lights.push([x, 2, SHORE - 0.6, "#ffb060", 2.2]);
  for (let i = -3; i < 11; i++) for (let z = 16; z > -100; z -= 5) for (const s of [-1.4, 1.4]) lights.push([i * 10 + 5 + s, 1.9, z, "#ff9a48", 1.1]);
  for (let i = 0; i < 70; i++) lights.push([-80 - rnd() * 120, rnd(1.2, 2.5), -80 + rnd(-4, 2), "#ffb468", 1.8]);
  buildings(scene); ground(scene);
  const hills = mountains(scene), sea = water(scene, w, h);
  bridge(scene, lights);
  const roue = wheel(scene), smoke = factory(scene, lights), fleet = boats(scene), sweep = beams(scene);
  glow(scene, lights);
  let cpu = 10, spin = 0.05;
  return {
    sea,
    data(d) { cpu = d.cpu; },
    light(night, sky) {
      U.hor.value.copy(sky.hor.value);
      U.deep.value.copy(sky.top.value).lerp(sky.mid.value, 0.5).multiplyScalar(0.38).lerp(new THREE.Color("#0d2a30"), 0.3);
      for (const { m, k } of hills) m.color.copy(sky.mid.value).multiplyScalar(0.42).lerp(sky.hor.value, k);
      const u = sea.material.uniforms; u.night.value = night; u.hor.value.copy(U.hor.value); u.deep.value.copy(U.deep.value);
      for (const m of roue.cm) m.emissiveIntensity = night * 1.3;
      roue.neon.color.set("#ffd9a0").multiplyScalar(0.75 + night * 0.9); roue.spokes.opacity = 0.75 - night * 0.35;
    },
    tick(dt, t) {
      for (const { m, v } of sweep) { m.rotation.z = Math.sin(t * v) * 0.5; m.rotation.x = Math.cos(t * v * 1.3) * 0.2; m.visible = U.night.value > 0.1; }
      U.time.value = t; sea.material.uniforms.time.value = t;
      spin += (0.03 + cpu * 0.008 - spin) * Math.min(1, dt); roue.rot.rotation.z -= spin * dt;
      smoke.value += (0.12 + cpu / 60 - smoke.value) * Math.min(1, dt * 0.5);
      for (const b of fleet) { b.g.position.x = ((b.x + t * b.v + 400) % 800 + 800) % 800 - 400; if (Math.abs(b.g.position.x) > 110) b.x -= Math.sign(b.v) * 215; b.g.position.y = Math.sin(t * 0.9 + b.x) * 0.07; b.g.rotation.x = Math.sin(t * 0.7 + b.x) * 0.04; }
    },
  };
}
