// Sample archive for the Memories + Memory Detail pages (Figma 40:52, 40:168).
// Titles, captions, bodies and transcripts are USER MEMORY CONTENT: never translate them.
// Image alt text is UI copy: pages translate it via the "memories.alt.<imageKey>" keys (English given here).

export type MemoryCategory = "food" | "music" | "scent" | "place" | "festival" | "language";
export type MemorySide = "there" | "here"; // THERE (HOME) · HERE (CANADA)
export type MemoryImageKey = "food" | "music" | "place" | "scent" | "festival";

export type Memory = {
  id: string;
  category: MemoryCategory;
  side: MemorySide;
  title: string;
  caption: string; // place / age / year line, e.g. "KITCHEN, JAFFNA, 1983"
  body: string; // in the user's own words
  image: string; // path from "/"
  imageKey: MemoryImageKey;
  alt: string; // English; translated via memories.alt.<imageKey>
  findItHere: string; // where to find it in Toronto
  audioSrc?: string; // voice note (none recorded yet)
  transcript?: string; // always present when there is audio
};

export const MEMORY_CATEGORIES: readonly MemoryCategory[] = ["food", "music", "scent", "place", "festival", "language"];

const IMAGES: Record<MemoryImageKey, { image: string; alt: string }> = {
  food: { image: "/memories/food.jpg", alt: "A man selling colourful spices at an outdoor market." },
  music: { image: "/memories/music.jpg", alt: "A vintage wooden radio." },
  place: { image: "/memories/place.jpg", alt: "A small village among rolling green hills." },
  scent: { image: "/memories/scent.jpg", alt: "Palm trees along a quiet seashore." },
  festival: { image: "/memories/festival.jpg", alt: "A person riding a buffalo through bright green fields." },
};

/** "On This Day" feature (Figma: Deepavali). */
export const ON_THIS_DAY = { image: IMAGES.festival.image, imageKey: "festival" as const, alt: IMAGES.festival.alt };

type Seed = Omit<Memory, "image" | "alt" | "imageKey"> & { imageKey?: MemoryImageKey };

const ROTATION: MemoryImageKey[] = ["food", "music", "place", "scent", "festival"];

