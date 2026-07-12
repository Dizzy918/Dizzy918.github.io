// Tuning knobs for the whole scene. Camera keyframes are the camera's
// z-position when each section (hero → contact) fills the viewport.
export const CONFIG = {
  bg: 0x0b0c0f,
  fogDensity: 0.011,
  cameraKeyframes: [12, -40, -92, -144, -196, -248],
  starCounts: {
    desktop: [1200, 600],
    mobile: [500, 260],
  },
};
