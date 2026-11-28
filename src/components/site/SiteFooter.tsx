import Link from "next/link";
import { SITE_NAME } from "./nav";

/** Figma "Footer" 28:65: hairline + mono link row (the huge faint wordmark was removed). */
export function SiteFooter() {
  return (
    <footer className="px-4 md:px-8 pb-8">
      <div className="border-t border-rule pt-6">
        <p className="font-mono text-[16px] tracking-[0.04em] uppercase">
          © 2026 {SITE_NAME} · <Link href="/#how-it-works">HOW IT WORKS</Link> · <Link href="/survey">BEGIN SURVEY</Link> ·{" "}
          <Link href="/memories">MEMORIES</Link>
        </p>
      </div>
    </footer>
  );
}
