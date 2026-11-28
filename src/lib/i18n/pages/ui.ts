import type { PageDict } from "./types";

// Shared UI strings (components/ui). Owned by the lead; pages must not edit.
// Other locales are DRAFT — needs native review.
export const ui = {
  en: {
    "ui.skip": "Skip to content",
    "ui.a11y.open": "Accessibility",
    "ui.a11y.close": "Close",
    "ui.a11y.panel": "Accessibility settings",
    "ui.a11y.textSize": "Text size",
    "ui.a11y.textSize.0": "Standard text size",
    "ui.a11y.textSize.1": "Larger text",
    "ui.a11y.textSize.2": "Largest text",
    "ui.a11y.motion": "Reduce motion",
    "ui.a11y.on": "On",
    "ui.a11y.off": "Off",
    "ui.a11y.language": "Language",
  },
  fr: {
    "ui.skip": "Aller au contenu",
    "ui.a11y.open": "Accessibilité",
    "ui.a11y.close": "Fermer",
    "ui.a11y.panel": "Réglages d’accessibilité",
    "ui.a11y.textSize": "Taille du texte",
    "ui.a11y.motion": "Réduire les animations",
    "ui.a11y.on": "Activé",
    "ui.a11y.off": "Désactivé",
    "ui.a11y.language": "Langue",
  },
  es: {
    "ui.skip": "Saltar al contenido",
    "ui.a11y.open": "Accesibilidad",
    "ui.a11y.close": "Cerrar",
    "ui.a11y.textSize": "Tamaño del texto",
    "ui.a11y.motion": "Reducir movimiento",
    "ui.a11y.language": "Idioma",
  },
  ur: {
    "ui.skip": "مواد پر جائیں",
    "ui.a11y.open": "رسائی",
    "ui.a11y.close": "بند کریں",
    "ui.a11y.language": "زبان",
  },
  zh: {
    "ui.skip": "跳到正文",
    "ui.a11y.open": "无障碍",
    "ui.a11y.close": "关闭",
    "ui.a11y.textSize": "文字大小",
    "ui.a11y.motion": "减少动画",
    "ui.a11y.language": "语言",
  },
} satisfies PageDict<"ui">;
