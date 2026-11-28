// Does function calling work on free models? Fake tool results; count rounds.
// Run: node --env-file=.env.local scripts/probe-tools.mjs [model]
import { GoogleGenAI } from "@google/genai";
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const model = process.argv[2] ?? "gemini-3.5-flash-lite";

const tools = [{ functionDeclarations: [
  { name: "web_search", description: "Search the web. Returns top result snippets.", parameters: { type: "object", properties: { query: { type: "string" } }, required: ["query"] } },
  { name: "find_places", description: "Find real places (restaurants, markets, landmarks) in an area via OpenStreetMap.", parameters: { type: "object", properties: { what: { type: "string" }, area: { type: "string" } }, required: ["what", "area"] } },
  { name: "submit_box", description: "Submit the final box design. Call exactly once when research is done.", parameters: { type: "object", properties: { recipeTitle: { type: "string" }, spices: { type: "array", items: { type: "string" } }, stampSubjects: { type: "array", items: { type: "string" } }, candleName: { type: "string" } }, required: ["recipeTitle", "spices", "stampSubjects", "candleName"] } },
] }];
const fake = (name, args) => name === "web_search"
  ? { results: [`Snippet about ${args.query}: famous for mutton karahi cooked in desi ghee, black pepper, green chilies, tomatoes.`] }
  : { places: [`${args.what} #1 near ${args.area}`, `${args.what} #2 near ${args.area}`] };

const contents = [{ role: "user", parts: [{ text: `Design a nostalgia box for someone from Lahore who misses Butt Karahi in Lakshmi Chowk and walks in the Walled City at dusk. Use tools to research (at most 4 tool calls), then call submit_box.` }] }];
const s = performance.now();
for (let round = 1; round <= 6; round++) {
  const r = await ai.models.generateContent({ model, contents, config: { tools } });
  const calls = r.functionCalls ?? [];
  console.log(`round ${round} (${((performance.now() - s) / 1000).toFixed(1)}s):`, calls.map((c) => `${c.name}(${JSON.stringify(c.args)})`).join("  ") || `text: ${r.text?.slice(0, 120)}`);
  if (!calls.length) break;
  const done = calls.find((c) => c.name === "submit_box");
  if (done) { console.log("SUBMITTED:", JSON.stringify(done.args)); break; }
  contents.push(r.candidates[0].content);
  contents.push({ role: "user", parts: calls.map((c) => ({ functionResponse: { name: c.name, id: c.id, response: fake(c.name, c.args) } })) });
}
