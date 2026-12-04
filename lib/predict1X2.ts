import type {
  Match,
  Confidence,
  OneXTwoPredictionResult,
  TeamFormSummary,
  PredictedWinner,
  UpcomingFixture,
} from "@/types";
import { buildStats, simulateFixture } from "@/lib/engine";

const MARKET_WEIGHT = 0.9;

function marketProbabilities(
  odds: UpcomingFixture["odds"],
): { home: number; draw: number; away: number } | null {
  const selections = [odds.home, odds.draw, odds.away];
  if (
    selections.some((odd) => odd === null || !Number.isFinite(odd) || odd <= 1)
  ) {
    return null;
  }

  const implied = selections.map((odd) => 1 / (odd as number));
  const total = implied.reduce((sum, probability) => sum + probability, 0);

  return {
    home: implied[0] / total,
    draw: implied[1] / total,
    away: implied[2] / total,
  };
}

function normalizeTeam(name: string): string {
  return name.toLowerCase().replace(/\s+/g, "").replace(/\./g, "").trim();
}

function summarizeTeamForm(
  matches: Match[],
  teamName: string,
): TeamFormSummary {
  const teamKey = normalizeTeam(teamName);
  const recentMatches = matches
    .filter(
      (match) =>
        normalizeTeam(match.home) === teamKey ||
        normalizeTeam(match.away) === teamKey,
    )
    .slice(-5);

  let wins = 0;
  let draws = 0;
  let losses = 0;
  let goalsFor = 0;
  let goalsAgainst = 0;
  let results = "";

  for (const match of recentMatches) {
    const isHome = normalizeTeam(match.home) === teamKey;
    const scored = isHome ? match.home_goals : match.away_goals;
    const conceded = isHome ? match.away_goals : match.home_goals;
    goalsFor += scored;
    goalsAgainst += conceded;

    if (scored > conceded) {
      wins += 1;
      results += "W";
    } else if (scored === conceded) {
      draws += 1;
      results += "D";
    } else {
      losses += 1;
      results += "L";
    }
  }

  return {
    matches: recentMatches.length,
    results,
    wins,
    draws,
    losses,
    points: wins * 3 + draws,
    goalsFor,
    goalsAgainst,
  };
}

function theoreticalReturns(
  odds: UpcomingFixture["odds"],
  probabilities: { home: number; draw: number; away: number },
) {
  if (
    odds.home === null ||
    odds.draw === null ||
    odds.away === null ||
    odds.home <= 1 ||
    odds.draw <= 1 ||
    odds.away <= 1
  ) {
    return null;
  }

  return {
    home: (probabilities.home * odds.home - 1) * 100,
    draw: (probabilities.draw * odds.draw - 1) * 100,
    away: (probabilities.away * odds.away - 1) * 100,
  };
}

