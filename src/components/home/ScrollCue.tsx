"use client";

import { motion } from "framer-motion";
import { useT } from "@/components/i18n/I18nProvider";
import { useReduceMotion } from "@/lib/motionPreference";

/** Bottom-centre "SCROLL" label with a 1px line that grows 0 → 40px on loop. */
export function ScrollCue() {
  const t = useT();
  const reduceMotion = useReduceMotion();
  return (
    <div aria-hidden className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3">
      <span className="label">{t("site.scroll")}</span>
      <div className="h-10 w-px">
        {reduceMotion ? (
          <div className="h-10 w-px bg-ink" />
        ) : (
          <motion.div
            className="w-px bg-ink"
            initial={{ height: 0 }}
            animate={{ height: [0, 40] }}
            transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1], repeat: Infinity, repeatDelay: 0.2 }}
          />
        )}
      </div>
    </div>
  );
}
