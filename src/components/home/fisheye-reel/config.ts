// Tunables for the WebGL film reel: one closed film band wound round a vertical cylinder.
// Edit here; everything else reads from this file.
export const REEL_GL = {
  // Loop + camera
  FOV: 35, // vertical field of view (degrees). Camera distance is derived so the front frame is 1:1 CSS px.
  MIN_CIRCUMFERENCE: 2.5, // loop circumference ≥ this × canvas width (raised automatically if needed, see EDGE_MARGIN)
  EDGE_MARGIN: 1.1, // the loop's silhouette must be ≥ this × the screen half-width, so its sides curve away off-screen
  MIN_COPIES: 2, // the real frames repeat at least this many times round the loop
  TILT_DEG: 0, // rotateX of the loop about its front; a few degrees reads more like a ring

  // Motion
  LERP: 0.08, // current -> target easing per 60fps frame
  VELOCITY_LERP: 0.1, // velocity smoothing per frame (calms in ~0.8s)
  VELOCITY_CLAMP: 60, // px per frame
  SNAP_DELAY_MS: 300, // idle time before snapping the nearest frame to centre
  SWITCH_AT: 0.6, // caption switches once the next frame is this far (0–1) to the centre

  // Shading (speed never changes the shape — only blur + a slight lift)
  BLUR: 0.0012, // motion-blur sample spacing (uv per px/frame of velocity)
  BLUR_MAX: 0.006, // cap on that spacing (uv): at most 4 samples' worth of smear
  BLUR_SAMPLES: 4,
  SPEED_LIFT: 0.05, // brightness lift at full speed
  GRAIN: 0.06,
  SEPIA: 0.35, // vintage tint mixed over each photo (≤ 0.35 keeps the photo clearly visible)
  FOCUS_RANGE: 0.6, // distance (in frame widths) over which the centred frame regains full colour

  // Quality
  DPR_MAX: 2, // full sharpness on retina screens (the lag fixes are on-demand drawing + no resize rebuilds)
  RIBBON_PX_PER_SEGMENT: 8, // ≥1 ribbon segment per 8px of film
  PHOTO_SEGMENTS: [48, 4] as const,

  // Layout (CSS px)
  GAP: 32, // between photos
  BAND_HEADROOM: 1.08, // canvas height / film band height
  MAX_PHOTO_WIDTH: 0.62, // photo width cap as a fraction of the canvas width (narrow screens)
} as const;

/** Figma "Film / Reel strip" proportions (band 488 tall, photo 360 tall at y 64, 3:2). */
export const FILM = { bandH: 488, photoTop: 64, photoH: 360, aspect: 3 / 2 } as const;

export type ReelLayout = {
  canvasW: number;
  canvasH: number;
  bandH: number;
  photoW: number;
  photoH: number;
  span: number; // photo + gap: one frame of film
  frames: number; // real frames (captions)
  copies: number; // repeats of the real frames round the loop
  totalFrames: number; // frames * copies
  circumference: number; // totalFrames * span
  radius: number; // circumference / 2π
  camZ: number; // camera distance from the loop's front
};

export function computeLayout(canvasW: number, canvasH: number, frames: number): ReelLayout {
  const photoH = Math.min(
    (canvasH / REEL_GL.BAND_HEADROOM) * (FILM.photoH / FILM.bandH),
    (canvasW * REEL_GL.MAX_PHOTO_WIDTH) / FILM.aspect,
  );
  const photoW = photoH * FILM.aspect;
  const bandH = (photoH * FILM.bandH) / FILM.photoH;
  const span = photoW + REEL_GL.GAP;

  // Camera so the loop's front is 1 world unit = 1 CSS px.
  const tanV = Math.tan(((REEL_GL.FOV / 2) * Math.PI) / 180);
  const camZ = canvasH / 2 / tanV;
  // Seen from distance (R + camZ), a cylinder's silhouette half-angle is asin(R / (R + camZ)).
  // Make it wider than the screen's half-angle so both sides always run off-screen.
  const tanH = tanV * (canvasW / canvasH) * REEL_GL.EDGE_MARGIN;
  const s = tanH / Math.sqrt(1 + tanH * tanH);
  const minRadius = (s * camZ) / (1 - s);
  const minCircumference = Math.max(REEL_GL.MIN_CIRCUMFERENCE * canvasW, 2 * Math.PI * minRadius);

  const copies = Math.max(REEL_GL.MIN_COPIES, Math.ceil(minCircumference / (frames * span)));
  const totalFrames = frames * copies;
  const circumference = totalFrames * span;
  return {
    canvasW,
    canvasH,
    bandH,
    photoW,
    photoH,
    span,
    frames,
    copies,
    totalFrames,
    circumference,
    radius: circumference / (2 * Math.PI),
    camZ,
  };
}

/** Positive modulo. */
export function wrap(value: number, size: number): number {
  return ((value % size) + size) % size;
}
