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
