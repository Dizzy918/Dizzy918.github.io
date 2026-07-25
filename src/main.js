import { observeReveals, scrollSpy } from './ui.js';
import { loadScene } from './scene/load.js';

observeReveals();
scrollSpy();

const hint = document.querySelector('.scroll-hint');
window.addEventListener('scroll', () => hint.classList.toggle('gone', window.scrollY > 60), {
  passive: true,
});

loadScene(() => import('./scene/landing.js'));
