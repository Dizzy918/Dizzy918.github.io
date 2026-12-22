import { readFileSync } from 'node:fs';

import AxeBuilder from '@axe-core/playwright';

import { expect, skipBoot, test } from './fixtures.js';

// An axe scan of every page in the sitemap plus the 404, on a phone and a
// desktop, against WCAG 2.2 A and AA and axe's best practices. It found a code block that scrolled
// sideways but could not be reached with the keyboard.
const sitemap = readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8');
const paths = [...sitemap.matchAll(/<loc>https?:\/\/[^/<]+(\/[^<]*)<\/loc>/g)].map((m) => m[1]);
paths.push('/404.html');

const devices = {
  phone: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
  desktop: { viewport: { width: 1440, height: 900 } },
};

for (const [device, options] of Object.entries(devices)) {
  test.describe(`accessibility, ${device}`, () => {
    test.use(options);

    for (const path of paths) {
      test(path, async ({ page }) => {
        await skipBoot(page);
        await page.goto(path);
        // Scan the page as a reader who scrolled through it sees it: everything
        // faded in, and no transition caught half-way, which axe would measure
        // as low contrast.
        await page.addStyleTag({
          content:
            '*, *::before, *::after { transition: none !important; animation: none !important; }',
        });
        await page.evaluate(() =>
          document.querySelectorAll('.reveal').forEach((el) => el.classList.add('visible'))
        );

        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze();
        const found = violations.map(
          (v) =>
            `${v.id} (${v.impact}): ${v.help} — ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`
        );
        expect(found).toEqual([]);
      });
    }
  });
}
