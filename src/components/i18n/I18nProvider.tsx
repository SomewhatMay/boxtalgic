"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  DEFAULT_LOCALE,
  detectLocale,
  dirFor,
  LOCALE_META,
  readStoredLocale,
  writeStoredLocale,
  type Locale,
} from "@/lib/i18n/config";
import { translate, type TFn } from "@/lib/i18n/translate";

type I18nValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  dir: "ltr" | "rtl";
  t: TFn;
};

// Default value (no provider above): English, no-op setter. Keeps components renderable in isolation.
const I18nContext = createContext<I18nValue>({
  locale: DEFAULT_LOCALE,
  setLocale: () => {},
  dir: "ltr",
  t: (key, vars) => translate(DEFAULT_LOCALE, key, vars),
});

export function I18nProvider({ children, initialLocale = DEFAULT_LOCALE }: { children: ReactNode; initialLocale?: Locale }) {
  // Starts from the server's value (the saved-language cookie, read in the root layout) so server HTML and the
  // first client render match and the page paints in the right language without an English flash.
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  // After mount: saved choice wins; on first visit, detect from the browser language.
  useEffect(() => {
    setLocaleState(readStoredLocale() ?? detectLocale(navigator.language));
  }, []);

  // Keep <html lang dir> in sync. The root layout ships lang="en" dir="ltr" as the server default.
  useEffect(() => {
    const root = document.documentElement;
    root.lang = LOCALE_META[locale].htmlLang;
    root.dir = dirFor(locale);
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    writeStoredLocale(next);
    setLocaleState(next);
  }, []);

  const value = useMemo<I18nValue>(
    () => ({
      locale,
      setLocale,
      dir: dirFor(locale),
      t: (key, vars) => translate(locale, key, vars),
    }),
    [locale, setLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/** Translation function: `const t = useT(); t("survey.hint")`, with `t("loader.status.restaurants", { place })`. */
export function useT(): TFn {
  return useContext(I18nContext).t;
}

/** Current locale, a setter, and text direction. */
export function useLocale(): { locale: Locale; setLocale: (locale: Locale) => void; dir: "ltr" | "rtl" } {
  const { locale, setLocale, dir } = useContext(I18nContext);
  return { locale, setLocale, dir };
}
