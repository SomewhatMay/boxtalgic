import { ClosingCTA } from "@/components/home/ClosingCTA";
import { Hero } from "@/components/home/Hero";
import ProjectorReel from "@/components/home/projector-reel/ProjectorReel";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

// Figma "Homepage" (28:9). "How it works" is the scroll-driven projector reel.
// (The earlier film-reel/ and fisheye-reel/ versions are kept in components/home but not used here.)
export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-col gap-40">
        <Hero />
        <ProjectorReel />
        <ClosingCTA />
      </main>
      <div className="mt-40">
        <SiteFooter />
      </div>
    </>
  );
}
