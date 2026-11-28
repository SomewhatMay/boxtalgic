// "How it works" film reel content, from Figma section "How it works — Film reel" (44:95).
// The strip holds 10 frames; steps 01–04 sit on frames 1, 4, 7 and 10 (photos: public/reel/01–04.jpg).
// The WebGL reel shows only the 4 step frames, one caption each.

export type ReelFrame = {
  slotLabel: string; // shown until a photo is dropped in
  src?: string; // optional photo, e.g. "/reel/01.jpg" (3:2)
  alt?: string;
  lightLeak?: boolean;
};

export type ReelState = {
  numeral: string;
  counter: string;
  label: string;
  heading: string;
  headingItalic?: string; // second line, italic
  body: string;
  frameIndex: number | null; // strip frame centred for this state (null = leader)
};

export const REEL_FRAMES: readonly ReelFrame[] = [
  { slotLabel: "DROP PHOTO — 01 · TELL US ABOUT HOME", lightLeak: true, src: "/reel/01.jpg" },
  { slotLabel: "DROP PHOTO — IN-BETWEEN MEMORY" },
  { slotLabel: "DROP PHOTO — IN-BETWEEN MEMORY" },
  { slotLabel: "DROP PHOTO — 02 · WE BRING HOME BACK", src: "/reel/02.jpg" },
  { slotLabel: "DROP PHOTO — IN-BETWEEN MEMORY", lightLeak: true },
  { slotLabel: "DROP PHOTO — IN-BETWEEN MEMORY" },
  { slotLabel: "DROP PHOTO — 03 · FIND HOME, HERE", src: "/reel/03.jpg" },
  { slotLabel: "DROP PHOTO — IN-BETWEEN MEMORY" },
  { slotLabel: "DROP PHOTO — IN-BETWEEN MEMORY" },
  { slotLabel: "DROP PHOTO — 04 · PASS IT ON", lightLeak: true, src: "/reel/04.jpg" },
];

export const REEL_TICKS = ["01 HOME", "02 THE BOX", "03 HERE", "04 PASS IT ON"] as const;

export const REEL_STATES: readonly ReelState[] = [
  {
    numeral: "00",
    counter: "LEADER",
    label: "HOW IT WORKS · FOUR STEPS · ONE BOX",
    heading: "Two homes.",
    headingItalic: "One story.",
    body: "You left a home, but its scents, dishes and streets came with you. Answer a few gentle questions, and we’ll pack those memories into a box — and help you weave them into your life here.",
    frameIndex: null,
  },
  {
    numeral: "01",
    counter: "FRAME 01 / 10",
    label: "A — 1 · WHERE YOU COME FROM · 5 MINUTES",
    heading: "Tell us about home.",
    body: "The town you grew up in, the language at your kitchen table, the smells and dishes you miss, the festivals you count down to. Answer in any language. No right answers.",
    frameIndex: 0,
  },
  {
    numeral: "02",
    counter: "FRAME 04 / 10",
    label: "A — 2 · SCENT · TASTE · RECIPE · POSTCARD",
    heading: "We bring home back to you.",
    body: "A candle that smells like rain on your street, teas and spices from your region, a recipe from your mother’s kitchen and a postcard to send back — packed into one box.",
    frameIndex: 3,
  },
  {
    numeral: "03",
    counter: "FRAME 07 / 10",
    label: "A — 3 · HERE AND NOW",
    heading: "Find home, here.",
    body: "Discover where to find those flavours, sounds and celebrations in your new city — and start collecting new memories alongside the old ones.",
    frameIndex: 6,
  },
  {
    numeral: "04",
    counter: "FRAME 10 / 10",
    label: "A — 4 · FAMILY · FRIENDS · COMMUNITY",
    heading: "Pass it on.",
    body: "Share your stories with your children, friends and neighbours so the culture you carried doesn’t fade.",
    frameIndex: 9,
  },
];

/** Strip geometry in Figma px (component "Film / Reel strip" 46:94). */
export const STRIP = {
  width: 6640,
  height: 488,
  framesLeft: 640,
  framesTop: 64,
  frameWidth: 540,
  frameHeight: 360,
  framePitch: 564,
  tiltDeg: -1, // the strip runs ~1° uphill to the right
  leaderX: 434, // strip x that sits at viewport centre in the intro (leader) state
} as const;
