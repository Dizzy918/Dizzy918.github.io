import { FORMATION_NAMES } from './formations.js';
import { createParticles, hexToRgb } from './particles.js';
import { bootScene } from './setup.js';

// Project and note pages: the starfield with a gentle descent as the page
// scrolls. A project page also gets its own identity — the particle shape
// and colour from content.js — floating beside the title, fading away as
// you scroll into the text so it never sits under a paragraph.
const boot = bootScene();

if (boot) {
  const { gl, scene, camera, stars, reduced, small, start, invalidate } = boot;
  camera.position.z = 12;

  const { formation, accent } = document.body.dataset;
  const shape = FORMATION_NAMES.indexOf(formation);
  let core = null;
  // Flat shapes (galaxy, terrain) are tipped towards the viewer; seen
  // edge-on they collapse into a line.
  const tilt = formation === 'galaxy' || formation === 'terrain' ? 0.95 : 0.25;
  if (shape >= 0 && accent) {
    core = createParticles(gl, { count: small ? 2200 : 5200, anchors: 12 });
    const s = core.state;
    s.from = s.to = shape;
    s.morph = 0;
    s.accentColor = hexToRgb(accent);
    s.accent = 0.85;
    s.lineOpacity = small ? 0 : 0.12;
    if (reduced) s.burst = 0;
    scene.add(core);
  }

  const mouse = { x: 0, y: 0 };
  const offset = { x: 0, y: 0 };
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    invalidate();
  });

  // The shape flies in from scattered on arrival, unless motion is reduced.
  let intro = reduced ? 1 : 0;
  let spin = 0;

  start((dt, t) => {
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

    if (core) {
      const s = core.state;
      intro = Math.min(1, intro + dt / 1.6);
      const e = intro * intro * (3 - 2 * intro);
      if (!reduced) spin += dt * 0.15;
      // Beside the title on wide screens, behind it (dimmer) on phones.
      const side = small ? 0 : Math.min(1.15, camera.aspect / 1.6) * 11.5;
      const tr = s.transform;
      tr.x = camera.position.x * 0.6 + side;
      // Up at the title's height: lower down, the frosted cards would blur it.
      tr.y = camera.position.y * 0.6 + (small ? 6.5 : 5.2);
      tr.z = camera.position.z - (small ? 26 : 22);
      tr.scale = small ? 0.9 : 1.05;
      tr.rx = tilt - mouse.y * 0.1;
      tr.ry = spin + mouse.x * 0.2;
      s.focus = small ? 23 : 19;
      s.time = reduced ? 0 : t;
      s.explode = reduced ? 0 : (1 - e) * 1.2;
      // Gone by the time the reader is a screen into the page.
      const fade = Math.max(0, 1 - window.scrollY / (window.innerHeight * 0.9));
      // On a phone it can only sit behind the title, so it stays a faint wash.
      s.opacity = (small ? 0.18 : 0.6) * fade * (0.08 + 0.92 * e);
    }
  });
}
