"use client";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { TFn } from "@/lib/i18n/translate";
import type { Box } from "@/lib/types";

// ---------- timeline / easing ----------
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOutBack = (t: number, s = 1.3) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);

// Scene timeline (seconds since opening).
export const LID_WIGGLE_AT = 0;
export const LID_OPEN_AT = 0.12;
export const LID_OPEN_DUR = 0.94;
export const FIRST_ITEM_AT = 0.86;
export const ITEM_STAGGER = 0.32;
export const ITEM_RISE_DUR = 1.25;
export const revealDoneAt = (n: number) => FIRST_ITEM_AT + (n - 1) * ITEM_STAGGER + ITEM_RISE_DUR;

// ---------- artefact list ----------
export type ArtefactKind = "recipe" | "spices" | "stamp" | "candle";
export type Item = { id: string; kind: ArtefactKind; label: string; stampIndex?: number };

export function buildItems(box: Box, t: TFn): Item[] {
  const items: Item[] = [{ id: "recipe", kind: "recipe", label: t("box.item.recipe") }];
  if (box.spices?.length) items.push({ id: "spices", kind: "spices", label: t("box.item.spices") });
  const stamps = box.stamps ?? [];
  stamps.forEach((_, i) =>
    items.push({ id: `stamp-${i}`, kind: "stamp", label: stamps.length > 1 ? t("box.item.stampN", { n: String(i + 1).padStart(2, "0") }) : t("box.item.stamp"), stampIndex: i }),
  );
  items.push({ id: "candle", kind: "candle", label: t("box.item.candle") });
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
    serif: family("--font-instrument-serif", family("--font-noto-naskh-arabic", family("--font-noto-serif-sc", "Georgia, serif"))),
    mono: family("--font-courier-prime", family("--font-noto-naskh-arabic", family("--font-noto-sans-sc", "'Courier New', monospace"))),
    sans: family("--font-montserrat", family("--font-noto-naskh-arabic", family("--font-noto-sans-sc", "system-ui, sans-serif"))),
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
/**
 * Runs a canvas draw while recording every string it prints. The CJK and Arabic fallback fonts are split
 * into unicode-range files, and document.fonts.load only fetches the files for the text it is given,
 * so loading faces without the actual strings left Chinese prints as empty boxes.
 */
export function drawRecording(ctx: CanvasRenderingContext2D, draw: () => void): string {
  const seen: string[] = [];
  const own = ctx as unknown as Record<"fillText" | "strokeText", (text: string, ...rest: number[]) => void>;
  const fill = ctx.fillText, stroke = ctx.strokeText;
  own.fillText = (text, ...rest) => { seen.push(String(text)); fill.call(ctx, text, ...(rest as [number, number])); };
  own.strokeText = (text, ...rest) => { seen.push(String(text)); stroke.call(ctx, text, ...(rest as [number, number])); };
  try {
    draw();
  } finally {
    delete (own as Partial<typeof own>).fillText; // instance props shadowed the prototype methods
    delete (own as Partial<typeof own>).strokeText;
  }
  return seen.join(" ");
}

/** Loads every face the prints use, for exactly these glyphs (so unicode-range subsets come in). */
export function loadFaces(text: string) {
  const f = fonts();
  const sample = text.trim() || "Aa";
  return Promise.all(
    [`italic 48px ${f.serif}`, `48px ${f.serif}`, `48px ${f.mono}`, `48px ${f.sans}`].map((face) =>
      document.fonts.load(face, sample).catch(() => []),
    ),
  );
}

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
      const text = drawRecording(ctx, () => draw(ctx, fonts(), w, h));
      tex.needsUpdate = true;
      return text;
    };
    const text = paint();
    loadFaces(text ?? "").then(paint).catch(() => {});
    return () => {
      alive = false;
    };
    // draw is intentionally excluded: callers pass a stable `key` describing its inputs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tex, key, w, h]);

  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

export { commonsThumb } from "./stage/assets";
