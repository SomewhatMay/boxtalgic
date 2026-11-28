"use client";

import { LOCALES, LOCALE_META } from "@/lib/i18n/config";
import { useLocale, useT } from "./I18nProvider";

// Courier "label" row, fixed top-right. The current language is ink with an underline; the rest are muted.
export function LanguagePicker() {
  const { locale, setLocale } = useLocale();
  const t = useT();

  return (
    <nav aria-label={t("language.label")} className="label fixed right-4 top-2 z-50 flex items-center gap-2 sm:right-8">
      {LOCALES.map((code, i) => {
        const meta = LOCALE_META[code];
        const active = code === locale;
        return (
          <span key={code} className="flex items-center gap-2">
            {i > 0 && (
              <span aria-hidden className="text-rule">
                ·
              </span>
            )}
            <button
              type="button"
              lang={meta.htmlLang}
              title={meta.native}
              aria-current={active ? "true" : undefined}
              onClick={() => setLocale(code)}
              className={`bg-transparent px-0.5 underline-offset-4 transition-colors hover:text-ink ${
                active ? "text-ink underline" : "text-muted"
              }`}
            >
              {meta.short}
            </button>
          </span>
        );
      })}
    </nav>
  );
}
