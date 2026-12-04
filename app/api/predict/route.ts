import { NextRequest, NextResponse } from "next/server";
import { groqAnalysis, extractJSON } from "@/lib/groq";
import { buildOver6Prompt, mergeOver6Results } from "@/lib/preprompte";
import type { Match, Fixture } from "@/types";

export async function POST(req: NextRequest) {
  console.log("╔══════════════════════════════════════╗");
  console.log("║       OVER6 PREDICTION API           ║");
  console.log("╚══════════════════════════════════════╝");

  try {
    const body = await req.json();
    const { matches, fixtures, day } = body ?? {};

    // ── Validation ──────────────────────────────────────────────
    if (!Array.isArray(matches) || matches.length < 10)
      return NextResponse.json(
        { error: "Au moins 10 matchs historiques requis." },
        { status: 400 },
      );
    if (!Array.isArray(fixtures) || fixtures.length === 0)
      return NextResponse.json(
        { error: "fixtures[] requis (matchs à prédire)." },
        { status: 400 },
      );
    if (!day)
      return NextResponse.json({ error: "day requis." }, { status: 400 });

    console.log(
      `📥 ${matches.length} matchs historiques | ${fixtures.length} fixtures | J${day}`,
    );

    // ── Prompt compact ──────────────────────────────────────────
    const prompt = buildOver6Prompt(
      matches as Match[],
      fixtures as Fixture[],
      day,
    );

    console.log(`✅ Prompt construit : ${prompt.length} chars`);

    // ── Appel IA ────────────────────────────────────────────────
    const raw = await groqAnalysis(prompt);
    console.log(`✅ Réponse IA : ${raw?.length ?? 0} chars`);
    console.log("  Début :", raw?.slice(0, 200));

    const aiResult = extractJSON<{ predictions: any[] }>(raw);

    if (!aiResult?.predictions?.length)
      throw new Error("L'IA n'a retourné aucune prédiction.");

    // ── Fusion données précalculées + IA ────────────────────────
    const result = mergeOver6Results(
      aiResult.predictions,
      matches as Match[],
      fixtures as Fixture[],
      day,
    );

    console.log("╔══════════════════════════════════════╗");
    console.log(
      `║  ✅ ${result.total_matches} matchs | ${result.playable_count} jouables`,
    );
    console.log(
      `║  Phase: ${result.phase} | AvgGoals: ${result.league_avg_goals}`,
    );
    console.log("╚══════════════════════════════════════╝");

    return NextResponse.json(result);
  } catch (e: any) {
    console.error("❌ ERREUR Over6 :", e.message);
    return NextResponse.json(
      {
        error: e.message,
        stack: process.env.NODE_ENV === "development" ? e.stack : undefined,
      },
      { status: 500 },
    );
  }
}
