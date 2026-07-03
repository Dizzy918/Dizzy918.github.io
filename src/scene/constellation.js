import * as THREE from 'three';
import { dotTexture } from './textures.js';

// Skills rendered as glowing text sprites on a fibonacci sphere,
// each linked to its two nearest neighbours — a slowly turning constellation.
function labelSprite(text) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.font = "600 52px 'Space Grotesk', system-ui, sans-serif";
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(110,231,255,0.9)';
  ctx.shadowBlur = 22;
  ctx.fillStyle = '#dff6ff';
  ctx.fillText(text, 256, 66);
  const mat = new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(c),
    transparent: true,
    depthWrite: false,
    opacity: 0.95,
  });
  const s = new THREE.Sprite(mat);
  s.scale.set(6.5, 1.625, 1);
  return s;
}

export function buildConstellation(skills) {
  const group = new THREE.Group();
  group.position.set(0, 4, -178);

  const nodes = [];
  const n = skills.length;
  for (let i = 0; i < n; i++) {
    // Fibonacci sphere, poles excluded so no label sits dead-center on the heading.
    const y = 0.85 - (i / (n - 1)) * 1.7;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = i * 2.399963; // golden angle
    const p = new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r).multiplyScalar(
      11 + Math.random() * 2.5
    );
    p.y *= 0.65; // flatten so labels never sink into the section heading
    nodes.push(p);
    const label = labelSprite(skills[i]);
    label.position.copy(p);
    group.add(label);
  }

  const dotPos = new Float32Array(n * 3);
  nodes.forEach((p, i) => p.toArray(dotPos, i * 3));
  const dotGeo = new THREE.BufferGeometry();
  dotGeo.setAttribute('position', new THREE.BufferAttribute(dotPos, 3));
  group.add(
    new THREE.Points(
      dotGeo,
      new THREE.PointsMaterial({
        map: dotTexture(),
        color: 0x6ee7ff,
        size: 1.1,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    )
  );

  const linePos = [];
  nodes.forEach((p, i) => {
    nodes
      .map((q, j) => ({ j, d: i === j ? Infinity : p.distanceTo(q) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 2)
      .forEach(({ j }) => linePos.push(p.x, p.y, p.z, nodes[j].x, nodes[j].y, nodes[j].z));
  });
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePos, 3));
  group.add(
    new THREE.LineSegments(
      lineGeo,
      new THREE.LineBasicMaterial({
        color: 0x6ee7ff,
        transparent: true,
        opacity: 0.18,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
  );

  return {
    group,
    tick(dt) {
      group.rotation.y += dt * 0.05;
    },
  };
}
