import { expect, skipBoot, test } from './fixtures.js';

// Content that has not scrolled into view yet waits to fade in. While it
// waited it used `visibility: hidden`, which also takes it out of the tab
// order: Tab from the hero skipped every project, award and note and landed
// on the contact links.
test('Tab goes from the hero straight to the first project', async ({ page }) => {
  await skipBoot(page);
  await page.goto('/');

  const hint = page.locator('.scroll-hint');
  for (let i = 0; i < 20; i++) {
    if (await hint.evaluate((el) => el === document.activeElement)) break;
    await page.keyboard.press('Tab');
  }
  await expect(hint).toBeFocused();

  await page.keyboard.press('Tab');
  await expect(page.locator('#projects .project-card a').first()).toBeFocused();
});
