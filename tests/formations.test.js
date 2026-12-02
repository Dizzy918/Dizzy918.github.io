// The particle core morphs particle i of one formation into particle i of
// the next, so every formation must have exactly the same length, no NaNs,
// and stay inside the space the camera frames.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { CONFIG } from '../src/scene/config.js';
import { FORMATIONS, buildFormations, seeded, seeds } from '../src/scene/formations.js';

const COUNT = 2000;

test('one formation per landing section', () => {
  assert.equal(FORMATIONS.length, CONFIG.cameraKeyframes.length);
});

test('every formation has exactly count finite points inside radius 8', () => {
  for (const [k, shape] of buildFormations(COUNT).entries()) {
    assert.equal(shape.length, COUNT * 3, `formation ${k} has the wrong length`);
    for (let i = 0; i < shape.length; i += 3) {
      const r = Math.hypot(shape[i], shape[i + 1], shape[i + 2]);
      assert.ok(Number.isFinite(r), `formation ${k} point ${i / 3} is not finite`);
      assert.ok(r < 8, `formation ${k} point ${i / 3} is ${r.toFixed(2)} from the centre`);
    }
  }
});

test('formations are deterministic, so every visitor sees the same shapes', () => {
  const a = buildFormations(500);
  const b = buildFormations(500);
  a.forEach((shape, k) => assert.deepEqual(shape, b[k]));
});

test('seeds carry unit directions and a 0–1 stagger', () => {
  const s = seeds(COUNT);
  for (let i = 0; i < COUNT; i++) {
    const len = Math.hypot(s[i * 4], s[i * 4 + 1], s[i * 4 + 2]);
    assert.ok(Math.abs(len - 1) < 1e-5, `seed ${i} direction has length ${len}`);
    assert.ok(s[i * 4 + 3] >= 0 && s[i * 4 + 3] < 1);
  }
});

test('the seeded PRNG stays in [0, 1)', () => {
  const r = seeded(42);
  for (let i = 0; i < 10000; i++) {
    const v = r();
    assert.ok(v >= 0 && v < 1);
  }
});

test('formation names line up with the generators', async () => {
  const { FORMATION_NAMES } = await import('../src/scene/formations.js');
  assert.equal(FORMATION_NAMES.length, FORMATIONS.length);
  FORMATIONS.forEach((fn, i) => assert.equal(fn.name, FORMATION_NAMES[i]));
});
