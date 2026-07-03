// Tuning knobs for the whole scene. Camera keyframes are the camera's
// z-position when each section (hero → contact) fills the viewport.
export const CONFIG = {
  bg: 0x04060f,
  fogDensity: 0.01,
  cameraKeyframes: [12, -40, -92, -144, -196, -248],
  starCounts: {
    desktop: [2600, 1500, 700],
    mobile: [1100, 650, 300],
  },
};
