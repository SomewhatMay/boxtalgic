// Story for the "How it works" reel on the homepage: 4 steps, 11 frames.
// Photos live in /public/how-it-works and are graded to look like one roll of film
// (tools/grade_photos.py in the design folder). Each step shows ONE heading + ONE line.

// English copy lives in src/lib/i18n/pages/site.ts ("site.reel.*"); render it with t(chapter.headingKey) etc.
import type { TKey } from "@/lib/i18n/translate";

export type Chapter = { id: 1 | 2 | 3 | 4; headingKey: TKey; lineKey: TKey };

export type ReelFrame = { chapter: Chapter["id"]; src: string; alt: string; leak?: boolean };

export const chapters: Chapter[] = [
  { id: 1, headingKey: "site.reel.1.heading", lineKey: "site.reel.1.line" },
  { id: 2, headingKey: "site.reel.2.heading", lineKey: "site.reel.2.line" },
  { id: 3, headingKey: "site.reel.3.heading", lineKey: "site.reel.3.line" },
  { id: 4, headingKey: "site.reel.4.heading", lineKey: "site.reel.4.line" },
];

// Shown when the reel finishes: slides in from the right.
export const closing = { headingKey: "site.reel.closing", ctaKey: "site.reel.cta", href: "/survey" } as const satisfies {
  headingKey: TKey;
  ctaKey: TKey;
  href: string;
};

// Homes around the world: 3 places per step, ending in Toronto (the new home).
// Free Unsplash photos, credits in public/how-it-works/places/CREDITS.md. The reel uses the 1500×1000
// copies in places/sm/ (about 300 KB each) so it loads fast; the 2400px originals stay alongside.
export const frames: ReelFrame[] = [
  { chapter: 1, src: "/how-it-works/places/sm/01-chefchaouen.jpg", alt: "Blue painted steps lined with flower pots in Chefchaouen, Morocco" },
  { chapter: 1, src: "/how-it-works/places/sm/02-hoi-an.jpg", alt: "Cyclists on a lantern-lit street in Hội An, Vietnam" },
  { chapter: 1, src: "/how-it-works/places/sm/03-guanajuato.jpg", alt: "Colourful houses on the hills of Guanajuato, Mexico" },
  { chapter: 2, src: "/how-it-works/places/sm/04-marrakech.jpg", alt: "A busy souk with paintings and lanterns in Marrakech, Morocco" },
  { chapter: 2, src: "/how-it-works/places/sm/05-jaipur.jpg", alt: "Decorated horses passing the Hawa Mahal in Jaipur, India" },
  { chapter: 2, src: "/how-it-works/places/sm/06-seoul.jpg", alt: "A crowded covered market street in Seoul, South Korea" },
  { chapter: 3, src: "/how-it-works/places/sm/07-lagos.jpg", alt: "Yellow buses and market stalls from above in Lagos, Nigeria" },
  { chapter: 3, src: "/how-it-works/places/sm/08-havana.jpg", alt: "A colourful street with a Cuban flag in Havana, Cuba" },
  { chapter: 3, src: "/how-it-works/places/sm/09-rainbow-mountain.jpg", alt: "The striped slopes of Rainbow Mountain near Cusco, Peru" },
  { chapter: 4, src: "/how-it-works/places/sm/10-lisbon.jpg", alt: "A yellow tram on a cobbled street in Lisbon, Portugal" },
  { chapter: 4, src: "/how-it-works/places/sm/11-hong-kong.jpg", alt: "Neon signs over a rainy street in Hong Kong" },
  { chapter: 4, src: "/how-it-works/places/sm/12-toronto.jpg", alt: "Colourful shopfronts in Kensington Market, Toronto, Canada" },
];
