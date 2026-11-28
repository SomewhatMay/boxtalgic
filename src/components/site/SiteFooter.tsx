"use client";

import Link from "next/link";
import { useT } from "@/components/i18n/I18nProvider";
import { SITE_NAME } from "./nav";

/** Figma "Footer" 28:65: hairline + mono link row (the huge faint wordmark was removed). */
export function SiteFooter() {
  const t = useT();
  return (
    <footer className="px-4 md:px-8 pb-8">
      <div className="border-t border-rule pt-6">
        <p className="font-mono text-[16px] tracking-[0.04em] uppercase">
          © 2026 {SITE_NAME} · <Link href="/#how-it-works">{t("site.nav.how")}</Link> ·{" "}
          <Link href="/survey">{t("site.nav.survey")}</Link> · <Link href="/memories">{t("site.nav.memories")}</Link>
        </p>
      </div>
    </footer>
  );
}
