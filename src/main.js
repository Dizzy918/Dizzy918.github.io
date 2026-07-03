import * as THREE from 'three';
import { CONFIG } from './scene/config.js';
import { createStars } from './scene/stars.js';
import { createNebula } from './scene/nebula.js';
import { createPlanet } from './scene/planet.js';
import { buildConstellation } from './scene/constellation.js';
import { createLandmarks } from './scene/landmarks.js';
import { ScrollRig } from './scene/scroll.js';
import { renderUI } from './ui.js';
import { content } from './content.js';

renderUI();

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = window.matchMedia('(max-width: 768px)').matches;

const canvas = document.querySelector('#bg');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
scene.background = new THREE.Color(CONFIG.bg);
scene.fog = new THREE.FogExp2(CONFIG.bg, CONFIG.fogDensity);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 600);

scene.add(new THREE.AmbientLight(0x28325a, 1.4));
const dir = new THREE.DirectionalLight(0x9db4ff, 2.2);
dir.position.set(6, 10, 8);
scene.add(dir);

const stars = createStars(small);
scene.add(stars.group);
scene.add(createNebula());

const planet = createPlanet();
scene.add(planet.group);

const landmarks = createLandmarks();
scene.add(landmarks.group);

// Text sprites need the display font — build the constellation once fonts load.
let constellation = null;
document.fonts.ready.then(() => {
  constellation = buildConstellation(content.skills);
  scene.add(constellation.group);
});

const rig = new ScrollRig(camera, CONFIG.cameraKeyframes, { reduced });

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  rig.measure();
});
// Re-measure once late: web fonts shifting layout changes section offsets.
setTimeout(() => rig.measure(), 800);

const timer = new THREE.Timer();
renderer.setAnimationLoop(() => {
  timer.update();
  const dt = Math.min(timer.getDelta(), 0.05);
  const t = timer.getElapsed();
  rig.update(dt);
  if (!reduced) {
    planet.tick(dt, t);
    stars.tick(dt, t);
    constellation?.tick(dt, t);
  }
  landmarks.tick(dt, t, camera.position.z, reduced);
  renderer.render(scene, camera);
});
