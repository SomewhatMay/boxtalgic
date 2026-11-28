// Film-reel shaders. Ribbon and photos are real cylinder meshes in one rotating group;
// the shared vertex chunk only adds the flat (paused / reduced-motion) unrolled view.

const place = /* glsl */ `
  uniform float uRadius;
  uniform float uRotation; // loop rotation (rad); matches the group's rotation.y
  uniform float uFlat;     // 1 = flat row
  varying float vAngle;    // angle from the front of view (rad, -π..π)
  varying float vFacing;   // cos(angle): < 0 on the far side

  vec4 placeVertex(vec3 pos) {
    float a = atan(pos.x, pos.z) + uRotation;
    vFacing = cos(a);
    vAngle = atan(sin(a), cos(a));
    if (uFlat > 0.5) {
      // Unrolled: arc length becomes x, the front of the loop stays put.
      return projectionMatrix * viewMatrix * vec4(vAngle * uRadius, pos.y, 0.0, 1.0);
    }
    return projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const fragmentCommon = /* glsl */ `
  uniform float uFlat;
  uniform float uTime;
  uniform float uGrain;
  uniform float uSpeed;  // 0–1
  uniform float uLift;
  varying float vAngle;
  varying float vFacing;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }
`;

export const vertexShader = /* glsl */ `
  ${place}
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = placeVertex(position);
  }
`;

/** Closed film band: base, sprockets and edge print from a texture that repeats a whole number of times. */
export const ribbonFragment = /* glsl */ `
  ${fragmentCommon}
  uniform sampler2D uFilm;
  uniform float uRepeats; // copies of the loop texture round the band (integer -> no seam)
  uniform float uOffset;  // half a frame, in texture u: frame 0's photo window sits at the band's u = 0
  varying vec2 vUv;

  void main() {
    if (uFlat > 0.5 && vFacing < 0.0) discard; // flat view: far side would land off-screen anyway
    vec3 c = texture2D(uFilm, vec2(vUv.x * uRepeats + uOffset, vUv.y)).rgb;
    c *= 1.0 + uSpeed * uLift;
    c += (hash(vUv * 1400.0 + fract(uTime) * 53.0) - 0.5) * uGrain * 0.5;
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }
`;

/** One photo patch on the band. */
export const photoFragment = /* glsl */ `
  ${fragmentCommon}
  uniform sampler2D uPhoto;
  uniform vec4 uCover;      // cover-fit: scale.xy, offset.xy
  uniform float uVelocity;  // px per frame
  uniform float uBlur;
  uniform float uBlurMax;
  uniform float uSepia;
  uniform float uFocusPx;   // distance from centre (px) over which full colour returns
  uniform float uRadius;
  varying vec2 vUv;

  void main() {
    if (uFlat > 0.5 && vFacing < 0.0) discard;

    // Directional motion blur along x (spacing capped so the smear stays short).
    float spacing = clamp(uVelocity * uBlur, -uBlurMax, uBlurMax);
    vec3 c = vec3(0.0);
    for (int i = 0; i < SAMPLES; i++) {
      float o = (float(i) - float(SAMPLES - 1) * 0.5) * spacing;
      vec2 q = vec2(clamp(vUv.x + o, 0.0, 1.0), vUv.y) * uCover.xy + uCover.zw;
      c += texture2D(uPhoto, q).rgb;
    }
    c /= float(SAMPLES);

    // Vintage tint MIXED over the photo, easing off as the frame reaches the centre.
    vec3 sepia = min(vec3(
      dot(c, vec3(0.393, 0.769, 0.189)),
      dot(c, vec3(0.349, 0.686, 0.168)),
      dot(c, vec3(0.272, 0.534, 0.131))
    ), 1.0);
    float focus = 1.0 - smoothstep(0.0, uFocusPx, abs(vAngle) * uRadius);
    c = mix(c, sepia, uSepia * (1.0 - focus));

    // Soft vignette, speed lift, grain.
    vec2 d = (vUv - 0.5) * vec2(1.0, 1.15);
    c *= mix(0.72, 1.0, smoothstep(0.75, 0.32, length(d)));
    c *= 1.0 + uSpeed * uLift;
    c += (hash(vUv * 900.0 + fract(uTime) * 61.0) - 0.5) * uGrain;
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }
`;
