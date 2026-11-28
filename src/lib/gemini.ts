import { GoogleGenAI } from "@google/genai";

// Server-only. Never import this from a client component.
// gemini-2.5-flash: free tier includes Google Search (and Maps) grounding.
export const MODEL = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";

export function getGemini() {
  const apiKey = process.env.GEMINI_API_KEY;
  return apiKey ? new GoogleGenAI({ apiKey }) : null;
}
