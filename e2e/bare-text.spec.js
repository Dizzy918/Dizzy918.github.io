import { expect, skipBoot, test } from './fixtures.js';

// The particle core keeps its place on screen while the page scrolls through
// it. Headings have no card behind them, so a bright core passing underneath
// looked like it was in front: the galaxy crossed "Skills", and the planet
// came to rest on "Get in touch". It dims under such text now.
// Reduced motion holds the core still, so the measurement is repeatable.
test.use({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });

/** How much of the scene behind an element is bright, in percent. */
async function brightBehind(page, selector) {
  const clip = await page.locator(selector).evaluate((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const r = range.getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  });
  // Only the canvas: no text, chips or overlays in the picture.
  const style = await page.addStyleTag({
    content: 'body > :not(#bg), body > :not(#bg) * { visibility: hidden !important; }',
  });
  const png = (await page.screenshot({ clip })).toString('base64');
  await style.evaluate((el) => el.remove());
  return page.evaluate(async (data) => {
    const img = new Image();
    img.src = `data:image/png;base64,${data}`;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const px = ctx.getImageData(0, 0, img.width, img.height).data;
    let bright = 0;
    for (let i = 0; i < px.length; i += 4) if (px[i] + px[i + 1] + px[i + 2] > 270) bright++;
    return (bright / (px.length / 4)) * 100;
  }, png);
}

test('the scene stays behind the headings it passes under', async ({ page }) => {
  await skipBoot(page);
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);

  // Follow "Skills" up the screen, through the place where the galaxy sits.
  let worst = 0;
  for (let y = 420; y >= 180; y -= 30) {
    await page.evaluate((y) => {
      const top = document.querySelector('#skills h2').getBoundingClientRect().top;
      window.scrollTo({ top: scrollY + top - y, behavior: 'instant' });
    }, y);
    await page.waitForTimeout(150);
    worst = Math.max(worst, await brightBehind(page, '#skills h2'));
  }
  expect(worst, '% bright behind "Skills"').toBeLessThan(6);

  // The end of the page, where everyone comes to rest.
  await page.evaluate(() =>
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })
  );
  await page.waitForTimeout(150);
  expect(await brightBehind(page, '#contact h2'), '% bright behind "Get in touch"').toBeLessThan(1);
});
