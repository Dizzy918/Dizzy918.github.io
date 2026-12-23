import { expect, skipBoot, test } from './fixtures.js';

const rect = (page, selector) =>
  page.locator(selector).evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
  });

const overlap = (a, b) =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

// The section ticks and the frame's vertical side label are both pinned to
// the right edge, half-way down. They were drawn on top of each other at
// every desktop width, and at narrower ones ran into the project cards. Below
// 1240px there is no room for both, so the label is hidden there.
const LABEL_FROM = 1240;

for (const width of [820, 1024, 1240, 1440, 1920]) {
  test(`HUD ticks, frame label and projects keep apart at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await skipBoot(page);
    await page.goto('/');
    // Put the middle of the project grid level with the fixed overlays.
    await page.evaluate(() => {
      const c = document.querySelector('#projects .container').getBoundingClientRect();
      window.scrollTo({
        top: scrollY + c.top + c.height / 2 - innerHeight / 2,
        behavior: 'instant',
      });
    });

    const ticks = await rect(page, '.hud-ticks');
    const content = await rect(page, '#projects .container');
    expect(ticks.bottom - ticks.top, '.hud-ticks has a size').toBeGreaterThan(0);
    expect(
      overlap(ticks, content),
      `.hud-ticks vs #projects .container ${JSON.stringify(content)}`
    ).toBe(false);

    if (width < LABEL_FROM) {
      await expect(page.locator('.fl.right')).toBeHidden();
      return;
    }
    const label = await rect(page, '.fl.right');
    expect(label.bottom - label.top, '.fl.right has a size').toBeGreaterThan(0);
    expect(
      overlap(ticks, label),
      `.hud-ticks ${JSON.stringify(ticks)} vs .fl.right ${JSON.stringify(label)}`
    ).toBe(false);
    expect(overlap(label, content), `.fl.right vs #projects .container`).toBe(false);
  });
}

// Headings drift as the page scrolls. Their intro lines did not, so the gap
// between the two kept changing.
test('an intro line stays with its heading while scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await skipBoot(page);
  await page.goto('/');
  const gaps = [];
  for (const y of [80, 450, 750]) {
    await page.evaluate((y) => {
      const top = document.querySelector('#awards h2').getBoundingClientRect().top;
      window.scrollTo({ top: scrollY + top - y, behavior: 'instant' });
    }, y);
    await page.waitForTimeout(1500); // the fade-in, and the drift settling
    const h2 = await rect(page, '#awards h2');
    const intro = await rect(page, '#awards h2 + p');
    gaps.push(Math.round(intro.top - h2.bottom));
  }
  expect(Math.max(...gaps) - Math.min(...gaps), `gaps ${gaps}`).toBeLessThanOrEqual(1);
});
