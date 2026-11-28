import { Hero } from "@/components/home/Hero";
import CurvedReel from "@/components/home/projector-reel/CurvedReel";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { AccessibilityBar } from "@/components/ui/AccessibilityBar";

// Figma "Homepage" (28:9). "How it works" is the curved film reel (projector-reel/CurvedReel),
// which ends with the "Curate your box" call to action (replaces ClosingCTA).
// (fisheye-reel/ provides the 3D canvas; the earlier film-reel/ version is kept but unused.)
export default function Home() {
  return (
    <>
      <AccessibilityBar />
      <SiteHeader />
      <main id="content" tabIndex={-1} className="flex flex-col gap-40 outline-none">
        <Hero />
        <CurvedReel />
      </main>
      <div className="mt-40">
        <SiteFooter />
      </div>
    </>
  );
}
