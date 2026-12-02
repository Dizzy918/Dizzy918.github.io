import { core, debris, seeded } from './formations.js';
import { createParticles } from './particles.js';
import { bootScene } from './setup.js';

// The 404: wreckage drifting in space. Push the fragments around with the
// cursor (or a finger); leave them alone and, over about twenty seconds,
// they find each other and re-form the core. Disturb them and they scatter
// again — the page is lost, but not for good.
const boot = bootScene();

if (boot) {
  const { gl, scene, camera, stars, reduced, small, start } = boot;
  const count = small ? 2600 : 6000;
  const particles = createParticles(gl, {
    count,
    anchors: 10,
    shapes: [debris(count, seeded(404)), core(count, seeded(918))],
  });
  const ps = particles.state;
  ps.from = 0;
  ps.to = 1;
  ps.lineOpacity = small ? 0 : 0.1;
  ps.burst = 0.6;
  ps.focus = 18;
  scene.add(particles);

  const pointer = { x: 0, y: 0, force: 0, moved: 0 };
  const track = (x, y) => {
    pointer.x = (x / window.innerWidth) * 2 - 1;
    pointer.y = -((y / window.innerHeight) * 2 - 1);
    pointer.moved = 1;
  };
  window.addEventListener('pointermove', (e) => track(e.clientX, e.clientY));
  window.addEventListener(
    'touchmove',
    (e) => e.touches[0] && track(e.touches[0].clientX, e.touches[0].clientY),
    { passive: true }
  );

  let heal = 0;
  let spin = 0;

  start((dt, t) => {
    // Moving through the field undoes some of the healing.
    pointer.force += ((pointer.moved ? 1 : 0) - pointer.force) * (1 - Math.exp(-dt * 6));
    pointer.moved *= Math.exp(-dt * 2.5);
    heal = reduced ? 0 : Math.max(0, Math.min(1, heal + dt / 20 - pointer.force * dt * 0.6));
    ps.morph = heal * heal * (3 - 2 * heal);

    if (!reduced) {
      spin += dt * 0.05;
      stars.tick(dt);
    }
    const depth = small ? 26 : 20;
    const tr = ps.transform;
    tr.x = small ? 0 : 7;
    tr.y = 0;
    tr.z = camera.position.z - depth;
    tr.scale = 1;
    tr.rx = 0.3;
    tr.ry = spin;
    ps.time = reduced ? 0 : t;
    ps.opacity = small ? 0.5 : 0.75;

    const tanHalf = Math.tan(Math.PI / 6);
    ps.mouse[0] = pointer.x * tanHalf * camera.aspect * depth;
    ps.mouse[1] = pointer.y * tanHalf * depth;
    ps.mouse[2] = tr.z;
    ps.mouseForce = reduced ? 0 : pointer.force * 1.6;
  });
}
