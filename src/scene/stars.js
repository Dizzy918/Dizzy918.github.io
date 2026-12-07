import { CONFIG } from './config.js';
import { buffer, rgb } from './gl.js';
import { starfield } from './geometry.js';

// Two sparse monochrome depth layers, drifting almost imperceptibly.
export function createStars(gl, small) {
  const counts = small ? CONFIG.starCounts.mobile : CONFIG.starCounts.desktop;
  const tints = [0xffffff, 0xcfd4de];
  const sizes = [0.5, 1.0];
  const opacities = [0.4, 0.55];

  const layers = counts.map((count, i) => {
    const pos = starfield(count);
    // The same stars as two-vertex lines (star → tail) for the warp streaks.
    const pairs = new Float32Array(count * 6);
    const ends = new Float32Array(count * 2);
    for (let k = 0; k < count; k++) {
      pairs.set(pos.subarray(k * 3, k * 3 + 3), k * 6);
      pairs.set(pos.subarray(k * 3, k * 3 + 3), k * 6 + 3);
      ends[k * 2 + 1] = 1;
    }
    const transform = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0 };
    return {
      dots: {
        kind: 'points',
        buffer: buffer(gl, pos),
        count,
        color: rgb(tints[i]),
        size: sizes[i],
        opacity: opacities[i],
        transform,
        restore() {
          this.buffer = buffer(gl, pos);
        },
      },
      streak: {
        kind: 'streak',
        buffer: buffer(gl, pairs),
        ends: buffer(gl, ends),
        count: count * 2,
        color: rgb(tints[i]),
        opacity: 0,
        stretch: 0,
        transform,
        restore() {
          this.buffer = buffer(gl, pairs);
          this.ends = buffer(gl, ends);
        },
      },
    };
  });

  const streaks = layers.map((l) => l.streak);

  return {
    group: [...layers.map((l) => l.dots), ...streaks],
    /** 0 = still; grows with scroll speed. Tails point back along +z. */
    setWarp(stretch) {
      for (const s of streaks) {
        s.stretch = stretch;
        s.opacity = Math.min(0.5, stretch * 0.05);
      }
    },
    tick(dt) {
      layers.forEach((layer, i) => {
        layer.dots.transform.rz += dt * 0.0025 * (i + 1);
      });
    },
  };
}
