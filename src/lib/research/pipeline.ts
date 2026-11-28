import { ApiError, FunctionCallingConfigMode, type Content, type Tool, type FunctionCall, type GenerateContentResponse } from "@google/genai";
import { getGemini, MODEL, MODEL_CHAIN } from "@/lib/gemini";
import { DEFAULT_LOCALE, getLocaleName, type Locale } from "@/lib/i18n/config";
import type { Box, Candle, RecipeOption, Spice, Stamp, SurveyAnswers } from "@/lib/types";
import { findPlaces } from "./places";
import { searchStamps, type StampCandidate } from "./stamps";
import { webSearch, type SearchResult } from "./webSearch";

const MAX_ROUNDS = 8;
const RESEARCH_BUDGET_MS = 28_000; // after this, force submit_box
const HARD_DEADLINE_MS = 44_000; // whole pipeline must finish before this
const TOOL_TIMEOUT_MS = 8_000;

const str = { type: "string" } as const;
const strArr = { type: "array", items: str } as const;

const TOOLS = [
  {
    functionDeclarations: [
      {
        name: "web_search",
        description:
          "Search the web (falls back to Wikipedia). Returns up to 5 results with title, url, snippet. Use short, specific queries.",
        parameters: { type: "object", properties: { query: str }, required: ["query"] },
      },
      {
        name: "find_places",
        description:
          "Find real places (restaurants, markets, landmarks, parks) in an area via OpenStreetMap. Returns name, type, cuisine, address.",
        parameters: {
          type: "object",
          properties: { what: { ...str, description: "e.g. a restaurant name or 'karahi restaurant'" }, area: { ...str, description: "City, Country" } },
          required: ["what", "area"],
        },
      },
      {
        name: "search_stamps",
        description:
          "Search Wikimedia Commons for real postage-stamp scans from a country, optionally about a subject. Matching is literal on file titles, so use ONE broad word (city name, 'mosque', 'lake', 'tower', 'mountains', 'train') rather than a full landmark name. Returns candidates with an id. Only these ids can be used as stamps.",
        parameters: {
          type: "object",
          properties: {
            country: { ...str, description: "Country name in English, e.g. Pakistan" },
            subject: { ...str, description: "One broad word, e.g. Lahore or mosque" },
          },
          required: ["country"],
        },
      },
      {
        name: "submit_box",
        description: "Submit the final nostalgia box. Call exactly once when research is done.",
        parameters: {
          type: "object",
          properties: {
            place: { ...str, description: "Normalised 'City, Country'" },
            summary: { ...str, description: "1-2 sentences" },
            recipeOptions: {
              type: "array",
              description: "Exactly 3 DIFFERENT dishes, best match first. Each has its own spices.",
              items: {
                type: "object",
                properties: {
                  title: str,
                  story: { ...str, description: "One sentence: why this dish, tied to their answers" },
                  ingredientsToBuy: { ...strArr, description: "FRESH items only (meat, veg, dairy, bread) with quantities" },
                  equipment: strArr,
                  steps: { ...strArr, description: "4-6 concise steps" },
                  spices: {
                    type: "array",
                    description: "3-5 NON-PERISHABLE dry spices/seasonings we ship for THIS dish",
                    items: {
                      type: "object",
                      properties: { name: str, amount: { ...str, description: "e.g. 20 g" }, why: str },
                      required: ["name", "amount", "why"],
                    },
                  },
                },
                required: ["title", "story", "ingredientsToBuy", "equipment", "steps", "spices"],
              },
            },
            stamps: {
              type: "array",
              description: "1-3 stamps chosen from search_stamps candidates",
              items: {
                type: "object",
                properties: {
                  candidateId: { ...str, description: "id returned by search_stamps, e.g. s3" },
                  title: { ...str, description: "Short display title, e.g. 'Badshahi Mosque, 1984'" },
                  description: { ...str, description: "Why chosen, tied to their memory" },
                },
                required: ["candidateId", "title", "description"],
              },
            },
            candleOptions: {
              type: "array",
              description: "Exactly 3 DIFFERENT candle scents, best match first",
              items: {
                type: "object",
                properties: {
                  name: str,
                  notes: {
                    type: "object",
                    properties: { top: strArr, heart: strArr, base: strArr },
                    required: ["top", "heart", "base"],
                  },
                  description: { ...str, description: "One sentence: what it evokes" },
                },
                required: ["name", "notes", "description"],
              },
            },
            sourceUrls: { ...strArr, description: "URLs from web_search results you actually used" },
          },
          required: ["place", "summary", "recipeOptions", "stamps", "candleOptions", "sourceUrls"],
        },
      },
    ],
  },
] as unknown as Tool[]; // lowercase JSON-schema types work with the API (see scripts/probe-tools.mjs)

