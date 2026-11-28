"use client";

import { useEffect, useState } from "react";

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const PLACEHOLDER = "00 MON 0000"; // same width in a monospace font: no layout shift

function formatDate(date: Date): string {
  return `${String(date.getDate()).padStart(2, "0")} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

/** "28 NOV 2026 · TORONTO · ON THIS DAY", with today's date filled in on the client. */
export function HeroMeta() {
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => setToday(formatDate(new Date())), []);

  return (
    <p className="label text-muted">
      <span className={today ? undefined : "invisible"}>{today ?? PLACEHOLDER}</span> · TORONTO · ON THIS DAY
    </p>
  );
}
