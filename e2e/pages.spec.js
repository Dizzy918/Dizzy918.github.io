import { readFileSync } from 'node:fs';

import { expect, test } from './fixtures.js';

// Every page the sitemap lists, plus the 404, on a phone and a desktop.
const sitemap = readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8');
const paths = [...sitemap.matchAll(/<loc>https?:\/\/[^/<]+(\/[^<]*)<\/loc>/g)].map((m) => m[1]);
paths.push('/404.html');

const devices = {
  phone: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
  desktop: { viewport: { width: 1440, height: 900 } },
};

for (const [device, options] of Object.entries(devices)) {
  test.describe(`${device} (${options.viewport.width}px)`, () => {
    test.use(options);

    for (const path of paths) {
      test(path, async ({ page, logs }) => {
        await page.goto(path);

        // Scroll through the page so everything that waits for the viewport
        // (lazy images, reveals, the HUD, scroll effects) gets to run.
        await page.evaluate(async () => {
          const frame = () => new Promise((r) => requestAnimationFrame(r));
          const end = document.documentElement.scrollHeight;
          for (let y = 0; y < end; y += innerHeight / 2) {
            window.scrollTo({ top: y, behavior: 'instant' });
            await frame();
          }
          window.scrollTo({ top: end, behavior: 'instant' });
          await frame();
        });

        const broken = await page.evaluate(async () => {
          const imgs = [...document.images].filter((img) => img.getAttribute('src'));
          for (const img of imgs) img.loading = 'eager';
          await Promise.all(imgs.map((img) => img.decode().catch(() => {})));
          return imgs
            .filter((img) => !img.complete || img.naturalWidth === 0)
            .map((img) => img.src);
        });
        expect(broken, 'broken images').toEqual([]);

        const { scrollWidth, clientWidth } = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
        }));
        expect(scrollWidth, 'page is wider than the viewport').toBeLessThanOrEqual(clientWidth);

        const errors = logs.filter((l) => l.type === 'error' || l.type === 'pageerror');
        expect(errors, 'console errors').toEqual([]);
      });
    }
  });
}
