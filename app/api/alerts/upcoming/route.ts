import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { alertsForFixtures } from "@/lib/ml/patterns";
import { loadLatestStudyCached, loadPlayedMatchesCached } from "@/lib/ml/store";

export const dynamic = "force-dynamic";

const requestSchema = z.object({
  fixtures: z
    .array(
      z.object({
        home: z.string().min(1),
        away: z.string().min(1),
        round: z.number().int().positive(),
        seasonId: z.string().optional(),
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

/** Quels cas de figure repérés par l'étude concernent les matchs à venir ? */
export async function POST(req: NextRequest) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      { error: "DATABASE_URL n'est pas défini sur ce déploiement." },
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
    const alerts = latest?.result.patterns?.alerts ?? [];
    const matches = await loadPlayedMatchesCached();
    const hits = alertsForFixtures(matches, parsed.data.fixtures, alerts);
    return NextResponse.json({
      generatedAt: new Date().toISOString(),
      studyAt: latest?.generatedAt ?? null,
      activeAlerts: alerts.length,
      hits,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erreur des cas de figure.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
