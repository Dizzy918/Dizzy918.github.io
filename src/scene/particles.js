import { buffer, compose, createProgram, identity, rgb } from './gl.js';
import { buildFormations, seeds } from './formations.js';
import { LINES_FS, LINES_VS, PARTICLES_FS, PARTICLES_VS } from './shaders.js';

const WHITE = rgb(0xe8f1ff);
const GOLD = rgb(0xf2c94c);

/** '#rrggbb' to the normalised triple the shaders take. */
export function hexToRgb(hex) {
  return rgb(parseInt(hex.slice(1), 16));
}

/**
 * The landing page's particle core: `count` glowing points that hold one
 * formation per section and shatter into the next as the page scrolls.
 *
 * Also draws a "constellation": a handful of particles joined by thin lines,
 * whose screen positions are reported back so the page can pin labels to
 * them.
 */
export function createParticles(gl, { count, anchors = 16, shapes: custom = null }) {
  // Callers may bring their own shapes (the 404's debris field); each must be
  // a Float32Array of count × 3.
  const shapes = custom ?? buildFormations(count);
  const seedData = seeds(count);

  // Constellation anchors: evenly spaced particle indices, so they land on
  // every part of each shape.
  const anchorIdx = Array.from({ length: anchors }, (_, k) =>
    Math.floor(((k + 0.5) / anchors) * count)
  );
  // Each anchor links to the next and to the one three along: a web, not a ring.
  const links = [];
  for (let k = 0; k < anchors; k++) {
    links.push([k, (k + 1) % anchors]);
    if (k % 2 === 0) links.push([k, (k + 3) % anchors]);
  }
  const lineData = new Float32Array(links.length * 6);

  // Everything that lives on the GPU. Built once here, and again by setup.js
  // if the browser drops the WebGL context and later hands it back.
  let program;
  let lineProgram;
  let shapeBuffers;
  let seedBuffer;
  let lineBuffer;
  function upload() {
    program = createProgram(gl, PARTICLES_VS, PARTICLES_FS);
    lineProgram = createProgram(gl, LINES_VS, LINES_FS);
    shapeBuffers = shapes.map((s) => buffer(gl, s));
    seedBuffer = buffer(gl, seedData);
    lineBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, lineBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, lineData.byteLength, gl.DYNAMIC_DRAW);
  }
  upload();

  const model = identity();
  const state = {
    from: 0,
    to: 1,
    morph: 0,
    scatter: 0,
    burst: 1.6,
    explode: 0,
    time: 0,
    opacity: 1,
    accent: 0,
    accentColor: [...GOLD],
    size: 0.1,
    lineOpacity: 0.16,
    mouse: [0, 0, -1000],
    mouseForce: 0,
    focus: 25,
    transform: { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, scale: 1 },
  };

  /** CPU copy of the shader's position maths for one particle (no breathing). */
  const anchorWorld = new Float32Array(anchors * 3);
  function updateAnchors() {
    const a = shapes[state.from];
    const b = shapes[state.to];
    const t = state.transform;
    compose(model, t.rx, t.ry, t.rz, t.x, t.y, t.z);
    for (let k = 0; k < anchors; k++) {
      const i = anchorIdx[k];
      const s = seedData[i * 4 + 3];
      const e = Math.min(1, Math.max(0, (state.morph - s * 0.4) / 0.6));
      const tt = e * e * (3 - 2 * e);
      const burst = Math.sin(tt * Math.PI) * (state.burst + 4 * state.scatter) * (0.4 + s);
      const push = burst + state.explode * (0.4 + s) * 14;
      const p = [0, 1, 2].map(
        (c) =>
          (a[i * 3 + c] + (b[i * 3 + c] - a[i * 3 + c]) * tt + seedData[i * 4 + c] * push) * t.scale
      );
      for (let r = 0; r < 3; r++) {
        anchorWorld[k * 3 + r] =
          model[r] * p[0] + model[4 + r] * p[1] + model[8 + r] * p[2] + model[12 + r];
      }
    }
    links.forEach(([u, v], j) => {
      lineData.set(anchorWorld.subarray(u * 3, u * 3 + 3), j * 6);
      lineData.set(anchorWorld.subarray(v * 3, v * 3 + 3), j * 6 + 3);
    });
  }

  function bindAttr(prog, name, buf, size) {
    const loc = prog.attributes[name];
    if (loc === undefined || loc < 0) return -1;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    return loc;
  }

  const object = {
    kind: 'custom',
    state,
    anchorWorld,
    rebuild: upload,
    draw({ projection, view, fog, height }) {
      object.projection = projection;
      object.view = view;
      if (state.opacity < 0.005) return;
      const t = state.transform;
      compose(model, t.rx, t.ry, t.rz, t.x, t.y, t.z);
      // Uniform scale folded into the model matrix's basis.
      for (let k = 0; k < 11; k++) if (k % 4 !== 3) model[k] *= t.scale;

      gl.useProgram(program.program);
      const u = program.uniforms;
      gl.uniformMatrix4fv(u.uProjection, false, projection);
      gl.uniformMatrix4fv(u.uView, false, view);
      gl.uniformMatrix4fv(u.uModel, false, model);
      gl.uniform3fv(u.uFog, fog);
      gl.uniform1f(u.uFogDensity, 0.012);
      gl.uniform1f(u.uMorph, state.morph);
      gl.uniform1f(u.uScatter, state.scatter);
      gl.uniform1f(u.uBurst, state.burst);
      gl.uniform1f(u.uExplode, state.explode);
      gl.uniform1f(u.uTime, state.time);
      gl.uniform1f(u.uSize, state.size);
      gl.uniform1f(u.uScale, height * 0.5);
      gl.uniform3fv(u.uMouse, state.mouse);
      gl.uniform1f(u.uMouseForce, state.mouseForce);
      gl.uniform1f(u.uFocus, state.focus);
      gl.uniform3fv(u.uColor, WHITE);
      gl.uniform3fv(u.uAccent, state.accentColor);
      gl.uniform1f(u.uAccentMix, state.accent);
      gl.uniform1f(u.uOpacity, state.opacity);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

      const locs = [
        bindAttr(program, 'aFrom', shapeBuffers[state.from], 3),
        bindAttr(program, 'aTo', shapeBuffers[state.to], 3),
        bindAttr(program, 'aSeed', seedBuffer, 4),
      ];
      gl.drawArrays(gl.POINTS, 0, count);
      // Leave no array enabled: the next program's buffers are shorter, and
      // WebGL refuses a draw while a stale, too-short array is still bound.
      for (const l of locs) if (l >= 0) gl.disableVertexAttribArray(l);

      // The constellation.
      if (state.lineOpacity < 0.005) return;
      updateAnchors();
      gl.useProgram(lineProgram.program);
      const lu = lineProgram.uniforms;
      gl.uniformMatrix4fv(lu.uProjection, false, projection);
      gl.uniformMatrix4fv(lu.uView, false, view);
      gl.uniformMatrix4fv(lu.uModel, false, identity());
      gl.uniform3fv(lu.uFog, fog);
      gl.uniform1f(lu.uFogDensity, 0.012);
      gl.uniform3fv(lu.uColor, WHITE);
      gl.uniform1f(lu.uOpacity, state.lineOpacity * state.opacity);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      gl.bindBuffer(gl.ARRAY_BUFFER, lineBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, lineData);
      const pl = lineProgram.attributes.position;
      gl.enableVertexAttribArray(pl);
      gl.vertexAttribPointer(pl, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.LINES, 0, links.length * 2);
      gl.disableVertexAttribArray(pl);
    },
  };

  return object;
}
