import { CONFIG } from './config.js';
import { createShapes } from './shapes.js';
import { ScrollRig } from './scroll.js';
import { bootScene } from './setup.js';

// Landing page: scroll-driven flight past the wireframe landmarks.
const boot = bootScene();

if (boot) {
  const { gl, scene, camera, stars, reduced, onResize, start, invalidate } = boot;

  const shapes = createShapes(gl);
  scene.add(shapes.group);

  const rig = new ScrollRig(camera, CONFIG.cameraKeyframes, { reduced });
  onResize.push(() => rig.measure());
  // Web fonts shifting layout changes section offsets.
  document.fonts.ready.then(() => {
    rig.measure();
    invalidate();
  });

  start((dt, t) => {
    rig.update(dt);
    if (!reduced) {
      stars.tick(dt);
      shapes.tick(dt, t);
    }
  });
}
