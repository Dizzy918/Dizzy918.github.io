// Sound, synthesised in the browser: no audio files to download.
//
// - An ambient drone (a low fifth, gently detuned, under filtered air) whose
//   filter opens and whose air rises with scroll speed — the warp, audible.
// - Short UI sounds: a tick on hover, a click on press, a sweep when you
//   enter a new section.
//
// Off by default. The choice persists, but browsers only allow audio after a
// gesture, so a remembered "on" waits for the first click or key press.

const KEY = 'sound';

let ctx = null;
let master = null;
let bed = null;
let drone = null;
let enabled = false;
let arrival = 0; // 1 while the contact section is on screen

// J: every landing section has its own harmony. The drone's root moves by
// these semitones as you scroll (hero, about, projects, awards, skills,
// notes, experience, contact) — the music follows the particle core's
// change of shape. Pan: which side of the screen the core sits on.
const ROOTS = [0, 3, -4, 5, -2, 7, -5, 0];
const PAN = [0.5, -0.6, 0.6, -0.6, 0, 0, 0.6, 0];

function makeNoise(context) {
  const len = context.sampleRate * 2;
  const buf = context.createBuffer(1, len, context.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

function build() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  // master: the on/off fader for everything. bed: the ambient layer under
  // it, kept low so UI sounds sit on top.
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  bed = ctx.createGain();
  bed.gain.value = 0;
  bed.connect(master);

  // Drone: A1 and E2 with a slow-beating detune, through a low-pass.
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 380;
  filter.Q.value = 0.7;
  const droneGain = ctx.createGain();
  droneGain.gain.value = 0.5;
  filter.connect(droneGain).connect(bed);

  const voices = [
    [55, 'sine', 0.5],
    [55.4, 'sine', 0.35],
    [82.4, 'triangle', 0.18],
    [110.2, 'sine', 0.08],
  ].map(([f, type, g]) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = f;
    o.base = f;
    const gain = ctx.createGain();
    gain.gain.value = g;
    o.connect(gain).connect(filter);
    o.start();
    return o;
  });

  // Arrival: a high fifth that swells in when you reach the contact section,
  // turning the drone from a hum into a resolved chord.
  const shimmer = ctx.createGain();
  shimmer.gain.value = 0;
  shimmer.connect(bed);
  for (const f of [220, 329.6, 440.4]) {
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = f;
    o.connect(shimmer);
    o.start();
  }

  // A slow LFO breathing the filter.
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoDepth = ctx.createGain();
  lfoDepth.gain.value = 90;
  lfo.connect(lfoDepth).connect(filter.frequency);
  lfo.start();

  // Air: band-passed noise that swells with speed.
  const air = ctx.createBufferSource();
  air.buffer = makeNoise(ctx);
  air.loop = true;
  const airFilter = ctx.createBiquadFilter();
  airFilter.type = 'bandpass';
  airFilter.frequency.value = 900;
  airFilter.Q.value = 0.6;
  const airGain = ctx.createGain();
  airGain.gain.value = 0.012;
  air.connect(airFilter).connect(airGain).connect(bed);
  air.start();

  drone = { filter, airFilter, airGain, voices, shimmer };
  trackSpeed();
}

