import type { Metadata } from "next";
import BoxClient from "@/components/box/BoxClient";

export const metadata: Metadata = { title: "Your box · Boxstolgic" };

// 3D box opening + floating artefacts. Scene lives in src/components/box/.
export default function BoxPage() {
  return <BoxClient />;
}
