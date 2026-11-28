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
    fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" }, cache: "no-store" }),
  );
  if (!res.ok) throw new Error(`nominatim ${res.status}`);
  const data = (await res.json()) as NominatimPlace | NominatimPlace[];
  const place = Array.isArray(data) ? data[0] : data;
  return place && !place.error ? place : null;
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
      const place = await lookup();
      result = place ? toResult(place) : null;
      // Reverse lookups report the clicked point, not the place's centroid.
      if (result && !q) result = { ...result, lat, lon, bbox: undefined };
      if (cache.size > 500) cache.delete(cache.keys().next().value!);
      cache.set(key, result);
    }
    if (!result) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Geocoder unavailable" }, { status: 502 });
  }
}
