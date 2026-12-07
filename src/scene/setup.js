import { CONFIG } from './config.js';
import { createStars } from './stars.js';
import { buffer, compose, createProgram, identity, lookAt, perspective, rgb } from './gl.js';
import { LINES_FS, LINES_VS, POINTS_FS, POINTS_VS, STREAK_FS, STREAK_VS } from './shaders.js';

// Shared bootstrap for every page: GL context, camera, star layers, resize
// wiring, and a delta-clamped animation loop.
// Returns null when WebGL is unavailable (old browser, blocked context, GPU
// blocklist) — callers bail out and the page keeps its flat --bg.
export function bootScene() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = window.matchMedia('(max-width: 768px)').matches;

  const canvas = document.querySelector('#bg');
  let gl;
  try {
    gl = canvas.getContext('webgl', {
      antialias: !small,
      alpha: false,
      depth: false,
      powerPreference: small ? 'low-power' : 'default',
    });
  } catch {
    return null;
  }
  if (!gl) return null;

  const programFor = {};
  const compilePrograms = () => {
    programFor.points = createProgram(gl, POINTS_VS, POINTS_FS);
    programFor.lines = createProgram(gl, LINES_VS, LINES_FS);
    programFor.streak = createProgram(gl, STREAK_VS, STREAK_FS);
  };
  try {
    compilePrograms();
  } catch {
    return null;
  }

  // A hidden or not-yet-laid-out window reports 0, which would make the
  // camera aspect NaN and blank the scene for good.
  const vw = () => Math.max(1, window.innerWidth);
  const vh = () => Math.max(1, window.innerHeight);
  // Phones pay for every extra pixel of a full-screen canvas, and the
  // starfield has no fine detail that a 2x buffer would preserve.
  const dpr = () => Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);

  function resizeCanvas() {
    canvas.width = Math.round(vw() * dpr());
    canvas.height = Math.round(vh() * dpr());
    canvas.style.width = `${vw()}px`;
    canvas.style.height = `${vh()}px`;
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  resizeCanvas();

  const fog = rgb(CONFIG.bg);
  const camera = {
    position: {
      x: 0,
      y: 0,
      z: 12,
      set(x, y, z) {
        this.x = x;
        this.y = y;
        this.z = z;
      },
    },
    target: [0, 0, -50],
    up: [0, 1, 0],
    aspect: vw() / vh(),
    lookAt(x, y, z) {
      this.target[0] = x;
      this.target[1] = y;
      this.target[2] = z;
    },
    updateProjectionMatrix() {},
  };

  const objects = [];
  const scene = {
    add(...items) {
      for (const item of items) objects.push(...(Array.isArray(item) ? item : [item]));
    },
  };

  const stars = createStars(gl, small);
  scene.add(stars.group);

  const projection = identity();
  const view = identity();
  const model = identity();

  let lost = false;

  function draw() {
    // Every call would fail against a lost context, and log a warning each.
    if (lost) return;
    gl.clearColor(fog[0], fog[1], fog[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);

    perspective(projection, (60 * Math.PI) / 180, camera.aspect, 0.1, 600);
    lookAt(
      view,
      [camera.position.x, camera.position.y, camera.position.z],
      camera.target,
      camera.up
    );
    const frame = { projection, view, fog, height: canvas.height };

    let active = null;
    for (const o of objects) {
      // Self-drawing objects (the particle core, the constellation) bring
      // their own program; everything after them re-binds.
      if (o.kind === 'custom') {
        if (o.visible !== false) o.draw(frame);
        active = null;
        continue;
      }
      if (o.kind === 'streak' && o.opacity < 0.005) continue;
      const prog = programFor[o.kind];
      if (active !== prog) {
        gl.useProgram(prog.program);
        gl.uniformMatrix4fv(prog.uniforms.uProjection, false, projection);
        gl.uniformMatrix4fv(prog.uniforms.uView, false, view);
        gl.uniform3fv(prog.uniforms.uFog, fog);
        gl.uniform1f(prog.uniforms.uFogDensity, CONFIG.fogDensity);
        if (o.kind === 'points' || o.kind === 'streak') {
          // Additive, so overlapping stars build up light instead of
          // occluding each other; lines blend normally.
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
          gl.uniform1f(prog.uniforms.uScale, canvas.height * 0.5);
        } else {
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        }
        active = prog;
      }

      const t = o.transform;
      compose(model, t.rx, t.ry, t.rz, t.x, t.y, t.z);
      gl.uniformMatrix4fv(prog.uniforms.uModel, false, model);
      gl.uniform3fv(prog.uniforms.uColor, o.color);
      gl.uniform1f(prog.uniforms.uOpacity, o.opacity);
      if (o.kind === 'points') gl.uniform1f(prog.uniforms.uSize, o.size);
      if (o.kind === 'streak') {
        gl.uniform1f(prog.uniforms.uStretch, o.stretch);
        gl.bindBuffer(gl.ARRAY_BUFFER, o.ends);
        gl.enableVertexAttribArray(prog.attributes.aEnd);
        gl.vertexAttribPointer(prog.attributes.aEnd, 1, gl.FLOAT, false, 0, 0);
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, o.buffer);
      gl.enableVertexAttribArray(prog.attributes.position);
      gl.vertexAttribPointer(prog.attributes.position, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(o.kind === 'points' ? gl.POINTS : gl.LINES, 0, o.count);
      if (o.kind === 'streak') gl.disableVertexAttribArray(prog.attributes.aEnd);
    }
  }

  const onResize = [];
  let requestFrame = () => {};
  let w = vw();
  let h = vh();

  const applySize = () => {
    // Mobile browsers fire resize every time the URL bar slides; skip the
    // work when nothing actually changed.
    if (vw() === w && vh() === h) return;
    w = vw();
    h = vh();
    camera.aspect = w / h;
    resizeCanvas();
    onResize.forEach((fn) => fn());
    requestFrame();
  };

  // A ResizeObserver rather than a window resize listener: a page that boots
  // while its viewport still measures 0 (a background or not-yet-shown tab)
  // would otherwise keep the 1x1 canvas that clamp produced, because the
  // observer fires on the element getting its real size and `resize` may not.
  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(applySize).observe(document.documentElement);
  } else {
    window.addEventListener('resize', applySize);
  }

  // The browser can drop the context at any time (iOS does it to background
  // tabs; a GPU reset does it anywhere). preventDefault lets it hand the
  // context back; every program and buffer from before is dead by then, so
  // restore re-creates them from the data the objects kept. The scene's
  // state — scroll, shapes, timers — lives in JS and carries straight on.
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    lost = true;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    try {
      compilePrograms();
      for (const o of objects) {
        if (o.kind === 'custom') {
          o.rebuild?.();
          continue;
        }
        o.buffer = buffer(gl, o.data);
        if (o.endsData) o.ends = buffer(gl, o.endsData);
      }
    } catch {
      // Could not rebuild: stay on the flat background rather than throw.
      return;
    }
    lost = false;
    resizeCanvas();
    requestFrame();
  });

  function start(frame) {
    let last = performance.now();
    let elapsed = 0;
    const render = () => {
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      elapsed += dt;
      frame(dt, elapsed);
      draw();
    };

    if (!reduced) {
      const loop = () => {
        render();
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
      return;
    }

    // Reduced motion: nothing self-animates, so a 60 fps loop would just
    // burn battery redrawing an identical frame. Render on demand instead.
    let queued = false;
    requestFrame = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        render();
      });
    };
    window.addEventListener('scroll', requestFrame, { passive: true });
    render();
  }

  // No-op while the continuous loop is running; schedules a redraw in the
  // reduced-motion, render-on-demand mode.
  const invalidate = () => requestFrame();

  return { gl, scene, camera, stars, reduced, small, canvas, onResize, start, invalidate };
}
