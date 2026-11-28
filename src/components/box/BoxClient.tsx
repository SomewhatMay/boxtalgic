"use client";
import dynamic from "next/dynamic";

// WebGL + sessionStorage: client only.
const BoxReveal = dynamic(() => import("./BoxReveal"), {
  ssr: false,
  loading: () => (
    <main className="fixed inset-0 grid place-items-center bg-linen" aria-busy="true" aria-label="Opening your box">
      <div aria-hidden className="relative grid h-20 w-44 place-items-center border border-[#bead92] bg-[#dbcaaf] font-serif text-3xl italic text-[#665844] shadow-xl">
        <span className="absolute -inset-x-1 -top-2 h-4 border border-[#bead92] bg-[#e5d7c2]" />
        boxtalgic
      </div>
    </main>
  ),
});

export default function BoxClient() {
  return <BoxReveal />;
}
