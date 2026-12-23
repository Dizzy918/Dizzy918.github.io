import { expect, skipBoot, test } from './fixtures.js';

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

// Touch screens apply :hover on tap and keep it until the next one: scroll
// with a finger on a skill, and that skill stayed lit.
test('a tap leaves no hover style behind', async ({ page }) => {
  await skipBoot(page);
  await page.goto('/');
  const chip = page.locator('.chip', { hasText: 'Docker' });
  await chip.scrollIntoViewIfNeeded();
  const color = () => chip.evaluate((el) => getComputedStyle(el).color);
  const before = await color();
  await chip.tap();
  await page.waitForTimeout(500);
  expect(await color()).toBe(before);
});

// One is a <button>, the other a link, and buttons do not inherit line-height.
test('the contact buttons are the same height', async ({ page }) => {
  await skipBoot(page);
  await page.goto('/');
  const height = (name) =>
    page.locator('#contact .btn', { hasText: name }).evaluate((el) => el.offsetHeight);
  expect(await height('Copy email')).toBe(await height('Résumé'));
});

// The readout in the corner sat on whatever text scrolled beneath it.
test('the section readout shows on arrival, then clears the text', async ({ page }) => {
  await skipBoot(page);
  await page.goto('/');
  const opacity = () =>
    page.locator('.hud-left').evaluate((el) => Number(getComputedStyle(el).opacity));
  await page.evaluate(() => {
    const top = document.querySelector('#skills').getBoundingClientRect().top;
    window.scrollTo({ top: scrollY + top, behavior: 'instant' });
  });
  await expect.poll(opacity).toBeGreaterThan(0.9);
  await expect(page.locator('.hud-name')).toHaveText('Skills');
  await expect.poll(opacity, { timeout: 6000 }).toBe(0);
});
