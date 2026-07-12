import * as THREE from 'three';
import { CONFIG } from './config.js';
import { dotTexture } from './textures.js';

// Two sparse monochrome depth layers, drifting almost imperceptibly.
export function createStars(small) {
  const counts = small ? CONFIG.starCounts.mobile : CONFIG.starCounts.desktop;
  const map = dotTexture();
  const group = new THREE.Group();
  const layers = [];
  const tints = [0xffffff, 0xcfd4de];
  const sizes = [0.5, 1.0];
  const opacities = [0.4, 0.55];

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
      opacity: opacities[li],
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    const pts = new THREE.Points(geo, mat);
    group.add(pts);
    layers.push(pts);
  });

  return {
    group,
    tick(dt) {
      layers.forEach((pts, i) => {
        pts.rotation.z += dt * 0.0025 * (i + 1);
      });
    },
  };
}
