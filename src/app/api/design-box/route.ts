import { NextResponse } from "next/server";
import { mockBox } from "@/lib/mockBox";
import type { Box, SurveyAnswers } from "@/lib/types";

// POST SurveyAnswers -> Box. Currently returns the mock; the research pipeline goes here.
export async function POST(req: Request) {
  const answers = (await req.json()) as SurveyAnswers;
  void answers;
  await new Promise((r) => setTimeout(r, 1500)); // fake latency so the loading screen is visible
  return NextResponse.json<Box>(mockBox);
}
