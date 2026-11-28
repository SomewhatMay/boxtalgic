import type { Metadata } from "next";
import { Survey } from "@/components/survey/Survey";

export const metadata: Metadata = { title: "Tell us about home — Boxstolgic" };

// Survey (one question at a time) -> "Designing your box" loader -> /box.
export default function SurveyPage() {
  return <Survey />;
}
