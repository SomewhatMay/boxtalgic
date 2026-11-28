import { DEFAULT_LOCALE, type Locale } from "./config";
import { en, type DictKey } from "./dictionaries/en";
import { es } from "./dictionaries/es";
import { fr } from "./dictionaries/fr";
import { ur } from "./dictionaries/ur";
import { zh } from "./dictionaries/zh";

export type { DictKey };
export type TVars = Record<string, string | number>;
export type TFn = (key: DictKey, vars?: TVars) => string;

const DICTIONARIES: Record<Locale, Record<DictKey, string>> = { en, fr, es, ur, zh };

/** Looks up a key in the locale, falling back to English, then fills `{name}` placeholders. */
export function translate(locale: Locale, key: DictKey, vars?: TVars): string {
  const raw = DICTIONARIES[locale]?.[key] ?? DICTIONARIES[DEFAULT_LOCALE][key];
  if (!vars) return raw;
  return raw.replace(/\{(\w+)\}/g, (match, name: string) => (name in vars ? String(vars[name]) : match));
}
