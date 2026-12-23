// The interface layer of the "instrument panel" look: a boot sequence, text
// that decodes into place, a custom cursor, a live section readout and
// magnetic buttons. All of it is decoration on top of prerendered HTML: with
// JavaScript off, or with reduced motion, the page simply reads normally.

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const GLYPHS = '!<>-_\\/[]{}—=+*^?#01▚▞▖▘░▒';

/**
 * Decodes `el`'s text into place: random glyphs resolving left to right.
 * The final text goes into aria-label first, so a screen reader never hears
 * the noise.
 */
export function scramble(el, { duration = 700, text } = {}) {
  // A newer call (say, the HUD changing section mid-decode) wins; the older
  // animation sees its id is stale and stops.
  const id = (el._scrambleId = (el._scrambleId ?? 0) + 1);
  const final = text ?? el.dataset.text ?? el.textContent;
  el.dataset.text = final;
  if (reduced()) {
    el.textContent = final;
    return;
  }
  const hadLabel = el.hasAttribute('aria-label') && !el._scrambleLabel;
  if (!hadLabel) {
    el.setAttribute('aria-label', final);
    el._scrambleLabel = true;
  }

  const t0 = performance.now();
  const step = (now) => {
    if (el._scrambleId !== id) return;
    const k = Math.min(1, (now - t0) / duration);
    const settled = Math.floor(final.length * k);
    let out = final.slice(0, settled);
    for (let i = settled; i < final.length; i++) {
      out += final[i] === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    }
    el.textContent = out;
    if (k < 1) return requestAnimationFrame(step);
    el.textContent = final;
    if (el._scrambleLabel) {
      el.removeAttribute('aria-label');
      el._scrambleLabel = false;
    }
  };
  requestAnimationFrame(step);
}

/** Section headings decode as they scroll in; nav links decode on hover. */
export function decodeText() {
  const heads = document.querySelectorAll('main section h2, .project-hero h1');
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        scramble(e.target, { duration: 900 });
      }
    },
    { threshold: 0.6 }
  );
  heads.forEach((h) => io.observe(h));

  if (!finePointer()) return;
  for (const a of document.querySelectorAll('.nav nav a, .plink, .back')) {
    a.addEventListener('pointerenter', () => scramble(a, { duration: 380 }));
  }
}

/**
 * A boot sequence over the first visit of a session: a counter runs to 100
 * while status lines tick by, then the panel splits open onto the hero.
 * Returns a promise that resolves when the page should begin its entrance.
 */
export function bootSequence() {
  const root = document.documentElement;
  const done = () => {
    root.classList.add('booted');
    document.dispatchEvent(new Event('booted'));
  };
  let seen = false;
  try {
    seen = sessionStorage.getItem('booted') === '1';
    sessionStorage.setItem('booted', '1');
  } catch {
    // Private modes can refuse storage; then every visit boots, which is fine.
  }
  if (seen || reduced()) {
    done();
    return Promise.resolve();
  }

  const el = document.createElement('div');
  el.className = 'boot';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `
    <div class="boot-inner">
      <div class="boot-row"><span>RS/OS</span><span class="boot-pct">000</span></div>
      <div class="boot-bar"><i></i></div>
      <ol class="boot-log"></ol>
    </div>`;
  document.body.append(el);

  const pct = el.querySelector('.boot-pct');
  const bar = el.querySelector('.boot-bar i');
  const log = el.querySelector('.boot-log');
  const lines = [
    'mounting starfield',
    'compiling shaders',
    'assembling particle core',
    'calibrating sensors',
    'sofia, bg — 42.70°N 23.32°E',
    'ready',
  ];

  return new Promise((resolve) => {
    const total = 1500;
    const t0 = performance.now();
    let shown = 0;
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / total);
      const e = 1 - Math.pow(1 - k, 3);
      pct.textContent = String(Math.round(e * 100)).padStart(3, '0');
      bar.style.transform = `scaleX(${e})`;
      const want = Math.min(lines.length, Math.floor(k * lines.length + 0.2));
      while (shown < want) {
        const li = document.createElement('li');
        li.textContent = `> ${lines[shown++]}`;
        log.append(li);
      }
      if (k < 1) return requestAnimationFrame(tick);
      el.classList.add('open');
      done();
      resolve();
      setTimeout(() => el.remove(), 1200);
    };
    requestAnimationFrame(tick);
  });
}

/**
 * A two-part cursor: a dot that tracks exactly and a ring that trails it,
 * growing over anything clickable and naming what a click will do.
 */
