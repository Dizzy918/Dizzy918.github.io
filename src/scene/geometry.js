// Wireframe geometry, generated rather than shipped: each helper returns a
// flat Float32Array of line-segment endpoints ready for gl.LINES.

/** Unique edges of a triangle list, as flat vertex pairs. */
function edgesOf(vertices, faces) {
  const seen = new Set();
  const out = [];
  const push = (a, b) => {
    const key = a < b ? `${a},${b}` : `${b},${a}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push(...vertices[a], ...vertices[b]);
  };
  for (const [a, b, c] of faces) {
    push(a, b);
    push(b, c);
    push(c, a);
  }
  return new Float32Array(out);
}

const PHI = (1 + Math.sqrt(5)) / 2;

const ICO_VERTS = [
  [-1, PHI, 0],
  [1, PHI, 0],
  [-1, -PHI, 0],
  [1, -PHI, 0],
  [0, -1, PHI],
  [0, 1, PHI],
  [0, -1, -PHI],
  [0, 1, -PHI],
  [PHI, 0, -1],
  [PHI, 0, 1],
  [-PHI, 0, -1],
  [-PHI, 0, 1],
];

const ICO_FACES = [
  [0, 11, 5],
  [0, 5, 1],
  [0, 1, 7],
  [0, 7, 10],
  [0, 10, 11],
  [1, 5, 9],
  [5, 11, 4],
  [11, 10, 2],
  [10, 7, 6],
  [7, 1, 8],
  [3, 9, 4],
  [3, 4, 2],
  [3, 2, 6],
  [3, 6, 8],
  [3, 8, 9],
  [4, 9, 5],
  [2, 4, 11],
  [6, 2, 10],
  [8, 6, 7],
  [9, 8, 1],
];

/**
 * Icosahedron edges. `detail` subdivides each face into four and re-projects
 * onto the sphere, which is what gives the hero shape its geodesic look.
 */
export function icosahedron(radius, detail = 0) {
  let verts = ICO_VERTS.map((v) => [...v]);
  let faces = ICO_FACES.map((f) => [...f]);

  for (let d = 0; d < detail; d++) {
    const mids = new Map();
    const next = [];
    const midpoint = (a, b) => {
      const key = a < b ? `${a},${b}` : `${b},${a}`;
      let i = mids.get(key);
      if (i === undefined) {
        const [ax, ay, az] = verts[a];
        const [bx, by, bz] = verts[b];
        i = verts.push([(ax + bx) / 2, (ay + by) / 2, (az + bz) / 2]) - 1;
        mids.set(key, i);
      }
      return i;
    };
    for (const [a, b, c] of faces) {
      const ab = midpoint(a, b);
      const bc = midpoint(b, c);
      const ca = midpoint(c, a);
      next.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
    }
    faces = next;
  }

  verts = verts.map(([x, y, z]) => {
    const len = Math.hypot(x, y, z) || 1;
    return [(x / len) * radius, (y / len) * radius, (z / len) * radius];
  });
  return edgesOf(verts, faces);
}

export function octahedron(radius) {
  const v = [
    [radius, 0, 0],
    [-radius, 0, 0],
    [0, radius, 0],
    [0, -radius, 0],
    [0, 0, radius],
    [0, 0, -radius],
  ];
  const f = [
    [0, 2, 4],
    [0, 4, 3],
    [0, 3, 5],
    [0, 5, 2],
    [1, 2, 5],
    [1, 5, 3],
    [1, 3, 4],
    [1, 4, 2],
  ];
  return edgesOf(v, f);
}

/** A horizontal ring in the XZ plane, as a closed loop of segments. */
export function circle(radius, segments = 96) {
  // Points are computed once and paired cyclically, so the final segment ends
  // on exactly the first vertex. Evaluating cos/sin at 2π instead leaves the
  // loop short by a float epsilon — invisible, but it is not actually closed.
  const points = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    points.push([Math.cos(a) * radius, 0, Math.sin(a) * radius]);
  }

  const out = new Float32Array(segments * 6);
  for (let i = 0; i < segments; i++) {
    out.set(points[i], i * 6);
    out.set(points[(i + 1) % segments], i * 6 + 3);
  }
  return out;
}

/** Random points filling the slab the camera flies through. */
export function starfield(count, random = Math.random) {
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (random() - 0.5) * 260;
    pos[i * 3 + 1] = (random() - 0.5) * 180;
    pos[i * 3 + 2] = 40 - random() * 420;
  }
  return pos;
}