function languageRule(locale: Locale) {
  if (locale === DEFAULT_LOCALE) return "Write warmly and specifically, in English.";
  const lang = getLocaleName(locale);
  return `Write warmly and specifically. LANGUAGE: write every user-facing string in submit_box in ${lang}: summary; each recipe's title, story, ingredientsToBuy, equipment and steps; each spice's name, amount and why; each stamp's title and description; each candle's name, notes (top/heart/base) and description. Their answers may be in ${lang}; read them as they are. Write ALL tool arguments in English, translating their words first but keeping proper names such as restaurant names as written (web_search query, find_places what/area, search_stamps country/subject; e.g. cathedral, not cathédrale), because English searches find far more, and keep place as "City, Country" in English.`;
}

function prompt(a: SurveyAnswers, locale: Locale) {
  return `You design a "nostalgia box" for someone who moved away from home. We ship: 3-5 non-perishable spices for an iconic dish, 1-3 real vintage postage stamps from their home country, and a scented candle. The user can swap the dish and the candle, so you propose 3 of each, best first. They buy the fresh ingredients themselves.

Their answers:
- Hometown: ${a.hometown}
- What they feel about it: ${a.feeling}
- Foods they ate: ${a.foods}
- Favourite restaurants: ${a.restaurants}
- A memory (see/hear/smell): ${a.memory}

Research with the tools (be quick; call several tools in parallel in one turn when you can, about 4-8 calls total):
1. The named restaurants: what they are known for (signature dishes, menus). Use find_places and/or web_search.
2. The memory scene: the smells, sounds and sights of that place.
3. Pick 3 different iconic dishes that can be cooked at home and fit their foods/restaurants (the best match first); know each one's typical spices.
4. Stamps: search_stamps(country, subject) with the city name as one subject and 1-2 broad words from their memory (e.g. 'mosque', 'lake'). Prefer candidates that clearly relate to the place or memory.
Then call submit_box. Rules: ingredientsToBuy = fresh/perishable items only (meat, fish, vegetables, herbs, dairy, eggs, bread; assume they already have flour, sugar, oil, salt); recipeOptions = exactly 3 distinct dishes, best first, each with its own 3-5 non-perishable spices and 4-6 concise steps; stamps MUST use candidateId values returned by search_stamps (1-3); candleOptions = exactly 3 distinct scents, best first, whose notes (top/heart/base) evoke the memory; summary 1-2 sentences; place = "City, Country"; sourceUrls = urls of web_search results you used. ${languageRule(locale)}`;
}

type Ctx = {
  stamps: Map<string, StampCandidate>; // id -> candidate
  stampByUrl: Map<string, StampCandidate>;
  sources: Map<string, SearchResult>; // url -> result
  searchOrder: SearchResult[]; // first hit of each search, fallback sources
};

function withTimeout<T>(p: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
    p.then(
      (v) => (clearTimeout(t), resolve(v)),
      (e) => (clearTimeout(t), reject(e)),
    );
  });
}

