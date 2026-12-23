import { CONFIG } from './config.js';
import { icosahedron } from './geometry.js';
import { buffer, clamp, rgb } from './gl.js';
import { FORMATION_NAMES } from './formations.js';
import { createParticles, hexToRgb } from './particles.js';
import { ScrollRig } from './scroll.js';
import { bootScene } from './setup.js';

// Landing page: a flight through a starfield, escorted by a particle core
// that takes a new shape for every section and shatters between them.

// Where the core sits for each section, relative to the camera:
// [x, y, distance ahead, scale, opacity, tilt]. Chosen so it frames the
// text rather than sitting under it.
const LAYOUT = [
  [10.5, -0.5, 25, 1.35, 0.55, 0.1], // hero        — off to the right, framing the name
  [-10.5, 0, 25, 1.0, 0.5, 0.2], //    about       — left of the card
  [11, 1, 33, 1.2, 0.28, 0.35], //     projects    — far back behind the grid
  [-10, 0.5, 30, 1.1, 0.4, 0.5], //    awards      — the knot, in gold
  [0, 5.2, 27, 1.0, 0.55, 0.55], //    skills      — galaxy above the chips
  [0, -6.8, 27, 1.1, 0.32, 0.32], //   notes       — terrain under the cards
  [10.5, 0, 25, 1.0, 0.55, 0.15], //   experience  — beside the timeline
  [0, 11.5, 31, 0.9, 0.5, 0.3], //     contact     — a planet hovering over the sign-off
];

// Headings, intro lines, the stats and the timeline sit on the bare page, with
// no card to cover what is behind them.
const BARE_TEXT = '#main > section:not(#hero) > .container > :is(h2, p, .stats-strip, .timeline)';
const REACH = 5; // how far the core's bright part extends, in world units
const DIM = 0.75; // how much of its light it loses right under such text

const smooth = (e) => e * e * (3 - 2 * e);
const GOLD = [0xf2 / 255, 0xc9 / 255, 0x4c / 255];
const ICE = [0x9f / 255, 0xd7 / 255, 0xff / 255]; // --ice in style.css
const PROJECTS = 2; // index of the projects section in LAYOUT
const lerp = (a, b, t) => a + (b - a) * t;

const boot = bootScene();

