// Story for the "How it works" film reel on the homepage.
// Photos live in /public/how-it-works and are graded to look like one roll of film
// (see tools/grade_photos.py in the design folder). Leave `src` empty for a frame
// that still needs a photo: it renders as an unexposed frame with the caption.

export type Chapter = {
  id: 1 | 2 | 3 | 4;
  label: string; // Courier label above the heading
  heading: string;
  body: string;
};

export type ReelFrame = {
  chapter: Chapter["id"];
  src?: string;
  alt: string;
  caption: string; // printed on the film edge
  item?: { name: string; description: string }; // box contents (chapter 2)
  leak?: boolean; // warm light leak on this frame
};

export const chapters: Chapter[] = [
  {
    id: 1,
    label: "Tell us about home",
    heading: "Tell us about home.",
    body: "The street you grew up on, the smell of your kitchen, the tea after school. A few gentle questions, in any language.",
  },
  {
    id: 2,
    label: "We bring home back",
    heading: "We bring home back to you.",
    body: "We research the place you come from and pack a little of it into one box.",
  },
  {
    id: 3,
    label: "A bit of home, here",
    heading: "A bit of home, here.",
    body: "Your box arrives. Brew the tea, light the candle, cook the recipe, and make your new place feel like home.",
  },
  {
    id: 4,
    label: "Share your story",
    heading: "Share your story.",
    body: "Pin your box and the journey behind it to the community wall. Read how others carry a bit of home, and find someone who misses the same place you do.",
  },
];

export const frames: ReelFrame[] = [
  { chapter: 1, src: "/how-it-works/01-home-shelves.jpg", alt: "A lived-in living room with shelves, a radio and plants", caption: "HOME · SUNDAY MORNING", leak: true },
  { chapter: 1, src: "/how-it-works/02-school-bus.jpg", alt: "School buses seen through a window in golden light", caption: "THE WALK TO SCHOOL" },
  { chapter: 1, src: "/how-it-works/03-our-street.jpg", alt: "A tree-lined street with scooters and shops", caption: "OUR STREET" },
  {
    chapter: 2, src: "/how-it-works/04-tea.jpg", alt: "A tea set on a table by a sunny window", caption: "TEA, THE WAY MA MADE IT",
    item: { name: "Tea", description: "Loose-leaf tea from your region: the cup you grew up on." },
  },
  {
    chapter: 2, src: "/how-it-works/05-spices.jpg", alt: "Bins of dried teas and spices at a market", caption: "SPICES FROM HOME",
    item: { name: "Spices", description: "Shelf-stable spices for the dishes you miss most." },
  },
  {
    chapter: 2, src: "/how-it-works/06-scent.jpg", alt: "A lit candle on a wooden table with cinnamon and pine", caption: "THE SCENT OF THE KITCHEN", leak: true,
    item: { name: "Scent", description: "A candle blended from the smells you described." },
  },
  {
    chapter: 2, src: "/how-it-works/07-recipe.jpg", alt: "A fountain pen writing on lined paper", caption: "THE RECIPE, WRITTEN DOWN",
    item: { name: "Recipe", description: "A family-style recipe card, written out step by step." },
  },
  {
    chapter: 2, src: "/how-it-works/08-postcard.jpg", alt: "Handwritten postcards with flower stamps", caption: "A POSTCARD HOME",
    item: { name: "Postcard", description: "A postcard to send to the people you love." },
  },
  { chapter: 3, alt: "Photo to come: the box arriving", caption: "AT YOUR DOOR" },
  { chapter: 3, src: "/how-it-works/10-the-table.jpg", alt: "A warm table by a window with snow outside", caption: "FIRST WINTER · A BIT OF HOME", leak: true },
  { chapter: 4, src: "/how-it-works/11-wall-of-homes.jpg", alt: "Old postcards from different places laid together", caption: "A WALL OF HOMES", leak: true },
];
