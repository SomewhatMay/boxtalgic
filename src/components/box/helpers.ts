"use client";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { Box } from "@/lib/types";

// ---------- timeline / easing ----------
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOutBack = (t: number, s = 1.3) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);

// Scene timeline (seconds since the Canvas mounted).
export const LID_WIGGLE_AT = 0.45;
export const LID_OPEN_AT = 0.95;
export const LID_OPEN_DUR = 1.35;
export const FIRST_ITEM_AT = 1.75;
export const ITEM_STAGGER = 0.32;
export const ITEM_RISE_DUR = 1.25;
export const revealDoneAt = (n: number) => FIRST_ITEM_AT + (n - 1) * ITEM_STAGGER + ITEM_RISE_DUR;

// ---------- artefact list ----------
export type ArtefactKind = "recipe" | "spices" | "stamp" | "candle";
export type Item = { id: string; kind: ArtefactKind; label: string; stampIndex?: number };

export function buildItems(box: Box): Item[] {
  const items: Item[] = [{ id: "recipe", kind: "recipe", label: "Recipe" }];
  if (box.spices?.length) items.push({ id: "spices", kind: "spices", label: "Spices" });
  const stamps = box.stamps ?? [];
  stamps.forEach((_, i) =>
    items.push({ id: `stamp-${i}`, kind: "stamp", label: stamps.length > 1 ? `Stamp ${String(i + 1).padStart(2, "0")}` : "Stamp", stampIndex: i }),
  );
  items.push({ id: "candle", kind: "candle", label: "Candle" });
  return items;
}

// ---------- fonts for canvas textures ----------
function family(varName: string, fallback: string) {
  if (typeof window === "undefined") return fallback;
  const v = getComputedStyle(document.body).getPropertyValue(varName).trim();
  return v ? `${v}, ${fallback}` : fallback;
}
export function fonts() {
  return {
    serif: family("--font-instrument-serif", "Georgia, serif"),
    mono: family("--font-courier-prime", "'Courier New', monospace"),
    sans: family("--font-montserrat", "system-ui, sans-serif"),
  };
}
export type Fonts = ReturnType<typeof fonts>;

/** Wraps text into lines that fit maxWidth; returns the lines. */
export function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

/** Canvas-backed texture, redrawn once webfonts have loaded. `key` triggers a redraw. */
export function useCanvasTexture(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, f: Fonts, w: number, h: number) => void,
  key: string,
) {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [w, h]);

  useEffect(() => {
    let alive = true;
    const paint = () => {
      if (!alive) return;
      const ctx = (tex.image as HTMLCanvasElement).getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);
      draw(ctx, fonts(), w, h);
      tex.needsUpdate = true;
    };
    paint();
    const f = fonts();
    Promise.all([
      document.fonts.load(`italic 48px ${f.serif}`),
      document.fonts.load(`48px ${f.serif}`),
      document.fonts.load(`48px ${f.mono}`),
      document.fonts.load(`48px ${f.sans}`),
    ])
      .then(paint)
      .catch(() => {});
    return () => {
      alive = false;
    };
    // draw is intentionally excluded: callers pass a stable `key` describing its inputs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tex, key, w, h]);

  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

/** Commons original -> 500px thumbnail (much lighter). Falls back to the original on failure. */
export function commonsThumb(url: string, width = 500): string | null {
  const m = url.match(/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/([0-9a-f])\/([0-9a-f]{2})\/([^/]+)$/);
  if (!m) return null;
  const [, a, b, file] = m;
  const suffix = /\.svg$/i.test(file) ? ".png" : "";
  return `https://upload.wikimedia.org/wikipedia/commons/thumb/${a}/${b}/${file}/${width}px-${file}${suffix}`;
}
