import { ClosingCTA } from "@/components/home/ClosingCTA";
import { FilmReel } from "@/components/home/film-reel/FilmReel";
import { Hero } from "@/components/home/Hero";
import { OneNumber } from "@/components/home/OneNumber";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

// Figma "Homepage" (28:9), with "How it works" replaced by the film reel (44:95).
export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-col gap-40">
        <Hero />
        <FilmReel />
        <OneNumber />
        <ClosingCTA />
      </main>
      <div className="mt-40">
        <SiteFooter />
      </div>
    </>
  );
}
