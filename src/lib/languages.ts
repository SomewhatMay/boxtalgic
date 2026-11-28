import { LOCALES, LOCALE_META, type Locale } from "@/lib/i18n/config";

// Languages offered in the language pop-up: every locale the site has translations for.
// Native name first, English in brackets. No flags (languages are not countries).
// To offer another language (e.g. Tamil, Arabic, Punjabi), add it to lib/i18n/config.ts + a dictionary first.

const LABEL: Record<Locale, string> = {
  en: "English",
  fr: "Français (French)",
  es: "Español (Spanish)",
  ur: "اردو (Urdu)",
  zh: "中文 简体 (Chinese, Simplified)",
};

export type LanguageOption = { code: Locale; label: string; lang: string; dir: "ltr" | "rtl" };

export const LANGUAGE_OPTIONS: readonly LanguageOption[] = LOCALES.map((code) => ({
  code,
  label: LABEL[code],
  lang: LOCALE_META[code].htmlLang,
  dir: LOCALE_META[code].dir,
}));

/**
 * "What language do you speak?" in each non-English site language, shown under the English heading
 * so people who don't read English understand. DRAFT — needs native speaker review.
 */
export const LANGUAGE_QUESTION: readonly { lang: string; dir: "ltr" | "rtl"; text: string }[] = [
  { lang: "fr", dir: "ltr", text: "Quelle langue parlez-vous ?" },
  { lang: "es", dir: "ltr", text: "¿Qué idioma hablas?" },
  { lang: "ur", dir: "rtl", text: "آپ کون سی زبان بولتے ہیں؟" },
  { lang: "zh-Hans", dir: "ltr", text: "您说什么语言？" },
];
