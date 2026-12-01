import { bootScene } from './setup.js';

// Project and note pages: starfield only, with a gentle descent as the page
// scrolls.
const boot = bootScene();

if (boot) {
  const { camera, stars, reduced, start, invalidate } = boot;
  camera.position.z = 12;

  const mouse = { x: 0, y: 0 };
  const offset = { x: 0, y: 0 };
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    invalidate();
  });

  start((dt) => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const target = 12 - (window.scrollY / maxScroll) * 40;
    const k = reduced ? 1 : 1 - Math.exp(-dt * 4);
    const before = camera.position.z;
    camera.position.z += (target - camera.position.z) * k;
    // Scrolling a long case study smears the stars into short streaks.
    const speed = dt > 0 ? Math.abs(camera.position.z - before) / dt : 0;
    if (!reduced) stars.setWarp(Math.min(10, speed * 0.6));

    const mk = reduced ? 0 : 1 - Math.exp(-dt * 2.5);
    offset.x += (mouse.x * 1.2 - offset.x) * mk;
    offset.y += (-mouse.y * 0.8 - offset.y) * mk;
    camera.position.x = offset.x;
    camera.position.y = offset.y;
    camera.lookAt(offset.x * 0.4, offset.y * 0.4, camera.position.z - 50);

    if (!reduced) stars.tick(dt);
  });
}
