import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';

// Every page is prerendered from src/content.js at build time, so nothing here
// builds DOM — this module only adds the behaviour that needs JavaScript.

export function observeReveals() {
  // Tells the inline bootstrap the app is alive, so it keeps `.js` (and
  // with it the reveal animation) instead of falling back to plain text.
  document.documentElement.classList.add('ready');

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          io.unobserve(e.target);
        }
      }
    },
    { threshold: 0.15 }
  );
  document.querySelectorAll('.reveal').forEach((r) => io.observe(r));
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