const SEEDS: Seed[] = [
  { id: "string-hoppers", category: "food", side: "there", imageKey: "food", title: "Amma's string hoppers", caption: "KITCHEN, JAFFNA, 1983",
    body: "Every Sunday the kitchen filled with steam before anyone else was awake. Amma pressed the dough through the mould by hand, and we ate them warm with coconut sambol.",
    findItHere: "Hopper Hut, Scarborough" },
  { id: "bus-song", category: "music", side: "there", imageKey: "music", title: "The song on the bus to school", caption: "AGE 14",
    body: "The driver played the same film song every morning. By the third stop the whole bus was singing, even the ones who pretended not to know the words.",
    findItHere: "Tamil radio on CMR 101.3 FM", audioSrc: undefined,
    transcript: "It was always the same song. I can still hear the crackle of the speaker above the driver." },
  { id: "temple-road", category: "place", side: "there", imageKey: "place", title: "The temple road at dusk", caption: "NALLUR, 1990",
    body: "Bicycles, bells and the smell of camphor. We walked home slowly so we could see the lamps come on one by one.",
    findItHere: "Richmond Hill Hindu Temple" },
  { id: "red-earth-rain", category: "scent", side: "there", imageKey: "scent", title: "Rain on red earth", caption: "COURTYARD, 1987",
    body: "The first rain after the dry months. The ground smelled like something waking up, and we ran out barefoot before anyone could stop us.",
    findItHere: "Petrichor candle, Kensington Market" },
  { id: "deepavali-lamps", category: "festival", side: "there", imageKey: "festival", title: "Oil lamps on the doorstep", caption: "DEEPAVALI, 1985",
    body: "We lined every step with clay lamps and fought over who got to light the last one.",
    findItHere: "Deepavali at Nathan Phillips Square" },
  { id: "grandmother-words", category: "language", side: "there", title: "Words only Appamma used", caption: "VERANDA, 1980s",
    body: "She had a word for the hour after lunch when no one should be disturbed. I have never found it in a dictionary.",
    findItHere: "Tamil classes, Toronto Public Library" },
  { id: "first-snow", category: "place", side: "here", title: "First snow on Danforth", caption: "TORONTO, 2004",
    body: "I stood under a streetlight and watched it fall for twenty minutes. A stranger asked if I was all right. I was more than all right.",
    findItHere: "Danforth Avenue, December" },
  { id: "corner-store-mangoes", category: "food", side: "here", title: "Mangoes at the corner store", caption: "SCARBOROUGH, 2006",
    body: "Alphonso mangoes in a cardboard box, two dollars each. I bought six and ate one on the bus home.",
    findItHere: "Lawrence Avenue East grocers" },
  { id: "kolam-morning", category: "festival", side: "there", title: "Kolam before sunrise", caption: "THAI PONGAL, 1984",
    body: "My sister drew the rice-flour patterns while I held the lamp. The ants ate them by noon, which was the point.",
    findItHere: "Thai Pongal at Scarborough Civic Centre" },
  { id: "jasmine-hair", category: "scent", side: "there", title: "Jasmine in her hair", caption: "WEDDING, 1979",
    body: "My mother wore a string of jasmine to every wedding. The smell stayed in the car for days.",
    findItHere: "Flower stalls, Gerrard India Bazaar" },
  { id: "radio-cricket", category: "music", side: "there", title: "Cricket on the radio", caption: "AGE 10",
    body: "My father turned the volume up for every wicket and down for every advertisement.",
    findItHere: "Cricket at Sunnybrook Park" },
  { id: "pittu-bamboo", category: "food", side: "there", title: "Pittu in the bamboo", caption: "KITCHEN, 1986",
    body: "Steam came out of the bamboo in a long white line. You knew breakfast was ready by the sound.",
    findItHere: "Sri Lankan cafés, Markham Road" },
  { id: "school-anthem", category: "language", side: "there", title: "The school prayer", caption: "AGE 8",
    body: "We sang it every morning without knowing half the words. I still remember the tune better than my phone number.",
    findItHere: "Tamil heritage choir, Scarborough" },
  { id: "ferry-island", category: "place", side: "here", title: "The ferry to the island", caption: "TORONTO, 2010",
    body: "The city looked small from the water. For the first time it felt like a place I could hold.",
    findItHere: "Toronto Island ferry" },
  { id: "curry-leaves", category: "scent", side: "here", title: "Curry leaves in a plastic bag", caption: "SCARBOROUGH, 2005",
    body: "I opened the bag on the bus and the whole row turned around. Two aunties smiled at me.",
    findItHere: "Ambal Trading, Scarborough" },
  { id: "temple-drums", category: "music", side: "there", title: "Drums at the temple car festival", caption: "NALLUR, 1988",
    body: "The drums were so loud you felt them in your teeth. We followed the chariot until our feet were black.",
    findItHere: "Ther festival, Richmond Hill" },
  { id: "new-year-oil-bath", category: "festival", side: "there", title: "New Year oil bath", caption: "APRIL, 1982",
    body: "Sesame oil on our heads, warm water, new clothes laid out on the bed. The whole house smelled of it.",
    findItHere: "Tamil New Year, Malvern" },
  { id: "first-letter-home", category: "language", side: "here", title: "My first letter home", caption: "TORONTO, 2003",
    body: "I wrote it in Tamil and English because I could not decide which one I was any more.",
    findItHere: "Canada Post, Kennedy Road" },
  { id: "kothu-sound", category: "food", side: "here", title: "The sound of kothu roti", caption: "MARKHAM, 2012",
    body: "I heard the clang of the blades from the parking lot and nearly cried. It sounded exactly like home.",
    findItHere: "Kothu shops, Markham Road" },
  { id: "sea-at-point-pedro", category: "place", side: "there", title: "The sea at Point Pedro", caption: "1989",
    body: "Flat, warm and silver. My uncle said you could see India on a clear day. We never could.",
    findItHere: "Bluffer's Park, Scarborough" },
  { id: "sandalwood", category: "scent", side: "there", title: "Sandalwood on my forehead", caption: "TEMPLE, 1985",
    body: "The priest pressed it on with his thumb. It was cool for a second and then smelled all day.",
    findItHere: "Sandalwood paste, Gerrard India Bazaar" },
  { id: "dance-class", category: "music", side: "here", title: "My daughter's first dance class", caption: "TORONTO, 2015",
    body: "She stamped her feet to the same rhythm I learned. I sat at the back and did not tell anyone why I was smiling.",
    findItHere: "Bharatanatyam schools, Scarborough" },
  { id: "pongal-in-the-snow", category: "festival", side: "here", title: "Pongal in the snow", caption: "SCARBOROUGH, 2014",
    body: "We boiled the milk on the balcony in January. It overflowed, which is lucky, and froze, which was new.",
    findItHere: "Thai Pongal, Scarborough Town Centre" },
  { id: "teaching-words", category: "language", side: "here", title: "Teaching her the word for rain", caption: "TORONTO, 2016",
    body: "Mazhai. She said it back to me and then went outside to find some.",
    findItHere: "Tamil storytime, Toronto Public Library" },
];

export const MEMORIES: readonly Memory[] = SEEDS.map((seed, i) => {
  const imageKey = seed.imageKey ?? ROTATION[i % ROTATION.length];
  return { ...seed, imageKey, image: IMAGES[imageKey].image, alt: IMAGES[imageKey].alt };
});

export function getMemory(id: string): Memory | undefined {
  return MEMORIES.find((m) => m.id === id);
}

/** Memories matching the active side + category ("all" = every category). Keeps archive order. */
export function filterMemories(side: MemorySide, category: MemoryCategory | "all"): Memory[] {
  return MEMORIES.filter((m) => m.side === side && (category === "all" || m.category === category));
}
