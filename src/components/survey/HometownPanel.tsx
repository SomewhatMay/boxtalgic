"use client";

import { AnimatePresence, motion } from "framer-motion";
import dynamic from "next/dynamic";
import type { HometownGeo } from "./useHometownGeo";

const EASE = [0.22, 1, 0.36, 1] as const;

const HometownMap = dynamic(() => import("./HometownMap"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 animate-pulse bg-linen" />,
});

const fmt = (v: number, pos: string, neg: string) => `${Math.abs(v).toFixed(2)}° ${v >= 0 ? pos : neg}`;

/** The map beside "Where are you from?": click to drop a pin, or follow the typed place. */
export function HometownPanel({ geo }: { geo: HometownGeo }) {
  const locating = geo.status === "locating";
  const caption =
    geo.status === "sea"
      ? "Nothing but sea there — try land"
      : geo.pin
        ? `${fmt(geo.pin.lat, "N", "S")}  ${fmt(geo.pin.lon, "E", "W")}`
        : "Click the map to drop a pin";

  return (
    <motion.figure
      className="w-full"
      initial={{ opacity: 0, x: 32, scale: 0.97 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 24, scale: 0.98 }}
      transition={{ duration: 0.8, delay: 0.25, ease: EASE }}
    >
      <div className="relative h-[300px] overflow-hidden border border-rule bg-linen sm:h-[380px] lg:h-[520px]">
        <HometownMap pin={geo.pin} view={geo.view} locating={locating} onPick={geo.pick} />
        <AnimatePresence>
          {locating && (
            <motion.span
              key="locating"
              className="label pointer-events-none absolute left-4 top-4 flex items-center gap-2 bg-paper/85 px-2.5 py-1.5 backdrop-blur-sm"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: EASE }}
            >
              <span className="size-1.5 animate-pulse rounded-full bg-ink" />
              Locating…
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <figcaption className="label mt-3 flex justify-between gap-4 text-muted">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={caption}
            className="tabular-nums whitespace-pre"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {caption}
          </motion.span>
        </AnimatePresence>
        <span className="hidden text-rule sm:inline">Drag · Scroll to zoom</span>
      </figcaption>
    </motion.figure>
  );
}
