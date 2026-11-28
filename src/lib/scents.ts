import type { Candle } from "./types";

// Hand-written house scents, offered under the AI-made ones in the candle panel.
const c = (name: string, top: string[], heart: string[], base: string[], description: string): Candle => ({
  name,
  notes: { top, heart, base },
  description,
});

export const SCENTS: Candle[] = [
  c("Monsoon Earth", ["first rain", "green leaves"], ["wet clay", "vetiver"], ["petrichor", "oakmoss"], "The smell of hot ground after the first rain."),
  c("Night Market", ["charcoal smoke", "lime"], ["star anise", "toasted sesame"], ["smoked wood", "amber"], "Grills, lanterns and crowds after dark."),
  c("Sea Salt & Sunscreen", ["sea spray", "coconut"], ["sun-warmed skin", "lily"], ["driftwood", "musk"], "A long beach day, sand still in your shoes."),
  c("Cardamom Chai", ["cardamom", "ginger"], ["black tea", "clove"], ["warm milk", "vanilla"], "A steel cup of chai on a cold morning."),
  c("Pine & Woodsmoke", ["pine needles", "cold air"], ["cedar", "juniper"], ["campfire smoke", "birch tar"], "A cabin in the woods, fire just lit."),
  c("Jasmine Courtyard", ["jasmine", "bergamot"], ["tuberose", "neroli"], ["warm stone", "sandalwood"], "A tiled courtyard on a summer night."),
  c("Orange Blossom", ["neroli", "mandarin"], ["orange blossom", "honey"], ["white musk", "cedar"], "Blossoming orchards in spring."),
  c("Fresh Linen", ["clean cotton", "aldehydes"], ["lavender", "white tea"], ["soft musk", "iris"], "Sheets drying on the line."),
  c("Old Bookshop", ["paper", "dust"], ["leather", "violet"], ["vanilla", "aged wood"], "Creaky floors and second-hand pages."),
  c("Bakery at Dawn", ["warm bread", "butter"], ["cinnamon", "brown sugar"], ["tonka bean", "vanilla"], "The corner bakery before it opens."),
  c("Mountain Snow", ["frost", "peppermint"], ["fir balsam", "eucalyptus"], ["white cedar", "ambergris"], "Crisp air on a snowy ridge."),
  c("Grandmother's Kitchen", ["cloves", "orange peel"], ["simmering stew", "bay leaf"], ["wood polish", "benzoin"], "A pot on the stove all afternoon."),
];
