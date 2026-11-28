"use client";
import { useT } from "@/components/i18n/I18nProvider";
import dynamic from "next/dynamic";
import { BoxLoading } from "./BoxLoading";

// Same black frame and indicator BoxReveal shows while it warms up, so the hand-off is seamless.
function Opening() {
  const t = useT();
  return (
    <main className="fixed inset-0 z-[60] bg-black" aria-busy="true" aria-label={t("box.opening")}>
      <BoxLoading progress={0} />
    </main>
  );
}

const BoxReveal = dynamic(() => import("./BoxReveal"), { ssr: false, loading: Opening });

export default function BoxClient() {
  return <BoxReveal />;
}
