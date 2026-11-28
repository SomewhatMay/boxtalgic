import * as THREE from "three";
import { localeForRequest, type Locale } from "@/lib/i18n/config";
import { translate, type TFn } from "@/lib/i18n/translate";
import type { Box, Candle, Recipe, Spice, Stamp } from "@/lib/types";
import { mockBox } from "@/lib/mockBox";
import { commonsThumb, fonts, wrap } from "../helpers";

export function randomSource(seed: number) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}

type Ink = CanvasRenderingContext2D;
function print(w: number, h: number, draw: (c: Ink) => void, lettering = true) {
  const sheet = document.createElement("canvas");
  sheet.width = w;
  sheet.height = h;
  const c = sheet.getContext("2d")!;
  const texture = new THREE.CanvasTexture(sheet);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  function paint() {
    c.save();
    draw(c);
    c.restore();
    texture.needsUpdate = true;
  }
  paint();
  if (lettering) {
    const f = fonts();
    Promise.all([document.fonts.load(`32px ${f.serif}`), document.fonts.load(`32px ${f.mono}`)])
      .then(paint)
      .catch(() => {});
  }
  return texture;
}

function stock(c: Ink, color: string) {
  const { width, height } = c.canvas;
  c.fillStyle = color;
  c.fillRect(0, 0, width, height);
  const rand = randomSource(23);
  for (let i = 0; i < (width * height) / 70; i++) {
    c.fillStyle = i % 2 ? "rgba(72,43,24,.085)" : "rgba(255,250,222,.28)";
    c.fillRect(rand() * width, rand() * height, 1 + rand() * 3, 1);
  }
}

function cached<T extends object, V>(make: (data: T, t: TFn) => V) {
  const cache = new WeakMap<T, Map<Locale, V>>();
  return (data: T, locale: Locale) => {
    const variants = cache.get(data) ?? new Map<Locale, V>();
    let value = variants.get(locale);
    if (value === undefined) {
      value = make(data, (key, vars) => translate(locale, key, vars));
      variants.set(locale, value);
      cache.set(data, variants);
    }
    return value;
  };
}

export const recipePrint = cached((r: Recipe, t) =>
  print(768, 1024, (c) => {
    const f = fonts(),
      ink = "#263d36",
      red = "#934531";
    stock(c, "#f5edda");
    c.fillStyle = ink;
    c.fillRect(35, 33, 698, 8);
    c.font = `23px ${f.mono}`;
    c.fillText("BOXTALGIA", 43, 80);
    c.textAlign = "right";
    c.fillText(t("box.canvas.recipeHeader"), 724, 80);
    c.textAlign = "left";
    c.font = `86px ${f.serif}`;
    const title = wrap(c, r.title, 670).slice(0, 3);
    title.forEach((line, i) => c.fillText(line, 42, 182 + i * 76, 680));
    let y = 145 + title.length * 76;
    function heading(name: string) {
      c.fillStyle = ink;
      c.fillRect(42, y, 682, 2);
      c.fillStyle = red;
      c.font = `24px ${f.mono}`;
      c.fillText(name, 43, (y += 35));
      y += 42;
      c.fillStyle = ink;
    }
    heading(t("box.canvas.youllNeed"));
    c.font = `34px ${f.serif}`;
    r.ingredientsToBuy.slice(0, 4).forEach((item) => {
      c.fillText("·  " + item, 47, y, 670);
      y += 42;
    });
    y += 7;
    heading(t("panel.method").toUpperCase());
    for (const [i, step] of r.steps.entries()) {
      if (y > 907) break;
      c.font = `22px ${f.mono}`;
      c.fillStyle = red;
      c.fillText(String(i + 1).padStart(2, "0"), 46, y);
      c.fillStyle = ink;
      c.font = `33px ${f.serif}`;
      for (const line of wrap(c, step, 606)) {
        if (y > 907) break;
        c.fillText(line, 104, y, 610);
        y += 38;
      }
      y += 8;
    }
    c.fillRect(42, 946, 682, 2);
    c.font = `26px ${f.serif}`;
    c.fillText("boxtalgia", 43, 985);
  }),
);

