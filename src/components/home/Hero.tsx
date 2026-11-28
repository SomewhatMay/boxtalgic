import Link from "next/link";

const nav = [
  { label: "Home", href: "/", active: true },
  { label: "Memories", href: "#" },
  { label: "For who", href: "#" },
  { label: "How it works", href: "#how-it-works" },
  { label: "About us", href: "#" },
  { label: "Begin survey", href: "/survey" },
];

export default function Hero() {
  return (
    <header className="px-8 pt-5">
      <p className="text-center font-serif text-[28px] leading-9 uppercase">Boxtalgic</p>
      <nav className="mt-4 grid grid-cols-3 gap-x-6 gap-y-2 md:grid-cols-6">
        {nav.map((n) => (
          <Link key={n.label} href={n.href} className="label font-mono! border-b border-rule pb-2 hover:text-muted">
            {n.active ? "● " : ""}
            {n.label}
          </Link>
        ))}
      </nav>

      <section className="pt-40 pb-32">
        <h1 className="font-serif uppercase leading-[0.95] tracking-[-0.01em] text-[clamp(52px,8.4vw,121px)]">
          Every scent, song and place
          <br />
          still
          <br />
          <em>remembers you</em>
        </h1>
        <p className="label font-mono! mt-8 text-muted">28 Nov 2026 · Toronto · On this day</p>
        <Link href="/survey" className="btn font-mono! mt-16">
          Begin ▸
        </Link>
      </section>
    </header>
  );
}
