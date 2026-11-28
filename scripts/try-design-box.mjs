// POST sample survey answers to a running dev server and print the Box + timing.
// Run: node scripts/try-design-box.mjs [lahore|toronto|smalltown|all] [baseUrl]
// Default baseUrl http://localhost:3000. Each real run spends free Gemini quota.
const SAMPLES = {
  lahore: {
    hometown: "Lahore",
    feeling: "Warm, loud, a bit chaotic, like being hugged by the whole city",
    foods: "Karahi, nihari, parathas, lassi, street chaat",
    restaurants: "Butt Karahi in Lakshmi Chowk, Waris Nihari",
    memory: "Walking in the Walled City at dusk: smoke from the grills, rickshaw horns, the Badshahi Mosque lit up",
  },
  toronto: {
    hometown: "Toronto",
    feeling: "Calm and nostalgic, summer freedom",
    foods: "Peameal bacon sandwiches, poutine, dim sum on Spadina",
    restaurants: "Carousel Bakery at St. Lawrence Market",
    memory: "Saturday mornings at St. Lawrence Market, then the ferry to the Islands with the CN Tower behind us and lake wind",
  },
  smalltown: {
    hometown: "Hallstatt, Austria",
    feeling: "Peaceful, cosy, a bit cold",
    foods: "Fried lake fish, Kaiserschmarrn, apple strudel",
    restaurants: "Braugasthof Hallstatt",
    memory: "Snowy evenings by the lake, church bells, wood smoke and the smell of cinnamon from the bakery",
  },
};

const which = process.argv[2] ?? "all";
const base = process.argv[3] ?? "http://localhost:3000";
const names = which === "all" ? Object.keys(SAMPLES) : [which];

for (const name of names) {
  const s = performance.now();
  const res = await fetch(`${base}/api/design-box`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(SAMPLES[name]),
  });
  const secs = ((performance.now() - s) / 1000).toFixed(1);
  const body = await res.json();
  console.log(`\n===== ${name}: HTTP ${res.status} in ${secs}s =====`);
  console.log(JSON.stringify(body, null, 2));
  if (res.ok) {
    const real = (body.stamps ?? []).filter((x) => /^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(x.imageUrl ?? ""));
    console.log(`SUMMARY ${name}: ${secs}s, ${real.length} Commons stamp(s), ${body.spices?.length} spices, ${body.sources?.length ?? 0} sources`);
  }
}
