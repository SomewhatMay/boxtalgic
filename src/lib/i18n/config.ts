// Locale registry, persistence and detection. Pure TS (no React) so server and client code can share it.

export const LOCALES = ["en", "fr", "es", "ur", "zh"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_META: Record<
  Locale,
  {
    /** Short code shown in the picker. */
    short: string;
    /** Endonym, used as the button's title/aria text. */
    native: string;
    /** English name, sent to the LLM prompt via getLocaleName(). */
    english: string;
    /** BCP 47 tag written to <html lang>. */
    htmlLang: string;
    dir: "ltr" | "rtl";
  }
> = {
  en: { short: "EN", native: "English", english: "English", htmlLang: "en", dir: "ltr" },
  fr: { short: "FR", native: "Français", english: "French", htmlLang: "fr", dir: "ltr" },
  es: { short: "ES", native: "Español", english: "Spanish", htmlLang: "es", dir: "ltr" },
  ur: { short: "اردو", native: "اردو", english: "Urdu", htmlLang: "ur", dir: "rtl" },
  zh: { short: "中文", native: "简体中文", english: "Simplified Chinese", htmlLang: "zh-Hans", dir: "ltr" },
};

export const COOKIE_NAME = "boxtalgic-lang";
const ONE_YEAR_S = 60 * 60 * 24 * 365;

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** English name of a locale, e.g. "French". For LLM prompts. */
export function getLocaleName(locale: Locale): string {
  return LOCALE_META[locale].english;
}

export function dirFor(locale: Locale): "ltr" | "rtl" {
  return LOCALE_META[locale].dir;
}

/** Maps a browser language tag (navigator.language) to a supported locale; English otherwise. */
export function detectLocale(tag: string | null | undefined): Locale {
  const primary = (tag ?? "").toLowerCase().split("-")[0];
  return isLocale(primary) ? primary : DEFAULT_LOCALE;
}

/** Reads the saved choice: cookie first, then localStorage. Null on first visit or when storage is blocked. */
export function readStoredLocale(): Locale | null {
  if (typeof window === "undefined") return null;
  try {
    const match = document.cookie.match(new RegExp(`(?:^|; )${COOKIE_NAME}=([^;]*)`));
    if (match && isLocale(match[1])) return match[1];
  } catch {
    /* cookies blocked: fall through */
  }
  try {
    const stored = window.localStorage.getItem(COOKIE_NAME);
    if (isLocale(stored)) return stored;
  } catch {
    /* storage blocked: fall through */
  }
  return null;
}

/** Saves the choice to both the cookie (survives on the server side later) and localStorage (fallback). */
export function writeStoredLocale(locale: Locale): void {
  if (typeof window === "undefined") return;
  try {
    document.cookie = `${COOKIE_NAME}=${locale}; path=/; max-age=${ONE_YEAR_S}; samesite=lax`;
  } catch {
    /* ignore */
  }
  try {
    window.localStorage.setItem(COOKIE_NAME, locale);
  } catch {
    /* ignore */
  }
}

/** Locale to send with /api/design-box (not wired yet). Reads the saved choice, else the default. */
export function localeForRequest(): { locale: Locale; language: string } {
  const locale = readStoredLocale() ?? DEFAULT_LOCALE;
  return { locale, language: getLocaleName(locale) };
}
