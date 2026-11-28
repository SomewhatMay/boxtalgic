import { ClosingCTA } from "@/components/home/ClosingCTA";
import { FilmReel } from "@/components/home/film-reel/FilmReel";
import { Hero } from "@/components/home/Hero";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { AccessibilityBar } from "@/components/ui/AccessibilityBar";

// Figma "Homepage" (28:9), with "How it works" replaced by the film reel (44:95).
export default function Home() {
  return (
    <>
      <AccessibilityBar />
      <SiteHeader />
      <main id="content" tabIndex={-1} className="flex flex-col gap-40 outline-none">
        <Hero />
        <FilmReel />
        <ClosingCTA />
      </main>
      <div className="mt-40">
        <SiteFooter />
      </div>
    </>
  );
}
