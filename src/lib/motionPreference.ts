"use client";

import { createContext, useContext, useSyncExternalStore } from "react";
import { REDUCE_MOTION_COOKIE } from "./a11yPrefs";

// Site-level "Reduce motion" setting (for the accessibility bar's toggle), combined with the OS setting.
const STORAGE_KEY = "reduce-motion";
const CHANGE_EVENT = "reduce-motion-change";
const ONE_YEAR_S = 60 * 60 * 24 * 365;

/** Writes the cookie mirror (read by the root layout on the server). */
export function writeReduceMotionCookie(on: boolean): void {
  try {
    document.cookie = `${REDUCE_MOTION_COOKIE}=${on ? "1" : "0"}; path=/; max-age=${ONE_YEAR_S}; samesite=lax`;
  } catch {
    /* cookies blocked: the client value still applies after hydration */
  }
}

export function setSiteReduceMotion(on: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY, on ? "1" : "0");
  } catch (error) {
    console.error("[motion] could not save preference", error);
  }
  writeReduceMotionCookie(on);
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

export function readSiteReduceMotion(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false; // storage blocked: fall back to the OS setting only
  }
}

function readPreference(): boolean {
  return window.matchMedia(OS_QUERY).matches || readSiteReduceMotion();
}

/**
 * The server's view of the site toggle (its cookie), provided by MotionProvider. Used as the hydration value so
 * the server HTML, the first client render and framer-motion (which reads reducedMotion only when an element is
 * created) all agree from the first frame.
 */
export const ReduceMotionDefault = createContext(false);

/**
 * True when the OS asks for reduced motion OR the site toggle is on.
 * During hydration it renders the server's value (the cookie), then the live one — no mismatch.
 */
export function useReduceMotion(): boolean {
  const serverValue = useContext(ReduceMotionDefault);
  return useSyncExternalStore(subscribe, readPreference, () => serverValue);
}
