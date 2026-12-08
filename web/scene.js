// La ville complete, partagee entre le fond d'ecran et le site.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { Q, setQuality } from "./quality.js";
import { Sky } from "./sky.js";
import { buildCity, U } from "./city.js";
import { Towers } from "./towers.js";
import { buildTraffic } from "./traffic.js";

export function createCity({ parent, quality, getIcon, width, height }) {
  setQuality(quality);
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: quality === "ultra" ? "high-performance" : "low-power" });
  renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  parent.prepend(renderer.domElement);
  renderer.setSize(Math.round(width * Q.res), Math.round(height * Q.res), false);

  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(34, width / height, 1, 2000);
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  const sky = new Sky(scene, renderer), city = buildCity(scene, size.x, size.y);
  const towers = new Towers(scene, getIcon), traffic = buildTraffic(scene, getIcon);
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: Q.msaa }));
  const bloom = Q.bloom ? new UnrealBloomPass(new THREE.Vector2(size.x * Q.bloom, size.y * Q.bloom), 0.4, 0.55, 0.95) : null;
  composer.addPass(new RenderPass(scene, camera));
  if (bloom) composer.addPass(bloom);
  composer.addPass(new OutputPass());
  // Une ville qui ne bouge pas n'a pas besoin de recalculer ses positions
  scene.traverse((o) => { if (o.isInstancedMesh || o.isPoints) { o.updateMatrix(); o.matrixAutoUpdate = false; } });

  const eye = new THREE.Vector3(), look = new THREE.Vector3();
  const me = {
    renderer, scene, camera, towers, traffic, city, sky, time: 100, night: 0, frames: 0,
    // Position de camera forcee (le site s'en sert) : { eye: [x,y,z], look: [x,y,z] }
    shot: null,
    resize(w, h) {
      const pw = Math.round(w * Q.res), ph = Math.round(h * Q.res);
      if (!pw || !ph) return;
      renderer.setSize(pw, ph, false); composer.setSize(pw, ph); bloom?.setSize(pw * Q.bloom, ph * Q.bloom);
      camera.aspect = w / h;
      // Ecran etroit : on elargit pour garder la ville dans le cadre
      camera.fov = Math.max(34, Math.min(62, (2 * Math.atan(Math.tan(0.36) / camera.aspect) * 180) / Math.PI));
      camera.updateProjectionMatrix();
      U.scale.value = ph / (2 * Math.tan((camera.fov * Math.PI) / 360));
    },
    setDate(date) {
      const { night, hour, exposure } = sky.update(date);
      me.night = U.night.value = night;
      U.lit.value = hour > 1 && hour < 6 ? 0.16 : hour >= 23 || hour <= 1 ? 0.28 : 0.4;
      renderer.toneMappingExposure = exposure;
      if (bloom) bloom.strength = 0.16 + night * 0.28;
      city.light(night, sky.uniforms); towers.light(night); traffic.light(night);
      renderer.shadowMap.needsUpdate = true;
    },
    data(d) { city.data(d); traffic.data(d); towers.data(d.apps); },
    draw(dt) {
      const t = (me.time += dt);
      sky.tick(t); city.tick(dt, t); traffic.tick(dt);
      if (towers.tick(dt, t)) renderer.shadowMap.needsUpdate = true;
      eye.set(Math.sin(t * 0.045) * 4, 20 + Math.sin(t * 0.031) * 1.5, 92); look.set(2, 13, -10);
      if (me.shot) { eye.set(...me.shot.eye).add(new THREE.Vector3(Math.sin(t * 0.06) * 1.2, Math.sin(t * 0.05) * 0.5, 0)); look.set(...me.shot.look); }
      camera.position.copy(eye); camera.lookAt(look);
      composer.render();
      me.frames++;
    },
    // Temps reel d'une image, en ms : readPixels oblige la carte graphique a finir
    bench() {
      const gl = renderer.getContext(), px = new Uint8Array(4), wait = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      for (let i = 0; i < 6; i++) me.draw(0.02);
      wait();
      const t = performance.now();
      for (let i = 0; i < 18; i++) me.draw(0.02);
      wait();
      return (performance.now() - t) / 18;
    },
  };
  me.resize(width, height);
  return me;
}
