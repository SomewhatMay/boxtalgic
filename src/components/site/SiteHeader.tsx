"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MobileMenu } from "./MobileMenu";
import { NAV_LINKS, SITE_NAME, isActive } from "./nav";

type Props = {
  /** fixed overlays the page (home); sticky takes its own space in the flow (survey, checkout). */
  position?: "fixed" | "sticky";
  /** Wordmark + MENU at every width on a transparent bar, for the immersive /box scene. */
  compact?: boolean;
};

/** Site-wide top bar (Figma "Top bar" 28:10), shared by every page. Hairline appears once the page scrolls. */
export function SiteHeader({ position = "fixed", compact = false }: Props) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 0);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`${position} inset-x-0 top-0 z-40 transition-[border-color] duration-300 border-b ${
        compact ? "border-transparent bg-transparent" : `bg-paper ${scrolled ? "border-rule" : "border-transparent"}`
      }`}
    >
      {/* Desktop: one bar. Wordmark at the start, links at the end, survey as the outlined call to action. */}
      <div className={`hidden h-20 items-center ${compact ? "" : "md:flex"} justify-between gap-8 px-8`}>
        <Link href="/" className="font-serif text-[28px] leading-none">
          {SITE_NAME}
        </Link>
        <nav aria-label="Primary">
          <ul className="flex items-center gap-8">
            {NAV_LINKS.map((link) => {
              const active = isActive(pathname, link.href);
              const cta = link.href === "/survey";
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={
                      cta
                        ? "label inline-flex h-11 items-center gap-2 border border-ink px-5 transition-colors duration-300 hover:bg-ink hover:text-paper"
                        : `label inline-flex h-11 items-center underline-offset-[6px] hover:underline ${active ? "underline" : ""}`
                    }
                  >
                    {cta ? (
                      <>
                        {link.label} <span aria-hidden className="inline-block rtl:-scale-x-100">▸</span>
                      </>
                    ) : active ? (
                      `● ${link.label}`
                    ) : (
                      link.label
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* Mobile: wordmark + MENU. */}
      <div className={`flex items-center justify-between px-4 h-16 ${compact ? "md:h-20 md:px-8" : "md:hidden"}`}>
        <Link href="/" className="font-serif text-[28px] leading-none">
          {SITE_NAME}
        </Link>
        <button
          type="button"
          className="label h-11 px-2 -mr-2"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen(true)}
        >
          MENU
        </button>
      </div>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} pathname={pathname} />
    </header>
  );
}
