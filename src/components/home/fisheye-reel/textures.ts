import { CanvasTexture, LinearFilter, RepeatWrapping, SRGBColorSpace, Texture, TextureLoader } from "three";
import type { ReelFrame } from "@/lib/reel";
import { FILM, REEL_GL, type ReelLayout } from "./config";

const FILM_EDGE = "#2a1a0f";
const FILM_BASE = "#160f0a";
const EDGE_PRINT = "rgba(226,162,76,0.9)";
const PLACEHOLDER_STOPS: Array<[number, string]> = [
  [0, "rgb(227,201,166)"],
  [0.41667, "rgb(176,138,102)"],
  [0.83333, "rgb(94,70,54)"],
];

function canvas(w: number, h: number) {
  const el = document.createElement("canvas");
  el.width = Math.max(1, Math.round(w));
  el.height = Math.max(1, Math.round(h));
  const ctx = el.getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable");
  return { el, ctx };
}

function finish(texture: Texture): Texture {
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}

/** Monospace family registered by next/font (falls back to Courier). */
function monoFamily(): string {
  const v = getComputedStyle(document.body).getPropertyValue("--font-courier-prime").trim();
  return v ? `${v}, "Courier New", monospace` : `"Courier New", monospace`;
}

/**
 * One pass of the film band over the real frames: base, sprocket holes, edge print. The band
 * repeats it `copies` times round the loop, so every element tiles seamlessly. Frame i's photo
 * window is centred at x = (i + 0.5) * span (the shader samples with that half-span offset).
 * Edge print is decorative (canvas is aria-hidden), exempt from the 16px text minimum.
 */
export function makeFilmTexture(layout: ReelLayout, stock: string, dpr: number, maxSize: number): Texture {
  const loopW = layout.span * layout.frames;
  const scale = Math.min(dpr, maxSize / loopW, maxSize / layout.bandH);
  const W = loopW * scale;
  const H = layout.bandH * scale;
  const u = H / FILM.bandH; // Figma px -> texture px
  const spanPx = layout.span * scale;
  const { el, ctx } = canvas(W, H);

  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, FILM_EDGE);
  grad.addColorStop(0.14, FILM_BASE);
  grad.addColorStop(0.86, FILM_BASE);
  grad.addColorStop(1, FILM_EDGE);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Sprockets: Figma 22×30, radius 4, ~60 pitch, 12 inset. Whole number per frame -> no seam anywhere.
  const holeW = 22 * u;
  const holeH = 30 * u;
  const perFrame = Math.max(1, Math.round(spanPx / (60 * u)));
  const pitch = spanPx / perFrame;
  ctx.fillStyle = "#ffffff";
  for (let k = 0; k < perFrame * layout.frames; k++) {
    const x = k * pitch + (pitch - holeW) / 2;
    for (const y of [12 * u, H - 12 * u - holeH]) {
      ctx.beginPath();
      ctx.roundRect(x, y, holeW, holeH, 4 * u);
      ctx.fill();
    }
  }

  // Edge print per frame (Figma offsets relative to the photo's left edge).
  const photoBottom = (FILM.photoTop + FILM.photoH) * u;
  const family = monoFamily();
  ctx.textBaseline = "top";
  for (let i = 0; i < layout.frames; i++) {
    const photoLeft = i * spanPx + (REEL_GL.GAP / 2) * scale;
    ctx.fillStyle = EDGE_PRINT;
    ctx.font = `${10 * u}px ${family}`;
    ctx.fillText("▸", photoLeft + 232 * u, photoBottom + 6 * u);
    ctx.font = `bold ${10 * u}px ${family}`;
    ctx.fillText(String(i + 1), photoLeft + 260 * u, photoBottom + 6 * u);
    ctx.fillText(`${i + 1}A`, photoLeft + 520 * u, photoBottom + 6 * u);
    ctx.font = `${9 * u}px ${family}`;
    ctx.fillStyle = i % 2 === 0 ? "rgba(226,162,76,0.75)" : "rgba(226,162,76,0.6)";
    ctx.fillText(i % 2 === 0 ? `${stock} 400 · 5063` : "◂ HOME · HERE ▸", photoLeft + 40 * u, 46 * u);
  }

  const texture = finish(new CanvasTexture(el));
  texture.wrapS = RepeatWrapping;
  return texture;
}

/** Figma placeholder fill (ungraded; the shader applies the vintage grade). */
export function makePlaceholderPhoto(): Texture {
  const W = 768;
  const H = W / FILM.aspect;
  const { el, ctx } = canvas(W, H);
  // 127° CSS gradient ≈ top-left -> bottom-right.
  const grad = ctx.createLinearGradient(0, 0, W, H);
  for (const [stop, color] of PLACEHOLDER_STOPS) grad.addColorStop(stop, color);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  return finish(new CanvasTexture(el));
}

/** Loads a frame photo (≤1600px wide, JPG/WebP recommended); resolves null on failure. */
export function loadPhoto(frame: ReelFrame): Promise<Texture | null> {
  if (!frame.src) return Promise.resolve(null);
  return new TextureLoader()
    .loadAsync(frame.src)
    .then((t) => finish(t))
    .catch((error: unknown) => {
      console.error(`[reel] could not load ${frame.src}`, error);
      return null;
    });
}

/** Cover-fit uv transform (scale.xy, offset.xy) for an image inside a 3:2 window. */
export function coverFit(texture: Texture): [number, number, number, number] {
  const image = texture.image as { width?: number; height?: number } | undefined;
  const aspect = image?.width && image?.height ? image.width / image.height : FILM.aspect;
  if (aspect > FILM.aspect) {
    const sx = FILM.aspect / aspect;
    return [sx, 1, (1 - sx) / 2, 0];
  }
  const sy = aspect / FILM.aspect;
  return [1, sy, 0, (1 - sy) / 2];
}
