import type { Locale } from "../config";
import { about } from "./about";
import { forNewcomers } from "./for-newcomers";
import { howItWorks } from "./how-it-works";
import { memories } from "./memories";
import { ui } from "./ui";

// Per-page UI dictionaries, merged into translate(). Each page owns its own module.
const PAGES = [ui, memories, forNewcomers, howItWorks, about] as const;

export type PageKey =
  | keyof typeof ui.en
  | keyof typeof memories.en
  | keyof typeof forNewcomers.en
  | keyof typeof howItWorks.en
  | keyof typeof about.en;

/** Page string for a locale, falling back to English. Undefined if no page owns the key. */
export function pageString(locale: Locale, key: string): string | undefined {
  for (const page of PAGES) {
    const english = (page.en as Record<string, string>)[key];
    if (english === undefined) continue;
    return (page[locale] as Record<string, string | undefined>)[key] ?? english;
  }
  return undefined;
}
