// Shared contract between the survey, the /api/design-box route, and the box reveal.
// Change it in one PR and tell the team; everything else codes against it.

export type SurveyAnswers = {
  hometown: string; // Where are you from?
  feeling: string; // What do you feel when you think of this place?
  foods: string; // What kinds of food did you eat back there?
  restaurants: string; // Any favourite restaurants?
  memory: string; // A memory: what you see, hear, smell
};

export type Recipe = {
  title: string;
  story: string; // why this dish, tied to their answers
  ingredientsToBuy: string[]; // fresh items they buy themselves (shared before delivery)
  equipment: string[];
  steps: string[];
};

export type Spice = { name: string; amount: string; why: string };

// Always a real postage stamp (scan from Wikimedia Commons), from the user's country/area.
export type Stamp = {
  title: string; // e.g. "CN Tower, 1976"
  description: string; // why it was chosen, tied to their memory
  imageUrl?: string; // Commons thumbnail URL; UI must render a placeholder if missing
  sourceUrl?: string; // Commons file page (attribution)
};

export type Candle = {
  name: string;
  notes: { top: string[]; heart: string[]; base: string[] };
  description: string; // what it is meant to evoke
};

export type RecipeOption = { recipe: Recipe; spices: Spice[] }; // spices belong to their recipe

export type Box = {
  place: string; // normalised, e.g. "Toronto, Canada"
  summary: string;
  recipe: Recipe; // currently selected
  spices: Spice[]; // spices of the selected recipe
  stamps: Stamp[];
  candle: Candle; // currently selected
  recipeOptions?: RecipeOption[]; // AI, best first; [0] is the default
  candleOptions?: Candle[]; // AI, best first; [0] is the default
  sources?: { title: string; url: string }[]; // grounding citations from research
};
