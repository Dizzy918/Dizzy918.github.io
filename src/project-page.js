import { observeReveals } from './ui.js';
import { lightbox } from './lightbox.js';
import { loadScene } from './scene/load.js';

// Content is prerendered from src/content.js; this only adds behaviour.
observeReveals();
lightbox();

loadScene(() => import('./scene/backdrop.js'));
