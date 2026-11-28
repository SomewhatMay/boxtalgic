"use client";
import { motion } from "framer-motion";
import { useState } from "react";
import { useT } from "@/components/i18n/I18nProvider";

// The indicator mounts twice (route fallback, then BoxReveal's veil). Share one fade-in clock so the
// remount continues the fade instead of restarting it. It waits a beat so the "lights off" reads first.
const FADE_DELAY = 400;
const FADE_MS = 800;
let firstShownAt = -Infinity;

/** On-black loading state for /box: Courier label, hairline progress driven by real warm-up steps. */
export function BoxLoading({ progress }: { progress: number }) {
  const t = useT();
  const [fade] = useState(() => {
    const now = performance.now();
    if (now - firstShownAt > 5000) firstShownAt = now;
    const elapsed = now - firstShownAt;
    const from = Math.min(1, Math.max(0, (elapsed - FADE_DELAY) / FADE_MS));
    return { from, delay: Math.max(0, FADE_DELAY - elapsed) / 1000, duration: ((1 - from) * FADE_MS) / 1000 };
  });
  const pct = Math.round(Math.min(1, Math.max(0, progress)) * 100);
  return (
    <motion.div
      role="progressbar"
      aria-label={t("box.preparing")}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      initial={{ opacity: fade.from }}
      animate={{ opacity: 1 }}
      transition={{ delay: fade.delay, duration: fade.duration, ease: "easeOut" }}
      className="absolute inset-x-0 top-[76%] flex flex-col items-center gap-4 px-4 text-[#efcc98]"
    >
      <p className="label flex items-baseline gap-3 whitespace-nowrap">
        <span className="opacity-80">{t("box.preparing")}</span>
        <span className="w-[4ch] text-end tabular-nums opacity-60">{pct}%</span>
      </p>
      <span className="relative block h-px w-[min(220px,60vw)] overflow-hidden bg-[#efcc98]/15">
        <span
          className="absolute inset-0 origin-left bg-[#efcc98]/70 transition-transform duration-500 ease-out rtl:origin-right"
          style={{ transform: `scaleX(${pct / 100})` }}
        />
      </span>
    </motion.div>
  );
}
