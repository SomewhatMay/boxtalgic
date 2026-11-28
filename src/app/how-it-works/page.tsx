import { redirect } from "next/navigation";

// "How it works" lives on the homepage as the film reel; keep this URL working.
export default function HowItWorksPage() {
  redirect("/#how-it-works");
}
