import { NextResponse, type NextRequest } from "next/server";

// Tiny Nominatim proxy for the hometown map: GET ?q=Lahore  or  ?lat=43.65&lon=-79.38
// -> { label: "City, Country", lat, lon, bbox? }  (bbox = [west, south, east, north])
// Server-side so we can send a real User-Agent and respect Nominatim's 1 req/s policy.

const NOMINATIM = "https://nominatim.openstreetmap.org";
const UA = "boxtalgic-designathon/0.1";
const MIN_GAP_MS = 1100;

export type GeocodeResult = { label: string; lat: number; lon: number; bbox?: [number, number, number, number] };

type NominatimPlace = {
  lat: string;
  lon: string;
  name?: string;
  display_name?: string;
  boundingbox?: [string, string, string, string]; // [south, north, west, east]
  address?: Record<string, string>;
  error?: string;
};

// Module-level throttle + cache: fine for a single dev/prototype server process.
let queue: Promise<unknown> = Promise.resolve();
let lastCall = 0;
const cache = new Map<string, GeocodeResult | null>();

function throttled<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const wait = lastCall + MIN_GAP_MS - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    lastCall = Date.now();
    return fn();
  });
  queue = run.catch(() => undefined);
  return run;
}

const PLACE_KEYS = [
  "city",
  "town",
  "village",
  "municipality",
  "hamlet",
  "suburb",
  "city_district",
  "county",
  "state_district",
  "state",
  "region",
  "province",
];

// Admin-speak -> how people say it: "Lahore District" -> "Lahore", "Greater London" -> "London".
const tidy = (s: string) =>
  s
    .replace(/^(Greater|City of|Municipality of)\s+/i, "")
    .replace(/\s+(District|Division|Municipality|Municipal Corporation|Metropolitan Municipality|Prefecture)$/i, "")
    .trim() || s;

function toResult(p: NominatimPlace): GeocodeResult | null {
  const lat = Number(p.lat);
  const lon = Number(p.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;

  const a = p.address ?? {};
  const raw = PLACE_KEYS.map((k) => a[k]).find(Boolean) ?? (p.name && p.name !== a.country ? p.name : undefined);
  const place = raw && tidy(raw);
  const parts = [place, a.country].filter((s): s is string => !!s);
  const label = [...new Set(parts)].join(", ") || p.display_name?.split(",").slice(0, 2).join(",").trim() || "";
  if (!label) return null;

  const bb = p.boundingbox?.map(Number);
  const bbox = bb && bb.every(Number.isFinite) ? ([bb[2], bb[0], bb[3], bb[1]] as GeocodeResult["bbox"]) : undefined;
  return { label, lat, lon, bbox };
}

async function nominatim(path: string, params: Record<string, string>): Promise<NominatimPlace | null> {
  const url = new URL(path, NOMINATIM);
  for (const [k, v] of Object.entries({ ...params, format: "jsonv2", addressdetails: "1", "accept-language": "en" }))
    url.searchParams.set(k, v);
  const res = await throttled(() =>
    fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" }, cache: "no-store", signal: AbortSignal.timeout(6000) }),
  );
  if (!res.ok) throw new Error(`nominatim ${res.status}`);
  const data = (await res.json()) as NominatimPlace | NominatimPlace[];
  const place = Array.isArray(data) ? data[0] : data;
  return place && !place.error ? place : null;
}

// ---- Fallbacks (keyless). Nominatim rate-limits or blocks shared serverless IPs, which broke the
// hometown search live; Photon (OSM data, komoot) and Open-Meteo's city geocoder take over then.
type PhotonFeature = {
  geometry: { coordinates: [number, number] };
  properties: Record<string, unknown> & { extent?: [number, number, number, number] };
};

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" }, cache: "no-store", signal: AbortSignal.timeout(6000) });
  if (!res.ok) throw new Error(`${new URL(url).host} ${res.status}`);
  return (await res.json()) as T;
}

