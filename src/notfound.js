import { observeReveals, scrollEffects } from './ui.js';
import { cursor, decodeText, frame, magnetic, pageWipe } from './fx.js';
import { sound } from './sound.js';
import { loadScene } from './scene/load.js';

// The 404 is static HTML; this adds the same interface layer as every other
// page, and the wreckage field (scene/lost.js) to play with.
observeReveals();
scrollEffects();
document.documentElement.classList.add('booted');
decodeText();
cursor();
magnetic();
frame();
pageWipe();
sound();

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduced) {
  const hint = document.createElement('p');
  hint.className = 'lost-hint';
  hint.textContent = 'Push the wreckage around — or leave it alone and watch it find itself.';
  document.querySelector('.notfound .btn')?.before(hint);
}

loadScene(() => import('./scene/lost.js'));
