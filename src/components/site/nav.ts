// Site-wide name + navigation. Wordmark per the newer Figma frames (reel states, film edge print).
// The nav follows the site's flow, top to bottom: the homepage hero, its How it works reel,
// then the survey, then the community wall.
import type { TKey } from "@/lib/i18n/translate";

// The wordmark is never translated.
export const SITE_NAME = "BOXTALGIA";

/** `label` is the English text; render `t(link.labelKey)`. */
export type NavLink = { label: string; labelKey: TKey; href: string };

export const HOW_IT_WORKS_ID = "how-it-works";

export const NAV_LINKS: readonly NavLink[] = [
  { label: "HOME", labelKey: "site.nav.home", href: "/" },
  { label: "HOW IT WORKS", labelKey: "site.nav.how", href: `/#${HOW_IT_WORKS_ID}` },
  { label: "BEGIN SURVEY", labelKey: "site.nav.survey", href: "/survey" },
  { label: "MEMORIES", labelKey: "site.nav.memories", href: "/memories" },
];

/**
 * `current` is the pathname, or "/#how-it-works" while the homepage is scrolled into the reel
 * (see useCurrentNav), so Home and How it works light up as you scroll.
 */
export function isActive(current: string, href: string): boolean {
  if (href.includes("#")) return current === href;
  return href === "/" ? current === "/" : current.startsWith(href);
}

/**
 * Same-page links on the homepage (Home, How it works) scroll there instead of navigating,
 * smoothly unless the visitor prefers reduced motion. Returns true if it handled the click.
 */
export function scrollOnHome(pathname: string, href: string): boolean {
  if (pathname !== "/" || !(href === "/" || href.startsWith("/#"))) return false;
  const id = href.split("#")[1];
  const top = id ? (document.getElementById(id)?.getBoundingClientRect().top ?? 0) + window.scrollY : 0;
  let reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  try {
    reduce ||= localStorage.getItem("reduce-motion") === "1";
  } catch {
    // storage blocked: OS setting only
  }
  window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  history.replaceState(null, "", id ? `#${id}` : "/");
  return true;
}
