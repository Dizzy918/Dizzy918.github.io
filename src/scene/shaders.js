// Two programs cover the whole scene: additive points for the starfield,
// alpha-blended lines for the wireframe landmarks. Both fade into the
// background with the same exponential-squared fog.

const FOG = `
  uniform vec3 uFog;
  uniform float uFogDensity;
  varying float vDepth;

  vec3 fogged(vec3 color) {
    float f = 1.0 - exp(-uFogDensity * uFogDensity * vDepth * vDepth);
    return mix(color, uFog, clamp(f, 0.0, 1.0));
  }
`;

export const POINTS_VS = `
  attribute vec3 position;
  uniform mat4 uProjection;
  uniform mat4 uView;
  uniform mat4 uModel;
  uniform float uSize;
  uniform float uScale;
  varying float vDepth;

  void main() {
    vec4 mv = uView * uModel * vec4(position, 1.0);
    gl_Position = uProjection * mv;
    // Size attenuation: points shrink with distance like everything else.
    gl_PointSize = uSize * (uScale / max(-mv.z, 0.001));
    vDepth = -mv.z;
  }
`;

export const POINTS_FS = `
  precision mediump float;
  uniform vec3 uColor;
  uniform float uOpacity;
  ${FOG}

  void main() {
    // A soft round dot, so points read as glowing specks rather than squares.
    float d = length(gl_PointCoord - vec2(0.5)) * 2.0;
    float a = d < 0.4 ? mix(1.0, 0.6, d / 0.4) : mix(0.6, 0.0, (d - 0.4) / 0.6);
    if (a <= 0.0) discard;
    gl_FragColor = vec4(fogged(uColor), a * uOpacity);
  }
`;

export const LINES_VS = `
  attribute vec3 position;
  uniform mat4 uProjection;
  uniform mat4 uView;
  uniform mat4 uModel;
  varying float vDepth;

  void main() {
    vec4 mv = uView * uModel * vec4(position, 1.0);
    gl_Position = uProjection * mv;
    vDepth = -mv.z;
  }
`;

export const LINES_FS = `
  precision mediump float;
  uniform vec3 uColor;
  uniform float uOpacity;
  ${FOG}

  void main() {
    gl_FragColor = vec4(fogged(uColor), uOpacity);
  }
`;

// ---- the morphing particle core (landing page) ----
// Each particle carries its position in the current formation (aFrom) and
// the next (aTo). uMorph runs 0→1 between them; aSeed.w staggers when each
// particle sets off, and sin(πt) throws it outward mid-flight, so a shape
// shatters and re-forms rather than sliding into the next one.
export const PARTICLES_VS = `
  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute vec4 aSeed;
  uniform mat4 uProjection;
  uniform mat4 uView;
  uniform mat4 uModel;
  uniform float uMorph;
  uniform float uScatter;
  uniform float uBurst;
  uniform float uExplode;
  uniform float uTime;
  uniform float uSize;
  uniform float uScale;
  uniform vec3 uMouse;
  uniform float uMouseForce;
  uniform float uFocus;
  varying float vDepth;
  varying float vAlpha;
  varying float vTint;

  void main() {
    float s = aSeed.w;
    float t = smoothstep(s * 0.4, s * 0.4 + 0.6, uMorph);
    vec3 p = mix(aFrom, aTo, t);

    // Shatter: outward along a per-particle direction, peaking mid-morph.
    float burst = sin(t * 3.14159);
    p += aSeed.xyz * burst * (uBurst + 4.0 * uScatter) * (0.4 + s);

    // Explode: an outward push at any time, not only mid-morph — the intro
    // assembly, a hover "breath" and the contact burst all use it.
    p += aSeed.xyz * uExplode * (0.4 + s) * 14.0;

    // Breathing: a slow per-particle drift so the shape never looks frozen.
    p += aSeed.xyz * sin(uTime * 0.9 + s * 40.0) * 0.07;

    vec4 world = uModel * vec4(p, 1.0);

    // The cursor pushes particles away, like a hand through smoke.
    vec3 d = world.xyz - uMouse;
    float f = exp(-dot(d, d) * 0.18) * uMouseForce;
    world.xyz += normalize(d + vec3(0.0001)) * f * 1.6;

    vec4 mv = uView * world;
    gl_Position = uProjection * mv;
    float twinkle = 0.75 + 0.25 * sin(uTime * 2.3 + s * 90.0);
    // Depth of field: out-of-focus particles grow and fade into bokeh.
    float blur = abs(-mv.z - uFocus);
    gl_PointSize = uSize * (0.55 + s * 0.9) * (1.0 + blur * 0.09) * (uScale / max(-mv.z, 0.001));
    vDepth = -mv.z;
    vAlpha = (twinkle * (0.55 + 0.45 * (1.0 - burst * 0.5)) + f * 0.6) / (1.0 + blur * 0.22);
    vTint = fract(s * 7.31);
  }
`;

export const PARTICLES_FS = `
  precision mediump float;
  uniform vec3 uColor;
  uniform vec3 uAccent;
  uniform float uAccentMix;
  uniform float uOpacity;
  varying float vAlpha;
  varying float vTint;
  ${FOG}

  void main() {
    float d = length(gl_PointCoord - vec2(0.5)) * 2.0;
    if (d > 1.0) discard;
    // A hot core and a soft halo: reads as glow under additive blending.
    float a = exp(-d * d * 5.0) + 0.35 * exp(-d * 2.5) - 0.03;
    // One in five particles carries the full accent; the rest take a tint.
    vec3 c = mix(uColor, uAccent, step(0.8, vTint) * uAccentMix + 0.3 * uAccentMix);
    gl_FragColor = vec4(fogged(c), max(a, 0.0) * vAlpha * uOpacity);
  }
`;

// ---- warp streaks ----
// Every star is also a two-vertex line; the far end is pushed back along z
// by uStretch, so stars smear into streaks when the page scrolls fast.
export const STREAK_VS = `
  attribute vec3 position;
  attribute float aEnd;
  uniform mat4 uProjection;
  uniform mat4 uView;
  uniform mat4 uModel;
  uniform float uStretch;
  varying float vDepth;
  varying float vEnd;

  void main() {
    vec3 p = position;
    p.z += aEnd * uStretch;
    vec4 mv = uView * uModel * vec4(p, 1.0);
    gl_Position = uProjection * mv;
    vDepth = -mv.z;
    vEnd = aEnd;
  }
`;

export const STREAK_FS = `
  precision mediump float;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vEnd;
  ${FOG}

  void main() {
    // Bright at the star, fading along the tail.
    gl_FragColor = vec4(fogged(uColor), (1.0 - vEnd) * uOpacity);
  }
`;
