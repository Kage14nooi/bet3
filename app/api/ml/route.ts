import { NextResponse } from "next/server";
import { loadHistory, loadLatestStudy } from "@/lib/ml/store";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      { configured: false, error: "DATABASE_URL n'est pas defini sur ce deploiement." },
      { status: 200 },
    );
  }
  try {
    const [latest, history] = await Promise.all([loadLatestStudy(), loadHistory()]);
    return NextResponse.json({ configured: true, latest, history });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erreur de lecture ML.";
    return NextResponse.json({ configured: true, error: message }, { status: 500 });
  }
}
