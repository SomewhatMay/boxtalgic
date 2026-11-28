import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/** Stand-in for pages that get built from their own Figma frames later. */
export function PlaceholderPage({ title }: { title: string }) {
  return (
    <>
      <SiteHeader />
      <main className="min-h-screen grid place-items-center px-4 md:px-8 pt-40">
        <h1 className="text-h2 text-center">{title}</h1>
      </main>
      <SiteFooter />
    </>
  );
}
