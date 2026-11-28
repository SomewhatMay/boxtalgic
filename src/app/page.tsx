import Link from "next/link";
import FilmReel from "@/components/home/FilmReel";
import Hero from "@/components/home/Hero";

// Homepage — owned by the homepage team.
export default function Home() {
  return (
    <main className="font-sans">
      <Hero />
      <FilmReel />
      <section className="px-8 py-40 text-center">
        <h2 className="font-serif text-[64px] leading-none">Where is home for you?</h2>
        <Link href="/survey" className="btn font-mono! mt-12">
          Begin survey ▸
        </Link>
      </section>
    </main>
  );
}
