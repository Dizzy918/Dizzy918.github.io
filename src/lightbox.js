// Click a gallery shot to see it full size. Built on <dialog>, so focus
// trapping, Escape and the backdrop come from the platform rather than from
// three hundred lines of my own.
export function lightbox() {
  const shots = [...document.querySelectorAll('.gallery .shot')];
  if (!shots.length) return;

  const dialog = document.createElement('dialog');
  dialog.className = 'lightbox';
  dialog.innerHTML = `
    <button type="button" class="lightbox-close" aria-label="Close">×</button>
    <img alt="" />
    <p class="lightbox-caption"></p>`;
  document.body.append(dialog);

  const img = dialog.querySelector('img');
  const caption = dialog.querySelector('.lightbox-caption');

  shots.forEach((shot) => {
    shot.addEventListener('click', () => {
      const source = shot.querySelector('img');
      img.src = source.currentSrc || source.src;
      img.alt = source.alt;
      const figcaption = shot.closest('figure')?.querySelector('figcaption');
      caption.textContent = figcaption?.textContent ?? '';
      caption.hidden = !caption.textContent;
      dialog.showModal();
    });
  });

  // Release the (possibly large) decoded image once it is off screen. Driven
  // from the paths we control as well as from the close event, because
  // Escape-to-dismiss is the platform's to fire and not every engine does.
  const release = () => img.removeAttribute('src');

  const hide = () => {
    dialog.close();
    release();
  };

  dialog.querySelector('.lightbox-close').addEventListener('click', hide);

  // Clicking the backdrop closes; clicking the image itself must not.
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) hide();
  });

  dialog.addEventListener('close', release);
}
