"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MobileMenu } from "./MobileMenu";
import { LanguagePicker } from "@/components/i18n/LanguagePicker";
import { HOW_IT_WORKS_ID, NAV_LINKS, SITE_NAME, isActive, scrollOnHome } from "./nav";

/** Fixed top bar (Figma "Top bar" 28:10). Hairline appears once the page scrolls. */
export function SiteHeader() {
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
      className={`fixed inset-x-0 top-0 z-40 bg-paper transition-[border-color] duration-300 border-b ${
        scrolled ? "border-rule" : "border-transparent"
      }`}
    >
      {/* Desktop: centred wordmark over a 6-cell nav. */}
      <div className="relative hidden md:flex flex-col items-center gap-4 px-8 pt-5">
        <div className="absolute end-8 top-5">
          <LanguagePicker />
        </div>
        <Link href="/" className="font-serif text-[28px] leading-none">
          {SITE_NAME}
        </Link>
        <nav aria-label="Primary" className="w-full">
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
                    {active ? `● ${link.label}` : link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* Mobile: wordmark + MENU. */}
      <div className="flex md:hidden items-center justify-between px-4 h-16">
        <Link href="/" className="font-serif text-[28px] leading-none">
          {SITE_NAME}
        </Link>
        <LanguagePicker className="ms-auto me-2" />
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
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} pathname={pathname} current={current} />
    </header>
  );
}
