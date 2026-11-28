// Fisheye film-reel shaders. Uniform names match REEL_GL in ./config.ts.

export const vertexShader = /* glsl */ `
  uniform float uCurve;
  uniform float uBend;
  uniform float uViewportWidth;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    float nx = clamp(world.x / (uViewportWidth * 0.5), -1.0, 1.0);
    world.y *= 1.0 + uCurve * (1.0 - nx * nx); // barrel: taller in the middle
    world.z -= uBend * nx * nx;                 // edges pushed back
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const fragmentShader = /* glsl */ `
  uniform sampler2D uTile;   // film band: base, sprockets, edge print
  uniform sampler2D uPhoto;
  uniform vec4 uPhotoRect;   // photo window in tile uv: x0, y0, x1, y1
  uniform vec4 uCover;       // cover-fit: scale.xy, offset.xy
  uniform float uVelocity;
  uniform float uFocus;      // 1 = centred frame
  uniform float uTime;
  uniform float uBlur;
  uniform float uGrain;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }

  vec3 photo(vec2 p) {
    // Directional motion blur along x.
    vec3 c = vec3(0.0);
    for (int i = 0; i < SAMPLES; i++) {
      float o = (float(i) - float(SAMPLES - 1) * 0.5) * uVelocity * uBlur;
      vec2 q = vec2(clamp(p.x + o, 0.0, 1.0), p.y) * uCover.xy + uCover.zw;
      c += texture2D(uPhoto, q).rgb;
    }
    c /= float(SAMPLES);

    // Vintage grade (sepia 0.35, saturation 0.85), fading out as the frame centres.
    vec3 sepia = vec3(
      dot(c, vec3(0.393, 0.769, 0.189)),
      dot(c, vec3(0.349, 0.686, 0.168)),
      dot(c, vec3(0.272, 0.534, 0.131))
    );
    vec3 graded = mix(c, min(sepia, 1.0), 0.35);
    float luma = dot(graded, vec3(0.299, 0.587, 0.114));
    graded = mix(vec3(luma), graded, 0.85);
    c = mix(graded, c, uFocus);

    // Soft vignette at the frame edges.
    vec2 d = (p - 0.5) * vec2(1.0, 1.15);
    c *= mix(0.72, 1.0, smoothstep(0.75, 0.32, length(d)));

    // Film grain.
    c += (hash(p * 900.0 + fract(uTime) * 61.0) - 0.5) * uGrain;
    return c;
  }

  void main() {
    vec2 p = (vUv - uPhotoRect.xy) / (uPhotoRect.zw - uPhotoRect.xy);
    bool inPhoto = p.x >= 0.0 && p.x <= 1.0 && p.y >= 0.0 && p.y <= 1.0;
    gl_FragColor = inPhoto ? vec4(photo(p), 1.0) : texture2D(uTile, vUv);
    #include <colorspace_fragment>
  }
`;
