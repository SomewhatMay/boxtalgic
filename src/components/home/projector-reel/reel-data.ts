// Story for the "How it works" reel on the homepage: 4 steps, 11 frames.
// Photos live in /public/how-it-works and are graded to look like one roll of film
// (tools/grade_photos.py in the design folder). Each step shows ONE heading + ONE line.

export type Chapter = { id: 1 | 2 | 3 | 4; heading: string; line: string };

export type ReelFrame = { chapter: Chapter["id"]; src: string; alt: string; leak?: boolean };

export const chapters: Chapter[] = [
  { id: 1, heading: "Tell us about home.", line: "A few questions about your home, in any language." },
  { id: 2, heading: "We pack a box of home.", line: "Tea, spices, a family recipe, a candle and a postcard. Nostalgia, in a box." },
  { id: 3, heading: "A bit of home, here.", line: "Your box arrives. Make your new place feel like home." },
  { id: 4, heading: "Share your story.", line: "Pin your box to the community wall and meet others who carry home with them." },
];

// Shown when the reel finishes: slides in from the right.
export const closing = { heading: "Curate your box.", cta: "Begin ▸", href: "/survey" };

export const frames: ReelFrame[] = [
  { chapter: 1, src: "/how-it-works/01-home-shelves.jpg", alt: "A lived-in living room with shelves, a radio and plants", leak: true },
  { chapter: 1, src: "/how-it-works/02-school-bus.jpg", alt: "School buses seen through a window in golden light" },
  { chapter: 1, src: "/how-it-works/03-our-street.jpg", alt: "A tree-lined street with scooters and shops" },
  { chapter: 2, src: "/how-it-works/04-tea.jpg", alt: "A tea set by a sunny window" },
  { chapter: 2, src: "/how-it-works/05-spices.jpg", alt: "Bins of dried teas and spices" },
  { chapter: 2, src: "/how-it-works/06-scent.jpg", alt: "A lit candle on a wooden table", leak: true },
  { chapter: 2, src: "/how-it-works/07-recipe.jpg", alt: "A fountain pen writing on lined paper" },
  { chapter: 2, src: "/how-it-works/08-postcard.jpg", alt: "Handwritten postcards with flower stamps" },
  { chapter: 3, src: "/how-it-works/09-box-arrives.jpg", alt: "Hands untying the string on a cardboard box" },
  { chapter: 3, src: "/how-it-works/10-the-table.jpg", alt: "A warm table by a window with snow outside", leak: true },
  { chapter: 4, src: "/how-it-works/11-wall-of-homes.jpg", alt: "Old postcards from different places laid together" },
];
