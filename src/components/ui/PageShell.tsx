import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { AccessibilityBar } from "./AccessibilityBar";

/**
 * Every content page: AccessibilityBar → SiteHeader → <main id="content"> → SiteFooter.
 * main clears the fixed header (64px mobile, 96px desktop) and sections are spaced 160px apart (Figma).
 */
export function PageShell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <>
      <AccessibilityBar />
      <SiteHeader />
      <main id="content" tabIndex={-1} className={`flex flex-col gap-24 pt-24 pb-24 outline-none md:gap-40 md:pt-40 md:pb-40 ${className}`}>
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
