import * as THREE from 'three';
import { CONFIG } from './scene/config.js';
import { createStars } from './scene/stars.js';
import { createShapes } from './scene/shapes.js';
import { ScrollRig } from './scene/scroll.js';
import { renderUI } from './ui.js';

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

const stars = createStars(small);
scene.add(stars.group);

const shapes = createShapes();
scene.add(shapes.group);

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
    stars.tick(dt);
    shapes.tick(dt, t);
  }
  renderer.render(scene, camera);
});
