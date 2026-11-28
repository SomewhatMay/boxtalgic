// Site-wide name + navigation. Wordmark per the newer Figma frames (reel states, film edge print).
export const SITE_NAME = "BOXSTOLGIC";

export type NavLink = { label: string; href: string };

export const NAV_LINKS: readonly NavLink[] = [
  { label: "HOME", href: "/" },
  { label: "HOW IT WORKS", href: "/how-it-works" },
  { label: "BEGIN SURVEY", href: "/survey" },
];

export function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}
