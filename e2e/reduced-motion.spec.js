import { expect, skipBoot, test } from './fixtures.js';

// With reduced motion nothing self-animates, so the scene draws only when
// something changes. Hovering a project card changed the shape the core
// should take but asked for no frame: the old shape stayed on screen until
// the page was scrolled.
test.use({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });

const draws = (page) => page.evaluate(() => window.__draws);

/** The draw count once it has stopped changing. */
async function settledDraws(page) {
  let last = -1;
  for (let i = 0; i < 20; i++) {
    const n = await draws(page);
    if (n === last) return n;
    last = n;
    await page.waitForTimeout(250);
  }
  throw new Error('the scene never stopped drawing');
}

// The middle and right of the screen: away from the hovered card (first
// column) and the HUD readouts in the corners, so only the scene can change it.
const sceneOnly = (page) => page.screenshot({ clip: { x: 560, y: 120, width: 800, height: 660 } });

test('reduced motion: hovering a project redraws the core, then the scene rests', async ({
  page,
}) => {
  await skipBoot(page);
  await page.addInitScript(() => {
    window.__draws = 0;
    const proto = WebGLRenderingContext.prototype;
    const drawArrays = proto.drawArrays;
    proto.drawArrays = function (...args) {
      window.__draws++;
      return drawArrays.apply(this, args);
    };
  });
  await page.goto('/');
  // The core takes a project's shape only while the projects section holds
  // the screen, with its heading at the top.
  await page.evaluate(() => {
    const top = document.querySelector('#projects').getBoundingClientRect().top;
    window.scrollTo({ top: scrollY + top, behavior: 'instant' });
  });

  const before = await settledDraws(page);
  const shot = await sceneOnly(page);
  // The first card is already on screen, so hovering it scrolls nothing.
  await page.locator('.project-card[data-slug]').first().hover();
  const hovered = await settledDraws(page);
  expect(hovered, 'frames drawn after hovering a card').toBeGreaterThan(before);
  expect((await sceneOnly(page)).equals(shot), 'the core changed shape').toBe(false);

  await page.mouse.move(4, 450);
  const left = await settledDraws(page);
  expect(left, 'frames drawn after leaving the card').toBeGreaterThan(hovered);

  // On demand means on demand: once settled, no frames without a reason.
  await page.waitForTimeout(600);
  expect(await draws(page)).toBe(left);
});
