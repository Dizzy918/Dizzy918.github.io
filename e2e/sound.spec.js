import { expect, skipBoot, test } from './fixtures.js';

// A remembered "on" waits for the first gesture before it can start audio.
// Clicking the toggle in that state turned the sound on instead of off, and
// the pending "start on first gesture" listener could turn it back on later.
test('sound toggle: one click turns a remembered "on" off, and it stays off', async ({ page }) => {
  await skipBoot(page);
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem('sound', 'on');
      sessionStorage.setItem('seeded', '1');
    }
  });
  await page.goto('/');

  const toggle = page.locator('.sound-toggle');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');

  await page.locator('#hero h1').click();
  await page.keyboard.press('Shift');
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  expect(await page.evaluate(() => localStorage.getItem('sound'))).toBe('off');
});
