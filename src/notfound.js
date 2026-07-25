import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import { loadScene } from './scene/load.js';

document.documentElement.classList.add('ready');

// Content is static HTML — only the starfield backdrop is dynamic.
loadScene(() => import('./scene/backdrop.js'));
