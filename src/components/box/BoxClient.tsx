"use client";
import { useT } from "@/components/i18n/I18nProvider";
import dynamic from "next/dynamic";

function Opening() {
  const t = useT();
  return (
    <main className="fixed inset-0 grid place-items-center bg-linen" aria-busy="true" aria-label={t("box.opening")}>
      <div aria-hidden className="relative grid h-20 w-44 place-items-center border border-[#bead92] bg-[#dbcaaf] font-serif text-3xl italic text-[#665844] shadow-xl">
        <span className="absolute -inset-x-1 -top-2 h-4 border border-[#bead92] bg-[#e5d7c2]" />
        boxtalgic
      </div>
    </main>
  );
}

const BoxReveal = dynamic(() => import("./BoxReveal"), { ssr: false, loading: Opening });

export default function BoxClient() {
  return <BoxReveal />;
}
