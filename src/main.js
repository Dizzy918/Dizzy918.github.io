import { cardSpotlight, countUp, observeReveals, scrollEffects, scrollSpy } from './ui.js';
import { bootSequence, cursor, decodeText, hud, magnetic } from './fx.js';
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

const hint = document.querySelector('.scroll-hint');
window.addEventListener('scroll', () => hint.classList.toggle('gone', window.scrollY > 60), {
  passive: true,
});

loadScene(() => import('./scene/landing.js'));
