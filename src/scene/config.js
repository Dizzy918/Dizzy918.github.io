// Tuning knobs for the whole scene. Camera keyframes are the camera's
// z-position when each section fills the viewport — one per <section> in
// index.html, in order (hero → about → projects → awards → skills →
// notes → experience → contact). Too few and the camera parks on the last one.
export const CONFIG = {
  bg: 0x0b0c0f,
  fogDensity: 0.011,
  cameraKeyframes: [12, -40, -92, -144, -196, -248, -300, -352],
  starCounts: {
    desktop: [1360, 680],
    mobile: [570, 300],
  },
};
