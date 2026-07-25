import { resolve } from 'node:path';
import { defineConfig } from 'vite';

import { pages } from './scripts/generate-pages.js';

// Multi-page build. The input map is derived from src/content.js via the same
// module that writes the HTML, so adding a project or a note is one edit there
// and nothing to remember here.
const root = import.meta.dirname;

const input = Object.fromEntries(
  pages().map((p) => [p.path.replace(/\.html$/, '').replace(/\//g, '-'), resolve(root, p.path)])
);

export default defineConfig({
  build: {
    rollupOptions: { input },
  },
});
