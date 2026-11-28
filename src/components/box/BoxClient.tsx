"use client";
import dynamic from "next/dynamic";

// WebGL + sessionStorage: client only.
const BoxReveal = dynamic(() => import("./BoxReveal"), {
  ssr: false,
  loading: () => <div className="fixed inset-0 bg-linen" />,
});

export default function BoxClient() {
  return <BoxReveal />;
}
