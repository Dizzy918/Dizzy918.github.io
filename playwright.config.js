import { defineConfig } from '@playwright/test';

// Browser smoke tests: e2e/*.spec.js against `vite preview` of the production
// build. `npm run e2e` builds first. Chromium only, and no retries: a test
// that needs a second try is a bug in the site or in the test, not noise.
const PORT = 4173;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    browserName: 'chromium',
    trace: 'off',
    launchOptions: {
      // WebGL in headless Chrome runs on SwiftShader, which it only allows
      // when asked. CHROMIUM_PATH points at an already-installed browser
      // instead of the one `npx playwright install` downloads.
      args: ['--enable-unsafe-swiftshader'],
      executablePath: process.env.CHROMIUM_PATH || undefined,
    },
  },
  webServer: {
    command: `npm run preview -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}/`,
    reuseExistingServer: !process.env.CI,
  },
});
