import { fetchJson } from "./http";

// Nominatim usage policy: max 1 request/second, descriptive User-Agent. Serialise all calls
// through one module-level queue (per server instance) with ≥1.1s spacing.
let chain: Promise<unknown> = Promise.resolve();
let last = 0;
function throttled<T>(fn: () => Promise<T>): Promise<T> {
  const run = chain.then(async () => {
    const wait = last + 1100 - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    try {
      return await fn();
    } finally {
      last = Date.now();
    }
  });
  chain = run.catch(() => undefined);
  return run;
}

type NomItem = {
  name?: string;
  display_name: string;
  lat: string;
  lon: string;
  boundingbox?: [string, string, string, string];
  category?: string;
  class?: string;
  type?: string;
  address?: Record<string, string>;
  extratags?: Record<string, string>;
};

const geoCache = new Map<string, NomItem | null>();

async function nominatim(params: Record<string, string>): Promise<NomItem[]> {
  const qs = new URLSearchParams({ format: "jsonv2", addressdetails: "1", extratags: "1", "accept-language": "en", ...params });
  return throttled(() => fetchJson<NomItem[]>(`https://nominatim.openstreetmap.org/search?${qs}`, {}, 6000));
}

async function geocode(area: string): Promise<NomItem | null> {
  const k = area.toLowerCase().trim();
  if (geoCache.has(k)) return geoCache.get(k)!;
  const [hit] = await nominatim({ q: area, limit: "1" });
  geoCache.set(k, hit ?? null);
  return hit ?? null;
}

export type Place = { name: string; type: string; cuisine?: string; address?: string };

function toPlace(i: NomItem): Place {
  const a = i.address ?? {};
  const addr = [a.house_number, a.road, a.neighbourhood ?? a.suburb, a.city ?? a.town ?? a.village]
    .filter(Boolean)
    .join(", ");
  return {
    name: i.name || i.display_name.split(",")[0],
    type: i.type ?? i.category ?? i.class ?? "place",
    cuisine: i.extratags?.cuisine,
    address: addr || i.display_name.split(",").slice(1, 4).join(",").trim(),
  };
}

/** Find real places matching `what` near `area` via OpenStreetMap Nominatim. */
export async function findPlaces(what: string, area: string): Promise<{ area?: string; places: Place[] }> {
  const geo = await geocode(area);
  let items: NomItem[] = [];
  if (geo?.boundingbox) {
    const [s, n, w, e] = geo.boundingbox.map(Number);
    // Pad small (town-sized) boxes a bit so nearby places still match.
    const pad = Math.max(0, 0.05 - (n - s) / 2);
    items = await nominatim({
      q: what,
      viewbox: `${w - pad},${n + pad},${e + pad},${s - pad}`,
      bounded: "1",
      limit: "6",
    });
  }
  if (!items.length) items = await nominatim({ q: `${what}, ${area}`, limit: "6" });
  return { area: geo?.display_name, places: items.slice(0, 6).map(toPlace) };
}
