import type { PageDict } from "./types";

// UI strings for /about. Owned by the about page. Keys are prefixed "about.".
// English is the source of truth and must be complete. Other locales are DRAFT — needs native review;
// a missing key falls back to English. Never put user memory content here.
export const about = {
  en: {
    "about.meta.title": "About",
  },
  fr: {},
  es: {},
  ur: {},
  zh: {},
} satisfies PageDict<"about">;
