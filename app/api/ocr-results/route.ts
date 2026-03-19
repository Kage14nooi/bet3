import { NextRequest, NextResponse } from "next/server";
import { groqVision, extractJSON } from "@/lib/groq";
import { PROMPT_OCR_RESULTS } from "@/lib/prompts";
import type { OcrResultsPayload } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const { imageBase64, mimeType } = await req.json();

    if (!imageBase64 || !mimeType) {
      return NextResponse.json(
        { error: "imageBase64 et mimeType requis" },
        { status: 400 },
      );
    }

    // 🔹 Appel IA Vision
    const raw = await groqVision(imageBase64, mimeType, PROMPT_OCR_RESULTS);

    // 🔹 Extraction JSON sécurisé
    const data = extractJSON<OcrResultsPayload>(raw);

    return NextResponse.json({ success: true, data });
  } catch (e: unknown) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
