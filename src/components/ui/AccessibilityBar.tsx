"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useLocale, useT } from "@/components/i18n/I18nProvider";
import { OPEN_A11Y_SETTINGS_EVENT } from "@/components/i18n/LanguageDialog";
import { LOCALES, LOCALE_META } from "@/lib/i18n/config";
import { setSiteReduceMotion, useReduceMotion } from "@/lib/motionPreference";

const TEXT_SIZE_KEY = "text-size";
const SIZES = ["0", "1", "2"] as const; // A · A+ · A++  (see html[data-text-size] in globals.css)
type Size = (typeof SIZES)[number];
const SIZE_LABEL: Record<Size, string> = { "0": "A", "1": "A+", "2": "A++" };
const OPTION = "label inline-flex min-h-11 min-w-11 items-center justify-center border px-3";

function readSize(): Size {
  try {
    const v = localStorage.getItem(TEXT_SIZE_KEY);
    return v === "1" || v === "2" ? v : "0";
  } catch {
    return "0";
  }
}

function applySize(size: Size) {
  document.documentElement.dataset.textSize = size;
  try {
    localStorage.setItem(TEXT_SIZE_KEY, size);
  } catch {
    /* storage blocked: setting lasts for this page only */
  }
}

/**
 * Skip link + accessibility settings (text size, reduce motion, language).
 * Settings live in a disclosure fixed to the bottom-end corner so they never cover the header.
 * The always-visible language picker in the root layout stays as well.
 */
export function AccessibilityBar() {
  const t = useT();
  const { locale, setLocale } = useLocale();
  const reduceMotion = useReduceMotion();
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState<Size>("0");
  const panelId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const saved = readSize();
    setSize(saved);
    document.documentElement.dataset.textSize = saved;
  }, []);

  useEffect(() => {
    document.documentElement.dataset.reduceMotion = String(reduceMotion);
  }, [reduceMotion]);

  // The language pop-up's "More accessibility settings" link opens this panel.
  useEffect(() => {
    const openPanel = () => {
      setOpen(true);
      requestAnimationFrame(() => document.getElementById(panelId)?.querySelector("button")?.focus());
    };
    window.addEventListener(OPEN_A11Y_SETTINGS_EVENT, openPanel);
    return () => window.removeEventListener(OPEN_A11Y_SETTINGS_EVENT, openPanel);
  }, [panelId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const pressed = (on: boolean) => (on ? "border-ink bg-ink text-paper" : "border-rule bg-paper text-ink hover:border-ink");

  return (
    <>
      <a
        href="#content"
        className="label sr-only z-[60] bg-ink px-4 py-3 text-paper focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
      >
        {t("ui.skip")}
      </a>

      <div className="fixed bottom-4 end-4 z-50 flex flex-col items-end gap-2">
        {open && (
          <section
            id={panelId}
            aria-label={t("ui.a11y.panel")}
            className="flex max-w-[calc(100vw-32px)] flex-col gap-4 border border-ink bg-paper p-4"
          >
            <fieldset className="flex flex-col gap-2">
              <legend className="label mb-2 text-muted">{t("ui.a11y.textSize")}</legend>
              <div className="flex gap-2">
                {SIZES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={size === s}
                    aria-label={t(`ui.a11y.textSize.${s}`)}
                    className={`${OPTION} ${pressed(size === s)}`}
                    onClick={() => {
                      setSize(s);
                      applySize(s);
                    }}
                  >
                    {SIZE_LABEL[s]}
                  </button>
                ))}
              </div>
            </fieldset>

            <button
              type="button"
              aria-pressed={reduceMotion}
              className={`${OPTION} justify-between gap-4 ${pressed(reduceMotion)}`}
              onClick={() => setSiteReduceMotion(!reduceMotion)}
            >
              <span>{t("ui.a11y.motion")}</span>
              <span>{reduceMotion ? t("ui.a11y.on") : t("ui.a11y.off")}</span>
            </button>

            <fieldset className="flex flex-col gap-2">
              <legend className="label mb-2 text-muted">{t("ui.a11y.language")}</legend>
              <div className="flex flex-wrap gap-2">
                {LOCALES.map((code) => (
                  <button
                    key={code}
                    type="button"
                    lang={LOCALE_META[code].htmlLang}
                    aria-pressed={locale === code}
                    title={LOCALE_META[code].native}
                    className={`${OPTION} ${pressed(locale === code)}`}
                    onClick={() => setLocale(code)}
                  >
                    {LOCALE_META[code].short}
                  </button>
                ))}
              </div>
            </fieldset>
          </section>
        )}
        <button
          ref={toggleRef}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          className={`${OPTION} ${open ? "border-ink bg-ink text-paper" : "border-ink bg-paper text-ink"}`}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? t("ui.a11y.close") : t("ui.a11y.open")}
        </button>
      </div>
    </>
  );
}
