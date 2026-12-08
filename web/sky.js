// Le ciel et la lumiere, calcules depuis la vraie heure et la vraie saison.
import * as THREE from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";
import { Q } from "./quality.js";

const LAT = 46.5 * Math.PI / 180;

// Hauteur du soleil en degres -> couleurs
const KEYS = [
  { e: -16, top: "#040a1f", mid: "#0d2148", hor: "#34466d", light: "#8fb0e8", power: 0.55, hemi: 0.5, exp: 1.0 },
  { e: -7, top: "#0c1c4a", mid: "#37508c", hor: "#b5737a", light: "#93a9e0", power: 0.5, hemi: 0.8, exp: 1.0 },
  { e: -1, top: "#24417f", mid: "#a06a8c", hor: "#ff8242", light: "#ff8348", power: 2.2, hemi: 1.0, exp: 1.0 },
  { e: 6, top: "#3a6eb0", mid: "#8f9fc6", hor: "#ffb56a", light: "#ffa65c", power: 4.6, hemi: 0.9, exp: 0.84 },
  { e: 20, top: "#2c6fbd", mid: "#6fa9dd", hor: "#cfe2ec", light: "#ffe9c8", power: 5.2, hemi: 0.9, exp: 0.84 },
  { e: 60, top: "#2166b8", mid: "#6eace0", hor: "#d5e6ef", light: "#fff7ea", power: 5.4, hemi: 1.0, exp: 0.82 },
].map((k) => ({ ...k, ...Object.fromEntries(["top", "mid", "hor", "light"].map((c) => [c, new THREE.Color(k[c])])) }));

const VERT = `varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position = p.xyww; }`;
const FRAG = `
varying vec3 vDir;
uniform vec3 top, mid, hor, sunCol; uniform vec3 sunDir, moonDir; uniform float night, time; uniform sampler2D clouds;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7)))*43758.5453); }
float ns(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x), mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<4;i++){ s+=a*ns(p); p=p*2.03+vec2(7.3,1.7); a*=.5; } return s; }
void main(){
  vec3 d = normalize(vDir);
  float y = max(d.y, 0.);
  vec3 c = mix(hor, mid, smoothstep(0., .16, y));
  c = mix(c, top, smoothstep(.1, .5, y));
  float s = max(dot(d, sunDir), 0.);
  c += sunCol * (pow(s, 1400.) * 6. + pow(s, 30.) * .22 + pow(s, 5.) * .16) * (1. - night);
  // Etoiles
  vec3 q = d * 190.; vec3 id = floor(q);
  float star = step(.994, h3(id)) * smoothstep(.3, .0, length(fract(q) - .5));
  star *= .5 + .5 * sin(time * (1. + h3(id + 3.) * 2.) + h3(id + 1.) * 40.);
  c += star * night * smoothstep(.03, .3, d.y) * vec3(.9, .95, 1.1) * 1.3;
  // Lune
  float m = dot(d, moonDir);
  float disc = smoothstep(.99972, .99977, m);
  vec2 mp = (d.xy - moonDir.xy) * 60.;
  if (disc > 0.) c = mix(c, vec3(1., .93, .78) * (.32 + .75 * smoothstep(.3, .6, fbm(mp * 2.2 + 4.))) * .95, disc * night);
  c += vec3(.45, .55, .8) * (pow(max(m, 0.), 900.) * .1 + pow(max(m, 0.), 40.) * .08) * night;
  // Nuages : lus dans une image calculee de temps en temps
  float cl = texture2D(clouds, vec2(atan(d.x, -d.z) / 2.4 + .5, y / .75)).r;
  vec3 lit = mix(hor * 1.12 + sunCol * .22 * pow(s, 3.), mid * .9 + .02, .55 * night + .25 * smoothstep(.1, .5, y));
  lit = mix(lit, vec3(1.), .4 * (1. - night) * smoothstep(.05, .35, sunDir.y));
  c = mix(c, lit, cl * mix(.75, .4, night));
  gl_FragColor = vec4(c, 1.);
}`;

const CLOUDS = `
varying vec2 vUv; uniform float time;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float ns(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x), mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<5;i++){ s+=a*ns(p); p=p*2.03+vec2(7.3,1.7); a*=.5; } return s; }
void main(){ float a = (vUv.x - .5) * 2.4, y = vUv.y * .75, r = sqrt(1. - y * y); vec2 p = vec2(sin(a), -cos(a)) * r / (y + .12);
  float f = fbm(p * vec2(.55, 1.1) + vec2(time * .006, 0.) + fbm(p * .5 + time * .003));
  gl_FragColor = vec4(vec3(smoothstep(.5, .85, f) * smoothstep(.015, .16, y)), 1.); }`;

