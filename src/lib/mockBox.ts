import type { Box, Candle, RecipeOption } from "./types";

// Returned by /api/design-box with ?mock=1 or when GEMINI_API_KEY is unset.
// Lets the box reveal and checkout be built without burning quota.

const recipeOptions: RecipeOption[] = [
  {
    recipe: {
      title: "Peameal Bacon Sandwich",
      story: "The St. Lawrence Market classic you described from Saturday mornings.",
      ingredientsToBuy: ["Peameal bacon (500 g)", "Kaiser buns (4)", "Butter (30 g)"],
      equipment: ["Cast-iron pan", "Tongs", "Small bowl"],
      steps: [
        "Grind the mustard seed coarsely and stir with a splash of vinegar and water; rest 10 min.",
        "Slice the bacon 1 cm thick and dust lightly with smoked paprika.",
        "Sear 3 min per side in a hot pan.",
        "Pile onto a buttered, toasted bun with the fresh mustard.",
      ],
    },
    spices: [
      { name: "Yellow mustard seed", amount: "30 g", why: "For a homemade grainy mustard, like the market stall's." },
      { name: "Smoked paprika", amount: "20 g", why: "Echoes the smokehouse stalls." },
      { name: "Cracked black pepper", amount: "15 g", why: "The final hit on top of the bacon." },
    ],
  },
  {
    recipe: {
      title: "Weekend Poutine",
      story: "Crisp fries, squeaky curds and a peppery gravy, eaten on a bench by the lake.",
      ingredientsToBuy: ["Russet potatoes (1 kg)", "Fresh cheese curds (300 g)", "Beef stock (500 ml)", "Butter (40 g)"],
      equipment: ["Heavy pot", "Slotted spoon", "Saucepan", "Whisk"],
      steps: [
        "Cut the potatoes into thick fries, soak 30 min and pat dry.",
        "Fry twice: 6 min at 160 °C, then 3 min at 190 °C.",
        "Make a roux with the butter and flour, whisk in stock, onion powder, pepper and thyme; simmer 5 min.",
        "Top the hot fries with curds and pour over the gravy.",
      ],
    },
    spices: [
      { name: "Onion powder", amount: "20 g", why: "Gives the gravy its diner depth." },
      { name: "Black peppercorns", amount: "20 g", why: "Grind fresh into the gravy." },
      { name: "Dried thyme", amount: "10 g", why: "A herby note in the gravy." },
    ],
  },
  {
    recipe: {
      title: "Spadina Char Siu Buns",
      story: "The dim sum carts on Spadina, steamed buns still too hot to hold.",
      ingredientsToBuy: ["Pork shoulder (500 g)", "Spring onions (1 bunch)", "Fresh ginger (thumb)"],
      equipment: ["Steamer basket", "Mixing bowl", "Baking tray"],
      steps: [
        "Marinate the pork overnight with five-spice, white pepper, soy and honey.",
        "Roast at 200 °C for 35 min, basting twice; dice small.",
        "Make a simple yeasted dough, fill with the pork and pleat closed.",
        "Steam 12 min over high heat.",
      ],
    },
    spices: [
      { name: "Chinese five-spice", amount: "20 g", why: "The warm, sweet base of char siu." },
      { name: "White pepper", amount: "15 g", why: "Gentle heat, true to Cantonese cooking." },
      { name: "Star anise", amount: "4 pods", why: "Infuse the glaze as it reduces." },
    ],
  },
];

const candleOptions: Candle[] = [
  {
    name: "Lakeshore Evening",
    notes: { top: ["lake breeze", "citrus"], heart: ["toasted maple"], base: ["warm brick", "cedar"] },
    description: "Summer air off Lake Ontario after a hot day.",
  },
  {
    name: "Island Ferry",
    notes: { top: ["lake spray", "diesel haze"], heart: ["sun-warmed rope", "willow"], base: ["driftwood", "white musk"] },
    description: "The ferry deck to the Islands, the CN Tower behind you.",
  },
  {
    name: "Saturday Market",
    notes: { top: ["fresh bread", "mustard seed"], heart: ["smoked bacon", "coffee"], base: ["old brick", "maple"] },
    description: "St. Lawrence Market at nine on a Saturday.",
  },
];

export const mockBox: Box = {
  place: "Toronto, Canada",
  summary: "Late-summer evenings on Queen West, the smell of peameal bacon and lake air.",
  recipe: recipeOptions[0].recipe,
  spices: recipeOptions[0].spices,
  stamps: [
    {
      title: "CN Tower (Romania issue)",
      description: "The skyline you could see from everywhere.",
      imageUrl: "https://upload.wikimedia.org/wikipedia/commons/7/7c/Stamp_from_Romania_-_CN_Tower.jpg",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Stamp_from_Romania_-_CN_Tower.jpg",
    },
    {
      title: "Emily Carr, 1971",
      description: "Canadian painter of forests and coastlines, like the walks you described.",
      imageUrl: "https://upload.wikimedia.org/wikipedia/commons/b/ba/Emily_Carr_Canada_stamp_1971.jpg",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Emily_Carr_Canada_stamp_1971.jpg",
    },
  ],
  candle: candleOptions[0],
  recipeOptions,
  candleOptions,
};