function fromPhoton(f: PhotonFeature | undefined): GeocodeResult | null {
  if (!f) return null;
  const [lon, lat] = f.geometry.coordinates;
  const p = f.properties as Record<string, string | undefined>;
  const place = [p.city, p.name, p.county, p.state].find(Boolean);
  const label = [...new Set([place && tidy(place), p.country].filter((s): s is string => !!s))].join(", ");
  if (!label || !Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  const e = f.properties.extent; // [west, north, east, south]
  return { label, lat, lon, bbox: e ? [e[0], e[3], e[2], e[1]] : undefined };
}

type MeteoPlace = { name: string; latitude: number; longitude: number; country?: string; country_code?: string };

async function fallbackSearch(q: string): Promise<GeocodeResult | null> {
  // Open-Meteo first: city names ranked by population (Damascus -> Syria, not Oregon).
  // "City, Country" narrows by country. Anything it can't place (streets, neighbourhoods) goes to Photon.
  const [city, ...rest] = q.split(",").map((s) => s.trim());
  const country = rest.join(" ").toLowerCase();
  try {
    const d = await getJson<{ results?: MeteoPlace[] }>(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=10&language=en&format=json`,
    );
    const list = d.results ?? [];
    const sameCountry = (x: MeteoPlace) =>
      [x.country, x.country_code].some((c) => !!c && (c.toLowerCase().includes(country) || country.includes(c.toLowerCase())));
    const r = country ? list.find(sameCountry) : list[0];
    if (r) return { label: [r.name, r.country].filter(Boolean).join(", "), lat: r.latitude, lon: r.longitude };
  } catch (err) {
    console.warn("[geocode] open-meteo failed", err);
  }
  const d = await getJson<{ features: PhotonFeature[] }>(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=5&lang=en`);
  // Prefer a settlement ("São Paulo" the city, not the state) when one is in the top results.
  const towns = ["city", "town", "village", "municipality", "hamlet", "suburb"];
  return fromPhoton(d.features?.find((f) => towns.includes(String(f.properties.type))) ?? d.features?.[0]);
}

async function fallbackReverse(lat: number, lon: number): Promise<GeocodeResult | null> {
  const d = await getJson<{ features: PhotonFeature[] }>(`https://photon.komoot.io/reverse?lat=${lat}&lon=${lon}&lang=en`);
  const r = fromPhoton(d.features?.[0]);
  return r && { ...r, lat, lon, bbox: undefined };
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const q = sp.get("q")?.trim().slice(0, 200);
  const lat = Number(sp.get("lat"));
  const lon = Number(sp.get("lon"));

  let key: string;
  let lookup: () => Promise<NominatimPlace | null>;
  if (q) {
    key = `q:${q.toLowerCase()}`;
    lookup = () => nominatim("/search", { q, limit: "1" });
  } else if (sp.has("lat") && sp.has("lon") && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
    key = `r:${lat.toFixed(3)},${lon.toFixed(3)}`;
    lookup = () => nominatim("/reverse", { lat: String(lat), lon: String(lon), zoom: "10" });
  } else {
    return NextResponse.json({ error: "Pass ?q= or ?lat=&lon=" }, { status: 400 });
  }

  try {
    let result = cache.get(key);
    if (result === undefined) {
      try {
        const place = await lookup();
        result = place ? toResult(place) : null;
        // Reverse lookups report the clicked point, not the place's centroid.
        if (result && !q) result = { ...result, lat, lon, bbox: undefined };
      } catch (err) {
        console.warn("[geocode] nominatim failed, using fallback", err);
        result = q ? await fallbackSearch(q) : await fallbackReverse(lat, lon);
      }
      if (cache.size > 500) cache.delete(cache.keys().next().value!);
      cache.set(key, result);
    }
    if (!result) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Geocoder unavailable" }, { status: 502 });
  }
}