export function sunAt(date) {
  const start = new Date(date.getFullYear(), 0, 0);
  const n = (date - start) / 864e5;
  const decl = -0.4093 * Math.cos((2 * Math.PI * (n + 10)) / 365);
  // Heure solaire : le fuseau francais avance d'environ 50 min l'hiver, 1h50 l'ete
  const jan = new Date(date.getFullYear(), 0, 1).getTimezoneOffset();
  const dst = (jan - date.getTimezoneOffset()) / 60;
  const h = date.getHours() + date.getMinutes() / 60 - 0.85 - Math.max(dst, 0);
  const a = ((h - 12) * Math.PI) / 12;
  const e = Math.asin(Math.sin(LAT) * Math.sin(decl) + Math.cos(LAT) * Math.cos(decl) * Math.cos(a));
  return { elev: (e * 180) / Math.PI, side: Math.max(-1, Math.min(1, (h - 12) / 4.5)), hour: date.getHours() + date.getMinutes() / 60 };
}

export class Sky {
  constructor(scene, renderer) {
    this.scene = scene;
    this.renderer = renderer; this.n = 0;
    this.clouds = new THREE.WebGLRenderTarget(Q.clouds, Q.clouds / 2, { depthBuffer: false, wrapS: THREE.MirroredRepeatWrapping });
    this.cloudQuad = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { time: { value: 100 } }, vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: CLOUDS }));
    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.uniforms = {
      top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunCol: { value: new THREE.Color() },
      sunDir: { value: new THREE.Vector3() }, moonDir: { value: new THREE.Vector3(-0.4, 0.2, -1).normalize() }, night: { value: 0 }, time: { value: 0 }, clouds: { value: this.clouds.texture },
    };
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: this.uniforms, side: THREE.BackSide, depthWrite: false, fog: false });
    const geo = new THREE.SphereGeometry(900, 48, 32);
    const dome = new THREE.Mesh(geo, mat);
    dome.renderOrder = -10; dome.frustumCulled = false;
    scene.add(dome);
    this.envScene = new THREE.Scene();
    this.envScene.add(new THREE.Mesh(geo, mat));

    this.light = new THREE.DirectionalLight(0xffffff, 1);
    const l = this.light;
    l.castShadow = true;
    l.shadow.mapSize.set(Q.shadow, Q.shadow);
    Object.assign(l.shadow.camera, { left: -75, right: 75, top: 70, bottom: -70, near: 1, far: 320 });
    l.shadow.bias = -0.0004; l.shadow.normalBias = 0.15;
    l.target.position.set(15, 0, -30);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x223344, 1);
    scene.add(l, l.target, this.hemi);
    scene.fog = new THREE.FogExp2(0xffffff, 0.0043);
  }

  tick(t) {
    this.uniforms.time.value = t;
    if (this.n++ % Q.cloudEvery) return;
    this.cloudQuad.material.uniforms.time.value = t;
    this.renderer.setRenderTarget(this.clouds); this.cloudQuad.render(this.renderer); this.renderer.setRenderTarget(null);
  }

  update(date) {
    this.n = 0; this.tick(this.uniforms.time.value || 100);
    const { elev, side, hour } = sunAt(date);
    let i = 0;
    while (i < KEYS.length - 2 && elev > KEYS[i + 1].e) i++;
    const a = KEYS[i], b = KEYS[i + 1], t = Math.max(0, Math.min(1, (elev - a.e) / (b.e - a.e)));
    const num = (k) => a[k] + (b[k] - a[k]) * t, col = (k, out) => out.copy(a[k]).lerp(b[k], t);
    const u = this.uniforms;
    for (const k of ["top", "mid", "hor"]) col(k, u[k].value);
    col("light", u.sunCol.value);
    const night = THREE.MathUtils.smoothstep(-elev, -5, 7);
    u.night.value = night;
    const r = (elev * Math.PI) / 180;
    u.sunDir.value.set(-side * 0.36, 0, THREE.MathUtils.lerp(0.8, -0.9, Math.min(1, Math.abs(side)))).normalize().multiplyScalar(Math.cos(r)).setY(Math.sin(r));
    // Une seule lumiere : le soleil, puis la lune
    const d = elev > -3 ? new THREE.Vector3().copy(u.sunDir.value).setY(Math.max(0.16, u.sunDir.value.y)) : new THREE.Vector3(-0.75, 0.75, 0.35);
    if (elev > -3 && d.z < 0) { d.x *= 2.2; d.z = 0.22; } // sinon toutes les facades sont a contre-jour
    this.light.position.copy(d.normalize()).multiplyScalar(150).add(this.light.target.position);
    col("light", this.light.color); this.light.intensity = num("power");
    this.hemi.color.copy(u.mid.value).lerp(u.hor.value, 0.4); this.hemi.groundColor.copy(u.hor.value).multiplyScalar(0.35); this.hemi.intensity = num("hemi");
    this.scene.fog.color.copy(u.hor.value).lerp(u.mid.value, 0.3);
    this.env?.dispose();
    this.env = this.pmrem.fromScene(this.envScene, 0, 1, 2000);
    this.scene.environment = this.env.texture;
    this.scene.environmentIntensity = 0.85;
    return { night, hour, exposure: num("exp") };
  }
}