if (boot) {
  const { gl, scene, camera, stars, reduced, small, onResize, start, invalidate } = boot;

  const particles = createParticles(gl, { count: small ? 3800 : 9000 });
  const ps = particles.state;
  if (reduced) ps.burst = 0;
  if (small) ps.size = 0.13;

  // A geodesic cage around the core, only on the hero.
  const cageData = icosahedron(5.6, 1);
  const cage = {
    kind: 'lines',
    buffer: buffer(gl, cageData),
    data: cageData,
    count: cageData.length / 3,
    color: rgb(0xffffff),
    opacity: 0.12,
    transform: { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0 },
  };
  scene.add(cage, particles);

  const rig = new ScrollRig(camera, CONFIG.cameraKeyframes, { reduced });

  // Where the bare text is on the page. Measured with the sections rather
  // than every frame, so scrolling never forces a layout.
  let bareText = [];
  const measure = () => {
    rig.measure();
    const range = document.createRange();
    bareText = [...document.querySelectorAll(BARE_TEXT)].map((el) => {
      range.selectNodeContents(el);
      const r = range.getBoundingClientRect();
      const y = window.scrollY;
      return { left: r.left, right: r.right, top: r.top + y, bottom: r.bottom + y };
    });
  };
  measure();
  onResize.push(measure);
  document.fonts.ready.then(() => {
    measure();
    invalidate();
  });

  // 0 when the core is clear of all bare text, 1 when it is right under some.
  // The core keeps its place on screen while the text scrolls through it.
  const underText = (tr, ahead) => {
    const half = window.innerHeight / 2;
    const px = half / (Math.tan(Math.PI / 6) * ahead); // pixels per unit at the core
    const x = window.innerWidth / 2 + (tr.x - camera.position.x) * px;
    const y = window.scrollY + half - (tr.y - camera.position.y) * px;
    let nearest = Infinity;
    for (const r of bareText) {
      const dx = Math.max(r.left - x, 0, x - r.right);
      const dy = Math.max(r.top - y, 0, y - r.bottom);
      nearest = Math.min(nearest, Math.hypot(dx, dy));
    }
    return smooth(clamp(1.6 * (1 - nearest / (REACH * tr.scale * px)), 0, 1));
  };

  // The cursor, as a point in the world on the plane the core sits in.
  const mouse = { x: 0, y: 0, active: 0, moved: 0 };
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -((e.clientY / window.innerHeight) * 2 - 1);
    mouse.moved = 1;
  });
  // E: on touch screens the finger is the cursor — dragging through the
  // page pushes the core's particles, and a tap on the hero sets off a burst.
  window.addEventListener(
    'touchmove',
    (e) => {
      const t0 = e.touches[0];
      if (!t0) return;
      mouse.x = (t0.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -((t0.clientY / window.innerHeight) * 2 - 1);
      mouse.moved = 1;
    },
    { passive: true }
  );
  document.querySelector('#hero')?.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || e.target.closest('a, button')) return;
    document.dispatchEvent(new Event('coreburst'));
  });

  const labels = createLabels(particles, small);

  // ---- A: the intro. If the boot panel is up, the core starts as a cloud
  // flung across the starfield and assembles once the panel opens.
  const root = document.documentElement;
  let intro = document.querySelector('.boot') && !reduced ? 0 : 1;
  let introRunning = intro < 1 && root.classList.contains('booted');
  document.addEventListener('booted', () => {
    introRunning = true;
  });

  // ---- B: hovering (or keyboard-focusing) a project card turns the core
  // into that project's shape and colour. `shown` is the project the core
  // currently wears; a new one waits until the old one has dissolved.
  const projects = new Map(
    [...document.querySelectorAll('.project-card[data-slug]')].map((el) => [
      el.dataset.slug,
      {
        formation: Math.max(0, FORMATION_NAMES.indexOf(el.dataset.formation)),
        color: hexToRgb(el.dataset.accent),
      },
    ])
  );
  let wanted = null;
  let shown = null;
  let focusAmt = 0;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  // With reduced motion the scene only draws on request, so a change of
  // project has to ask for a frame (a no-op while the loop runs anyway).
  const want = (slug) => {
    wanted = slug;
    invalidate();
  };
  for (const card of document.querySelectorAll('.project-card[data-slug]')) {
    if (fine) {
      card.addEventListener('pointerenter', () => want(card.dataset.slug));
      card.addEventListener('pointerleave', () => want(null));
    }
    card.addEventListener('focusin', () => want(card.dataset.slug));
    card.addEventListener('focusout', () => want(null));
  }

  // ---- F: a burst on demand (the contact section's "copy email").
  let impulse = 0;
  document.addEventListener('coreburst', () => {
    impulse = 1;
  });

  let spin = 0;
  let scatter = 0;

  start((dt, t) => {
    rig.update(dt);
    const p = clamp(rig.progress(), 0, LAYOUT.length - 1);
    const i = Math.min(Math.floor(p), LAYOUT.length - 2);
    const f = p - i;
    // Hold each shape for the first part of its section, then transform as
    // the next section scrolls in.
    const m = smooth(clamp((f - 0.42) / 0.58, 0, 1));
    ps.from = i;
    ps.to = i + 1;
    ps.morph = m;

    // B: only while the projects section is holding its shape, so a hover
    // never fights a scroll-driven morph.
    const holding = Math.abs(p - PROJECTS) < 0.42 || (i === PROJECTS && m < 0.02);
    if (!holding) wanted = null;
    if (wanted !== shown && focusAmt < 0.02) {
      shown = wanted;
      if (shown) impulse = Math.max(impulse, 0.25);
    }
    const focusTarget = shown && shown === wanted ? 1 : 0;
    focusAmt += (focusTarget - focusAmt) * (1 - Math.exp(-dt * (reduced ? 60 : 5)));
    // Swapping shapes takes a few frames (the old one dissolves first): on
    // demand, keep asking for them until the core has settled.
    if (wanted !== shown || Math.abs(focusTarget - focusAmt) > 0.001) invalidate();
    const proj = shown ? projects.get(shown) : null;
    if (proj && focusAmt > 0.001) {
      ps.from = PROJECTS;
      ps.to = proj.formation;
      ps.morph = smooth(focusAmt);
    }

    const a = LAYOUT[i];
    const b = LAYOUT[i + 1];
    // Wide screens push the core further out to the side; narrow ones bring
    // it in so it stays on screen.
    const k = small ? 0.12 : clamp(camera.aspect / 1.6, 0.7, 1.15);
    const ahead = lerp(a[2], b[2], m) + (small ? 4 : 0);
    const tr = ps.transform;
    tr.x = camera.position.x * 0.6 + lerp(a[0], b[0], m) * k;
    tr.y = camera.position.y * 0.6 + lerp(a[1], b[1], m);
    tr.z = rig.z - ahead;
    tr.scale = lerp(a[3], b[3], m);
    ps.opacity = lerp(a[4], b[4], m) * (small ? 0.6 : 1);
    // A hovered project brightens the core, still well behind the cards.
    ps.opacity = lerp(ps.opacity, 0.6, focusAmt);
    // Under a heading it dims, so the text stays clearly in front.
    ps.opacity *= 1 - DIM * underText(tr, ahead);
    // Focus just in front of the core: it reads as depth, not as a sticker.
    ps.focus = ahead - 3;
    tr.rx = lerp(a[5], b[5], m) + mouse.y * 0.12;

    const speed = Math.abs(rig.velocity);
    // F: arriving at the contact section, the flight settles — the warp
    // dies down and the core turns slower, like docking.
    const finale = smooth(clamp((p - 6.3) / 0.7, 0, 1));
    // A: intro progress, eased.
    if (introRunning && intro < 1) intro = Math.min(1, intro + dt / 1.8);
    const e = smooth(intro);
    if (!reduced) {
      spin += dt * (0.12 + Math.min(speed, 120) * 0.004) * (1 - finale * 0.7);
      scatter += (clamp(speed / 90, 0, 1) - scatter) * (1 - Math.exp(-dt * 5));
      const warp = Math.min(16, speed * 0.11) * (1 - finale * 0.85);
      stars.setWarp(Math.max(warp, (1 - e) * 14 * (introRunning ? 1 : 0)));
      stars.tick(dt);
    }
    impulse *= Math.exp(-dt * 2.6);
    ps.explode = reduced ? 0 : (1 - e) * 1.2 + impulse * 0.35;
    ps.opacity *= 0.08 + 0.92 * e;
    tr.ry = spin + mouse.x * 0.25;
    ps.scatter = scatter;
    ps.time = reduced ? 0 : t;

    // Starlight: a cool tint, giving way to gold while the knot (awards,
    // section 3) is on screen, and to a hovered project's own colour.
    const gold = clamp(1 - Math.abs(p - 3) * 1.4, 0, 1);
    const ice = 0.6 * clamp((Math.abs(p - 3) - 0.72) / 0.3, 0, 1);
    const base = gold > 0 ? GOLD : ICE;
    const hover = proj ? focusAmt : 0;
    ps.accent = lerp(Math.max(gold, ice), 1, hover);
    ps.accentColor = hover ? base.map((v, c) => lerp(v, proj.color[c], hover)) : base;
    // Phones put text over the whole core, so no lines across it there.
    ps.lineOpacity = small ? 0 : reduced ? 0.1 : 0.14 + scatter * 0.25;

    // The cursor's force fades in while it moves and out when it rests.
    mouse.active += ((mouse.moved ? 1 : 0) - mouse.active) * (1 - Math.exp(-dt * 6));
    mouse.moved *= Math.exp(-dt * 2);
    const tanHalf = Math.tan(Math.PI / 6);
    ps.mouse[0] = camera.position.x + mouse.x * tanHalf * camera.aspect * ahead;
    ps.mouse[1] = camera.position.y + mouse.y * tanHalf * ahead;
    ps.mouse[2] = tr.z;
    ps.mouseForce = reduced ? 0 : mouse.active;

    // The cage belongs to the hero; it dissolves as the core first morphs.
    Object.assign(cage.transform, { x: tr.x, y: tr.y, z: tr.z, rx: tr.rx, ry: -spin * 0.6 });
    cage.opacity = 0.12 * clamp(1 - p * 1.8, 0, 1);

    labels.update(t);
  });
}

