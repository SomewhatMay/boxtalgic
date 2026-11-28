"use client";
import { useT } from "@/components/i18n/I18nProvider";
import dynamic from "next/dynamic";

function Opening() {
  const t = useT();
  return (
    <main className="fixed inset-0 bg-black" aria-busy="true" aria-label={t("box.opening")} />
  );
}

const BoxReveal = dynamic(() => import("./BoxReveal"), { ssr: false, loading: Opening });

export default function BoxClient() {
  return <BoxReveal />;
}
