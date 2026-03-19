import { NextRequest, NextResponse } from "next/server";
import {
  fetchFullSeason,
  detectNextPhase,
  seasonToFixtures,
} from "@/lib/sportyApi";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const eventCategoryId = searchParams.get("eventCategoryId");
  const parentEventCategoryId =
    searchParams.get("parentEventCategoryId") ?? "8035";
  const includeFixtures = searchParams.get("fixtures") === "true";

  if (!eventCategoryId) {
    return NextResponse.json(
      { error: "eventCategoryId requis" },
      { status: 400 },
    );
  }

  try {
    console.log(`🏆 Fetch saison — eventCategoryId: ${eventCategoryId}`);

    const season = await fetchFullSeason(
      eventCategoryId,
      parentEventCategoryId,
    );
    const nextPhase = detectNextPhase(season);
    const fixtures = seasonToFixtures(season);
    const lastRound = season.rounds[season.rounds.length - 1];
    const nextRoundId = lastRound ? lastRound.roundNumber + 1 : 1;

    const roundsDetail = season.rounds.map((r) => ({
      roundId: r.roundId,
      roundNumber: r.roundNumber,
      expectedStart: r.expectedStart,
      totalMatches: r.summary.totalMatches,
      avgGoals: r.summary.avgGoals,
      over35Rate: r.summary.over35Rate,
      bttsRate: r.summary.bttsRate,
      homeWinRate: r.summary.homeWinRate,
      matches: r.matches.map((m, idx) => ({
        matchIndex: idx + 1,
        matchName: m.matchName,
        homeName: m.homeName,
        awayName: m.awayName,
        homeGoals: m.homeScore,
        awayGoals: m.awayScore,
        halfTimeHome: m.halfTimeHome,
        halfTimeAway: m.halfTimeAway,
        totalGoals: m.totalGoals,
        score: `${m.homeScore}-${m.awayScore}`,
        btts: m.hadBTTS,
        over25: m.over25,
        over35: m.over35,
        over45: m.over45,
      })),
    }));

    const data = {
      eventCategoryId,
      parentEventCategoryId,
      completedRounds: season.completedRounds,
      totalRounds: season.totalRounds,
      nextRoundId,
      nextPhase,
      seasonSummary: season.seasonSummary,
      fixtures,
      roundsDetail,
      recentRounds: roundsDetail.slice(-5).map(({ matches, ...r }) => r),
    };

    const response = { ...data };
    if (!includeFixtures) delete (response as any).fixtures;

    return NextResponse.json(response);
  } catch (e: any) {
    console.error("❌ Erreur fetch saison:", e.message);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
