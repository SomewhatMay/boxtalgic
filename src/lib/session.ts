"use client";
import type { Box, SurveyAnswers } from "./types";

// Survey -> box handoff via sessionStorage. /box falls back to mockBox when empty.
const BOX_KEY = "boxtalgic:box";
const ANSWERS_KEY = "boxtalgic:answers";

export function saveBox(box: Box) {
  try { sessionStorage.setItem(BOX_KEY, JSON.stringify(box)); } catch {}
}
export function loadBox(): Box | null {
  try { const v = sessionStorage.getItem(BOX_KEY); return v ? (JSON.parse(v) as Box) : null; } catch { return null; }
}
export function saveAnswers(a: SurveyAnswers) {
  try { sessionStorage.setItem(ANSWERS_KEY, JSON.stringify(a)); } catch {}
}
export function loadAnswers(): SurveyAnswers | null {
  try { const v = sessionStorage.getItem(ANSWERS_KEY); return v ? (JSON.parse(v) as SurveyAnswers) : null; } catch { return null; }
}
