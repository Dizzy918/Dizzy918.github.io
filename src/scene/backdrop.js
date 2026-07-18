import * as THREE from 'three';
import { bootScene } from './setup.js';

// Project pages: starfield only, with a gentle descent as the page scrolls.
const { camera, stars, reduced, start } = bootScene();
camera.position.z = 12;

const mouse = new THREE.Vector2();
const offset = new THREE.Vector2();
window.addEventListener('pointermove', (e) => {
  if (e.pointerType && e.pointerType !== 'mouse') return;
  mouse.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
});

start((dt) => {
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const target = 12 - (window.scrollY / maxScroll) * 40;
  const k = reduced ? 1 : 1 - Math.exp(-dt * 4);
  camera.position.z += (target - camera.position.z) * k;

  const mk = reduced ? 0 : 1 - Math.exp(-dt * 2.5);
  offset.x += (mouse.x * 1.2 - offset.x) * mk;
  offset.y += (-mouse.y * 0.8 - offset.y) * mk;
  camera.position.x = offset.x;
  camera.position.y = offset.y;
  camera.lookAt(offset.x * 0.4, offset.y * 0.4, camera.position.z - 50);

  if (!reduced) stars.tick(dt);
});
