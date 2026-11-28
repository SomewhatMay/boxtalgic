import type { Metadata } from "next";
import { Courier_Prime, Instrument_Serif, Montserrat, Noto_Naskh_Arabic, Noto_Sans_SC, Noto_Serif_SC } from "next/font/google";
import "./globals.css";
import { I18nProvider } from "@/components/i18n/I18nProvider";
import { LanguageDialog } from "@/components/i18n/LanguageDialog";

const serif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});
const mono = Courier_Prime({ variable: "--font-courier-prime", subsets: ["latin"], weight: ["400", "700"] });
const sans = Montserrat({ variable: "--font-montserrat", subsets: ["latin"], weight: ["300", "400", "500"] });

// Fallbacks for ur (Arabic script) and zh (CJK). Chosen to be used only when the Latin fonts lack a glyph.
// Naskh rather than Nastaliq: Nastaliq's line height is too tall for the headline sizes.
const naskh = Noto_Naskh_Arabic({
  variable: "--font-noto-naskh-arabic",
  subsets: ["arabic"],
  weight: ["400", "700"],
  display: "swap",
});
// CJK faces are large, so no preload; they only download when a zh page needs them.
const notoSerifSC = Noto_Serif_SC({ variable: "--font-noto-serif-sc", weight: "400", display: "swap", preload: false });
const notoSansSC = Noto_Sans_SC({ variable: "--font-noto-sans-sc", weight: ["400"], display: "swap", preload: false });

export const metadata: Metadata = {
  title: "Boxstolgic",
  description: "A box of home, built from your memories.",
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // Font vars on <html> so the theme --font-* tokens resolve everywhere (teammates fix), plus i18n fallbacks.
    <html
      lang="en"
      dir="ltr"
      className={`${serif.variable} ${mono.variable} ${sans.variable} ${naskh.variable} ${notoSerifSC.variable} ${notoSansSC.variable}`}
    >
      <body className="antialiased">
        <I18nProvider>
          {children}
          {/* First-visit language chooser (replaces the always-visible top-right picker). */}
          <LanguageDialog />
        </I18nProvider>
      </body>
    </html>
  );
}
