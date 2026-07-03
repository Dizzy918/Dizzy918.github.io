import * as THREE from 'three';
import { CONFIG } from './config.js';
import { dotTexture } from './textures.js';

// Three depth layers of stars with different sizes/tints. Each layer slowly
// rotates around the flight axis and pulses its opacity for a twinkle effect.
export function createStars(small) {
  const counts = small ? CONFIG.starCounts.mobile : CONFIG.starCounts.desktop;
  const map = dotTexture();
  const group = new THREE.Group();
  const layers = [];
  const tints = [0xffffff, 0xa8d8ff, 0xd0bdff];
  const sizes = [0.7, 1.15, 1.8];

  counts.forEach((count, li) => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 260;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 180;
      pos[i * 3 + 2] = 40 - Math.random() * 420;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      map,
      color: tints[li],
      size: sizes[li],
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    const pts = new THREE.Points(geo, mat);
    group.add(pts);
    layers.push({ pts, mat, phase: li * 2.1, speed: 0.25 + li * 0.2 });
  });

  return {
    group,
    tick(dt, t) {
      layers.forEach((l, i) => {
        l.pts.rotation.z += dt * 0.004 * (i + 1);
        l.mat.opacity = 0.75 + 0.2 * Math.sin(t * l.speed + l.phase);
      });
    },
  };
}
