import { NextRequest, NextResponse } from "next/server";
import { fetchResultRounds } from "@/lib/sportyApi";

export const dynamic = "force-dynamic";

/** Derniers resultats par journee (jamais mis en cache). ?take=N (1 a 12). */
export async function GET(req: NextRequest) {
  const take = Math.min(12, Math.max(1, Number(new URL(req.url).searchParams.get("take") ?? 4) || 4));
  try {
    const rounds = await fetchResultRounds(take, "8035");
    return NextResponse.json({ updatedAt: new Date().toISOString(), rounds });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erreur de resultats.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
