import type { Metadata } from "next";
import { MemoriesWall } from "@/components/memories/MemoriesWall";

export const metadata: Metadata = {
  title: "Memories · Boxtalgia",
  description: "Tables set far from home: what people cooked, lit and stamped after their box arrived.",
};

export default function MemoriesPage() {
  return <MemoriesWall />;
}
