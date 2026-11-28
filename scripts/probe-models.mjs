// Which Gemini models answer on this key, and which can use Google Search grounding?
// Run: node --env-file=.env.local scripts/probe-models.mjs
import { GoogleGenAI } from "@google/genai";
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const names = [];
for await (const m of await ai.models.list()) {
  if ((m.supportedActions ?? []).includes("generateContent")) names.push(m.name.replace("models/", ""));
}
const candidates = names.filter((n) => /gemini|gemma/.test(n) && !/image|tts|audio|live|embedding|veo|imagen|robotics|computer/.test(n));
console.log("generateContent models:", candidates.join(", "), "\n");

const short = (e) => { const m = String(e?.message ?? e); const c = m.match(/"code":(\d+)/); return (c ? c[1] + " " : "") + m.replace(/.*"message":"/, "").slice(0, 90); };
async function tryIt(model, tools) {
  const s = performance.now();
  try {
    const r = await ai.models.generateContent({ model, contents: "In one sentence: what is Butt Karahi in Lahore known for?", config: tools ? { tools } : {} });
    const g = r.candidates?.[0]?.groundingMetadata;
    return `OK ${((performance.now() - s) / 1000).toFixed(1)}s${tools ? ` (sources: ${g?.groundingChunks?.length ?? 0})` : ""}`;
  } catch (e) { return "FAIL " + short(e); }
}
for (const m of candidates) {
  const [plain, search] = await Promise.all([tryIt(m), tryIt(m, [{ googleSearch: {} }])]);
  console.log(`${m.padEnd(34)} plain: ${plain.padEnd(28)} search: ${search}`);
}
