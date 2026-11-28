import type { Box } from "./types";

// Returned by /api/design-box until the real LLM pipeline lands (or when GEMINI_API_KEY is unset).
// Lets the box reveal and checkout be built without burning quota.
export const mockBox: Box = {
  place: "Toronto, Canada",
  summary: "Late-summer evenings on Queen West, the smell of peameal bacon and lake air.",
  recipe: {
    title: "Peameal Bacon Sandwich",
    story: "The St. Lawrence Market classic you described from Saturday mornings.",
    ingredientsToBuy: ["Peameal bacon (500 g)", "Kaiser buns", "Grainy mustard"],
    equipment: ["Cast-iron pan", "Tongs"],
    steps: ["Slice the bacon 1 cm thick.", "Sear 3 min per side.", "Pile onto a toasted bun with mustard."],
  },
  spices: [
    { name: "Yellow mustard seed", amount: "30 g", why: "For a homemade grainy mustard." },
    { name: "Smoked paprika", amount: "20 g", why: "Echoes the market's smokehouse stalls." },
  ],
  stamps: [
    { kind: "landmark", title: "CN Tower", description: "The skyline you could see from everywhere." },
    { kind: "memory", title: "Queen West at dusk", description: "Streetcar bells, patio lights, warm brick." },
  ],
  candle: {
    name: "Lakeshore Evening",
    notes: { top: ["lake breeze", "citrus"], heart: ["toasted maple"], base: ["warm brick", "cedar"] },
    description: "Summer air off Lake Ontario after a hot day.",
  },
};
