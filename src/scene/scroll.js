import * as THREE from 'three';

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
    this.mouse = new THREE.Vector2(0, 0);
    this.offset = new THREE.Vector2(0, 0);
    this.measure();
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      this.mouse.set(
        (e.clientX / window.innerWidth) * 2 - 1,
        (e.clientY / window.innerHeight) * 2 - 1
      );
    });
  }

  measure() {
    this.sectionTops = [...document.querySelectorAll('main section')].map((s) => s.offsetTop);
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
    const frac = THREE.MathUtils.clamp((y - tops[i]) / span, 0, 1);
    const a = kf[i];
    const b = kf[Math.min(i + 1, kf.length - 1)];
    return a + (b - a) * frac;
  }

  update(dt) {
    const k = this.reduced ? 1 : 1 - Math.exp(-dt * 4);
    this.z += (this.targetZ() - this.z) * k;

    const mk = this.reduced ? 0 : 1 - Math.exp(-dt * 2.5);
    this.offset.x += (this.mouse.x * 1.5 - this.offset.x) * mk;
    this.offset.y += (-this.mouse.y * 1.0 - this.offset.y) * mk;

    this.camera.position.set(this.offset.x, this.offset.y, this.z);
    this.camera.lookAt(this.offset.x * 0.4, this.offset.y * 0.4, this.z - 50);
  }
}
