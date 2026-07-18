import { renderUI } from './ui.js';

renderUI();

const hint = document.querySelector('.scroll-hint');
window.addEventListener(
  'scroll',
  () => hint.classList.toggle('gone', window.scrollY > 60),
  { passive: true }
);

// The three.js backdrop loads after the content is on screen, so the
// page never waits on the 3D bundle.
import('./scene/landing.js');
