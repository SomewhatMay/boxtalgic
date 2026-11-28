"use client";

import { AnimatePresence, motion } from "framer-motion";
import dynamic from "next/dynamic";
import { useLocale, useT } from "@/components/i18n/I18nProvider";
import type { HometownGeo } from "./useHometownGeo";

const EASE = [0.22, 1, 0.36, 1] as const;

const HometownMap = dynamic(() => import("./HometownMap"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 animate-pulse bg-linen" />,
});

const fmt = (v: number, pos: string, neg: string) => `${Math.abs(v).toFixed(2)}° ${v >= 0 ? pos : neg}`;

/** The map beside "Where are you from?": click to drop a pin, or follow the typed place. */
export function HometownPanel({ geo }: { geo: HometownGeo }) {
  const t = useT();
  const { dir } = useLocale();
  const side = dir === "rtl" ? -1 : 1; // slide in from the end side
  const locating = geo.status === "locating";
  const caption =
    geo.status === "sea"
      ? t("map.sea")
      : geo.pin
        ? `${fmt(geo.pin.lat, "N", "S")}  ${fmt(geo.pin.lon, "E", "W")}`
        : t("map.clickToPin");

  return (
    <motion.figure
      className="w-full"
      initial={{ opacity: 0, x: 32 * side, scale: 0.97 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 24 * side, scale: 0.98 }}
      transition={{ duration: 0.8, delay: 0.25, ease: EASE }}
    >
      <div className="relative h-[300px] overflow-hidden border border-rule bg-linen sm:h-[380px] lg:h-[520px]">
        <HometownMap pin={geo.pin} view={geo.view} locating={locating} onPick={geo.pick} />
        <AnimatePresence>
          {locating && (
            <motion.span
              key="locating"
              className="label pointer-events-none absolute start-4 top-4 flex items-center gap-2 bg-paper/85 px-2.5 py-1.5 backdrop-blur-sm"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: EASE }}
            >
              <span className="size-1.5 animate-pulse rounded-full bg-ink" />
              {t("map.locating")}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <figcaption className="label mt-3 flex justify-between gap-4 text-muted">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={caption}
            dir="auto"
            className="tabular-nums whitespace-pre-wrap"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {caption}
          </motion.span>
        </AnimatePresence>
        <span className="hidden shrink-0 text-rule sm:inline">{t("map.dragZoom")}</span>
      </figcaption>
    </motion.figure>
  );
}
