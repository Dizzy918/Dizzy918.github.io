import { expect, skipBoot, test } from './fixtures.js';

// Pixels in the canvas brighter than the background, read straight after the
// scene's own frame has drawn (the drawing buffer is not preserved).
const litPixels = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve) => {
        requestAnimationFrame(() => {
          const canvas = document.querySelector('#bg');
          const gl = canvas.getContext('webgl');
          const px = new Uint8Array(canvas.width * canvas.height * 4);
          gl.readPixels(0, 0, canvas.width, canvas.height, gl.RGBA, gl.UNSIGNED_BYTE, px);
          let lit = 0;
          for (let i = 0; i < px.length; i += 4) if (px[i] + px[i + 1] + px[i + 2] > 120) lit++;
          resolve(lit);
        });
      })
  );

// Every page has a scene: the landing flight, the project/note backdrop and
// the 404's wreckage. After a lost context came back, each kept drawing with
// programs and buffers from the dead context: a blank canvas and a stream of
// INVALID_OPERATION warnings.
for (const path of ['/', '/projects/after-the-shutter.html', '/404.html']) {
  test(`WebGL scene survives losing its context: ${path}`, async ({ page, logs }) => {
    await skipBoot(page);
    await page.goto(path);
    // The scene sizes the canvas's CSS box once it has a context.
    await page.waitForFunction(() => document.querySelector('#bg').style.width !== '');
    await expect.poll(() => litPixels(page)).toBeGreaterThan(0);

    await page.evaluate(async () => {
      const canvas = document.querySelector('#bg');
      const ext = canvas.getContext('webgl').getExtension('WEBGL_lose_context');
      await new Promise((resolve) => {
        canvas.addEventListener('webglcontextlost', resolve, { once: true });
        ext.loseContext();
      });
      // Restoring is only allowed once the loss event has finished
      // dispatching (and the page has called preventDefault on it).
      await new Promise((resolve) => setTimeout(resolve, 50));
      await new Promise((resolve) => {
        canvas.addEventListener('webglcontextrestored', resolve, { once: true });
        ext.restoreContext();
      });
    });

    // Give the loop a few frames with the new context, then: no errors, and
    // the scene is on screen again.
    await page.waitForTimeout(500);
    const warnings = logs.filter((l) => l.text.includes('INVALID_OPERATION')).map((l) => l.text);
    expect(warnings).toEqual([]);
    await expect.poll(() => litPixels(page)).toBeGreaterThan(0);
  });
}
