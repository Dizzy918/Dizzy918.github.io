import * as THREE from 'three';

function edges(geometry, opacity) {
  return new THREE.LineSegments(
    new THREE.EdgesGeometry(geometry),
    new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity })
  );
}

function circle(radius, opacity) {
  const pts = [];
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
  }
  return new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity })
  );
}

// Three quiet wireframe forms along the flight path — hero, mid-journey,
// and near the end — instead of the old planet/asteroids/sun set piece.
export function createShapes() {
  const group = new THREE.Group();

  const ico = edges(new THREE.IcosahedronGeometry(5, 1), 0.14);
  ico.position.set(13, 4, -32);
  group.add(ico);

  const rings = new THREE.Group();
  rings.add(circle(9, 0.12), circle(6.2, 0.07));
  rings.position.set(-9, -2, -150);
  rings.rotation.set(1.15, 0, -0.35);
  group.add(rings);

  const octa = edges(new THREE.OctahedronGeometry(3, 0), 0.1);
  octa.position.set(9, 2.5, -226);
  group.add(octa);

  return {
    group,
    tick(dt, t) {
      ico.rotation.y += dt * 0.06;
      ico.rotation.x += dt * 0.015;
      rings.rotation.z += dt * 0.04;
      octa.rotation.y -= dt * 0.08;
      octa.position.y = 2.5 + Math.sin(t * 0.4) * 0.4;
    },
  };
}
