import type { Metadata } from "next";
import { Courier_Prime, Instrument_Serif, Montserrat, Noto_Naskh_Arabic, Noto_Sans_SC, Noto_Serif_SC } from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";
import { I18nProvider } from "@/components/i18n/I18nProvider";
import { LanguageDialog } from "@/components/i18n/LanguageDialog";
import { AccessibilityBar } from "@/components/ui/AccessibilityBar";
import { MotionProvider } from "@/components/ui/MotionProvider";
import { REDUCE_MOTION_COOKIE } from "@/lib/a11yPrefs";
import { COOKIE_NAME, DEFAULT_LOCALE, isLocale, LOCALE_META } from "@/lib/i18n/config";

// Runs before first paint: applies the saved text size and reduce-motion choice (localStorage, written by
// AccessibilityBar / motionPreference) so the page doesn't render at A then jump to A++. /box opts out of page zoom.
const PREFS_SCRIPT = `try{var d=document.documentElement,s=localStorage.getItem("text-size");if(location.pathname.indexOf("/box")===0)d.dataset.textZoom="off";if(s==="1"||s==="2")d.dataset.textSize=s;if(localStorage.getItem("reduce-motion")==="1"||matchMedia("(prefers-reduced-motion: reduce)").matches)d.dataset.reduceMotion="true"}catch(e){}`;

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
  title: "Boxtalgia",
  description: "A box of home, built from your memories.",
  icons: { icon: "/icon.svg" },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Saved language (cookie written by writeStoredLocale): render in it from the first byte, with the right dir.
  const jar = await cookies();
  const saved = jar.get(COOKIE_NAME)?.value;
  const locale = isLocale(saved) ? saved : DEFAULT_LOCALE;
  // Site "Reduce motion" toggle (cookie mirror): framer-motion needs it on the very first render.
  const reduceMotion = jar.get(REDUCE_MOTION_COOKIE)?.value === "1";
  return (
    // Font vars on <html> so the theme --font-* tokens resolve everywhere (teammates fix), plus i18n fallbacks.
    // suppressHydrationWarning: PREFS_SCRIPT adds data-text-size / data-reduce-motion before hydration.
    <html
      lang={LOCALE_META[locale].htmlLang}
      dir={LOCALE_META[locale].dir}
      data-reduce-motion={reduceMotion ? "true" : undefined}
      suppressHydrationWarning
      className={`${serif.variable} ${mono.variable} ${sans.variable} ${naskh.variable} ${notoSerifSC.variable} ${notoSansSC.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFS_SCRIPT }} />
      </head>
      <body className="antialiased">
        <I18nProvider initialLocale={locale}>
          <MotionProvider initialReduce={reduceMotion}>
            {/* Skip link + accessibility settings, on every page. */}
            <AccessibilityBar />
            {children}
            {/* First-visit language chooser (replaces the always-visible top-right picker). */}
            <LanguageDialog />
          </MotionProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
