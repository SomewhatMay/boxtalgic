import { NextResponse } from "next/server";
import { mockBox } from "@/lib/mockBox";
import { designBox } from "@/lib/research/pipeline";
import type { Box, SurveyAnswers } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60; // Vercel: the pipeline has a 44s internal deadline

// POST SurveyAnswers -> Box. Gemini researches with function calling (src/lib/research).
// ?mock=1 or no GEMINI_API_KEY -> mockBox.
export async function POST(req: Request) {
  const url = new URL(req.url);
  if (url.searchParams.get("mock") === "1" || !process.env.GEMINI_API_KEY) {
    await new Promise((r) => setTimeout(r, 1500)); // fake latency so the loading screen is visible
    return NextResponse.json<Box>(mockBox);
  }

  let answers: SurveyAnswers;
  try {
    const body = (await req.json()) as Partial<SurveyAnswers>;
    answers = {
      hometown: String(body.hometown ?? "").slice(0, 200),
      feeling: String(body.feeling ?? "").slice(0, 1000),
      foods: String(body.foods ?? "").slice(0, 1000),
      restaurants: String(body.restaurants ?? "").slice(0, 1000),
      memory: String(body.memory ?? "").slice(0, 2000),
    };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  if (!answers.hometown.trim()) return NextResponse.json({ error: "hometown is required" }, { status: 400 });

  const t = Date.now();
  try {
    const box = await designBox(answers);
    console.log(`[design-box] ok ${Date.now() - t}ms for "${answers.hometown}"`);
    return NextResponse.json<Box>(box);
  } catch (e) {
    console.error(`[design-box] failed after ${Date.now() - t}ms:`, e);
    return NextResponse.json({ error: "We couldn't design your box right now. Please try again." }, { status: 502 });
  }
}