export function predictSeason1X2(
  matches: Match[],
  fixtures: UpcomingFixture[],
  day: number,
): OneXTwoPredictionResult {
  const validMatches = matches.filter(
    (match) =>
      match.home &&
      match.away &&
      Number.isInteger(match.home_goals) &&
      match.home_goals >= 0 &&
      Number.isInteger(match.away_goals) &&
      match.away_goals >= 0,
  );

  if (validMatches.length < 10) {
    throw new Error("Au moins 10 resultats historiques sont requis.");
  }
  if (!fixtures.length) {
    throw new Error("Aucun match a predire.");
  }

  const orderedMatches = [...validMatches].sort((a, b) => a.day - b.day);
  const stats = buildStats(orderedMatches);
  const predictions = fixtures.map((fixture) => {
    const model = simulateFixture(fixture, stats);
    const eloPoisson = {
      home: model.home_win_prob / 100,
      draw: model.draw_prob / 100,
      away: model.away_win_prob / 100,
    };
    const market = marketProbabilities(fixture.odds);
    // Mesure walk-forward sur l'archive Neon (430 matchs avec cotes) : Elo/Poisson
    // seul = 52 % de precision / log loss 1,00 ; cotes seules = 57,6 % / 0,970 ; le
    // meilleur melange sur la periode de decouverte est ~90 % cotes + 10 % Elo/Poisson.
    // Sans cotes, on retombe sur Elo/Poisson seul.
    const modelProbabilities = market
      ? {
          home: MARKET_WEIGHT * market.home + (1 - MARKET_WEIGHT) * eloPoisson.home,
          draw: MARKET_WEIGHT * market.draw + (1 - MARKET_WEIGHT) * eloPoisson.draw,
          away: MARKET_WEIGHT * market.away + (1 - MARKET_WEIGHT) * eloPoisson.away,
        }
      : eloPoisson;
    const best = Math.max(
      modelProbabilities.home,
      modelProbabilities.draw,
      modelProbabilities.away,
    );
    const predictedWinner: PredictedWinner =
      modelProbabilities.home === best
        ? "home"
        : modelProbabilities.away === best
          ? "away"
          : "draw";
    const confidence: Confidence =
      best >= 0.6 ? "high" : best >= 0.45 ? "medium" : "low";
    const dataWarnings = [
      market
        ? "Probabilites = 90 % cotes du marche + 10 % Elo/Poisson (melange mesure sur l'archive)."
        : "Cotes indisponibles : Elo/Poisson seul, moins fiable que les cotes.",
      "Les cotes du jeu sont le meilleur indicateur mesure ; l'ecart avec le marche reste faible.",
    ];

    if (!market) {
      dataWarnings.push("Cotes 1X2 completes indisponibles pour comparaison.");
    }
    if (model.home_matches_at_home < 5) {
      dataWarnings.push(
        "Petit echantillon de matchs a domicile pour l'equipe locale.",
      );
    }
    if (model.away_matches_away < 5) {
      dataWarnings.push(
        "Petit echantillon de matchs a l'exterieur pour l'equipe visiteuse.",
      );
    }

    const impliedTotal =
      fixture.odds.home != null &&
      fixture.odds.draw != null &&
      fixture.odds.away != null &&
      fixture.odds.home > 1 &&
      fixture.odds.draw > 1 &&
      fixture.odds.away > 1
        ? 1 / fixture.odds.home + 1 / fixture.odds.draw + 1 / fixture.odds.away
        : null;

    return {
      matchId: fixture.matchId,
      seasonId: fixture.seasonId,
      round: fixture.round,
      scheduledAt: fixture.scheduledAt,
      home: fixture.home,
      away: fixture.away,
      odds: fixture.odds,
      modelProbabilities,
      marketProbabilities: market,
      edgePercentagePoints: market
        ? {
            home: (modelProbabilities.home - market.home) * 100,
            draw: (modelProbabilities.draw - market.draw) * 100,
            away: (modelProbabilities.away - market.away) * 100,
          }
        : null,
      theoreticalReturnPercentage: theoreticalReturns(
        fixture.odds,
        modelProbabilities,
      ),
      marketOverroundPercentage:
        impliedTotal === null ? null : (impliedTotal - 1) * 100,
      predictedWinner,
      confidence,
      expectedGoalsHome: model.expected_goals_home,
      expectedGoalsAway: model.expected_goals_away,
      mostLikelyScore: model.best_score_by_outcome[predictedWinner],
      predictedTotalGoals: model.predicted_total_goals,
      totalGoalsProbabilities: model.total_goals_probs,
      homeForm: summarizeTeamForm(orderedMatches, fixture.home),
      awayForm: summarizeTeamForm(orderedMatches, fixture.away),
      homeAtHomeMatches: model.home_matches_at_home,
      awayAwayMatches: model.away_matches_away,
      homeElo: model.home_elo,
      awayElo: model.away_elo,
      venueStats: {
        homeAttack: model.home_attack_avg,
        homeDefense: model.home_defense_avg,
        awayAttack: model.away_attack_avg,
        awayDefense: model.away_defense_avg,
        leagueAverageGoalsPerTeam: model.league_average_goals_per_team,
      },
      dataWarnings,
    };
  });

  return {
    day,
    generatedAt: new Date().toISOString(),
    historicalMatchCount: validMatches.length,
    predictions,
  };
}
