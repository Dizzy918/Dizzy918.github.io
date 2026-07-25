import { CONFIG } from './config.js';
import { buffer, rgb } from './gl.js';
import { starfield } from './geometry.js';

// Two sparse monochrome depth layers, drifting almost imperceptibly.
export function createStars(gl, small) {
  const counts = small ? CONFIG.starCounts.mobile : CONFIG.starCounts.desktop;
  const tints = [0xffffff, 0xcfd4de];
  const sizes = [0.5, 1.0];
  const opacities = [0.4, 0.55];

  const group = counts.map((count, i) => ({
    kind: 'points',
    buffer: buffer(gl, starfield(count)),
    count,
    color: rgb(tints[i]),
    size: sizes[i],
    opacity: opacities[i],
    transform: { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0 },
  }));

  return {
    group,
    tick(dt) {
      group.forEach((layer, i) => {
        layer.transform.rz += dt * 0.0025 * (i + 1);
      });
    },
  };
}
