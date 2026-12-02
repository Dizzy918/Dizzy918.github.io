import { cardSpotlight, countUp, observeReveals, scrollEffects, scrollSpy } from './ui.js';
import {
  bootSequence,
  cardPreview,
  copyEmail,
  cursor,
  decodeText,
  frame,
  hud,
  magnetic,
  pageWipe,
  parallax,
} from './fx.js';
import { sound } from './sound.js';
import { loadScene } from './scene/load.js';

observeReveals();
scrollSpy();
countUp();
cardSpotlight();
scrollEffects();
bootSequence();
decodeText();
cursor();
magnetic();
hud();
frame();
parallax();
pageWipe();
sound();
copyEmail();
cardPreview();

const hint = document.querySelector('.scroll-hint');
window.addEventListener('scroll', () => hint.classList.toggle('gone', window.scrollY > 60), {
  passive: true,
});

loadScene(() => import('./scene/landing.js'));
