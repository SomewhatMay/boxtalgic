// Probe: does Gemini (free tier) do what the design-box pipeline needs?
// Run: node --env-file=.env.local scripts/probe-gemini.mjs [test...]   tests: search maps json all
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MODEL = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";
const answers = {
  hometown: "Lahore, Pakistan",
  feeling: "Warm, loud, loved. A little homesick.",
  foods: "Nihari, halwa puri on Sundays, chai everywhere",
  restaurants: "Butt Karahi in Lakshmi Chowk, Cooco's Den",
  memory: "Walking through the Walled City at dusk, the call to prayer echoing, smell of frying pakoras and jasmine sellers, rickshaws honking.",
};
const which = process.argv.slice(2);
const want = (t) => which.length === 0 || which.includes("all") || which.includes(t);
const t0 = () => performance.now();
const secs = (s) => ((performance.now() - s) / 1000).toFixed(1) + "s";

async function run(name, fn) {
  const s = t0();
  try { await fn(); console.log(`== ${name} OK (${secs(s)})\n`); }
  catch (e) { console.log(`== ${name} FAILED (${secs(s)}): ${e?.message ?? e}\n`); }
}

let research = "";
if (want("search")) await run("search grounding", async () => {
  const r = await ai.models.generateContent({
    model: MODEL,
    contents: `You are researching for a nostalgia gift box. User answers: ${JSON.stringify(answers)}.
Research with Google Search: (1) the named restaurants: what they serve, signature dishes; (2) one iconic home-cookable dish from their food answers and its key non-perishable spices; (3) what the place in their memory smells/sounds/looks like; (4) 3-5 iconic landmarks or symbols of the area likely to appear on postage stamps. Be concise, factual, bullet points.`,
    config: { tools: [{ googleSearch: {} }] },
  });
  research = r.text ?? "";
  console.log(research.slice(0, 1500));
  const g = r.candidates?.[0]?.groundingMetadata;
  console.log("queries:", g?.webSearchQueries);
  console.log("sources:", (g?.groundingChunks ?? []).length, (g?.groundingChunks ?? []).slice(0, 3).map((c) => c.web?.title));
  console.log("tokens:", r.usageMetadata?.totalTokenCount);
});

if (want("maps")) await run("maps grounding", async () => {
  const r = await ai.models.generateContent({
    model: MODEL,
    contents: "Find Butt Karahi in Lakshmi Chowk, Lahore and 3 other well-known traditional food spots nearby. Name, what they're known for.",
    config: { tools: [{ googleMaps: {} }] },
  });
  console.log((r.text ?? "").slice(0, 800));
  const g = r.candidates?.[0]?.groundingMetadata;
  console.log("maps chunks:", (g?.groundingChunks ?? []).length, (g?.groundingChunks ?? []).slice(0, 3).map((c) => c.maps?.title));
});

if (want("json")) await run("structured JSON (no tools)", async () => {
  const r = await ai.models.generateContent({
    model: MODEL,
    contents: `Using this research, design the box. Research:\n${research || "(none, use your knowledge)"}\nAnswers: ${JSON.stringify(answers)}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "object",
        properties: {
          place: { type: "string" },
          summary: { type: "string" },
          recipe: { type: "object", properties: { title: { type: "string" }, story: { type: "string" }, ingredientsToBuy: { type: "array", items: { type: "string" } }, equipment: { type: "array", items: { type: "string" } }, steps: { type: "array", items: { type: "string" } } }, required: ["title", "story", "ingredientsToBuy", "equipment", "steps"] },
          spices: { type: "array", items: { type: "object", properties: { name: { type: "string" }, amount: { type: "string" }, why: { type: "string" } }, required: ["name", "amount", "why"] } },
          stampSubjects: { type: "array", items: { type: "string" } },
          candle: { type: "object", properties: { name: { type: "string" }, top: { type: "array", items: { type: "string" } }, heart: { type: "array", items: { type: "string" } }, base: { type: "array", items: { type: "string" } }, description: { type: "string" } }, required: ["name", "top", "heart", "base", "description"] },
        },
        required: ["place", "summary", "recipe", "spices", "stampSubjects", "candle"],
      },
    },
  });
  const box = JSON.parse(r.text);
  console.log(JSON.stringify(box, null, 2).slice(0, 2500));
});
