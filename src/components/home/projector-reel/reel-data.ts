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