async function runTool(ctx: Ctx, call: FunctionCall): Promise<Record<string, unknown>> {
  const args = (call.args ?? {}) as Record<string, string>;
  switch (call.name) {
    case "web_search": {
      const { provider, results } = await webSearch(String(args.query ?? ""));
      for (const r of results) ctx.sources.set(r.url, r);
      if (results[0]) ctx.searchOrder.push(results[0]);
      return { provider, results };
    }
    case "find_places":
      return await findPlaces(String(args.what ?? ""), String(args.area ?? ""));
    case "search_stamps": {
      const { usedFallback, results } = await searchStamps(String(args.country ?? ""), args.subject || undefined);
      const out = results.map((r) => {
        const existing = ctx.stampByUrl.get(r.imageUrl);
        if (existing) return existing;
        const c: StampCandidate = { id: `s${ctx.stamps.size + 1}`, ...r };
        ctx.stamps.set(c.id, c);
        ctx.stampByUrl.set(c.imageUrl, c);
        return c;
      });
      return {
        note: usedFallback ? "No hits for that subject; these are country-only results." : undefined,
        candidates: out.map((c) => ({ id: c.id, title: c.title })),
      };
    }
    default:
      return { error: `Unknown tool ${call.name}` };
  }
}

const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const s = (v: unknown, d = "") => (typeof v === "string" ? v.trim() : d);
const strs = (v: unknown) => arr(v).map((x) => s(x)).filter(Boolean);

function countryOf(place: string, hometown: string) {
  const parts = (place || hometown).split(",").map((p) => p.trim()).filter(Boolean);
  return parts[parts.length - 1] ?? hometown;
}

type Obj = Record<string, unknown>;

const toSpices = (v: unknown): Spice[] =>
  (arr(v) as Obj[])
    .map((x) => ({ name: s(x?.name), amount: s(x?.amount, "20 g") || "20 g", why: s(x?.why) }))
    .filter((x) => x.name)
    .slice(0, 5);

function toRecipeOption(r: Obj, spicesFallback?: unknown): RecipeOption {
  return {
    recipe: {
      title: s(r?.title),
      story: s(r?.story),
      ingredientsToBuy: strs(r?.ingredientsToBuy),
      equipment: strs(r?.equipment),
      steps: strs(r?.steps),
    },
    spices: toSpices(r?.spices ?? spicesFallback),
  };
}

function toCandle(c: Obj): Candle {
  const notes = (c?.notes ?? {}) as Obj;
  return { name: s(c?.name), notes: { top: strs(notes.top), heart: strs(notes.heart), base: strs(notes.base) }, description: s(c?.description) };
}

// Usable = can be shown and cooked/smelled. Invalid ones are dropped; we keep at least one (even if weak).
const okRecipe = (o: RecipeOption) => Boolean(o.recipe.title && o.recipe.steps.length && o.spices.length);
const okCandle = (c: Candle) => Boolean(c.name && c.notes.top.length);
function pick<T>(all: T[], ok: (x: T) => boolean): T[] {
  const good = all.filter(ok);
  return (good.length ? good : all.slice(0, 1)).slice(0, 3);
}

