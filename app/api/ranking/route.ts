import { NextResponse } from "next/server";
import { fetchRanking } from "@/lib/sportyApi";

export const dynamic = "force-dynamic";

/** Classement en direct : copie fidele du classement de Bet261, jamais mis en cache. */
export async function GET() {
  try {
    const teams = await fetchRanking("8035");
    return NextResponse.json({ updatedAt: new Date().toISOString(), teams });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erreur de classement.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
