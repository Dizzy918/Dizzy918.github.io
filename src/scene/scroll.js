import { clamp } from './gl.js';

// Maps scroll position to camera depth. Uses the sections' real offsets
// (piecewise-linear), so uneven section heights stay in sync with the
// camera keyframes. Also applies damped mouse parallax.
// Damping uses 1 - exp(-dt·k): frame-rate independent, so the glide feels
// identical at 60 and 120 Hz.
export class ScrollRig {
  constructor(camera, keyframes, { reduced = false } = {}) {
    this.camera = camera;
    this.keyframes = keyframes;
    this.reduced = reduced;
    this.sectionTops = [];
    this.z = keyframes[0];
    this.velocity = 0;
    this.roll = 0;
    this.mouse = { x: 0, y: 0 };
    this.offset = { x: 0, y: 0 };
    this.measure();
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    });
  }

  measure() {
    this.sectionTops = [...document.querySelectorAll('main section')].map((s) => s.offsetTop);
  }

  /** Continuous section index: 2.5 = halfway from section 2 to section 3. */
  progress() {
    const tops = this.sectionTops;
    if (!tops.length) return 0;
    const y = window.scrollY;
    let i = 0;
    while (i < tops.length - 1 && y >= tops[i + 1]) i++;
    const next = tops[i + 1] ?? tops[i] + window.innerHeight;
    return i + clamp((y - tops[i]) / Math.max(1, next - tops[i]), 0, 1);
  }

  targetZ() {
    const tops = this.sectionTops;
    const kf = this.keyframes;
    if (!tops.length) return kf[0];
    const y = window.scrollY;
    let i = 0;
    while (i < tops.length - 1 && y >= tops[i + 1]) i++;
    const next = tops[i + 1] ?? tops[i] + window.innerHeight;
    const span = Math.max(1, next - tops[i]);
    const frac = clamp((y - tops[i]) / span, 0, 1);
    // Sections can outnumber keyframes (adding a section to index.html
    // without touching CONFIG); clamping keeps the camera on the last
    // keyframe instead of reading undefined and flying off to NaN.
    const a = kf[Math.min(i, kf.length - 1)];
    const b = kf[Math.min(i + 1, kf.length - 1)];
    return a + (b - a) * frac;
  }

  update(dt) {
    const k = this.reduced ? 1 : 1 - Math.exp(-dt * 4);
    const before = this.z;
    this.z += (this.targetZ() - this.z) * k;
    // Camera speed along the flight path, in units per second (negative =
    // flying forward). Drives the warp streaks and the particle scatter.
    this.velocity = dt > 0 ? (this.z - before) / dt : 0;

    const mk = this.reduced ? 0 : 1 - Math.exp(-dt * 2.5);
    this.offset.x += (this.mouse.x * 1.5 - this.offset.x) * mk;
    this.offset.y += (-this.mouse.y * 1.0 - this.offset.y) * mk;

    this.camera.position.set(this.offset.x, this.offset.y, this.z);
    // Bank slightly into fast scrolls, like a ship leaning into a turn.
    const roll = this.reduced ? 0 : clamp(this.velocity * 0.0012, -0.07, 0.07);
    this.roll = (this.roll ?? 0) + (roll - (this.roll ?? 0)) * (1 - Math.exp(-dt * 3));
    this.camera.up[0] = Math.sin(this.roll);
    this.camera.up[1] = Math.cos(this.roll);
    this.camera.lookAt(this.offset.x * 0.4, this.offset.y * 0.4, this.z - 50);
  }
}
