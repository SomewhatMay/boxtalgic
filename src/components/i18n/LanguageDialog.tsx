"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useId, useRef, useState } from "react";
import { SHOW_LANGUAGE_POPUP_EVERY_VISIT } from "@/lib/config";
import { detectLocale, isLocale, LOCALE_META, readStoredLocale, type Locale } from "@/lib/i18n/config";
import { translate } from "@/lib/i18n/translate";
import { LANGUAGE_OPTIONS, LANGUAGE_QUESTION } from "@/lib/languages";
import { useReduceMotion } from "@/lib/motionPreference";
import { useLocale } from "./I18nProvider";

const DISMISSED_KEY = "language-popup-dismissed"; // sessionStorage: closed without choosing
export const OPEN_A11Y_SETTINGS_EVENT = "open-accessibility-settings"; // AccessibilityBar listens
const CLOSE_MS = 300;

function dismissedThisSession(): boolean {
  try {
    return sessionStorage.getItem(DISMISSED_KEY) === "1";
  } catch {
    return false;
  }
}

function rememberDismissed() {
  try {
    sessionStorage.setItem(DISMISSED_KEY, "1");
  } catch {
    /* storage blocked: it may show again on the next load */
  }
}

/** Move focus to the page's H1 (made focusable just for this) so keyboard users land at the top. */
function focusPageHeading() {
  const h1 = document.querySelector<HTMLElement>("main h1, h1");
  if (!h1) return;
  if (!h1.hasAttribute("tabindex")) h1.setAttribute("tabindex", "-1");
  h1.focus({ preventScroll: true });
}

export function LanguageDialog() {
  // useSearchParams needs a Suspense boundary in the App Router.
  return (
    <Suspense fallback={null}>
      <LanguageDialogInner />
    </Suspense>
  );
}

/**
 * Large first-visit language pop-up (native <dialog> + showModal: focus is trapped and the page is inert).
 * Opens when no language has been chosen yet, on every homepage load in demo mode
 * (SHOW_LANGUAGE_POPUP_EVERY_VISIT), or with ?choose-language on any page.
 */
