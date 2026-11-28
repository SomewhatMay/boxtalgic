import type { Box } from "@/lib/types";

export function commonsThumb(url: string, width = 500): string | null {
  const match = url.match(/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/([0-9a-f])\/([0-9a-f]{2})\/([^/]+)$/);
  if (!match) return null;
  const [, a, b, file] = match;
  return `https://upload.wikimedia.org/wikipedia/commons/thumb/${a}/${b}/${file}/${width}px-${file}${/\.svg$/i.test(file) ? ".png" : ""}`;
}

const images = new Map<string, Promise<void>>();

/** Fetch and decode a stamp scan (thumb first, original as fallback) so the texture paint never waits on decode. */
function loadStamp(url: string) {
  const cached = images.get(url);
  if (cached) return cached;
  const request = (async () => {
    for (const src of [...new Set([commonsThumb(url), url])]) {
      if (!src) continue;
      const image = new Image();
      image.crossOrigin = "anonymous";
      image.src = src;
      try {
        await image.decode();
        return;
      } catch {
        // try the next source
      }
    }
  })().finally(() => images.delete(url));
  images.set(url, request);
  return request;
}

/** Slow networks must not hold the box hostage; stamps fall back to the engraved print. */
const ASSET_TIMEOUT_MS = 6000;

export function prepareBoxAssets(box: Box, onProgress?: (p: number) => void) {
  const models = import("../models/textures").then(({ preloadArtefactAssets }) => preloadArtefactAssets(box));
  const assets = [document.fonts.ready, models, ...(box.stamps ?? []).map(s => s.imageUrl ? loadStamp(s.imageUrl) : Promise.resolve())];
  let settled = 0;
  for (const a of assets) Promise.resolve(a).finally(() => onProgress?.(++settled / assets.length)).catch(() => {});
  return new Promise<void>(resolve => {
    const timeout = window.setTimeout(resolve, ASSET_TIMEOUT_MS);
    Promise.allSettled(assets).then(() => {
      clearTimeout(timeout);
      resolve();
    });
  });
}

export function prefetchBoxAssets(box: Box) {
  return Promise.all([import("../BoxReveal"), prepareBoxAssets(box)]);
}
