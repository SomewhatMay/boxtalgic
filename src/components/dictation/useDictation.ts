"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Locale } from "@/lib/i18n/config";

// Browser dictation via the Web Speech API (Chrome, Edge, Safari). No keys, no server.
// Firefox has no SpeechRecognition, so `supported` is false there and the button hides.

/** recognition.lang per site locale. */
export const SPEECH_LANG: Record<Locale, string> = { en: "en-US", fr: "fr-FR", es: "es-ES", ur: "ur-PK", zh: "zh-CN" };

const SILENCE_MS = 2500;

// Minimal typings: SpeechRecognition is not in TS's DOM lib.
type Alt = { transcript: string };
type Result = { isFinal: boolean; 0: Alt; length: number };
type ResultEvent = { resultIndex: number; results: { length: number; [i: number]: Result } };
type ErrorEvent = { error: string };
export type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: ResultEvent) => void) | null;
  onerror: ((e: ErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type RecognitionCtor = new () => Recognition;

function getCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const noop = () => () => {};
/** False on the server and first paint (no hydration mismatch), then the real answer. */
function useSupported() {
  return useSyncExternalStore(noop, () => !!getCtor(), () => false);
}

export type DictationNote = "denied" | "noSpeech" | "unavailable" | "error" | null;

type Options = {
  locale: Locale;
  /** Current text; dictated words are appended after it. */
  value: string;
  onChange: (v: string) => void;
  /** Fired once listening ends with the committed text (e.g. to refocus the input). */
  onEnd?: () => void;
};

export function useDictation({ locale, value, onChange, onEnd }: Options) {
  const supported = useSupported();
  const [listening, setListening] = useState(false);
  const [note, setNote] = useState<DictationNote>(null);
  const rec = useRef<Recognition | null>(null);
  const silence = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // Latest props for the recognition callbacks (they outlive renders).
  const latest = useRef({ value, onChange, onEnd });
  useEffect(() => {
    latest.current = { value, onChange, onEnd };
  });

  const clearSilence = () => clearTimeout(silence.current);

  const stop = useCallback(() => {
    clearSilence();
    rec.current?.stop(); // onend commits and resets
  }, []);

  /** Drop the session without writing anything more (the user started typing). */
  const cancel = useCallback(() => {
    const r = rec.current;
    if (!r) return;
    clearSilence();
    r.onresult = r.onerror = r.onend = null;
    rec.current = null;
    r.abort();
    setListening(false);
  }, []);

  const start = useCallback(() => {
    const Ctor = getCtor();
    if (!Ctor || rec.current) return;
    const r = new Ctor();
    r.lang = SPEECH_LANG[locale];
    r.continuous = true;
    r.interimResults = true;

    const typed = latest.current.value;
    const base = typed && !/\s$/.test(typed) ? `${typed} ` : typed;
    let text = typed;

    const armSilence = () => {
      clearSilence();
      silence.current = setTimeout(() => r.stop(), SILENCE_MS);
    };

    r.onresult = (e) => {
      // In continuous mode `results` holds the whole session: finals first, then the live interim.
      let finals = "";
      let interim = "";
      for (let i = 0; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) finals += res[0].transcript;
        else interim += res[0].transcript;
      }
      const spoken = `${finals}${interim}`.replace(/\s+/g, " ").trimStart();
      text = base + spoken;
      latest.current.onChange(text);
      armSilence();
    };
    r.onerror = (e) => {
      if (e.error === "aborted") return;
      console.warn("[dictation] recognition error:", e.error);
      setNote(
        e.error === "not-allowed" ? "denied"
        : e.error === "no-speech" ? "noSpeech"
        // network / service-not-allowed / language-not-supported: the browser has no working speech
        // service (Brave, Arc, Electron/embedded previews, some Chromium builds) or none for this language.
        : e.error === "network" || e.error === "service-not-allowed" || e.error === "language-not-supported" ? "unavailable"
        : "error",
      );
    };
    r.onend = () => {
      clearSilence();
      rec.current = null;
      setListening(false);
      // Commit what we heard (keep an unfinished interim rather than lose words).
      const committed = text.replace(/\s+$/, "");
      if (committed !== latest.current.value) latest.current.onChange(committed);
      latest.current.onEnd?.();
    };

    rec.current = r;
    setNote(null);
    try {
      r.start();
      setListening(true);
      armSilence();
    } catch {
      rec.current = null;
      setNote("error");
    }
  }, [locale]);

  const toggle = useCallback(() => (rec.current ? stop() : start()), [start, stop]);

  // Escape stops; leaving the step aborts.
  useEffect(() => {
    if (!listening) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        stop();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [listening, stop]);
  // Unmount or a switched language: drop the session.
  useEffect(() => cancel, [locale, cancel]);

  // Notes fade on their own.
  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(null), 6000);
    return () => clearTimeout(t);
  }, [note]);

  return { supported, listening, note, toggle, stop, cancel };
}

export type Dictation = ReturnType<typeof useDictation>;
