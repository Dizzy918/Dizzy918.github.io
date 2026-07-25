import { observeReveals } from './ui.js';
import { loadScene } from './scene/load.js';

// Content is prerendered from src/content.js; this only adds behaviour.
observeReveals();

loadScene(() => import('./scene/backdrop.js'));
