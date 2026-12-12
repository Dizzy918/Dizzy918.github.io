import { expect, settledScrollY, test, touchDrag } from './fixtures.js';

const PAGE = '/projects/after-the-shutter.html';

// Chromium already keeps the page behind a modal <dialog> still, so the
// wheel and drag checks below pass in it with or without the CSS scroll
// lock. Safari scrolls the page underneath; the lock is there for it, and
// this is how to see from Chromium that it is still in place.
const pageLocked = (page) =>
  page.evaluate(() =>
    [document.documentElement, document.body].some((el) =>
      ['hidden', 'clip'].includes(getComputedStyle(el).overflowY)
    )
  );

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  // The browser claimed a sideways drag as a pan and cancelled the pointer,
  // so a swipe never changed the picture; and the page behind the open
  // lightbox could be dragged.
  test('lightbox: swipe changes the picture, a drag does not scroll the page', async ({ page }) => {
    await page.goto(PAGE);
    await page.locator('.gallery .shot').first().tap();
    const count = page.locator('.lightbox-count');
    await expect(count).toHaveText('1 / 2');

    const box = await page.locator('.lightbox img').boundingBox();
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;

    await touchDrag(page, { x: cx + 120, y: cy }, { x: cx - 120, y: cy });
    await expect(count).toHaveText('2 / 2');

    expect(await pageLocked(page), 'page scroll is locked').toBe(true);
    const before = await settledScrollY(page);
    await touchDrag(page, { x: cx, y: cy + 150 }, { x: cx, y: cy - 150 });
    expect(await settledScrollY(page)).toBe(before);
  });
});

test.describe('on a desktop', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  // The dialog sits in the top layer, above the custom cursor, and the page
  // hid the system cursor everywhere: over an open lightbox there was no
  // cursor at all. The page behind it could also be scrolled.
  test('lightbox: real cursors, no custom ring, the wheel does not scroll the page', async ({
    page,
  }) => {
    await page.goto(PAGE);
    await expect(page.locator('.cursor-ring')).toHaveCount(1);
    await page.locator('.gallery .shot').first().click();
    await expect(page.locator('.lightbox')).toHaveAttribute('open', '');
    const opened = await settledScrollY(page);

    const style = (selector, prop) =>
      page
        .locator(selector)
        .first()
        .evaluate((el, p) => getComputedStyle(el)[p], prop);
    expect(await style('.lightbox', 'cursor')).toBe('zoom-out');
    expect(await style('.lightbox-nav', 'cursor')).toBe('pointer');
    await expect.poll(() => style('.cursor-ring', 'opacity')).toBe('0');

    expect(await pageLocked(page), 'page scroll is locked').toBe(true);
    await page.mouse.move(720, 450);
    await page.mouse.wheel(0, 800);
    expect(await settledScrollY(page)).toBe(opened);

    // Releasing the lock must not move the page either.
    await page.keyboard.press('Escape');
    await expect(page.locator('.lightbox')).not.toHaveAttribute('open', '');
    expect(await settledScrollY(page)).toBe(opened);
  });
});
