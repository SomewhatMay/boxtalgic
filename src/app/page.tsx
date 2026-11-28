import Link from "next/link";

// Homepage — owned by the homepage team. Replace freely.
export default function Home() {
  return (
    <main className="min-h-screen grid place-items-center p-8">
      <div className="text-center space-y-6">
        <h1 className="text-5xl font-semibold">boxtalgic</h1>
        <p className="opacity-70">A box of home, built from your memories.</p>
        <Link href="/survey" className="inline-block rounded-full bg-teal-600 px-6 py-3 text-white">
          Start your box
        </Link>
      </div>
    </main>
  );
}
