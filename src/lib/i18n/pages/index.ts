import type { Locale } from "../config";
import { howItWorks } from "./how-it-works";
import { ui } from "./ui";

// Per-page UI dictionaries, merged into translate(). Each page owns its own module.
const PAGES = [ui, howItWorks] as const;

export type PageKey = keyof typeof ui.en | keyof typeof howItWorks.en;

/** Page string for a locale, falling back to English. Undefined if no page owns the key. */
export function pageString(locale: Locale, key: string): string | undefined {
  for (const page of PAGES) {
    const english = (page.en as Record<string, string>)[key];
    if (english === undefined) continue;
    return (page[locale] as Record<string, string | undefined>)[key] ?? english;
  }
  return undefined;
}
