import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// Multi-page build: the main site plus one standalone page per project.
const root = import.meta.dirname;

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(root, 'index.html'),
        404: resolve(root, '404.html'),
        pulsa: resolve(root, 'projects/pulsa.html'),
        localmind: resolve(root, 'projects/localmind.html'),
        lyme: resolve(root, 'projects/lyme.html'),
        'bean-flames': resolve(root, 'projects/bean-flames.html'),
        'clearwake-routing': resolve(root, 'projects/clearwake-routing.html'),
      },
    },
  },
});
