"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { useT } from "@/components/i18n/I18nProvider";
import { OPEN_A11Y_SETTINGS_EVENT } from "@/components/i18n/LanguageDialog";
import { NAV_LINKS, SITE_NAME, isActive, scrollOnHome } from "./nav";

const EASE = [0.22, 1, 0.36, 1] as const;

type Props = { open: boolean; onClose: () => void; pathname: string; current: string };

/** Full-screen white overlay with stacked serif links (<768px). */
export function MobileMenu({ open, onClose, pathname, current }: Props) {
  const t = useT();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLElement>("button, a")?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "Tab") trapFocus(event, panelRef.current);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="mobile-menu"
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label={t("site.menu.label")}
          className="fixed inset-0 z-50 flex flex-col bg-paper px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <div className="flex items-center justify-between h-16">
            <span className="font-serif text-[28px] leading-none">{SITE_NAME}</span>
            <button type="button" className="label h-11 px-2 -me-2" onClick={onClose}>
              {t("site.menu.close")}
            </button>
          </div>
          <nav aria-label={t("site.nav.label")} className="mt-10">
            <ul className="flex flex-col gap-4">
              {NAV_LINKS.map((link) => {
                const active = isActive(current, link.href);
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={(e) => {
                        onClose();
                        if (pathname === "/" && (link.href === "/" || link.href.startsWith("/#"))) {
                          e.preventDefault();
                          // wait for the menu to close and page scrolling to be restored
                          requestAnimationFrame(() => requestAnimationFrame(() => scrollOnHome(pathname, link.href)));
                        }
                      }}
                      aria-current={active ? "page" : undefined}
                      className="font-serif text-[40px] leading-[1.05]"
                    >
                      {active ? `● ${t(link.labelKey)}` : t(link.labelKey)}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          {/* Settings are reachable here too (the floating toggle is hidden on /box). */}
          <button
            type="button"
            className="label mt-10 inline-flex min-h-11 items-center gap-2 self-start underline underline-offset-4"
            onClick={() => {
              onClose();
              window.dispatchEvent(new Event(OPEN_A11Y_SETTINGS_EVENT));
            }}
          >
            {t("ui.a11y.menu")}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function trapFocus(event: KeyboardEvent, container: HTMLElement | null) {
  if (!container) return;
  const focusables = container.querySelectorAll<HTMLElement>("a[href], button");
  if (focusables.length === 0) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}
