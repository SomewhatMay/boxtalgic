"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useT } from "@/components/i18n/I18nProvider";
import { MobileMenu } from "./MobileMenu";
import { HOW_IT_WORKS_ID, NAV_LINKS, SITE_NAME, isActive, scrollOnHome } from "./nav";

type Props = {
  /** fixed overlays the page (home); sticky takes its own space in the flow (survey, checkout). */
  position?: "fixed" | "sticky";
  /** Wordmark + MENU at every width on a transparent bar, for the immersive /box scene. */
  compact?: boolean;
};

/** Site-wide top bar (Figma "Top bar" 28:10), shared by every page. Hairline appears once the page scrolls. */
export function SiteHeader({ position = "fixed", compact = false }: Props) {
  const t = useT();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [inReel, setInReel] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 0);
      // On the homepage, "How it works" is active while the reel fills the screen.
      const reel = document.getElementById(HOW_IT_WORKS_ID);
      const r = reel?.getBoundingClientRect();
      setInReel(!!r && r.top <= window.innerHeight * 0.5 && r.bottom > window.innerHeight * 0.5);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  const current = pathname === "/" && inReel ? `/#${HOW_IT_WORKS_ID}` : pathname;

  return (
    <header
      className={`${position} inset-x-0 top-0 z-40 transition-[border-color] duration-300 border-b ${
        compact ? "border-transparent bg-transparent" : `bg-paper ${scrolled ? "border-rule" : "border-transparent"}`
      }`}
    >
      {/* Desktop: centred wordmark over the nav (hidden in the compact /box bar, which uses MENU at every width). */}
      <div className={`relative hidden flex-col items-center gap-4 px-8 pt-5 ${compact ? "" : "md:flex"}`}>
        <Link href="/" className="font-serif text-[28px] leading-none">
          {SITE_NAME}
        </Link>
        <nav aria-label={t("site.nav.label")} className="w-full">
          <ul className="flex w-full gap-6">
            {NAV_LINKS.map((link) => {
              const active = isActive(current, link.href);
              return (
                <li key={link.href} className="flex-1 min-w-0 border-b border-rule pb-2">
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className="label block"
                    onClick={(e) => {
                      if (scrollOnHome(pathname, link.href)) e.preventDefault();
                    }}
                  >
                    {active ? `● ${t(link.labelKey)}` : t(link.labelKey)}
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
          className="label h-11 px-2 -me-2"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen(true)}
        >
          {t("site.menu.open")}
        </button>
      </div>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} pathname={pathname} current={current} />
    </header>
  );
}
