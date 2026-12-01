import { countUp, observeReveals, scrollEffects } from './ui.js';
import { cursor, decodeText, magnetic } from './fx.js';
import { loadScene } from './scene/load.js';

// Content is prerendered from src/content.js; this only adds behaviour.
observeReveals();
countUp();
scrollEffects();
document.documentElement.classList.add('booted');
decodeText();
cursor();
magnetic();

loadScene(() => import('./scene/backdrop.js'));
