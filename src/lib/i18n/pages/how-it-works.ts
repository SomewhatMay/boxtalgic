import type { PageDict } from "./types";

// UI strings for /how-it-works. Owned by the how-it-works page. Keys are prefixed "how-it-works.".
// English is the source of truth and must be complete. Other locales are DRAFT — needs native review;
// a missing key falls back to English. Never put user memory content here.
export const howItWorks = {
  en: {
    "how-it-works.meta.title": "How It Works",
  },
  fr: {},
  es: {},
  ur: {},
  zh: {},
} satisfies PageDict<"how-it-works">;
