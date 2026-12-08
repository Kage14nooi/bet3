import { NextResponse } from "next/server";
import { fetchUpcomingBetMarkets } from "@/lib/sportyApi";
import { fairFromOdds, getModel, predictMatch } from "@/lib/modeleE/engine";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Prédictions du modèle E pour le prochain round (lecture seule : un SELECT sur Neon, cache 1 h pour l'ajustement). ?refresh=1 recalcule le modèle. */
export async function GET(req: Request) {
  try {
    const refresh = new URL(req.url).searchParams.get("refresh") === "1";
    const [model, upcoming] = await Promise.all([getModel(refresh), fetchUpcomingBetMarkets()]);
    const matches = upcoming.map((m) => {
      const o = m.odds;
      const hasOdds = o.home && o.draw && o.away;
      if (!hasOdds) return { matchId: m.matchId, round: m.round, scheduledAt: m.scheduledAt, home: m.home, away: m.away, odds: o, ready: false as const };
      const p = fairFromOdds([o.home as number, o.draw as number, o.away as number]);
      const pr = predictMatch(model.fit, m.home, m.away, p);
      const top = [...pr.scores].map((v, c) => ({ c, v })).sort((a, b) => b.v - a.v).slice(0, 5).map(({ c, v }) => {
        const key = `${(c / 7) | 0}-${c % 7}`;
        return { score: key, p: v, bookOdds: m.scoreExact[key] ?? null };
      });
      return {
        matchId: m.matchId, round: m.round, scheduledAt: m.scheduledAt, home: m.home, away: m.away, odds: o, ready: true as const,
        p1x2: p, lamH: pr.lamH, lamA: pr.lamA, teamsKnown: pr.teamsKnown, eTotal: pr.eTotal, over: pr.over, ge5: pr.ge5, btts: pr.btts, top,
        book: { over15: m.over15, bttsYes: m.bttsYes, bttsNo: m.bttsNo },
      };
    });
    return NextResponse.json({
      generatedAt: new Date().toISOString(), modelAt: new Date(model.at).toISOString(), fitMatches: model.nRows,
      evaluation: model.evalRes, matches,
    });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Erreur du modèle E." }, { status: 502 });
  }
}
