// Tunables for the WebGL fisheye reel. Edit here; everything else reads from this file.
export const REEL_GL = {
  // Lens
  CURVE_BASE: 0.06, // barrel bulge at rest (vertical scale boost at screen centre)
  CURVE_PER_VELOCITY: 0.006, // extra bulge per px/frame of scroll speed
  CURVE_MAX: 0.35,
  BEND: 0.4, // depth push-back at the screen edges, as a fraction of half the viewport width
  FOV: 30, // camera field of view (degrees)

  // Motion
  LERP: 0.08, // current -> target easing per 60fps frame
  VELOCITY_LERP: 0.1, // velocity smoothing per frame (calms in ~0.8s)
  VELOCITY_CLAMP: 60, // px per frame
  SNAP_DELAY_MS: 300, // idle time before snapping the nearest frame to centre

  // Shading
  BLUR: 0.0015, // motion-blur sample spacing (uv per px/frame of velocity)
  GRAIN: 0.06,
  FOCUS_RANGE: 0.6, // distance (in frame widths) over which the centred frame regains full colour

  // Quality
  DPR_MAX: 2,
  SEGMENTS: { desktop: [32, 16], mobile: [16, 8] } as const,
  BLUR_SAMPLES: { desktop: 8, mobile: 4 } as const,

  // Layout (CSS px)
  GAP: 32, // between photos
  BAND_HEADROOM: 1.2, // canvas height / film band height (room for the bulge)
} as const;

/** Figma "Film / Reel strip" proportions (band 488 tall, photo 360 tall at y 64, 3:2). */
export const FILM = { bandH: 488, photoTop: 64, photoH: 360, aspect: 3 / 2 } as const;

export type ReelLayout = {
  canvasW: number;
  canvasH: number;
  bandH: number;
  photoW: number;
  photoH: number;
  tileW: number; // photo + gap: one repeat of the strip
  total: number; // loop length
};

export function computeLayout(canvasW: number, canvasH: number, frames: number): ReelLayout {
  const bandH = canvasH / REEL_GL.BAND_HEADROOM;
  const photoH = (bandH * FILM.photoH) / FILM.bandH;
  const photoW = photoH * FILM.aspect;
  const tileW = photoW + REEL_GL.GAP;
  return { canvasW, canvasH, bandH, photoW, photoH, tileW, total: tileW * frames };
}

/** Positive modulo. */
export function wrap(value: number, size: number): number {
  return ((value % size) + size) % size;
}
