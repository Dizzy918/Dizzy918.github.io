import { expect, skipBoot, test } from './fixtures.js';

// The generated page carries the newest year in the content, so that it does
// not change with the date; the browser shows the current one.
test('visitors see the current year', async ({ page }) => {
  await skipBoot(page);
  await page.clock.setFixedTime(new Date('2031-03-01T12:00:00Z'));
  await page.goto('/');
  await expect(page.locator('footer')).toContainText('© 2031 Radoslav Slavov');
  await expect(page.locator('.fl.left')).toContainText('portfolio / 2031');
});
