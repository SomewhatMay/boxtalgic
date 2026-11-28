import { GoogleGenAI } from "@google/genai";

// Server-only. Never import this from a client component.
// Free tier (verified 2026-11-28): googleSearch grounding returns 429, so research uses our own
// function-calling tools (src/lib/research). flash-lite is fast (~0.5s/turn) and good at tool calls.
export const MODEL = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";

// Fallback order on 429/5xx (after one retry) or if a model rejects tools.
export const MODEL_CHAIN = ["gemini-3.5-flash-lite", "gemini-4-hydrogen", "gemma-4-26b-a4b-it"];

export function getGemini() {
  const apiKey = process.env.GEMINI_API_KEY;
  return apiKey ? new GoogleGenAI({ apiKey }) : null;
}
