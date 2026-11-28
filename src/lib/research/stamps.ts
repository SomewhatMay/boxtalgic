import { wikimediaJson } from "./http";

export type StampCandidate = { id: string; title: string; imageUrl: string; sourceUrl: string };

type CommonsPage = {
  title: string;
  index?: number;
  imageinfo?: { thumburl?: string; url?: string; descriptionurl?: string }[];
};

const BAD = /passport|entry|exit|cover|pdf|envelope|visa|cancel(l)?ation|postmark|ticket|coin|banknote|\.svg$|\.tiff?$|\.djvu$/i;

async function commons(query: string): Promise<Omit<StampCandidate, "id">[]> {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    generator: "search",
    gsrsearch: `filetype:bitmap intitle:stamp ${query}`,
    gsrnamespace: "6",
    gsrlimit: "20",
    prop: "imageinfo",
    iiprop: "url",
    iiurlwidth: "600",
    origin: "*",
  });
  const data = await wikimediaJson<{ query?: { pages?: CommonsPage[] } }>(
    `https://commons.wikimedia.org/w/api.php?${params}`,
  );
  return (data.query?.pages ?? [])
    .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
    // intitle:stamp also matches "stamped" (bookbindings, pottery); require the word itself.
    .filter((p) => !BAD.test(p.title) && /(^|[^a-z])stamps?([^a-z]|$)/i.test(p.title.replace(/_/g, " ")))
    .filter((p) => !/rubber|seal|stamped|hand ?stamp/i.test(p.title))
    .map((p) => {
      const ii = p.imageinfo?.[0];
      return {
        title: p.title.replace(/^File:/, "").replace(/\.(jpe?g|png|gif|webp)$/i, "").replace(/_/g, " "),
        imageUrl: (ii?.thumburl ?? ii?.url ?? "").replace(/\?utm_.*$/, ""),
        sourceUrl: ii?.descriptionurl ?? `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title)}`,
      };
    })
    .filter((c) => c.imageUrl)
    .slice(0, 8);
}

/** Commons postage-stamp scans for a country (and optional subject). Falls back to country-only. */
export async function searchStamps(country: string, subject?: string) {
  let results = subject ? await commons(`${country} ${subject}`) : [];
  // Titles match literally: "Badshahi Mosque" -> 0 hits, but "mosque" may hit. Try the last word once.
  const lastWord = subject?.trim().split(/\s+/).at(-1);
  if (!results.length && subject && lastWord && lastWord !== subject.trim() && lastWord.length > 3)
    results = await commons(`${country} ${lastWord}`);
  let usedFallback = false;
  if (!results.length) {
    results = await commons(country);
    usedFallback = Boolean(subject);
  }
  return { usedFallback, results };
}