export function cursor() {
  if (!finePointer() || reduced()) return;
  const dot = document.createElement('div');
  const ring = document.createElement('div');
  dot.className = 'cursor-dot';
  ring.className = 'cursor-ring';
  for (const n of [dot, ring]) n.setAttribute('aria-hidden', 'true');
  ring.innerHTML = '<span></span>';
  document.body.append(dot, ring);
  document.documentElement.classList.add('has-cursor');

  const label = ring.firstElementChild;
  const pos = { x: -100, y: -100 };
  const trail = { x: -100, y: -100 };
  let last = performance.now();

  window.addEventListener('pointermove', (e) => {
    pos.x = e.clientX;
    pos.y = e.clientY;
    dot.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
  });
  document.addEventListener('pointerleave', () => ring.classList.add('away'));
  document.addEventListener('pointerenter', () => ring.classList.remove('away'));
  window.addEventListener('pointerdown', () => ring.classList.add('down'));
  window.addEventListener('pointerup', () => ring.classList.remove('down'));

  document.addEventListener('pointerover', (e) => {
    const card = e.target.closest('.project-card, .note-card, .award-card');
    const link = e.target.closest('a, button');
    ring.classList.toggle('hover', Boolean(link || card));
    let text = '';
    if (card?.classList.contains('project-card')) text = 'open';
    else if (card?.classList.contains('note-card')) text = 'read';
    else if (e.target.closest('.shot')) text = 'zoom';
    label.textContent = text;
    ring.classList.toggle('labelled', Boolean(text));
  });

  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const k = 1 - Math.exp(-dt * 14);
    trail.x += (pos.x - trail.x) * k;
    trail.y += (pos.y - trail.y) * k;
    ring.style.transform = `translate3d(${trail.x}px, ${trail.y}px, 0)`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

/** Buttons lean towards the cursor when it comes close. */
export function magnetic() {
  if (!finePointer() || reduced()) return;
  for (const el of document.querySelectorAll('.btn, .badge, .social')) {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2);
      const y = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate(${x * 0.22}px, ${y * 0.3}px)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  }
}

/**
 * The bottom readouts: which section you are in (left) and Sofia local time
 * with the scroll depth (right). Decoration; hidden from assistive tech.
 */
export function hud() {
  const sections = [...document.querySelectorAll('main section[id]')];
  if (!sections.length) return;

  const el = document.createElement('div');
  el.className = 'hud';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `
    <div class="hud-left"><span class="hud-idx">00</span><span class="hud-sep"></span><span class="hud-name"></span></div>
    <div class="hud-right"><span class="hud-time"></span><span class="hud-depth"></span></div>
    <ol class="hud-ticks">${sections.map(() => '<li></li>').join('')}</ol>`;
  document.body.append(el);

  const idx = el.querySelector('.hud-idx');
  const name = el.querySelector('.hud-name');
  const time = el.querySelector('.hud-time');
  const depth = el.querySelector('.hud-depth');
  const ticks = [...el.querySelectorAll('.hud-ticks li')];
  const label = (s) =>
    s.id === 'hero'
      ? 'Index'
      : (s.querySelector('h2')?.dataset.text ?? s.querySelector('h2')?.textContent ?? s.id);

  let current = -1;
  let leaving;
  const update = () => {
    const mid = window.scrollY + window.innerHeight * 0.4;
    let i = 0;
    while (i < sections.length - 1 && sections[i + 1].offsetTop <= mid) i++;
    if (i !== current) {
      if (current !== -1)
        document.dispatchEvent(
          new CustomEvent('sectionchange', {
            detail: { index: i, last: i === sections.length - 1 },
          })
        );
      current = i;
      idx.textContent = String(i).padStart(2, '0');
      scramble(name, { duration: 420, text: label(sections[i]) });
      ticks.forEach((t, k) => t.classList.toggle('on', k === i));
      // Phones show the readout only for a moment after this (style.css).
      el.classList.add('arriving');
      clearTimeout(leaving);
      leaving = setTimeout(() => el.classList.remove('arriving'), 1800);
    }
    const max = document.documentElement.scrollHeight - window.innerHeight;
    depth.textContent = `${String(Math.round((window.scrollY / Math.max(1, max)) * 100)).padStart(3, '0')}%`;
  };

  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Sofia',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const clock = () => {
    time.textContent = `SOF ${fmt.format(new Date())}`;
  };
  clock();
  setInterval(clock, 1000);

  let queued = false;
  window.addEventListener(
    'scroll',
    () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        update();
      });
    },
    { passive: true }
  );
  update();
}

