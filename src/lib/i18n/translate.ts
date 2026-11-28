import { DEFAULT_LOCALE, type Locale } from "./config";
import { en, type DictKey } from "./dictionaries/en";
import { es } from "./dictionaries/es";
import { fr } from "./dictionaries/fr";
import { ur } from "./dictionaries/ur";
import { zh } from "./dictionaries/zh";
import { pageString, type PageKey } from "./pages";

export type { DictKey, PageKey };
/** Any translatable key: shared dictionaries plus the per-page modules in ./pages. */
export type TKey = DictKey | PageKey;
export type TVars = Record<string, string | number>;
export type TFn = (key: TKey, vars?: TVars) => string;

const DICTIONARIES: Record<Locale, Record<DictKey, string>> = { en, fr, es, ur, zh };

/** Looks up a key in the locale, falling back to English, then fills `{name}` placeholders. */
export function translate(locale: Locale, key: TKey, vars?: TVars): string {
  const raw =
    pageString(locale, key) ?? DICTIONARIES[locale]?.[key as DictKey] ?? DICTIONARIES[DEFAULT_LOCALE][key as DictKey] ?? key;
  if (!vars) return raw;
  return raw.replace(/\{(\w+)\}/g, (match, name: string) => (name in vars ? String(vars[name]) : match));
}
