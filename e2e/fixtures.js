import { test as base, expect } from '@playwright/test';

export { expect };

export const test = base.extend({
  // The only third-party request is GoatCounter's counter. Tests should not
  // depend on the network or count as visits, so anything off this machine
  // gets an empty answer.
  context: async ({ context }, use) => {
    const local = new Set(['localhost', '127.0.0.1']);
    await context.route(
      (url) => !local.has(url.hostname),
      (route) => route.fulfill({ status: 204, body: '' })
    );
    await use(context);
  },

  // Every console message and uncaught exception on the page, in order.
  logs: async ({ page }, use) => {
    const logs = [];
    page.on('console', (m) => logs.push({ type: m.type(), text: m.text() }));
    page.on('pageerror', (e) => logs.push({ type: 'pageerror', text: String(e) }));
    await use(logs);
  },
});

/** Skips the landing page's boot sequence, which only runs once a session. */
export async function skipBoot(page) {
  await page.addInitScript(() => sessionStorage.setItem('booted', '1'));
}

/** A one-finger drag as real touch input, so the browser may scroll or cancel it. */
export async function touchDrag(page, from, to, steps = 10) {
  const cdp = await page.context().newCDPSession(page);
  const at = (k) => [{ x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k, id: 1 }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(0) });
  for (let i = 1; i <= steps; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(i / steps) });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
}

/** Scroll position after any smooth scrolling has had time to settle. */
export async function settledScrollY(page) {
  let last = -1;
  for (let i = 0; i < 20; i++) {
    await page.waitForTimeout(150);
    const y = await page.evaluate(() => window.scrollY);
    if (y === last) break;
    last = y;
  }
  return last;
}
