// The particle core's shapes. Every formation is a Float32Array of exactly
// `count` xyz positions, roughly inside a radius-5 ball, so the shader can
// morph particle i of one formation into particle i of the next.
//
// Pure functions of (count, random) — deterministic under a seeded random,
// which is what the tests use.

const TAU = Math.PI * 2;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

/** Mulberry32: a tiny seeded PRNG, so every visitor gets the same shapes. */
export function seeded(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fill(count, fn) {
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const [x, y, z] = fn(i);
    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  }
  return out;
}

/** Hero: a glowing core — a Fibonacci shell around a sparse inner cloud. */
export function core(count, random) {
  const shell = Math.floor(count * 0.72);
  return fill(count, (i) => {
    if (i < shell) {
      const y = 1 - (i / (shell - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const a = i * GOLDEN;
      const R = 4.2 + (random() - 0.5) * 0.12;
      return [Math.cos(a) * r * R, y * R, Math.sin(a) * r * R];
    }
    // Inner cloud, denser towards the centre.
    const u = random() * TAU;
    const v = Math.acos(2 * random() - 1);
    const R = 2.6 * Math.pow(random(), 1.8);
    return [R * Math.sin(v) * Math.cos(u), R * Math.cos(v), R * Math.sin(v) * Math.sin(u)];
  });
}

/** About: a double helix with rungs — the "who" section. */
export function helix(count, random) {
  return fill(count, () => {
    const t = random();
    const a = t * TAU * 2.6;
    const y = (t - 0.5) * 10;
    const kind = random();
    if (kind < 0.8) {
      const strand = kind < 0.4 ? 0 : Math.PI;
      const j = () => (random() - 0.5) * 0.25;
      return [Math.cos(a + strand) * 2.2 + j(), y + j(), Math.sin(a + strand) * 2.2 + j()];
    }
    // A rung between the strands at this height.
    const s = random() * 2 - 1;
    return [Math.cos(a) * 2.2 * s, y, Math.sin(a) * 2.2 * s];
  });
}

/** Projects: a stack of hollow data blocks, the edges brighter than the faces. */
export function blocks(count, random) {
  const cubes = [
    [-2.2, -1.6, 0.4, 1.7],
    [1.6, -1.9, -0.6, 1.4],
    [0.2, 1.4, 0.2, 1.9],
    [2.6, 1.9, 1.2, 0.9],
    [-2.6, 2.2, -1.2, 0.8],
  ];
  return fill(count, () => {
    const [cx, cy, cz, s] = cubes[Math.floor(random() * cubes.length)];
    const p = [random() * 2 - 1, random() * 2 - 1, random() * 2 - 1];
    // Snap two axes to a face edge most of the time: wireframe-looking cubes.
    const snaps = random() < 0.75 ? 2 : 1;
    const axes = [0, 1, 2].sort(() => random() - 0.5).slice(0, snaps);
    for (const k of axes) p[k] = p[k] < 0 ? -1 : 1;
    return [cx + p[0] * s, cy + p[1] * s, cz + p[2] * s];
  });
}

/** Awards: a (2,3) torus knot — a trefoil, endlessly winding. */
export function knot(count, random) {
  return fill(count, () => {
    const t = random() * TAU;
    const r = 2.6 + Math.cos(3 * t);
    const cx = r * Math.cos(2 * t);
    const cy = Math.sin(3 * t) * 1.4;
    const cz = r * Math.sin(2 * t);
    // A thin tube around the curve.
    const u = random() * TAU;
    const w = 0.28 * Math.sqrt(random());
    return [cx + Math.cos(u) * w, cy + Math.sin(u) * w, cz + Math.sin(u + 1) * w];
  });
}

/** Skills: a three-armed spiral galaxy with a bright bulge. */
export function galaxy(count, random) {
  return fill(count, () => {
    if (random() < 0.18) {
      const r = 0.9 * Math.pow(random(), 2);
      const u = random() * TAU;
      return [Math.cos(u) * r, (random() - 0.5) * 0.6, Math.sin(u) * r];
    }
    const arm = Math.floor(random() * 3);
    const r = 0.6 + Math.pow(random(), 0.8) * 5;
    const a = (arm / 3) * TAU + r * 0.75;
    const spread = 0.55 * (r / 5.6) + 0.08;
    return [
      Math.cos(a) * r + (random() - 0.5) * spread * 2,
      (random() - 0.5) * 0.35,
      Math.sin(a) * r + (random() - 0.5) * spread * 2,
    ];
  });
}

/** Notes: a rolling terrain of ridges, like a signal on a scope. */
export function terrain(count, random) {
  const side = Math.ceil(Math.sqrt(count));
  return fill(count, (i) => {
    const gx = (i % side) / (side - 1);
    const gz = Math.floor(i / side) / (side - 1);
    const x = (gx - 0.5) * 11 + (random() - 0.5) * 0.05;
    const z = (gz - 0.5) * 11 + (random() - 0.5) * 0.05;
    const y =
      Math.sin(x * 0.9) * 0.7 + Math.cos(z * 1.1 + x * 0.4) * 0.6 + Math.sin((x + z) * 2.2) * 0.15;
    return [x, y, z];
  });
}

/** Experience: a rising spiral staircase — one turn per chapter. */
export function spiral(count, random) {
  return fill(count, () => {
    const t = random();
    const a = t * TAU * 4;
    const r = 1.4 + t * 2.4;
    const y = (t - 0.5) * 9;
    const j = 0.12;
    return [
      Math.cos(a) * r + (random() - 0.5) * j,
      y + (random() - 0.5) * j,
      Math.sin(a) * r + (random() - 0.5) * j,
    ];
  });
}

/** Contact: a small planet with a ring — a signal you can reach. */
export function planet(count, random) {
  const body = Math.floor(count * 0.5);
  return fill(count, (i) => {
    if (i < body) {
      const y = 1 - (i / (body - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const a = i * GOLDEN;
      return [Math.cos(a) * r * 2.1, y * 2.1, Math.sin(a) * r * 2.1];
    }
    const a = random() * TAU;
    const R = 3.4 + Math.pow(random(), 1.5) * 1.8;
    const x = Math.cos(a) * R;
    const z = Math.sin(a) * R;
    // Tilt the ring 22°.
    const tilt = 0.38;
    return [x, z * Math.sin(tilt) + (random() - 0.5) * 0.08, z * Math.cos(tilt)];
  });
}

/** 404: wreckage — a wide, uneven field of drifting fragments. */
export function debris(count, random) {
  return fill(count, () => {
    const u = random() * TAU;
    const v = Math.acos(2 * random() - 1);
    const R = 3 + Math.pow(random(), 0.6) * 4.6;
    // Clumps: some fragments stay together as pieces of what broke.
    const clump = Math.floor(random() * 9);
    const cu = clump * 0.7;
    const near = random() < 0.35;
    return near
      ? [
          Math.cos(cu) * 4.5 + (random() - 0.5),
          Math.sin(cu * 1.7) * 2.5 + (random() - 0.5),
          Math.sin(cu) * 3 + (random() - 0.5),
        ]
      : [R * Math.sin(v) * Math.cos(u), R * Math.cos(v) * 0.6, R * Math.sin(v) * Math.sin(u)];
  });
}

/** One formation per landing-page section, in page order. */
export const FORMATIONS = [core, helix, blocks, knot, galaxy, terrain, spiral, planet];

/**
 * Names, for content.js to refer to a formation by index in FORMATIONS.
 * Spelled out rather than read from `fn.name`, which the minifier renames.
 */
export const FORMATION_NAMES = [
  'core',
  'helix',
  'blocks',
  'knot',
  'galaxy',
  'terrain',
  'spiral',
  'planet',
];

export function buildFormations(count, seed = 918) {
  return FORMATIONS.map((make, k) => make(count, seeded(seed + k * 7919)));
}

/**
 * Per-particle random data: a unit scatter direction (xyz) and a 0–1 value
 * (w) that staggers the morph and varies size and brightness.
 */
export function seeds(count, seed = 1926) {
  const random = seeded(seed);
  const out = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const u = random() * TAU;
    const v = Math.acos(2 * random() - 1);
    out[i * 4] = Math.sin(v) * Math.cos(u);
    out[i * 4 + 1] = Math.cos(v);
    out[i * 4 + 2] = Math.sin(v) * Math.sin(u);
    out[i * 4 + 3] = random();
  }
  return out;
}
