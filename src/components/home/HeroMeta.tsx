"use client";

import { useEffect, useState } from "react";
import { useLocale, useT } from "@/components/i18n/I18nProvider";
import { LOCALE_META, type Locale } from "@/lib/i18n/config";

const PLACEHOLDER = "00 MON 0000"; // same width in a monospace font: no layout shift

// "28 NOV 2026" in English (en-GB order); each other locale uses its own date format and month names.
function formatDate(date: Date, locale: Locale): string {
  const tag = locale === "en" ? "en-GB" : LOCALE_META[locale].htmlLang;
  return new Intl.DateTimeFormat(tag, { day: "2-digit", month: "short", year: "numeric" })
    .format(date)
    .toLocaleUpperCase(tag);
}

/** "28 NOV 2026 · TORONTO · ON THIS DAY", with today's date filled in on the client. */
export function HeroMeta() {
  const t = useT();
  const { locale } = useLocale();
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => setToday(new Date()), []);

  return (
    <p className="label text-muted">
      <span className={today ? undefined : "invisible"}>{today ? formatDate(today, locale) : PLACEHOLDER}</span> ·{" "}
      {t("site.hero.meta")}
    </p>
  );
}