/**
 * Scroll parallax: layers of each section drift at different speeds, the
 * hero lifts away as you leave it, and fast scrolling leans the content
 * slightly, like it has mass. Transform only — the reveal animation owns
 * `translate`, so the two never fight.
 */
export function parallax() {
  if (reduced()) return;
  const hero = document.querySelector('.hero-inner');
  // Headings inside cards stay put: drifting inside their own card looks
  // like a layout bug, not depth.
  const layers = [
    ...[...document.querySelectorAll('main section h2')]
      .filter((el) => !el.closest('.card'))
      // The intro line under a heading moves with it, as one block.
      .map((el) => ({
        el,
        speed: 0.08,
        intro: el.matches('h2:has(+ p)') && el.nextElementSibling,
      })),
    ...[...document.querySelectorAll('.grid, .chips, .timeline, .cta-row')].map((el) => ({
      el,
      // Same direction as the headings, only slower: the gap between a
      // heading and its content barely changes, so they can never collide.
      speed: 0.03,
      lean: true,
    })),
  ];
  const sections = [...document.querySelectorAll('section[data-word]')].map((el) => ({ el }));

  // Untransformed page positions, measured once and on resize — never read
  // back from elements we have already moved, and no layout reads per frame.
  const measure = () => {
    for (const l of layers) {
      l.el.style.transform = '';
      if (l.intro) l.intro.style.transform = '';
    }
    for (const l of [...layers, ...sections]) {
      const r = l.el.getBoundingClientRect();
      l.mid = r.top + window.scrollY + r.height / 2;
      l.h = r.height;
    }
    kick();
  };

  let lastY = window.scrollY;
  let lean = 0;
  let last = 0;
  let still = 0;
  let running = false;

  const frame = (now) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    const y = window.scrollY;
    const vh = window.innerHeight;
    const v = (y - lastY) / dt;
    still = y === lastY ? still + 1 : 0;
    lastY = y;
    lean += (Math.max(-2.2, Math.min(2.2, v * 0.0018)) - lean) * (1 - Math.exp(-dt * 8));

    if (hero) {
      const p = Math.min(1, y / vh);
      hero.style.transform = `translate3d(0, ${(y * 0.32).toFixed(1)}px, 0) scale(${1 - p * 0.08})`;
      hero.style.opacity = String(Math.max(0, 1 - p * 1.25));
    }
    // Phones stack everything in one column with little air between layers;
    // there, layers stay put and only the hero lifts away.
    const narrow = window.innerWidth <= 768;
    for (const l of layers) {
      if (narrow) {
        if (l.el.style.transform) l.el.style.transform = '';
        if (l.intro) l.intro.style.transform = '';
        continue;
      }
      const off = l.mid - y - vh / 2;
      if (Math.abs(off) > vh + l.h) continue;
      l.el.style.transform = `translate3d(0, ${(off * l.speed).toFixed(1)}px, 0)${
        l.lean ? ` skewY(${lean.toFixed(2)}deg)` : ''
      }`;
      if (l.intro) l.intro.style.transform = l.el.style.transform;
    }
    for (const s of sections) {
      const off = s.mid - y - vh / 2;
      if (Math.abs(off) > vh + s.h) continue;
      // The background word slides the other way: the deepest layer.
      s.el.style.setProperty('--py', `${(off * -0.35).toFixed(1)}px`);
    }

    // Run only while something is moving; scrolling wakes it up again.
    if (still > 8 && Math.abs(lean) < 0.01) {
      running = false;
      last = 0;
      return;
    }
    requestAnimationFrame(frame);
  };
  function kick() {
    if (running) return;
    running = true;
    requestAnimationFrame(frame);
  }

  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('resize', measure, { passive: true });
  document.fonts?.ready.then(measure);
  measure();
}

/**
 * The instrument frame around the viewport: corner brackets, edge ticks and
 * two vertical side labels. It draws itself in once the page has booted.
 */
export function frame() {
  const el = document.createElement('div');
  el.className = 'frame';
  el.setAttribute('aria-hidden', 'true');
  const ticks = (n) => Array.from({ length: n }, () => '<i></i>').join('');
  el.innerHTML = `
    <span class="fc tl"></span><span class="fc tr"></span>
    <span class="fc bl"></span><span class="fc br"></span>
    <span class="fe top">${ticks(24)}</span>
    <span class="fe left">${ticks(16)}</span>
    <span class="fl left">Radoslav Slavov — portfolio / ${new Date().getFullYear()}</span>
    <span class="fl right">N 42.6977 · E 23.3219 · Sofia</span>`;
  document.body.append(el);
}