async function toBox(raw: Record<string, unknown>, ctx: Ctx, answers: SurveyAnswers): Promise<Box> {
  // Tolerate the old single recipe/candle shape too, in case the model falls back to it.
  const rawRecipes = arr(raw.recipeOptions).length ? (arr(raw.recipeOptions) as Obj[]) : raw.recipe ? [raw.recipe as Obj] : [];
  const rawCandles = arr(raw.candleOptions).length ? (arr(raw.candleOptions) as Obj[]) : raw.candle ? [raw.candle as Obj] : [];
  const recipeOptions = pick(rawRecipes.map((r) => toRecipeOption(r, raw.spices)), okRecipe);
  const candleOptions = pick(rawCandles.map(toCandle), okCandle);
  const empty: RecipeOption = { recipe: { title: "", story: "", ingredientsToBuy: [], equipment: [], steps: [] }, spices: [] };
  const first = recipeOptions[0] ?? empty;
  const candle = candleOptions[0] ?? toCandle({});
  const place = s(raw.place) || answers.hometown;

  // Stamps: only candidates the server actually returned (by id, or by exact image URL).
  const stamps: Stamp[] = [];
  const seen = new Set<string>();
  for (const st of arr(raw.stamps) as Record<string, unknown>[]) {
    const c = ctx.stamps.get(s(st?.candidateId)) ?? ctx.stamps.get(s(st?.id)) ?? ctx.stampByUrl.get(s(st?.imageUrl));
    if (!c || seen.has(c.id)) {
      if (st) console.warn("[research] dropped stamp not from search_stamps:", JSON.stringify(st).slice(0, 160));
      continue;
    }
    seen.add(c.id);
    stamps.push({ title: s(st.title) || c.title, description: s(st.description), imageUrl: c.imageUrl, sourceUrl: c.sourceUrl });
    if (stamps.length === 3) break;
  }
  if (!stamps.length) {
    // Prefer anything we already found; else one country-only search.
    let pool = [...ctx.stamps.values()];
    if (!pool.length) {
      try {
        pool = (await withTimeout(searchStamps(countryOf(place, answers.hometown)), 6000, "stamp fallback")).results.map(
          (r, i) => ({ id: `f${i}`, ...r }),
        );
      } catch (e) {
        console.warn("[research] stamp fallback failed:", (e as Error).message);
      }
    }
    for (const c of pool.slice(0, 2))
      stamps.push({ title: c.title, description: `A real stamp from ${countryOf(place, answers.hometown)}.`, imageUrl: c.imageUrl, sourceUrl: c.sourceUrl });
  }

  let sources = strs(raw.sourceUrls)
    .map((u) => ctx.sources.get(u))
    .filter((x): x is SearchResult => Boolean(x));
  if (!sources.length) sources = ctx.searchOrder;
  const uniq = [...new Map(sources.map((r) => [r.url, { title: r.title, url: r.url }])).values()].slice(0, 6);

  return {
    place,
    summary: s(raw.summary),
    recipe: first.recipe,
    spices: first.spices,
    stamps,
    candle,
    recipeOptions,
    candleOptions,
    sources: uniq,
  };
}

function problems(b: Box): string[] {
  const p: string[] = [];
  if (!b.recipe.title || !b.recipe.steps.length) p.push("recipe needs a title and steps");
  if (!b.recipe.ingredientsToBuy.length) p.push("recipe.ingredientsToBuy is empty");
  if (b.spices.length < 3) p.push("need 3-5 spices");
  if (!b.candle.name || !b.candle.notes.top.length) p.push("candle needs a name and notes");
  if (!b.summary) p.push("summary is empty");
  // Fewer than 3 recipe/candle options is fine (we use what's there); not worth an extra turn.
  return p;
}

const retryable = (e: unknown) => {
  const st = e instanceof ApiError ? e.status : undefined;
  return st === undefined || st === 429 || st >= 500; // undefined = network/timeout
};

