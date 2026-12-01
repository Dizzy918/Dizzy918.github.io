import { buffer, rgb } from './gl.js';
import { circle, icosahedron, octahedron } from './geometry.js';

const WHITE = rgb(0xffffff);

function wireframe(gl, data, opacity, transform) {
  return {
    kind: 'lines',
    buffer: buffer(gl, data),
    count: data.length / 3,
    color: WHITE,
    opacity,
    transform,
  };
}

// Four quiet wireframe forms along the flight path — hero, the awards
// (rings, like a medal), the notes, and the sign-off.
export function createShapes(gl) {
  const icoT = { x: 13, y: 4, z: -32, rx: 0, ry: 0, rz: 0 };
  const ico = wireframe(gl, icosahedron(5, 1), 0.14, icoT);

  // Both rings share one transform: they are concentric, so they turn and
  // sit as a single object.
  const ringT = { x: -9, y: -2, z: -146, rx: 1.15, ry: 0, rz: -0.35 };
  const rings = [wireframe(gl, circle(9), 0.12, ringT), wireframe(gl, circle(6.2), 0.07, ringT)];

  const octaT = { x: 9, y: 2.5, z: -258, rx: 0, ry: 0, rz: 0 };
  const octa = wireframe(gl, octahedron(3), 0.1, octaT);

  const endT = { x: -10, y: 3, z: -330, rx: 0.4, ry: 0, rz: 0 };
  const end = wireframe(gl, icosahedron(2.6, 0), 0.11, endT);

  return {
    group: [ico, ...rings, octa, end],
    tick(dt, t) {
      icoT.ry += dt * 0.06;
      icoT.rx += dt * 0.015;
      ringT.rz += dt * 0.04;
      octaT.ry -= dt * 0.08;
      octaT.y = 2.5 + Math.sin(t * 0.4) * 0.4;
      endT.ry += dt * 0.05;
      endT.rx -= dt * 0.02;
    },
  };
}