/**
 * A wipe between pages: a panel sweeps up over the page before an internal
 * link navigates, and sweeps away on the page that loads. Plain clicks only —
 * modified clicks, new tabs and in-page anchors behave as normal.
 */
export function pageWipe() {
  const el = document.createElement('div');
  el.className = 'wipe';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<span></span>';
  document.body.append(el);

  let arriving = false;
  try {
    arriving = sessionStorage.getItem('wipe') === '1';
    sessionStorage.removeItem('wipe');
  } catch {
    // ignore
  }
  if (arriving && !reduced()) {
    el.classList.add('cover');
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.replace('cover', 'out')));
  }

  if (reduced()) return;
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download'))
      return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return;
    if (url.pathname === location.pathname && url.hash) return;
    e.preventDefault();
    el.querySelector('span').textContent = a.textContent.replace(/[→←↗]/g, '').trim().slice(0, 40);
    el.classList.remove('out');
    el.classList.add('in');
    try {
      sessionStorage.setItem('wipe', '1');
    } catch {
      // ignore
    }
    setTimeout(() => {
      location.href = url.href;
    }, 520);
  });
  // Coming back via the back button restores this page from cache with the
  // wipe still drawn over it; clear it.
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) el.classList.remove('in', 'cover');
  });
}

/**
 * "Copy email" — shown only when the clipboard API exists (the mailto link
 * beside it is the fallback). A successful copy announces itself to screen
 * readers and sets off a burst in the particle core.
 */
export function copyEmail() {
  const btn = document.querySelector('.copy-email');
  const status = document.querySelector('.copy-status');
  if (!btn || !navigator.clipboard?.writeText) return;
  btn.hidden = false;
  let timer;
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.email);
    } catch {
      return;
    }
    btn.textContent = 'Copied ✓';
    btn.classList.add('copied');
    if (status) status.textContent = 'Email address copied to the clipboard.';
    document.dispatchEvent(new Event('coreburst'));
    clearTimeout(timer);
    timer = setTimeout(() => {
      btn.textContent = 'Copy email';
      btn.classList.remove('copied');
      if (status) status.textContent = '';
    }, 2200);
  });
}

/**
 * Hovering a project card floats a preview of it beside the cursor: the
 * first screenshot, or the project's link card when it has none. The image
 * trails the pointer and leans with its speed. Mouse only; nothing under
 * reduced motion (the case study has the same images).
 */
export function cardPreview() {
  if (!finePointer() || reduced()) return;
  const cards = [...document.querySelectorAll('.project-card[data-cover]')];
  if (!cards.length) return;

  const box = document.createElement('div');
  box.className = 'card-preview';
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<img alt="" decoding="async" />';
  document.body.append(box);
  const img = box.firstElementChild;

  const pos = { x: 0, y: 0 };
  const at = { x: 0, y: 0 };
  let lean = 0;
  let active = false;
  let raf = 0;
  let last = 0;

  const loop = (now) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    const k = 1 - Math.exp(-dt * 9);
    const dx = pos.x - at.x;
    at.x += dx * k;
    at.y += (pos.y - at.y) * k;
    lean += (Math.max(-8, Math.min(8, dx * 0.05)) - lean) * k;
    // Keep the preview on screen: flip to the left of the cursor near the edge.
    const w = box.offsetWidth || 320;
    const flip = at.x + 40 + w > window.innerWidth - 20;
    const x = flip ? at.x - 40 - w : at.x + 40;
    box.style.transform = `translate3d(${x.toFixed(1)}px, ${(at.y - 90).toFixed(1)}px, 0) rotate(${lean.toFixed(2)}deg)`;
    if (active || Math.abs(dx) > 0.5) raf = requestAnimationFrame(loop);
    else {
      raf = 0;
      last = 0;
    }
  };

  window.addEventListener('pointermove', (e) => {
    pos.x = e.clientX;
    pos.y = e.clientY;
    if (active && !raf) raf = requestAnimationFrame(loop);
  });

  for (const card of cards) {
    card.addEventListener('pointerenter', (e) => {
      if (img.getAttribute('src') !== card.dataset.cover) img.src = card.dataset.cover;
      if (!active) {
        at.x = pos.x = e.clientX;
        at.y = pos.y = e.clientY;
      }
      active = true;
      box.classList.add('on');
      if (!raf) raf = requestAnimationFrame(loop);
    });
    card.addEventListener('pointerleave', () => {
      active = false;
      box.classList.remove('on');
    });
  }
}
