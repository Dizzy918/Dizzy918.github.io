import { countUp, observeReveals, scrollEffects } from './ui.js';
import { cursor, decodeText, frame, magnetic, pageWipe } from './fx.js';
import { sound } from './sound.js';
import { loadScene } from './scene/load.js';

// Content is prerendered from src/content.js; this only adds behaviour.
observeReveals();
countUp();
scrollEffects();
document.documentElement.classList.add('booted');
decodeText();
cursor();
magnetic();
frame();
pageWipe();
sound();

loadScene(() => import('./scene/backdrop.js'));
