"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { LOCALES, LOCALE_META } from "@/lib/i18n/config";
import { useLocale, useT } from "./I18nProvider";

// Compact dropdown, placed inline inside each page header (never floats over content).
export function LanguagePicker({ className = "" }: { className?: string }) {
  const { locale, setLocale } = useLocale();
  const t = useT();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [open]);

  const current = LOCALE_META[locale];

  return (
    <div ref={root} className={`label relative z-50 ${className}`}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t("language.label")}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 border border-transparent px-2 py-1 transition-colors hover:border-current"
      >
        <span lang={current.htmlLang}>{current.short}</span>
        <motion.span aria-hidden animate={{ rotate: open ? 180 : 0 }} className="inline-block text-muted">
          ▾
        </motion.span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            aria-label={t("language.label")}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="absolute end-0 mt-1 min-w-44 border border-ink bg-paper py-1 text-ink normal-case"
          >
            {LOCALES.map((code) => {
              const meta = LOCALE_META[code];
              const active = code === locale;
              return (
                <li key={code} role="option" aria-selected={active}>
                  <button
                    type="button"
                    lang={meta.htmlLang}
                    onClick={() => {
                      setLocale(code);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-4 px-3 py-2 text-start transition-colors hover:bg-ink hover:text-paper ${
                      active ? "text-ink" : "text-muted"
                    }`}
                  >
                    <span>{meta.native}</span>
                    <span className="uppercase">{active ? "●" : meta.short === meta.native ? "" : meta.short}</span>
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
