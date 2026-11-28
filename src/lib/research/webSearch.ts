import { clip, fetchJson } from "./http";

export type SearchResult = { title: string; url: string; snippet: string };

async function tavily(query: string, key: string): Promise<SearchResult[]> {
  const data = await fetchJson<{ results?: { title: string; url: string; content: string }[] }>(
    "https://api.tavily.com/search",
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ query, search_depth: "basic", max_results: 5 }),
    },
    8000,
  );
  return (data.results ?? []).slice(0, 5).map((r) => ({ title: r.title, url: r.url, snippet: clip(r.content) }));
}

type WikiPage = { title: string; index?: number; extract?: string; fullurl?: string };

async function wikipedia(query: string): Promise<SearchResult[]> {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    generator: "search",
    gsrsearch: query,
    gsrlimit: "5",
    prop: "extracts|info",
    inprop: "url",
    exintro: "1",
    explaintext: "1",
    exchars: "500",
    exlimit: "5",
    origin: "*",
  });
  const url = `https://en.wikipedia.org/w/api.php?${params}`;
  type Res = { query?: { pages?: WikiPage[] } };
  let data: Res;
  try {
    data = await fetchJson<Res>(url);
  } catch (e) {
    // Wikipedia sometimes 429s bursts of parallel queries; one spaced retry usually works.
    if (!/HTTP (429|5\d\d)/.test((e as Error).message)) throw e;
    await new Promise((r) => setTimeout(r, 1000 + Math.random() * 500));
    data = await fetchJson<Res>(url);
  }
  return (data.query?.pages ?? [])
    .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
    .map((p) => ({
      title: p.title,
      url: p.fullurl ?? `https://en.wikipedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g, "_"))}`,
      snippet: clip(p.extract),
    }));
}

/** Tavily when TAVILY_API_KEY is set, else (or on failure) Wikipedia search. */
export async function webSearch(query: string): Promise<{ provider: string; results: SearchResult[] }> {
  const key = process.env.TAVILY_API_KEY;
  if (key) {
    try {
      const results = await tavily(query, key);
      if (results.length) return { provider: "tavily", results };
    } catch (e) {
      console.warn("[research] tavily failed, falling back to wikipedia:", (e as Error).message);
    }
  }
  let results = await wikipedia(query);
  if (!results.length) {
    // Wikipedia search is literal; a shorter query often hits.
    const shorter = query.split(/\s+/).slice(0, 3).join(" ");
    if (shorter !== query) results = await wikipedia(shorter);
  }
  return { provider: "wikipedia", results };
}
