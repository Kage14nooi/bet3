import { NextRequest, NextResponse } from "next/server";
import { groqVision, extractJSON } from "@/lib/groq";
import { PROMPT_OCR_FIXTURES } from "@/lib/prompts";
import type { OcrFixturesPayload } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const { imageBase64, mimeType } = await req.json();
    if (!imageBase64 || !mimeType)
      return NextResponse.json(
        { error: "imageBase64 et mimeType requis" },
        { status: 400 },
      );

    const raw = await groqVision(imageBase64, mimeType, PROMPT_OCR_FIXTURES);
    const data = extractJSON<OcrFixturesPayload>(raw);
    return NextResponse.json({ success: true, data });
  } catch (e: unknown) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
