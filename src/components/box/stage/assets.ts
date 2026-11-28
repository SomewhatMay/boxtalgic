import type { Box } from "@/lib/types";

export function commonsThumb(url: string, width = 500): string | null {
  const match = url.match(/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/([0-9a-f])\/([0-9a-f]{2})\/([^/]+)$/);
  if (!match) return null;
  const [, a, b, file] = match;
  return `https://upload.wikimedia.org/wikipedia/commons/thumb/${a}/${b}/${file}/${width}px-${file}${/\.svg$/i.test(file) ? ".png" : ""}`;
}

const images = new Map<string, Promise<void>>();

function loadStamp(url: string) {
  const cached = images.get(url);
  if (cached) return cached;
  const request = new Promise<void>((resolve) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve();
    const thumb = commonsThumb(url);
    image.onerror = () => {
      if (thumb && image.src === thumb) image.src = url;
      else resolve();
    };
    image.src = thumb ?? url;
  }).finally(() => images.delete(url));
  images.set(url, request);
  return request;
}

export function prepareBoxAssets(box: Box) {
  const models = import("../models/textures").then(({ preloadArtefactAssets }) => preloadArtefactAssets(box));
  const assets = [document.fonts.ready, models, ...(box.stamps ?? []).map(s => s.imageUrl ? loadStamp(s.imageUrl) : Promise.resolve())];
  return new Promise<void>(resolve => {
    const timeout = window.setTimeout(resolve, 1800);
    Promise.allSettled(assets).then(() => {
      clearTimeout(timeout);
      resolve();
    });
  });
}

export function prefetchBoxAssets(box: Box) {
  return Promise.all([import("../BoxReveal"), prepareBoxAssets(box)]);
}
