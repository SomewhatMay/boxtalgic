"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useT } from "@/components/i18n/I18nProvider";
import type { Dictation } from "./useDictation";

/** Square outline mic toggle in the site's `btn` style. Renders nothing where the browser can't dictate. */
export function DictationButton({ dictation }: { dictation: Dictation }) {
  const t = useT();
  if (!dictation.supported) return null;
  const { listening, toggle } = dictation;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={listening}
      aria-label={t(listening ? "dictation.stop" : "dictation.start")}
      title={t(listening ? "dictation.stop" : "dictation.start")}
      className={`relative grid size-[49px] shrink-0 sm:size-[55px] place-items-center border transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink ${
        listening ? "border-ink bg-ink text-paper" : "border-rule text-ink hover:border-ink"
      }`}
    >
      {listening && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute -inset-px border border-ink"
          initial={{ opacity: 0.6, scale: 1 }}
          animate={{ opacity: 0, scale: 1.35 }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
        />
      )}
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden>
        <rect x="9" y="3" width="6" height="11" rx="3" />
        <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" strokeLinecap="round" />
      </svg>
    </button>
  );
}

/** Courier status line under the input: live "LISTENING…" with level bars, or a short muted note. */
export function DictationStatus({ dictation }: { dictation: Dictation }) {
  const t = useT();
  const { listening, note } = dictation;
  const key = listening ? "listening" : note;
  return (
    <AnimatePresence mode="wait" initial={false}>
      {key && (
        <motion.p
          key={key}
          role="status"
          className={`label mt-3 flex items-center gap-2.5 ${listening ? "text-ink" : "text-muted"}`}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2 }}
        >
          {listening ? (
            <>
              <span className="flex h-3 items-end gap-[2px]" aria-hidden>
                {[0, 1, 2, 3].map((i) => (
                  <motion.span
                    key={i}
                    className="w-[2px] bg-ink"
                    animate={{ height: ["25%", "100%", "40%", "80%", "25%"] }}
                    transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15, ease: "easeInOut" }}
                  />
                ))}
              </span>
              {t("dictation.listening")}
            </>
          ) : (
            t(`dictation.${note!}`)
          )}
        </motion.p>
      )}
    </AnimatePresence>
  );
}
