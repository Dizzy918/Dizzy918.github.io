// Click a gallery shot to see it full size. Built on <dialog>, so focus
// trapping, Escape and the backdrop come from the platform rather than from
// three hundred lines of my own.
//
// The picture grows out of its thumbnail and shrinks back into it (a FLIP
// animation), and arrow keys, the on-screen arrows or a swipe step through
// the page's other shots. Under reduced motion it simply appears.
export function lightbox() {
  const shots = [...document.querySelectorAll('.gallery .shot')];
  if (!shots.length) return;
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const dialog = document.createElement('dialog');
  dialog.className = 'lightbox';
  const many = shots.length > 1;
  dialog.innerHTML = `
    <button type="button" class="lightbox-close" aria-label="Close">×</button>
    ${
      many
        ? `<button type="button" class="lightbox-nav prev" aria-label="Previous image">‹</button>
    <button type="button" class="lightbox-nav next" aria-label="Next image">›</button>`
        : ''
    }
    <img alt="" />
    <p class="lightbox-caption"></p>
    ${many ? '<p class="lightbox-count" aria-live="polite"></p>' : ''}`;
  document.body.append(dialog);

  const img = dialog.querySelector('img');
  const caption = dialog.querySelector('.lightbox-caption');
  const count = dialog.querySelector('.lightbox-count');
  let index = 0;

  function show(i) {
    index = (i + shots.length) % shots.length;
    const source = shots[index].querySelector('img');
    img.src = source.currentSrc || source.src;
    img.alt = source.alt;
    const figcaption = shots[index].closest('figure')?.querySelector('figcaption');
    caption.textContent = figcaption?.textContent ?? '';
    caption.hidden = !caption.textContent;
    if (count) count.textContent = `${index + 1} / ${shots.length}`;
  }

  /** Transform that maps the full-size image onto the thumbnail's box. */
  function fromThumb() {
    const t = shots[index].querySelector('img').getBoundingClientRect();
    const f = img.getBoundingClientRect();
    if (!f.width || !t.width) return null;
    const sx = t.width / f.width;
    const sy = t.height / f.height;
    const dx = t.left + t.width / 2 - (f.left + f.width / 2);
    const dy = t.top + t.height / 2 - (f.top + f.height / 2);
    return `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`;
  }

  async function open(i) {
    show(i);
    dialog.showModal();
    if (reduced() || !img.animate) return;
    await img.decode?.().catch(() => {});
    const start = fromThumb();
    if (!start) return;
    img.animate(
      [
        { transform: start, opacity: 0.6 },
        { transform: 'none', opacity: 1 },
      ],
      {
        duration: 480,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }
    );
  }

  // Release the (possibly large) decoded image once it is off screen. Driven
  // from the paths we control as well as from the close event, because
  // Escape-to-dismiss is the platform's to fire and not every engine does.
  const release = () => img.removeAttribute('src');

  let closing = false;
  async function hide() {
    if (closing) return;
    closing = true;
    const end = !reduced() && img.animate ? fromThumb() : null;
    if (end) {
      await img
        .animate(
          [
            { transform: 'none', opacity: 1 },
            { transform: end, opacity: 0.4 },
          ],
          {
            duration: 320,
            easing: 'cubic-bezier(0.55, 0, 0.7, 0.2)',
          }
        )
        .finished.catch(() => {});
    }
    dialog.close();
    release();
    closing = false;
  }

  function step(dir) {
    if (!many) return;
    show(index + dir);
    if (reduced() || !img.animate) return;
    img.animate(
      [
        { transform: `translateX(${dir * 40}px)`, opacity: 0 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 300, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
  }

  shots.forEach((shot, i) => shot.addEventListener('click', () => open(i)));
  dialog.querySelector('.lightbox-close').addEventListener('click', hide);
  dialog.querySelector('.prev')?.addEventListener('click', () => step(-1));
  dialog.querySelector('.next')?.addEventListener('click', () => step(1));

  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'Escape') {
      e.preventDefault();
      hide();
    }
  });

  // Swipe between shots on touch screens. The dialog's touch-action keeps
  // the browser from claiming a sideways drag as a pan (which would cancel
  // the pointer before pointerup); a cancel for any other reason drops it.
  let x0 = null;
  dialog.addEventListener('pointercancel', () => {
    x0 = null;
  });
  dialog.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') x0 = e.clientX;
  });
  dialog.addEventListener('pointerup', (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  });

  // Clicking the backdrop closes; clicking the image itself must not.
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) hide();
  });

  dialog.addEventListener('close', release);
}
