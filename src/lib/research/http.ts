// Shared fetch helpers for the research tools. Server-only.
export const USER_AGENT = "boxtalgic-designathon/0.1";

export async function fetchJson<T = unknown>(url: string, init: RequestInit = {}, timeoutMs = 6000): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "User-Agent": USER_AGENT, Accept: "application/json", ...(init.headers ?? {}) },
    signal: AbortSignal.timeout(timeoutMs),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${new URL(url).host}`);
  return (await res.json()) as T;
}

// Wikimedia (Wikipedia + Commons) 429s bursts of parallel requests from a generic User-Agent.
// Serialise them with a small gap, and back off and retry on 429/5xx.
let wmChain: Promise<unknown> = Promise.resolve();
let wmLast = 0;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function wikimediaJson<T = unknown>(url: string): Promise<T> {
  const run = wmChain.then(async () => {
    for (let attempt = 0; ; attempt++) {
      const gap = wmLast + 250 - Date.now();
      if (gap > 0) await sleep(gap);
      try {
        return await fetchJson<T>(url, {}, 5000);
      } catch (e) {
        if (attempt >= 2 || !/HTTP (429|5\d\d)/.test((e as Error).message)) throw e;
        await sleep(800 * (attempt + 1));
      } finally {
        wmLast = Date.now();
      }
    }
  });
  wmChain = run.catch(() => undefined);
  return run;
}

export const clip = (s: string | undefined, n = 500) => {
  const t = (s ?? "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n - 1) + "…" : t;
};
