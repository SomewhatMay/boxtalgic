import type { Locale } from "../config";

/** A page's dictionary: complete English, partial drafts for other locales (fallback: English). */
export type PageDict<P extends string> = {
  en: Record<`${P}.${string}`, string>;
} & Record<Exclude<Locale, "en">, Partial<Record<`${P}.${string}`, string>>>;
