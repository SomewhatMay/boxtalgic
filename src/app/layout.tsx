import type { Metadata } from "next";
import { Courier_Prime, Instrument_Serif, Montserrat } from "next/font/google";
import "./globals.css";

const serif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});
const mono = Courier_Prime({ variable: "--font-courier-prime", subsets: ["latin"], weight: ["400", "700"] });
const sans = Montserrat({ variable: "--font-montserrat", subsets: ["latin"], weight: ["300", "400", "500"] });

export const metadata: Metadata = {
  title: "boxtalgic",
  description: "A box of home, built from your memories.",
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // Font vars on <html> so the theme's --font-* (defined on :root) resolve for every rule, not just Tailwind's font-* classes.
    <html lang="en" className={`${serif.variable} ${mono.variable} ${sans.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
