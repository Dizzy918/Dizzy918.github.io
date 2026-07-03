import * as THREE from 'three';
import { dotTexture, glowTexture } from './textures.js';

// Hero centerpiece: faceted planet core, cyan wireframe shell, halo glow,
// and a tilted ring of orbiting particles.
export function createPlanet() {
  const group = new THREE.Group();
  group.position.set(0, -1.5, -24);

  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(4.6, 1),
    new THREE.MeshStandardMaterial({
      color: 0x101a3c,
      flatShading: true,
      metalness: 0.55,
      roughness: 0.35,
      emissive: 0x0a2038,
      emissiveIntensity: 0.8,
    })
  );
  group.add(core);

  const shell = new THREE.Mesh(
    new THREE.IcosahedronGeometry(5.5, 1),
    new THREE.MeshBasicMaterial({ color: 0x6ee7ff, wireframe: true, transparent: true, opacity: 0.28 })
  );
  group.add(shell);

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture('rgba(110,231,255,0.7)'),
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    })
  );
  glow.scale.setScalar(24);
  group.add(glow);

  const N = 900;
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 7.2 + Math.random() * 3.4;
    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 0.5;
    pos[i * 3 + 2] = Math.sin(a) * r;
  }
  const rgeo = new THREE.BufferGeometry();
  rgeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const ring = new THREE.Points(
    rgeo,
    new THREE.PointsMaterial({
      map: dotTexture(),
      color: 0x9fdcff,
      size: 0.18,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const ringGroup = new THREE.Group();
  ringGroup.add(ring);
  ringGroup.rotation.set(0.45, 0, -0.15);
  group.add(ringGroup);

  return {
    group,
    tick(dt) {
      core.rotation.y += dt * 0.12;
      shell.rotation.y -= dt * 0.05;
      shell.rotation.x += dt * 0.02;
      ring.rotation.y += dt * 0.3;
    },
  };
}
