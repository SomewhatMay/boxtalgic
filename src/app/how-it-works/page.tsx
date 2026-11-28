import type { Metadata } from "next";
import { HowItWorksPage } from "@/components/how-it-works/HowItWorksPage";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "Tell us about home, and we'll help you bring those memories back — and weave them into your life in Canada.",
};

export default function Page() {
  return <HowItWorksPage />;
}
