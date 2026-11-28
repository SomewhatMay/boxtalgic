import type { PageDict } from "./types";

// UI strings for /memories. Owned by the memories page. Keys are prefixed "memories.".
// English is the source of truth and must be complete. Other locales are DRAFT — needs native review;
// a missing key falls back to English. Never put user memory content here.
export const memories = {
  en: {
    "memories.meta.title": "Memories",
  },
  fr: {},
  es: {},
  ur: {},
  zh: {},
} satisfies PageDict<"memories">;