export async function designBox(answers: SurveyAnswers, locale: Locale = DEFAULT_LOCALE): Promise<Box> {
  const ai = getGemini();
  if (!ai) throw new Error("GEMINI_API_KEY is not set");
  const start = Date.now();
  const elapsed = () => Date.now() - start;
  const remaining = () => HARD_DEADLINE_MS - elapsed();
  const chain = [...new Set([MODEL, ...MODEL_CHAIN])];
  let mi = 0;

  async function generate(contents: Content[], forceSubmit: boolean): Promise<{ res: GenerateContentResponse; model: string }> {
    let lastErr: unknown;
    while (mi < chain.length) {
      const model = chain[mi];
      for (let attempt = 0; attempt < 2; attempt++) {
        // 20s for any turn: submit_box (3 recipes + 3 candles) alone takes ~8-10s on flash-lite.
        const budget = Math.min(20_000, remaining() - 500);
        if (budget < 1500) throw lastErr ?? new Error("deadline reached");
        try {
          const res = await withTimeout(
            ai!.models.generateContent({
              model,
              contents,
              config: {
                tools: TOOLS,
                abortSignal: AbortSignal.timeout(budget),
                ...(forceSubmit
                  ? { toolConfig: { functionCallingConfig: { mode: FunctionCallingConfigMode.ANY, allowedFunctionNames: ["submit_box"] } } }
                  : {}),
              },
            }),
            budget + 200,
            model,
          );
          return { res, model };
        } catch (e) {
          lastErr = e;
          console.warn(`[research] ${model} attempt ${attempt + 1} failed:`, (e as Error).message?.slice(0, 200));
          if (!retryable(e)) break; // e.g. 400: model rejects tools -> next model
        }
      }
      mi++;
    }
    throw lastErr ?? new Error("all models failed");
  }

  const ctx: Ctx = { stamps: new Map(), stampByUrl: new Map(), sources: new Map(), searchOrder: [] };
  const contents: Content[] = [{ role: "user", parts: [{ text: prompt(answers, locale) }] }];
  const out: { box?: Box } = {}; // holder so TS does not narrow across closures
  let resubmitAsked = false;

  for (let round = 1; round <= MAX_ROUNDS + 2 && !out.box; round++) {
    const force = round > MAX_ROUNDS || elapsed() > RESEARCH_BUDGET_MS;
    if (force && !contents.at(-1)?.parts?.some((p) => p.text?.startsWith("Time is up"))) {
      contents.push({ role: "user", parts: [{ text: "Time is up. Call submit_box now with the best box you can make from what you found." }] });
    }
    const t0 = Date.now();
    const { res, model } = await generate(contents, force);
    const calls = res.functionCalls ?? [];
    console.log(
      `[research] round ${round} ${model}${force ? " (forced)" : ""} ${Date.now() - t0}ms @${elapsed()}ms:`,
      calls.map((c) => `${c.name}(${c.name === "submit_box" ? "…" : JSON.stringify(c.args)})`).join(" ") || `text: ${res.text?.slice(0, 100)}`,
    );
    const modelContent = res.candidates?.[0]?.content;
    if (modelContent) contents.push(modelContent);
    if (!calls.length) {
      contents.push({ role: "user", parts: [{ text: "Please call submit_box now." }] });
      continue;
    }

    const responses = await Promise.all(
      calls.map(async (c) => {
        if (c.name === "submit_box") {
          const box = await toBox(c.args ?? {}, ctx, answers);
          const p = problems(box);
          if (p.length && !resubmitAsked && remaining() > 12_000) {
            resubmitAsked = true;
            console.warn("[research] submit_box incomplete, asking again:", p.join("; "));
            return { name: c.name, id: c.id, response: { error: `Box incomplete: ${p.join("; ")}. Call submit_box again with everything filled in.` } };
          }
          out.box = box;
          return { name: c.name, id: c.id, response: { ok: true } };
        }
        const t = Date.now();
        try {
          const out = await withTimeout(runTool(ctx, c), Math.max(1000, Math.min(TOOL_TIMEOUT_MS, remaining() - 8000)), c.name ?? "tool");
          console.log(`[research]   ${c.name} ok ${Date.now() - t}ms`);
          return { name: c.name, id: c.id, response: out };
        } catch (e) {
          console.warn(`[research]   ${c.name} failed ${Date.now() - t}ms:`, (e as Error).message);
          return { name: c.name, id: c.id, response: { error: (e as Error).message } };
        }
      }),
    );
    if (out.box) break;
    contents.push({ role: "user", parts: responses.map((r) => ({ functionResponse: r })) });
  }

  const box = out.box;
  if (!box) throw new Error("model never called submit_box");
  console.log(`[research] done in ${elapsed()}ms: ${box.place}, ${box.recipeOptions?.length ?? 0} recipes, ${box.candleOptions?.length ?? 0} candles, ${box.stamps.length} stamps, ${box.sources?.length ?? 0} sources`);
  return box;
}
