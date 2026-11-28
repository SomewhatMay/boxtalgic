// Pre-filled community posts for the /memories wall (designathon mock).
// All people are fictional; first names only. Photos are Wikimedia Commons files.

export type MemoryKind = "recipe" | "candle" | "stamp";

export type MemoryImage = {
  src: string;
  alt: string;
  /** Commons file page the image comes from. */
  sourceUrl: string;
};

export type MemoryPost = {
  id: string;
  name: string;
  from: string;
  now: string;
  kind: MemoryKind;
  /** Box item the post is about, e.g. "Nihari" or "Monsoon Earth". */
  item: string;
  /** Post body, in the poster's own language. */
  story: string;
  /** BCP 47 tag for `story`. */
  lang: string;
  /** English rendering, only for non-English stories. */
  translation?: string;
  daysAgo: number;
  hearts: number;
  image?: MemoryImage;
};

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;

export const MEMORY_POSTS: MemoryPost[] = [
  {
    id: "aisha-nihari",
    name: "Aisha",
    from: "Lahore",
    now: "Chicago",
    kind: "recipe",
    item: "Nihari",
    lang: "ur",
    story:
      "نہاری ہمارے گھر میں اتوار کی ڈش ہے۔ امی رات ہی سے دیگچی چڑھا دیتی تھیں، اور صبح تک گوشت سب کچھ چھوڑ دیتا تھا۔ آج میرے ڈبے میں وہی مصالحہ تھا، اور میں اپنے چھوٹے سے کچن کی بھاپ میں تھوڑا سا رو پڑی۔",
    translation:
      "Nihari is our Sunday dish. Ammi would put the pot on the night before, and by morning the beef had let go of everything. My box had that same spice blend, and I cried a little into the steam in my tiny kitchen.",
    daysAgo: 2,
    hearts: 84,
    image: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4b/Nalli_Nihari_India.jpg/960px-Nalli_Nihari_India.jpg",
      alt: "A bowl of nalli nihari, slow-cooked beef shank stew",
      sourceUrl: commons("Nalli_Nihari_India.jpg"),
    },
  },
  {
    id: "marisol-tamal",
    name: "Marisol",
    from: "Oaxaca",
    now: "Madrid",
    kind: "recipe",
    item: "Tamal",
    lang: "es",
    story:
      "Mi abuela envolvía los tamales en hoja de plátano y los contaba en voz alta, como si fueran niños. Cuando abrí la caja y vi la masa oscura, me senté en el suelo del pasillo. Hoy los hice con mi hijo, y se comió tres antes de que llegara la salsa.",
    translation:
      "My grandmother wrapped tamales in banana leaves and counted them out loud, as if they were children. When I opened the box and saw the dark masa, I sat down on the hallway floor. Today I made them with my son, and he ate three before the salsa arrived.",
    daysAgo: 4,
    hearts: 61,
    image: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/51/Tamal_oaxaque%C3%B1o.jpg/960px-Tamal_oaxaque%C3%B1o.jpg",
      alt: "An unwrapped tamal from Oaxaca on a plate",
      sourceUrl: commons("Tamal_oaxaque%C3%B1o.jpg"),
    },
  },
  {
    id: "tomasz-pierogi",
    name: "Tomasz",
    from: "Kraków",
    now: "Melbourne",
    kind: "recipe",
    item: "Pierogi",
    lang: "en",
    story:
      "I was told the dough is easy. It is not easy. I made two hundred pierogi in my Melbourne flat and the neighbour knocked to ask if we were having a wedding. Two survived the boil, and both were eaten standing at the sink.",
    daysAgo: 1,
    hearts: 129,
    image: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0f/Pierogi_z_mas%C5%82em_-_2023.03.31.jpg/960px-Pierogi_z_mas%C5%82em_-_2023.03.31.jpg",
      alt: "Pierogi with melted butter on a plate",
      sourceUrl: commons("Pierogi_z_mas%C5%82em_-_2023.03.31.jpg"),
    },
  },
  {
    id: "chen-mapo",
    name: "Chen",
    from: "Chengdu",
    now: "Vancouver",
    kind: "recipe",
    item: "Mapo tofu",
    lang: "zh",
    story: "我妈妈总说，麻要够，辣要够，心也要够。这盒里的花椒一打开，我就想马上给她打电话。",
    translation:
      "My mom always said the numbing has to be enough, the heat has to be enough, and the heart has to be enough too. The moment I opened the Sichuan peppercorns, I wanted to call her right away.",
    daysAgo: 5,
    hearts: 47,
    image: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/88/Chen_Mapo_Tofu.jpg/960px-Chen_Mapo_Tofu.jpg",
      alt: "Mapo tofu in a red chili sauce",
      sourceUrl: commons("Chen_Mapo_Tofu.jpg"),
    },
  },
  {
    id: "kofi-jollof",
    name: "Kofi",
    from: "Accra",
    now: "Berlin",
    kind: "recipe",
    item: "Jollof rice",
    lang: "en",
    story:
      "I made jollof for my German flatmate and she said it was basically paella. My aunt has been informed. She has filed a formal complaint over WhatsApp. The pepper is the whole argument, always.",
    daysAgo: 3,
    hearts: 152,
    image: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0a/Jollof_Rice_with_Stew.jpg/960px-Jollof_Rice_with_Stew.jpg",
      alt: "Jollof rice served with stew",
      sourceUrl: commons("Jollof_Rice_with_Stew.jpg"),
    },
  },
  {
    id: "priya-idli",
    name: "Priya",
    from: "Chennai",
    now: "Leeds",
    kind: "recipe",
    item: "Idli",
    lang: "en",
    story:
      "Amma's stone grinder lives in my mum's kitchen, so I used a blender and felt guilty the whole time. The batter still rose overnight in the cupboard above the boiler, the way it always does. It tasted like the first week of every monsoon.",
    daysAgo: 6,
    hearts: 73,
    image: {
      src: "https://upload.wikimedia.org/wikipedia/commons/1/11/Idli_Sambar.JPG",
      alt: "Steamed idli with sambar and chutney",
      sourceUrl: commons("Idli_Sambar.JPG"),
    },
  },
  {
    id: "etienne-croissant",
    name: "Étienne",
    from: "Lyon",
    now: "Montréal",
    kind: "recipe",
    item: "Croissant",
    lang: "fr",
    story:
      "Ma grand-mère disait qu'un bon croissant se reconnaît au bruit qu'il fait en se cassant. Celui-ci a fait exactement ce bruit, dans ma cuisine montréalaise, un dimanche matin de février. J'ai pleuré un peu, sans honte.",
    translation:
      "My grandmother used to say you can tell a good croissant by the sound it makes when it breaks. This one made exactly that sound, in my Montréal kitchen, on a February Sunday morning. I cried a little, without shame.",
    daysAgo: 9,
    hearts: 58,
    image: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2a/Croissant-Petr_Kratochvil.jpg/960px-Croissant-Petr_Kratochvil.jpg",
      alt: "A golden croissant, close up",
      sourceUrl: commons("Croissant-Petr_Kratochvil.jpg"),
    },
  },
  {
    id: "maja-borscht",
    name: "Maja",
    from: "Lviv",
    now: "Vancouver",
    kind: "recipe",
    item: "Borscht",
    lang: "en",
    story:
      "Babusia wrote her borscht in pencil on the back of an electricity bill, and I still have it. The beets stained my fingers for three days. The first spoonful took me straight back to her kitchen, steam on the window and a radio playing in the next room.",
    daysAgo: 7,
    hearts: 95,
    image: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a7/Borscht_served.jpg/960px-Borscht_served.jpg",
      alt: "A bowl of red borscht",
      sourceUrl: commons("Borscht_served.jpg"),
    },
  },
  {
    id: "minji-tteokbokki",
    name: "Min-ji",
    from: "Busan",
    now: "Tokyo",
    kind: "recipe",
    item: "Tteokbokki",
    lang: "en",
    story:
      "My building manager and my own nose both have opinions on spice. I am not allowed to cook tteokbokki after nine at night. I ate it cold on the balcony at midnight anyway, cheese on top, and it was worth every complaint.",
    daysAgo: 11,
    hearts: 110,
    image: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/Tteokbokki.JPG/960px-Tteokbokki.JPG",
      alt: "Tteokbokki rice cakes in red sauce",
      sourceUrl: commons("Tteokbokki.JPG"),
    },
  },
  {
    id: "nam-pho",
    name: "Nam",
    from: "Hanoi",
    now: "Houston",
    kind: "recipe",
    item: "Pho",
    lang: "en",
    story:
      "Dad used to wake me at five to queue for pho on a plastic stool. In Houston the closest I get is broth from a jar. When the box arrived with star anise and cinnamon, I just sat there smelling it for a while. He would have teased me for it.",
    daysAgo: 8,
    hearts: 88,
    image: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/52/Bowl_of_Meatball_pho.jpg/960px-Bowl_of_Meatball_pho.jpg",
      alt: "A bowl of pho with meatballs and herbs",
      sourceUrl: commons("Bowl_of_Meatball_pho.jpg"),
    },
  },
  {
    id: "bea-sinigang",
    name: "Bea",
    from: "Cebu",
    now: "Dubai",
    kind: "recipe",
    item: "Sinigang",
    lang: "tl",
    story:
      "Tuwing umuulan, laging may sinigang si Lola. Maasim, mainit, at parang yakap sa loob ng dibdib. Nang buksan ko ang kahon, amoy-ulan agad ang kusina namin dito sa Dubai, kahit walang bagyo.",
    translation:
      "Whenever it rained, Lola always had sinigang on the stove. Sour, hot, and like a hug in your chest. When I opened the box, our kitchen here in Dubai smelled like rain right away, even without a storm.",
    daysAgo: 12,
    hearts: 66,
    image: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c3/The_Best_Sinigang_Cuisine.jpg/960px-The_Best_Sinigang_Cuisine.jpg",
      alt: "A pot of sinigang, a sour tamarind soup",
      sourceUrl: commons("The_Best_Sinigang_Cuisine.jpg"),
    },
  },
  {
    id: "samir-hummus",
    name: "Samir",
    from: "Beirut",
    now: "Paris",
    kind: "recipe",
    item: "Hummus",
    lang: "en",
    story:
      "I have been making hummus for my flat since I was nineteen, and I still think my mother's is better. The tahini in this box is the good kind, which I will not be telling her. Eat it with bread, standing up, straight from the bowl.",
    daysAgo: 14,
    hearts: 39,
  },
  {
    id: "hana-monsoon",
    name: "Hana",
    from: "Osaka",
    now: "Stockholm",
    kind: "candle",
    item: "Monsoon Earth",
    lang: "en",
    story:
      "My grandmother's house always smelled of wet stone after the rain. Lighting this in my Stockholm flat in November felt like opening a window in a place that never has one. I left it burning while I wrote letters home.",
    daysAgo: 3,
    hearts: 92,
    image: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6c/Waxinelicht_-_aangestoken_%28cropped%29.JPG/960px-Waxinelicht_-_aangestoken_%28cropped%29.JPG",
      alt: "A lit wax candle, its flame in soft focus",
      sourceUrl: commons("Waxinelicht_-_aangestoken_(cropped).JPG"),
    },
  },
  {
    id: "dev-cardamom",
    name: "Dev",
    from: "Pune",
    now: "Dallas",
    kind: "candle",
    item: "Cardamom Rain",
    lang: "en",
    story:
      "My husband says the living room now smells like a spa in Kerala. I say it smells like my mother's kitchen, where the cardamom lived in a steel tin beside the stove. We have agreed to disagree. The candle is nearly gone and I am not sorry.",
    daysAgo: 6,
    hearts: 71,
    image: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/aa/LA2_Skultuna_kontorsljusstake.jpg/960px-LA2_Skultuna_kontorsljusstake.jpg",
      alt: "A brass candle holder on a table",
      sourceUrl: commons("LA2_Skultuna_kontorsljusstake.jpg"),
    },
  },
  {
    id: "ines-pine",
    name: "Inês",
    from: "Porto",
    now: "Toronto",
    kind: "candle",
    item: "Pine Smoke",
    lang: "pt",
    story:
      "Lá em casa, a lareira era o lugar de todas as conversas. Este cheiro a pinheiro trouxe-me de volta, sem pedir licença, a um inverno de há vinte anos.",
    translation:
      "Back home, the fireplace was where every conversation happened. This pine scent brought me back, without asking permission, to a winter twenty years ago.",
    daysAgo: 10,
    hearts: 53,
  },
  {
    id: "emma-penny-red",
    name: "Emma",
    from: "Glasgow",
    now: "Sydney",
    kind: "stamp",
    item: "Penny Red",
    lang: "en",
    story:
      "I sent my granddad's old stamp album to the box people as a joke. They sent back a sheet with a Penny Red on it and a note that said please do not lick this one. Granddad would have loved that. He would also have been rude about the glue.",
    daysAgo: 5,
    hearts: 124,
    image: {
      src: "https://upload.wikimedia.org/wikipedia/commons/c/c1/Stamp_UK_Penny_Red_pl148.jpg",
      alt: "A Penny Red postage stamp",
      sourceUrl: commons("Stamp_UK_Penny_Red_pl148.jpg"),
    },
  },
  {
    id: "oskar-nicaragua",
    name: "Oskar",
    from: "Bergen",
    now: "Lisbon",
    kind: "stamp",
    item: "Nicaragua, 1913",
    lang: "en",
    story:
      "My grandmother kept every letter she ever got, tied with string, and never let us touch the stamps. This one is from 1913 and a little worn at the corner. It sits in a frame beside her photograph, on the shelf where the tea goes.",
    daysAgo: 13,
    hearts: 44,
    image: {
      src: "https://upload.wikimedia.org/wikipedia/commons/b/b6/Nicaragua1_1913.jpg",
      alt: "A vintage 1913 Nicaraguan postage stamp",
      sourceUrl: commons("Nicaragua1_1913.jpg"),
    },
  },
  {
    id: "fernando-quetzal",
    name: "Fernando",
    from: "Quetzaltenango",
    now: "Madrid",
    kind: "stamp",
    item: "Quetzal, 1971",
    lang: "es",
    story:
      "Mi padre me escribía desde el mercado de Quetzaltenango, siempre con un sello de quetzal en la esquina. Este sello me hizo volver a escribirle, después de años, y ya ha empezado a contestarme.",
    translation:
      "My father used to write to me from the Quetzaltenango market, always with a quetzal stamp in the corner. This stamp made me write back to him after years, and he has started answering.",
    daysAgo: 1,
    hearts: 36,
  },
];
