import { NextResponse } from "next/server";
import { fetchUpcomingBetMarkets } from "@/lib/sportyApi";
import { computeSafeBets } from "@/lib/safeBets";
import { computeOpportunities } from "@/lib/opportunities";
import { computeAlerts, loadTeamForms } from "@/lib/patternAlerts";

export const dynamic = "force-dynamic";

/** Les trois paris (Plus de 1,5 buts, double chance, favori >= 60 %) de chaque match du prochain round. */
export async function GET() {
  try {
    const list = await fetchUpcomingBetMarkets();
    let forms: Awaited<ReturnType<typeof loadTeamForms>> = {};
    try { forms = await loadTeamForms([...new Set(list.flatMap((m) => [m.home, m.away]))]); } catch { /* alertes de schema facultatives */ }
    const matches = list.map((m) => ({
      matchId: m.matchId,
      seasonId: m.seasonId,
      round: m.round,
      scheduledAt: m.scheduledAt,
      home: m.home,
      away: m.away,
      odds: m.odds,
      bets: computeSafeBets({ odds: m.odds, doubleChance: m.doubleChance, over15: m.over15, under15: m.under15 }),
      opps: computeOpportunities({ home: m.home, away: m.away, round: m.round, odds: m.odds, bttsYes: m.bttsYes, bttsNo: m.bttsNo, scoreExact: m.scoreExact }),
      alerts: computeAlerts(m.home, m.away, forms),
    }));
    return NextResponse.json({ generatedAt: new Date().toISOString(), matches });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erreur de chargement des matchs.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