/**
 * Small monospace readouts pinned to the constellation's anchors — the
 * instrument-panel feel. Pure decoration, hidden from assistive tech, and
 * skipped on phones where there is no room for them.
 */
function createLabels(particles, small) {
  const noop = { update() {} };
  if (small) return noop;

  const layer = document.createElement('div');
  layer.className = 'scene-labels';
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);

  const shown = [0, 2, 5, 7, 10, 13];
  const tags = shown.map((k) => {
    const el = document.createElement('span');
    el.className = 'scene-label';
    layer.append(el);
    return { k, el };
  });

  let lastText = 0;
  const placed = []; // where this frame's readouts are, to keep them apart
  return {
    update(t) {
      const P = particles.projection;
      const V = particles.view;
      if (!P || !V) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const refreshText = t - lastText > 0.25;
      if (refreshText) lastText = t;
      placed.length = 0;

      for (const { k, el } of tags) {
        const x = particles.anchorWorld[k * 3];
        const y = particles.anchorWorld[k * 3 + 1];
        const z = particles.anchorWorld[k * 3 + 2];
        // clip = P · V · world, done by hand for one point.
        const vx = V[0] * x + V[4] * y + V[8] * z + V[12];
        const vy = V[1] * x + V[5] * y + V[9] * z + V[13];
        const vz = V[2] * x + V[6] * y + V[10] * z + V[14];
        const cx = P[0] * vx + P[8] * vz;
        const cy = P[5] * vy + P[9] * vz;
        const cw = -vz;
        if (cw <= 0.1) {
          el.style.opacity = '0';
          continue;
        }
        const sx = ((cx / cw) * 0.5 + 0.5) * w;
        const sy = (1 - ((cy / cw) * 0.5 + 0.5)) * h;
        const inside = sx > 8 && sx < w - 90 && sy > 70 && sy < h - 20;
        // One that would land on another stays dark: two are unreadable.
        const clear = placed.every(([x0, y0]) => Math.abs(sx - x0) > 110 || Math.abs(sy - y0) > 16);
        if (inside && clear) placed.push([sx, sy]);
        el.style.opacity = inside && clear ? String(particles.state.opacity * 0.7) : '0';
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
        if (refreshText) {
          el.textContent = `${String(k).padStart(2, '0')} ${x.toFixed(2)} ${y.toFixed(2)}`;
        }
      }
    },
  };
}