/** Scroll speed opens the drone's filter and raises the air. */
function trackSpeed() {
  let lastY = window.scrollY;
  let last = performance.now();
  let speed = 0;
  const loop = (now) => {
    const dt = Math.max(0.001, (now - last) / 1000);
    last = now;
    const v = Math.abs(window.scrollY - lastY) / dt;
    lastY = window.scrollY;
    speed += (Math.min(v, 4000) - speed) * (1 - Math.exp(-dt * 6));
    if (enabled && drone) {
      const k = speed / 4000;
      const t = ctx.currentTime;
      drone.filter.frequency.setTargetAtTime(380 + arrival * 520 + k * 1600, t, 0.1);
      drone.airGain.gain.setTargetAtTime(0.012 + k * 0.09, t, 0.1);
      drone.airFilter.frequency.setTargetAtTime(900 + k * 2600, t, 0.15);
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

function blip({ freq = 1800, to = freq, dur = 0.04, gain = 0.035, type = 'sine' }) {
  if (!enabled || !ctx) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  // Through master, so UI sounds fade with everything else.
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  tick: () => blip({ freq: 2400, to: 1900, dur: 0.035, gain: 0.018 }),
  click: () => blip({ freq: 520, to: 180, dur: 0.09, gain: 0.05, type: 'triangle' }),
  section(index = 0) {
    if (!enabled || !ctx) return;
    // A filtered-noise sweep: the sound of arriving somewhere.
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = makeNoise(ctx);
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 4;
    f.frequency.setValueAtTime(300, t);
    f.frequency.exponentialRampToValueAtTime(2600, t + 0.45);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.05, t + 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    // The sweep comes from the side the core is moving to.
    if (ctx.createStereoPanner) {
      const pan = ctx.createStereoPanner();
      pan.pan.value = PAN[index] ?? 0;
      src.connect(f).connect(g).connect(pan).connect(master);
    } else {
      src.connect(f).connect(g).connect(master);
    }
    src.start(t);
    src.stop(t + 0.7);
  },
};

function setEnabled(on, button) {
  enabled = on;
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    // Storage refused: the choice just won't persist.
  }
  button.setAttribute('aria-pressed', String(on));
  button.classList.toggle('on', on);
  if (on) {
    if (!ctx) build();
    ctx.resume();
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(1, ctx.currentTime, 0.02);
    // The ambient bed swells in slowly; the confirmation blip is immediate.
    bed.gain.cancelScheduledValues(ctx.currentTime);
    bed.gain.setTargetAtTime(0.09, ctx.currentTime, 0.6);
    blip({ freq: 880, to: 1320, dur: 0.12, gain: 0.04 });
  } else if (ctx) {
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
    // Once the fade is done, stop the graph: a silent drone still costs a
    // phone's battery. resume() above starts it again.
    setTimeout(() => {
      if (!enabled) ctx.suspend();
    }, 1500);
  }
}

/** Adds the toggle to the nav and wires UI sounds to links and buttons. */
export function sound() {
  if (!(window.AudioContext || window.webkitAudioContext)) return;
  const nav = document.querySelector('.nav');
  if (!nav) return;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'sound-toggle';
  button.setAttribute('aria-pressed', 'false');
  button.setAttribute('aria-label', 'Sound');
  button.innerHTML =
    '<span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="sound-label" aria-hidden="true">Sound</span>';
  nav.append(button);

  let pending = null;
  const settle = () => {
    if (!pending) return;
    window.removeEventListener('pointerdown', pending, true);
    window.removeEventListener('keydown', pending, true);
    button.classList.remove('pending');
    pending = null;
  };

  // The button toggles what it shows. While a remembered "on" is still
  // waiting for a gesture it shows on, so a click means off — and the
  // waiting start is dropped, or the next click anywhere would undo that.
  button.addEventListener('click', () => {
    const showing = button.getAttribute('aria-pressed') === 'true';
    settle();
    setEnabled(!showing, button);
  });

  let wanted = false;
  try {
    wanted = localStorage.getItem(KEY) === 'on';
  } catch {
    // ignore
  }
  if (wanted) {
    // Remembered "on": show it, start on the first gesture the browser allows.
    button.classList.add('on', 'pending');
    button.setAttribute('aria-pressed', 'true');
    pending = (e) => {
      if (e.target.closest?.('.sound-toggle')) return;
      settle();
      setEnabled(true, button);
    };
    window.addEventListener('pointerdown', pending, true);
    window.addEventListener('keydown', pending, true);
  }

  document.addEventListener('pointerover', (e) => {
    const a = e.target.closest('a, button');
    if (a && !a.contains(e.relatedTarget)) sfx.tick();
  });
  document.addEventListener('click', (e) => {
    if (e.target.closest('a, button:not(.sound-toggle)')) sfx.click();
  });
  document.addEventListener('sectionchange', (e) => {
    const index = e.detail?.index ?? 0;
    sfx.section(index);
    if (ctx && drone) {
      const ratio = 2 ** ((ROOTS[index] ?? 0) / 12);
      // Glide, not jump: a two-second portamento into the new chord.
      for (const o of drone.voices)
        o.frequency.setTargetAtTime(o.base * ratio, ctx.currentTime, 0.7);
    }
    arrival = e.detail?.last ? 1 : 0;
    if (ctx && drone) drone.shimmer.gain.setTargetAtTime(arrival * 0.35, ctx.currentTime, 0.8);
  });
}
