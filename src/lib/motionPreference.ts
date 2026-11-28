"use client";

import { useSyncExternalStore } from "react";

// Site-level "Reduce motion" setting (for the accessibility bar's toggle), combined with the OS setting.
const STORAGE_KEY = "reduce-motion";
const CHANGE_EVENT = "reduce-motion-change";

export function setSiteReduceMotion(on: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY, on ? "1" : "0");
  } catch (error) {
    console.error("[motion] could not save preference", error);
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

const OS_QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(OS_QUERY);
  media.addEventListener("change", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    media.removeEventListener("change", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function readSiteSetting(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false; // storage blocked: fall back to the OS setting only
  }
}

function readPreference(): boolean {
  return window.matchMedia(OS_QUERY).matches || readSiteSetting();
}

/**
 * True when the OS asks for reduced motion OR the site toggle is on.
 * useSyncExternalStore renders the server value (false) during hydration, then the real one — no mismatch.
 */
export function useReduceMotion(): boolean {
  return useSyncExternalStore(subscribe, readPreference, () => false);
}
