// The three.js backdrop is decoration. It is also, by a wide margin, the
// heaviest thing on the page — so it loads after the content is on screen,
// and not at all for people who have told the browser they are paying for
// bytes or are on a slow link.
export function loadScene(importScene) {
  const net = navigator.connection;
  if (net?.saveData) return;
  if (net?.effectiveType && /^(slow-)?2g$/.test(net.effectiveType)) return;

  importScene().catch(() => {
    // A missing backdrop is not worth an error in anyone's console; the page
    // keeps the flat --bg it already has.
  });
}