function label(title: string, footer: string, candle: boolean, t: TFn) {
  return print(512, 290, (c) => {
    const f = fonts();
    stock(c, candle ? "#f7eeda" : "#d9b781");
    c.strokeStyle = c.fillStyle = candle ? "#45382c" : "#4f3122";
    c.lineWidth = 1.7;
    c.strokeRect(12, 12, 488, 266);
    c.textAlign = "center";
    c.font = `21px ${f.mono}`;
    c.fillText(t(candle ? "box.canvas.soy" : "box.canvas.pantry"), 256, 53);
    c.fillRect(220, 73, 72, 2);
    c.font = `61px ${f.serif}`;
    const lines = wrap(c, title, 454).slice(0, 2);
    lines.forEach((line, i) => c.fillText(line, 256, (lines.length === 1 ? 171 : 139) + i * 57, 450));
    c.font = `23px ${f.mono}`;
    c.fillText(footer.toUpperCase(), 256, 251, 445);
  });
}
export const spiceLabel = cached((s: Spice, t) => label(s.name, s.amount, false, t));
export const candleLabel = cached((c: Candle, t) => label(c.name, c.notes.base.join(" · "), true, t));

let grain: THREE.CanvasTexture | undefined;
export function grainMap() {
  return (grain ??= print(
    256,
    256,
    (c) => {
      stock(c, "#bbb3a7");
      const rand = randomSource(71);
      for (let i = 0; i < 17000; i++) {
        c.fillStyle = i % 3 ? "rgba(255,249,231,.36)" : "rgba(52,30,16,.48)";
        c.fillRect(rand() * 256, rand() * 256, 1 + rand() * 3, 1 + rand() * 2);
      }
    },
    false,
  ));
}

export const stampPrint = cached((stamp: Stamp, t) => {
  let scan: HTMLImageElement | undefined;
  const state = { aspect: 0.84, texture: print(640, 760, draw), ready: Promise.resolve() };
  function draw(c: Ink) {
    stock(c, "#f5efdd");
    if (scan) {
      c.drawImage(scan, 25, 25, 590, 710);
      return;
    }
    const f = fonts(),
      ink = "#38625c";
    c.strokeStyle = c.fillStyle = ink;
    c.lineWidth = 5;
    c.strokeRect(38, 38, 564, 684);
    c.textAlign = "center";
    c.font = `31px ${f.mono}`;
    c.fillText(t("box.canvas.postage"), 320, 107);
    // Engraved landscape for unavailable scans.
    c.save();
    c.beginPath();
    c.rect(60, 135, 520, 390);
    c.clip();
    c.fillStyle = "#dae0c4";
    c.fillRect(60, 135, 520, 390);
    c.beginPath();
    c.arc(402, 237, 49, 0, Math.PI * 2);
    c.stroke();
    c.lineWidth = 1.8;
    for (let y = 0; y < 240; y += 4) {
      c.beginPath();
      for (let x = 58; x < 585; x += 3) {
        const hill = 304 + 30 * Math.sin(x * 0.012 + y * 0.009) + 25 * Math.sin(x * 0.022 - y * 0.007) + y;
        if (x === 58) c.moveTo(x, hill);
        else c.lineTo(x, hill);
      }
      c.stroke();
    }
    c.restore();
    c.font = `55px ${f.serif}`;
    wrap(c, stamp.title, 510)
      .slice(0, 2)
      .forEach((l, i) => c.fillText(l, 320, 600 + i * 60, 515));
  }
  if (stamp.imageUrl) {
    const urls = [...new Set([commonsThumb(stamp.imageUrl), stamp.imageUrl])];
    state.ready = (async () => {
      for (const url of urls) {
        if (!url) continue;
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = url;
        try {
          await img.decode();
        } catch {
          continue;
        }
        scan = img;
        state.aspect = img.naturalWidth / img.naturalHeight;
        const sheet = state.texture.image as HTMLCanvasElement;
        draw(sheet.getContext("2d")!);
        state.texture.needsUpdate = true;
        break;
      }
    })();
  }
  return state;
});

export function preloadArtefactAssets(box: Box = mockBox) {
  if (typeof document === "undefined") return;
  grainMap();
  const { locale } = localeForRequest();
  recipePrint(box.recipe, locale);
  candleLabel(box.candle, locale);
  box.spices.slice(0, 3).forEach(s => spiceLabel(s, locale));
  const f = fonts();
  // Lettered prints repaint once their faces load; wait for that so the first upload is final.
  const faces = [`32px ${f.serif}`, `32px ${f.mono}`, `italic 48px ${f.serif}`].map((face) => document.fonts.load(face).catch(() => []));
  return Promise.all([...faces, ...box.stamps.map((s) => stampPrint(s, locale).ready)]).then(() => {});
}
