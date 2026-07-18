import * as THREE from 'three';
import { CONFIG } from './config.js';
import { createStars } from './stars.js';

// Shared bootstrap for every page: renderer, fogged scene, camera, star
// layers, resize wiring, and a delta-clamped animation loop.
export function bootScene() {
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

  const onResize = [];
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    onResize.forEach((fn) => fn());
  });

  function start(frame) {
    const timer = new THREE.Timer();
    renderer.setAnimationLoop(() => {
      timer.update();
      const dt = Math.min(timer.getDelta(), 0.05);
      frame(dt, timer.getElapsed());
      renderer.render(scene, camera);
    });
  }

  return { renderer, scene, camera, stars, reduced, small, onResize, start };
}
