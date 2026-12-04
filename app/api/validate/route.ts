import { NextRequest, NextResponse } from "next/server";
import { groqAnalysis, extractJSON } from "@/lib/groq";
import { buildValidationPrompt } from "@/lib/prompts";
import type { OcrResultsPayload } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const { payload } = await req.json();
    if (!payload?.matches?.length)
      return NextResponse.json({ error: "payload.matches requis" }, { status: 400 });

    const raw = await groqAnalysis(buildValidationPrompt(payload));
    const data = extractJSON<OcrResultsPayload>(raw);
    return NextResponse.json({ success: true, data });
  } catch (e: unknown) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
