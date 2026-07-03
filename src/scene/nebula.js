import * as THREE from 'three';
import { glowTexture } from './textures.js';

// Soft colored glow sprites placed along the camera's flight path.
// fog:false keeps them luminous at a distance so each section has a
// visible splash of color ahead of the camera.
const CLOUDS = [
  { color: 'rgba(90,40,160,0.55)', pos: [-45, 18, -70], scale: 120 },
  { color: 'rgba(20,80,160,0.50)', pos: [50, -20, -120], scale: 140 },
  { color: 'rgba(20,120,140,0.45)', pos: [-55, -18, -185], scale: 130 },
  { color: 'rgba(120,40,150,0.50)', pos: [45, 22, -235], scale: 150 },
  { color: 'rgba(200,120,60,0.40)', pos: [0, 6, -330], scale: 200 },
];

export function createNebula() {
  const group = new THREE.Group();
  for (const cl of CLOUDS) {
    const mat = new THREE.SpriteMaterial({
      map: glowTexture(cl.color),
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    const s = new THREE.Sprite(mat);
    s.position.set(...cl.pos);
    s.scale.setScalar(cl.scale);
    group.add(s);
  }
  return group;
}
