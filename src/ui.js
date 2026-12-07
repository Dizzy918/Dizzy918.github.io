import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-800.css';

// Every page is prerendered from src/content.js at build time, so nothing here
// builds DOM — this module only adds the behaviour that needs JavaScript.

export function observeReveals() {
  // Tells the inline bootstrap the app is alive, so it keeps `.js` (and
  // with it the reveal animation) instead of falling back to plain text.
  document.documentElement.classList.add('ready');

  const reveal = (el) => {
    el.classList.add('visible');
    io.unobserve(el);
  };

  const io = new IntersectionObserver(
    (entries) => {
      // The prerendered --reveal-delay staggers a whole grid as if it arrived
      // at once. Rows that scroll in later (and every card on a one-column
      // phone) would wait out the delays of the siblings above them, so
      // re-stagger by position among the siblings arriving in this batch.
      const batch = new Map();
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target;
        if (el.style.getPropertyValue('--reveal-delay')) {
          const k = batch.get(el.parentElement) ?? 0;
          el.style.setProperty('--reveal-delay', `${k * 110}ms`);
        }
        batch.set(el.parentElement, (batch.get(el.parentElement) ?? 0) + 1);
        reveal(el);
      }
    },
    { threshold: 0.15 }
  );
  document.querySelectorAll('.reveal').forEach((r) => io.observe(r));

  // Tabbing into a card the reader has not scrolled to yet shows it at once,
  // rather than putting a focus ring on something still transparent.
  document.addEventListener('focusin', (e) => {
    const el = e.target.closest?.('.reveal:not(.visible)');
    if (!el) return;
    el.style.setProperty('--reveal-delay', '0s');
    reveal(el);
  });
}

/**
 * Marks the nav link for the section currently in view. Uses the topmost
 * intersecting section rather than the largest, so the highlight changes as
 * a heading crosses the header rather than halfway through the section.
 */
export function scrollSpy() {
  const links = new Map();
  for (const a of document.querySelectorAll('.nav nav a[href^="#"]')) {
    links.set(a.getAttribute('href').slice(1), a);
  }
  const sections = [...document.querySelectorAll('main section[id]')].filter((s) =>
    links.has(s.id)
  );
  if (!sections.length) return;

  const visible = new Set();
  let current = null;
  let io = null;

  const apply = () => {
    // Nothing intersecting happens between sections; keep the last choice.
    if (!visible.size) return;
    const top = sections.find((s) => visible.has(s.id));
    if (!top || top.id === current) return;
    links.get(current)?.removeAttribute('aria-current');
    links.get(top.id)?.setAttribute('aria-current', 'true');
    current = top.id;
  };

  // The rootMargin below is in percentages, which resolve against the
  // viewport once, when the observer is built. Rebuild on resize so a
  // rotation — or a page that starts life in a zero-height viewport —
  // does not leave the highlight stuck wherever it was.
  const observe = () => {
    io?.disconnect();
    visible.clear();
    io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target.id);
          else visible.delete(e.target.id);
        }
        apply();
      },
      // Discount the header band at the top so a section counts as current
      // only once it is genuinely under the nav.
      { rootMargin: '-25% 0px -60% 0px' }
    );
    sections.forEach((s) => io.observe(s));
  };

  observe();
  window.addEventListener('resize', observe, { passive: true });
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Counts each [data-count] number up from zero the first time it scrolls
 * into view. The prerendered HTML already holds the final value, so nothing
 * is lost without JavaScript or with reduced motion.
 */
export function countUp() {
  const nums = document.querySelectorAll('[data-count]');
  if (!nums.length || reducedMotion()) return;

  const format = (el, n) =>
    `${el.dataset.prefix ?? ''}${Math.round(n).toLocaleString('en-US')}${el.dataset.suffix ?? ''}`;

  const run = (el) => {
    const target = Number(el.dataset.count);
    const duration = 1600;
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / duration);
      // easeOutExpo: fast start, long settle — reads like a tally landing.
      const e = k === 1 ? 1 : 1 - 2 ** (-10 * k);
      el.textContent = format(el, target * e);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        run(e.target);
      }
    },
    { threshold: 0.6 }
  );
  nums.forEach((el) => {
    el.textContent = format(el, 0);
    io.observe(el);
  });
}

/**
 * A soft light that follows the pointer across cards, and a slight 3D tilt
 * on project cards. Mouse-only: touch has no hover, and the tilt would fight
 * scrolling.
 */
export function cardSpotlight() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const tilt = !reducedMotion();
  const cards = document.querySelectorAll('.project-card, .award-card, .note-card');

  for (const card of cards) {
    const isProject = tilt && card.classList.contains('project-card');
    if (isProject) card.classList.add('tilt');

    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--mx', `${x * 100}%`);
      card.style.setProperty('--my', `${y * 100}%`);
      if (isProject) {
        card.style.setProperty('--tx', `${(x - 0.5) * 6}deg`);
        card.style.setProperty('--ty', `${(0.5 - y) * 6}deg`);
      }
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--tx', '0deg');
      card.style.setProperty('--ty', '0deg');
    });
  }
}

/**
 * Scroll-linked bits that need geometry: the progress bar under the nav and
 * the timeline line drawing itself. One rAF-throttled scroll handler.
 */
export function scrollEffects() {
  const bar = document.createElement('div');
  bar.className = 'progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.prepend(bar);

  const timeline = document.querySelector('.timeline');
  let queued = false;

  const update = () => {
    queued = false;
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    bar.style.setProperty('--p', max > 0 ? (window.scrollY / max).toFixed(4) : '0');

    if (timeline) {
      const r = timeline.getBoundingClientRect();
      // 0 when the list's top reaches 85% down the viewport, 1 when its
      // bottom does — the line keeps just ahead of the entries revealing.
      const start = window.innerHeight * 0.85;
      const k = (start - r.top) / Math.max(1, r.height);
      timeline.style.setProperty('--tl', Math.min(1, Math.max(0, k)).toFixed(4));
    }
  };

  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue, { passive: true });
  update();
}
