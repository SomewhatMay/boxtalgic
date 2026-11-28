"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type LatLon = { lat: number; lon: number };
type Found = LatLon & { label: string; bbox?: [number, number, number, number] };

/** How the map should move next. `id` bumps so the same target can replay. */
export type MapView = { id: number; center: LatLon; bbox?: Found["bbox"]; mode: "fly" | "ease" };

type Status = "idle" | "locating" | "failed" | "sea";

export type HometownGeo = {
  pin: LatLon | null;
  view: MapView | null;
  status: Status;
  /** Text that was last located (or failed). Enter on this text advances instead of locating. */
  settled: string | null;
  /** Bumps when a map pick fills the input, so the step can hand focus back to the textarea. */
  focusTick: number;
  submit: (value: string, advance: () => void) => void;
  pick: (at: LatLon) => void;
};

const STORAGE_KEY = "boxtalgic:hometown-coords"; // nice-to-have for /box later: { label, lat, lon }

async function geocode(params: Record<string, string>): Promise<Found | null> {
  try {
    const res = await fetch(`/api/geocode?${new URLSearchParams(params)}`);
    return res.ok ? ((await res.json()) as Found) : null;
  } catch {
    return null;
  }
}

const words = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);

/** Replace typed text with the geocoded label only if it adds nothing the label lacks ("lahore" -> "Lahore, Pakistan"). */
function normalise(typed: string, label: string) {
  const have = new Set(words(label));
  return words(typed).every((w) => have.has(w)) ? label : typed;
}

export function useHometownGeo(value: string, setValue: (v: string) => void): HometownGeo {
  const [pin, setPin] = useState<LatLon | null>(null);
  const [view, setView] = useState<MapView | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [settled, setSettled] = useState<string | null>(null);
  const [focusTick, setFocusTick] = useState(0);
  const req = useRef(0);
  const viewId = useRef(0);

  // Editing the text after a failure clears the note.
  useEffect(() => {
    if (status === "failed" && value.trim() !== settled) setStatus("idle");
  }, [value, settled, status]);

  const remember = (f: Found) => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ label: f.label, lat: f.lat, lon: f.lon }));
    } catch {}
  };

  const submit = useCallback(
    (raw: string, advance: () => void) => {
      const text = raw.trim();
      if (!text || text === settled) return advance();
      if (status === "locating") return;
      const id = ++req.current;
      setStatus("locating");
      geocode({ q: text }).then((found) => {
        if (id !== req.current) return;
        if (!found) {
          setStatus("failed");
          setSettled(text);
          return;
        }
        const next = normalise(text, found.label);
        setValue(next);
        setSettled(next.trim());
        setPin({ lat: found.lat, lon: found.lon });
        setView({ id: ++viewId.current, center: found, bbox: found.bbox, mode: "fly" });
        setStatus("idle");
        remember(found);
      });
    },
    [settled, status, setValue],
  );

  const pick = useCallback(
    (at: LatLon) => {
      const id = ++req.current;
      setPin(at);
      setView({ id: ++viewId.current, center: at, mode: "ease" });
      setStatus("locating");
      geocode({ lat: String(at.lat), lon: String(at.lon) }).then((found) => {
        if (id !== req.current) return;
        if (!found) {
          setPin(null);
          setStatus("sea");
          setTimeout(() => id === req.current && setStatus((s) => (s === "sea" ? "idle" : s)), 3200);
          return;
        }
        setValue(found.label);
        setSettled(found.label);
        setStatus("idle");
        setFocusTick((t) => t + 1);
        remember(found);
      });
    },
    [setValue],
  );

  return { pin, view, status, settled, focusTick, submit, pick };
}
