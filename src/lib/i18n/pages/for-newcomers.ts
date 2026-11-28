import type { PageDict } from "./types";

// UI strings for /for-newcomers. Owned by the for-newcomers page. Keys are prefixed "for-newcomers.".
// English is the source of truth and must be complete. Other locales are DRAFT — needs native review;
// a missing key falls back to English. Never put user memory content here.
export const forNewcomers = {
  en: {
    "for-newcomers.meta.title": "For Newcomers",
  },
  fr: {},
  es: {},
  ur: {},
  zh: {},
} satisfies PageDict<"for-newcomers">;
