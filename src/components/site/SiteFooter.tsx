import Link from "next/link";
import { SITE_NAME } from "./nav";

/** Figma "Footer" 28:65: hairline, mono link row, huge faint wordmark. */
export function SiteFooter() {
  return (
    <footer className="flex flex-col gap-12 px-4 md:px-8 pb-8 overflow-hidden">
      <div className="border-t border-rule pt-6">
        <p className="font-mono text-[16px] tracking-[0.04em] uppercase">
          © 2026 {SITE_NAME} · <Link href="/#how-it-works">HOW IT WORKS</Link> · <Link href="/survey">BEGIN SURVEY</Link> ·{" "}
          <Link href="/memories">MEMORIES</Link>
        </p>
      </div>
      <p aria-hidden="true" className="font-serif text-fog leading-[0.9] whitespace-nowrap text-[clamp(96px,16.667vw,240px)]">
        {SITE_NAME}
      </p>
    </footer>
  );
}
