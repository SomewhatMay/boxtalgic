import type { SurveyAnswers } from "@/lib/types";

export type Question = {
  key: keyof SurveyAnswers;
  // Rendered as `${lead}<em>${em}</em>${tail}`: one italic Instrument Serif word for character.
  lead: string;
  em: string;
  tail: string;
  placeholder: string;
  long?: boolean;
};

export const QUESTIONS: Question[] = [
  { key: "hometown", lead: "Where are you ", em: "from", tail: "?", placeholder: "A city, a town, a street corner…" },
  {
    key: "feeling",
    lead: "What do you ",
    em: "feel",
    tail: " when you think of this place?",
    placeholder: "Warm, a little homesick, restless…",
  },
  {
    key: "foods",
    lead: "What kinds of ",
    em: "food",
    tail: " did you eat back there?",
    placeholder: "Street snacks, Sunday dinners, the thing your aunt always made…",
  },
  {
    key: "restaurants",
    lead: "Any ",
    em: "favourite",
    tail: " restaurants?",
    placeholder: "The corner place, the late-night spot…",
  },
  {
    key: "memory",
    lead: "Describe a ",
    em: "memory",
    tail: " — what do you see, hear, and smell?",
    placeholder: "Close your eyes for a second. Then tell us everything.",
    long: true,
  },
];

export const EMPTY_ANSWERS: SurveyAnswers = { hometown: "", feeling: "", foods: "", restaurants: "", memory: "" };

export const pad = (n: number) => String(n).padStart(2, "0");
