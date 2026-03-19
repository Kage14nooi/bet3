import { NextRequest, NextResponse } from "next/server";
import { groqAnalysis, extractJSON } from "@/lib/groq";
import { buildAnalysisPrompt } from "@/lib/prompts";
import type { Match, AnalysisResult } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const { matches } = (await req.json()) as { matches: Match[] };
    if (!matches?.length)
      return NextResponse.json({ error: "matches requis" }, { status: 400 });

    const raw = await groqAnalysis(buildAnalysisPrompt(matches));
    const data = extractJSON<AnalysisResult>(raw);
    return NextResponse.json({ success: true, data });
  } catch (e: unknown) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
