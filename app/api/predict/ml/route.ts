import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { predictWithCoefficients } from "@/lib/ml/core";
import { loadLatestStudyCached, loadPlayedMatchesCached } from "@/lib/ml/store";

export const dynamic = "force-dynamic";

const requestSchema = z.object({
  fixtures: z
    .array(
      z.object({
        matchId: z.number().int(),
        round: z.number().int().positive(),
        scheduledAt: z.string(),
        seasonId: z.string().optional(),
        home: z.string().min(1),
        away: z.string().min(1),
        odds: z.object({
          home: z.number().nullable(),
          draw: z.number().nullable(),
          away: z.number().nullable(),
        }),
      }),
    )
    .min(1)
    .max(40),
});

export async function POST(req: NextRequest) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      { error: "DATABASE_URL n'est pas défini sur ce déploiement : le modèle appris est introuvable." },
      { status: 503 },
    );
  }

  try {
    const parsed = requestSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Payload invalide." },
        { status: 400 },
      );
    }

    const latest = await loadLatestStudyCached();
    const coefficients = latest?.result.model_coefficients;
    if (!latest || !coefficients) {
      return NextResponse.json(
        { error: "Aucun modèle appris pour l'instant. Le premier entraînement automatique n'a pas encore eu lieu." },
        { status: 422 },
      );
    }

    const matches = await loadPlayedMatchesCached();
    const predictions = predictWithCoefficients(matches, parsed.data.fixtures, coefficients);
    const r = latest.result;

    return NextResponse.json({
      generatedAt: new Date().toISOString(),
      model: {
        trainedAt: latest.generatedAt,
        validated: r.validated,
        verdict: r.verdict,
        matchesWithOdds: r.matchesWithOdds,
        nTest: r.nTest,
        smokeTest: r.smokeTest,
        accuracy: r.model.accuracy,
        marketAccuracy: r.market.accuracy,
        logLoss: r.model.logLoss,
        marketLogLoss: r.market.logLoss,
      },
      predictions,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erreur PrédiML.";
    // Ancien modele (moins de variables) : en attente du prochain entrainement.
    const updating = message.includes("mise a jour");
    return NextResponse.json({ error: message }, { status: updating ? 422 : 500 });
  }
}
