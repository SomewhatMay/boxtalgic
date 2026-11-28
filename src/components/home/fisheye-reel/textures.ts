import { CanvasTexture, LinearFilter, SRGBColorSpace, Texture, TextureLoader } from "three";
import type { ReelFrame } from "@/lib/reel";
import { FILM, REEL_GL, type ReelLayout } from "./config";

const MAX_TEXTURE_W = 2048;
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
 * One repeat of the film band: base, sprocket holes, edge print. The photo window is
 * left dark (the shader draws the photo there). Edge print is decorative (canvas is aria-hidden).
 */
export function makeTileTexture(index: number, layout: ReelLayout, stock: string, dpr: number): Texture {
  const scale = Math.min(dpr, MAX_TEXTURE_W / layout.tileW);
  const W = layout.tileW * scale;
  const H = layout.bandH * scale;
  const u = H / FILM.bandH; // Figma px -> texture px
  const { el, ctx } = canvas(W, H);

  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, FILM_EDGE);
  grad.addColorStop(0.14, FILM_BASE);
  grad.addColorStop(0.86, FILM_BASE);
  grad.addColorStop(1, FILM_EDGE);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Sprockets: Figma 22×30, radius 4, 60 pitch, 12 inset — pitch adjusted to tile seamlessly.
  const holeW = 22 * u;
  const holeH = 30 * u;
  const count = Math.max(1, Math.round(W / (60 * u)));
  const pitch = W / count;
  ctx.fillStyle = "#ffffff";
  for (let k = 0; k < count; k++) {
    const x = k * pitch + (pitch - holeW) / 2;
    for (const y of [12 * u, H - 12 * u - holeH]) {
      ctx.beginPath();
      ctx.roundRect(x, y, holeW, holeH, 4 * u);
      ctx.fill();
    }
  }

  // Edge print (Figma offsets relative to the photo's left edge).
  const photoLeft = (REEL_GL.GAP / 2) * scale;
  const photoBottom = (FILM.photoTop + FILM.photoH) * u;
  const family = monoFamily();
  ctx.fillStyle = EDGE_PRINT;
  ctx.textBaseline = "top";
  ctx.font = `${10 * u}px ${family}`;
  ctx.fillText("▸", photoLeft + 232 * u, photoBottom + 6 * u);
  ctx.font = `bold ${10 * u}px ${family}`;
  ctx.fillText(String(index + 1), photoLeft + 260 * u, photoBottom + 6 * u);
  ctx.fillText(`${index + 1}A`, photoLeft + 520 * u, photoBottom + 6 * u);
  ctx.font = `${9 * u}px ${family}`;
  ctx.fillStyle = index % 2 === 0 ? "rgba(226,162,76,0.75)" : "rgba(226,162,76,0.6)";
  ctx.fillText(index % 2 === 0 ? `${stock} 400 · 5063` : "◂ HOME · HERE ▸", photoLeft + 40 * u, 46 * u);

  return finish(new CanvasTexture(el));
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
