import type { PageDict } from "./types";

// UI strings for /how-it-works. Owned by the how-it-works page. Keys are prefixed "how-it-works.".
// English is the source of truth and must be complete. Other locales are DRAFT — needs native review;
// a missing key falls back to English. Never put user memory content here.
export const howItWorks = {
  en: {
    "how-it-works.meta.title": "How It Works",
    "how-it-works.intro.eyebrow": "How it works",
    "how-it-works.intro.titleLead": "Two homes.",
    "how-it-works.intro.titleTail": "One story.",
    "how-it-works.intro.body":
      "You left a home, but its songs, dishes and streets came with you. Answer a few gentle questions, and we'll help you bring those memories back — and weave them into your life here.",
    "how-it-works.steps.label": "Steps",
    "how-it-works.step1.label": "A — 1 · Where you come from · 5 minutes",
    "how-it-works.step1.title": "Tell us about home.",
    "how-it-works.step1.body":
      "The town you grew up in, the language at your kitchen table, the songs of your youth, the festivals you miss. Answer in any language. No right answers.",
    "how-it-works.step1.alt": "A woman carrying a suitcase with a potted plant inside.",
    "how-it-works.step2.label": "A — 2 · Food · Music · Scent · Place",
    "how-it-works.step2.title": "We bring home back to you.",
    "how-it-works.step2.body":
      "A recipe from your mother's kitchen, a song from when you were 14, the smell of rain on your street, a photo of your old neighbourhood — gathered into your own memory archive.",
    "how-it-works.step2.alt": "A street vendor's cart filled with spices, chillies and seeds.",
    "how-it-works.step3.label": "A — 3 · Here and now",
    "how-it-works.step3.title": "Find home, here.",
    "how-it-works.step3.body":
      "Discover where to find those flavours, sounds and celebrations in your new city — and start collecting new memories alongside the old ones.",
    "how-it-works.step3.alt": "People walking along a busy Toronto street.",
    "how-it-works.step4.label": "A — 4 · Family · Friends · Community",
    "how-it-works.step4.title": "Pass it on.",
    "how-it-works.step4.body":
      "Share your stories with your children, friends and neighbours so the culture you carried doesn't fade.",
    "how-it-works.step4.alt": "A grandmother and granddaughter baking together in a kitchen.",
    "how-it-works.why.eyebrow": "Why it works",
    "how-it-works.why.claim":
      "Immigrants who hold memories of both homes adjust better than those who look only back.",
    "how-it-works.why.claimSource": "Source: Petkanopoulou et al., 2021",
    "how-it-works.why.stat":
      "Immigrant seniors in Canada report more loneliness than Canadian-born seniors — 22% vs 18%.",
    "how-it-works.why.statSource": "Source: Statistics Canada",
    "how-it-works.care.label": "A note on care",
    "how-it-works.care.body":
      "Leaving home can carry hard memories. You can skip any question, hide any memory, and pause whenever you need.",
    "how-it-works.cta.title": "Where is home for you?",
    "how-it-works.cta.button": "Begin survey",
    "how-it-works.cta.example": "See an example archive",
  },
  // DRAFT — needs native review
  fr: {
    "how-it-works.meta.title": "Comment ça marche",
    "how-it-works.intro.eyebrow": "Comment ça marche",
    "how-it-works.intro.titleLead": "Deux foyers.",
    "how-it-works.intro.titleTail": "Une histoire.",
    "how-it-works.intro.body":
      "Vous avez quitté un foyer, mais ses chansons, ses plats et ses rues vous ont suivi. Répondez à quelques questions douces, et nous vous aiderons à faire revivre ces souvenirs — et à les tisser dans votre vie ici.",
    "how-it-works.steps.label": "Étapes",
    "how-it-works.step1.title": "Parlez-nous de chez vous.",
    "how-it-works.step2.title": "Nous vous ramenons chez vous.",
    "how-it-works.step3.title": "Retrouver chez soi, ici.",
    "how-it-works.step4.title": "Transmettez-le.",
    "how-it-works.why.eyebrow": "Pourquoi ça marche",
    "how-it-works.care.label": "Un mot sur le soin",
    "how-it-works.cta.title": "Où est votre chez-vous ?",
    "how-it-works.cta.button": "Commencer le questionnaire",
    "how-it-works.cta.example": "Voir un exemple d'archive",
  },
  // DRAFT — needs native review
  es: {
    "how-it-works.meta.title": "Cómo funciona",
    "how-it-works.intro.eyebrow": "Cómo funciona",
    "how-it-works.intro.titleLead": "Dos hogares.",
    "how-it-works.intro.titleTail": "Una historia.",
    "how-it-works.steps.label": "Pasos",
    "how-it-works.step1.title": "Cuéntanos sobre tu hogar.",
    "how-it-works.step2.title": "Te devolvemos tu hogar.",
    "how-it-works.step3.title": "Encuentra tu hogar, aquí.",
    "how-it-works.step4.title": "Compártelo.",
    "how-it-works.why.eyebrow": "Por qué funciona",
    "how-it-works.care.label": "Una nota sobre el cuidado",
    "how-it-works.cta.title": "¿Dónde está tu hogar?",
    "how-it-works.cta.button": "Comenzar la encuesta",
    "how-it-works.cta.example": "Ver un archivo de ejemplo",
  },
  // DRAFT — needs native review
  ur: {
    "how-it-works.meta.title": "یہ کیسے کام کرتا ہے",
    "how-it-works.intro.eyebrow": "یہ کیسے کام کرتا ہے",
    "how-it-works.intro.titleLead": "دو گھر۔",
    "how-it-works.intro.titleTail": "ایک کہانی۔",
    "how-it-works.steps.label": "مراحل",
    "how-it-works.step1.title": "ہمیں اپنے گھر کے بارے میں بتائیں۔",
    "how-it-works.step4.title": "اسے آگے بڑھائیں۔",
    "how-it-works.why.eyebrow": "یہ کیوں کام کرتا ہے",
    "how-it-works.cta.title": "آپ کا گھر کہاں ہے؟",
    "how-it-works.cta.button": "سروے شروع کریں",
    "how-it-works.cta.example": "ایک مثالی آرکائیو دیکھیں",
  },
  // DRAFT — needs native review
  zh: {
    "how-it-works.meta.title": "使用方式",
    "how-it-works.intro.eyebrow": "使用方式",
    "how-it-works.intro.titleLead": "两个家。",
    "how-it-works.intro.titleTail": "一个故事。",
    "how-it-works.steps.label": "步骤",
    "how-it-works.step1.title": "跟我们说说家乡。",
    "how-it-works.step2.title": "我们把家带回你身边。",
    "how-it-works.step3.title": "在这里找到家。",
    "how-it-works.step4.title": "传承下去。",
    "how-it-works.why.eyebrow": "为什么有效",
    "how-it-works.care.label": "关于关怀",
    "how-it-works.cta.title": "你的家在哪里？",
    "how-it-works.cta.button": "开始问卷",
    "how-it-works.cta.example": "查看示例档案",
  },
} satisfies PageDict<"how-it-works">;
