"use client";

// Client-only (loaded via next/dynamic, ssr:false): MapLibre touches window/WebGL on import.
import "maplibre-gl/dist/maplibre-gl.css";
import "./hometown-map.css";
import { Map as MapLibre, Marker, setWorkerUrl } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/components/i18n/I18nProvider";
import type { LatLon, MapView } from "./useHometownGeo";

// MapLibre v6 finds its worker relative to its own module URL, which a bundler breaks.
// Let webpack emit the (self-contained) worker as an asset and point MapLibre at it.
setWorkerUrl(
  new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href,
);

const STYLE = "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";
const WORLD = { center: [12, 24] as [number, number], zoom: 0.9 };

type Props = {
  pin: LatLon | null;
  view: MapView | null;
  locating: boolean;
  onPick: (at: LatLon) => void;
};

export default function HometownMap({ pin, view, locating, onPick }: Props) {
  const t = useT();
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<MapLibre | null>(null);
  const marker = useRef<Marker | null>(null);
  const pinEl = useRef<HTMLDivElement | null>(null);
  const [failed, setFailed] = useState(false);
  const pickRef = useRef(onPick);
  useEffect(() => {
    pickRef.current = onPick;
  }, [onPick]);

  useEffect(() => {
    if (!el.current) return;
    let m: MapLibre;
    try {
      m = new MapLibre({
        container: el.current,
        style: STYLE,
        ...WORLD,
        minZoom: 0.5,
        maxZoom: 14,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        attributionControl: { compact: true },
        fadeDuration: 150,
      });
    } catch (err) {
      // No WebGL (old device, blocked GPU): degrade to a quiet panel; typing still works.
      console.warn("Hometown map unavailable", err);
      setFailed(true);
      return;
    }
    m.touchZoomRotate.disableRotation();
    m.keyboard.disableRotation();
    m.getCanvas().style.cursor = "crosshair";
    m.on("click", (e) =>
      pickRef.current({ lat: e.lngLat.lat, lon: e.lngLat.lng }),
    );
    map.current = m;

    const node = document.createElement("div");
    node.className = "hm-pin";
    node.innerHTML =
      '<span class="hm-pin-ring"></span><span class="hm-pin-dot"></span>';
    pinEl.current = node;
    marker.current = new Marker({ element: node, anchor: "center" });

    return () => {
      marker.current?.remove();
      m.remove();
      map.current = null;
    };
  }, []);

  // Pin position / visibility.
  useEffect(() => {
    const m = map.current;
    const mk = marker.current;
    if (!m || !mk) return;
    if (pin) mk.setLngLat([pin.lon, pin.lat]).addTo(m);
    else mk.remove();
  }, [pin]);

  useEffect(() => {
    pinEl.current?.classList.toggle("is-locating", locating);
  }, [locating]);

  // Camera moves: smooth flyTo for typed places, gentle ease toward a clicked pin.
  useEffect(() => {
    const m = map.current;
    if (!m || !view) return;
    const center: [number, number] = [view.center.lon, view.center.lat];
    if (view.mode === "ease") {
      m.easeTo({ center, zoom: Math.max(m.getZoom(), 3.2), duration: 900 });
      return;
    }
    const fly = { duration: 2400, curve: 1.5, essential: true };
    if (!view.bbox) {
      m.flyTo({ center, zoom: 8, ...fly });
      return;
    }
    const [w, s, e, n] = view.bbox;
    // Russia/Fiji-style boxes cross the antimeridian or span half the globe: just fly to the point.
    if (e - w > 90 || n - s > 60) m.flyTo({ center, zoom: 2.5, ...fly });
    else
      m.fitBounds(
        [
          [w, s],
          [e, n],
        ],
        { padding: 48, maxZoom: 9.5, ...fly },
      );
  }, [view]);

  return (
    <>
      {/* Wrapper holds the positioning: .maplibregl-map (unlayered CSS) forces position:relative on `el`. */}
      <div className="absolute inset-0">
        <div ref={el} className="hm-map h-full w-full" />
      </div>
      {failed && (
        <div className="label absolute inset-0 flex items-center justify-center bg-linen px-6 text-center text-muted">
          {t("map.unavailable")}
        </div>
      )}
    </>
  );
}
