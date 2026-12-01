import { countUp, observeReveals, scrollEffects } from './ui.js';
import { lightbox } from './lightbox.js';
import { loadScene } from './scene/load.js';

// Content is prerendered from src/content.js; this only adds behaviour.
observeReveals();
countUp();
scrollEffects();
lightbox();

loadScene(() => import('./scene/backdrop.js'));