function LanguageDialogInner() {
  const { setLocale } = useLocale();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const reduceMotion = useReduceMotion();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [choice, setChoice] = useState<Locale>("en");
  const [closing, setClosing] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const ids = { title: useId(), desc: useId(), select: useId() };

  // Decide once per page load whether to open.
  useEffect(() => {
    const stored = readStoredLocale();
    const forced = searchParams.has("choose-language");
    const demo = SHOW_LANGUAGE_POPUP_EVERY_VISIT && pathname === "/";
    const firstVisit = stored === null && !dismissedThisSession();
    if (!forced && !demo && !firstVisit) return;
    setChoice(stored ?? detectLocale(navigator.language)); // last choice, else browser language, else English
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal(); // focus goes to the autofocused <select>
    // First load only: the pop-up is about entering the site, not each client-side navigation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Lock page scroll while open.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const sync = () => {
      document.documentElement.style.overflow = dialog.open ? "hidden" : "";
    };
    const observer = new MutationObserver(sync);
    observer.observe(dialog, { attributes: true, attributeFilter: ["open"] });
    return () => {
      observer.disconnect();
      document.documentElement.style.overflow = "";
    };
  }, []);

  const close = useCallback(
    (after?: () => void) => {
      const dialog = dialogRef.current;
      if (!dialog?.open) return;
      const finish = () => {
        dialog.close();
        setClosing(false);
        after?.();
      };
      if (reduceMotion) return finish();
      setClosing(true);
      window.setTimeout(finish, CLOSE_MS);
    },
    [reduceMotion],
  );

  const dismiss = () => {
    rememberDismissed(); // keep the current/browser language; don't ask again this session
    close(focusPageHeading);
  };

  const confirm = () => {
    setLocale(choice); // saves (cookie + localStorage), switches the site in place, sets <html lang dir>
    setAnnouncement(translate(choice, "ui.lang.changed", { language: LOCALE_META[choice].native }));
    close(focusPageHeading);
  };

  const openSettings = () => {
    rememberDismissed();
    close(() => window.dispatchEvent(new Event(OPEN_A11Y_SETTINGS_EVENT)));
  };

  const t = (key: Parameters<typeof translate>[1]) => translate(choice, key);

  return (
    <>
      {/* Announced in the NEW language after choosing. Outside the dialog so it survives closing. */}
      <p aria-live="polite" className="sr-only" lang={LOCALE_META[choice].htmlLang}>
        {announcement}
      </p>

      <dialog
        ref={dialogRef}
        aria-labelledby={ids.title}
        aria-describedby={ids.desc}
        lang="en"
        onCancel={(e) => {
          e.preventDefault(); // Esc: animate out like the CLOSE button
          dismiss();
        }}
        className={`m-auto overflow-y-auto border border-ink bg-paper p-6 text-ink backdrop:bg-paper/92 max-md:h-dvh max-md:max-h-none max-md:w-screen max-md:max-w-none max-md:border-0 md:max-h-[88vh] md:w-[min(880px,92vw)] md:p-16 ${
          closing ? "dialog-out" : "dialog-in"
        }`}
      >
        <div className="flex flex-col gap-8">
          <div className="flex items-start justify-between gap-4">
            <p className="label pt-3 text-muted">Welcome to Boxstolgic</p>
            <button
              type="button"
              onClick={dismiss}
              className="label -me-3 -mt-1 inline-flex min-h-11 min-w-11 items-center justify-center px-3 underline underline-offset-4"
            >
              Close <span aria-hidden className="ms-2">✕</span>
            </button>
          </div>

          <div className="flex flex-col gap-4">
            <h2 id={ids.title} className="font-serif text-[clamp(40px,6vw,72px)] leading-[1.02]">
              What language do you speak?
            </h2>
            {/* DRAFT — needs native speaker review (strings in lib/languages.ts). */}
            {/* items-start + w-fit: each line keeps its own direction but all line up with the heading. */}
            <ul id={ids.desc} className="flex flex-col items-start gap-1 text-[18px] leading-[1.5] text-muted">
              {LANGUAGE_QUESTION.map((q) => (
                <li key={q.lang} lang={q.lang} dir={q.dir} className="w-fit">
                  {q.text}
                </li>
              ))}
            </ul>
          </div>

          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              confirm();
            }}
          >
            <label htmlFor={ids.select} className="label">
              Choose your language / <span lang="fr">Choisissez votre langue</span>
            </label>
            <div className="relative">
              <select
                id={ids.select}
                autoFocus
                value={choice}
                onChange={(e) => {
                  if (isLocale(e.target.value)) setChoice(e.target.value);
                }}
                className="h-16 w-full appearance-none rounded-none border border-ink bg-paper pe-14 ps-5 text-[20px]"
              >
                {LANGUAGE_OPTIONS.map((o) => (
                  <option key={o.code} value={o.code} lang={o.lang} dir={o.dir}>
                    {o.label}
                  </option>
                ))}
              </select>
              <span aria-hidden className="pointer-events-none absolute end-5 top-1/2 -translate-y-1/2 text-[20px]">
                ▾
              </span>
            </div>
            <button
              type="submit"
              lang={LOCALE_META[choice].htmlLang}
              dir={LOCALE_META[choice].dir}
              className="btn h-16 w-full gap-3 bg-ink text-paper hover:bg-paper hover:text-ink"
            >
              {t("ui.lang.continue")} <span aria-hidden className="inline-block rtl:-scale-x-100">▸</span>
            </button>
          </form>

          <button
            type="button"
            onClick={openSettings}
            lang={LOCALE_META[choice].htmlLang}
            className="label inline-flex min-h-11 items-center gap-2 self-start normal-case underline underline-offset-4"
          >
            <span aria-hidden className="inline-block rtl:-scale-x-100">▸</span> {t("ui.lang.more")}
          </button>
        </div>
      </dialog>
    </>
  );
}
