// :::::::::::::::::::::::::::::::test amelioration
import type { Match } from "@/types";

type TeamStatsInternal = {
  homeGoalsFor: number;
  homeGoalsAgainst: number;
  awayGoalsFor: number;
  awayGoalsAgainst: number;
  homeGames: number;
  awayGames: number;
  elo: number;
};

type LeagueStats = {
  teams: Record<string, TeamStatsInternal>;
  averageGoalsPerTeam: number;
  matchCount: number;
  totalGoalsDist: number[]; // repartition observee du total de buts, index 0..6
};

const INITIAL_ELO = 1500;
const K = 20;
const HOME_ADVANTAGE = 50;

const MAX_GOALS = 6;
const TOTAL_BLEND = 0.5; // part de la repartition observee dans le total de buts

function normalize(name: string) {
  return name?.toLowerCase().replace(/\s+/g, "").replace(/\./g, "").trim();
}

/* =========================
   BUILD STATS
========================= */
export function buildStats(matches: Match[]): LeagueStats {
  const teams: Record<string, TeamStatsInternal> = {};

  const getTeam = (name: string) => {
    const key = normalize(name);
    if (!teams[key]) {
      teams[key] = {
        homeGoalsFor: 0,
        homeGoalsAgainst: 0,
        awayGoalsFor: 0,
        awayGoalsAgainst: 0,
        homeGames: 0,
        awayGames: 0,
        elo: INITIAL_ELO,
      };
    }
    return teams[key];
  };

  matches.forEach((m) => {
    const home = getTeam(m.home);
    const away = getTeam(m.away);

    home.homeGoalsFor += m.home_goals;
    home.homeGoalsAgainst += m.away_goals;
    home.homeGames++;

    away.awayGoalsFor += m.away_goals;
    away.awayGoalsAgainst += m.home_goals;
    away.awayGames++;

    const expectedHome =
      1 / (1 + Math.pow(10, (away.elo - (home.elo + HOME_ADVANTAGE)) / 400));

    let scoreHome = 0.5;
    if (m.home_goals > m.away_goals) scoreHome = 1;
    if (m.home_goals < m.away_goals) scoreHome = 0;

    home.elo += K * (scoreHome - expectedHome);
    away.elo += K * (1 - scoreHome - (1 - expectedHome));
  });

  const totalGoals = matches.reduce(
    (sum, match) => sum + match.home_goals + match.away_goals,
    0,
  );
  const averageGoalsPerTeam = matches.length
    ? totalGoals / (matches.length * 2)
    : 1.35;

  // Repartition reelle du total de buts (0..6) : le VFL ne depasse jamais 6.
  const totalGoalsDist: number[] = Array(MAX_GOALS + 1).fill(0);
  matches.forEach((m) => {
    totalGoalsDist[Math.min(MAX_GOALS, m.home_goals + m.away_goals)]++;
  });
  const dist = totalGoalsDist.map((c) => (matches.length ? c / matches.length : 1 / (MAX_GOALS + 1)));

  return {
    teams,
    averageGoalsPerTeam: averageGoalsPerTeam > 0 ? averageGoalsPerTeam : 1.35,
    matchCount: matches.length,
    totalGoalsDist: dist,
  };
}

/* =========================
   FACTORIAL
========================= */
function factorial(n: number): number {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}

/* =========================
   POISSON
========================= */
function poisson(lambda: number, k: number) {
  return (Math.pow(lambda, k) * Math.exp(-lambda)) / factorial(k);
}

/* =========================
   DIXON COLES
========================= */
function dixonColesAdjustment(
  h: number,
  a: number,
  lambdaHome: number,
  lambdaAway: number,
  rho = -0.1,
) {
  if (h === 0 && a === 0) return 1 - lambdaHome * lambdaAway * rho;
  if (h === 0 && a === 1) return 1 + lambdaHome * rho;
  if (h === 1 && a === 0) return 1 + lambdaAway * rho;
  if (h === 1 && a === 1) return 1 - rho;
  return 1;
}

/* =========================
   SIMULATE FIXTURE
========================= */
export function simulateFixture(
  fixture: Pick<Match, "home" | "away">,
  stats: LeagueStats,
) {
  const home = stats.teams[normalize(fixture.home)];
  const away = stats.teams[normalize(fixture.away)];

  if (!home || !away)
    throw new Error(`Missing stats for ${fixture.home} vs ${fixture.away}`);

  const homeGF = home.homeGoalsFor / Math.max(home.homeGames, 1);
  const homeGA = home.homeGoalsAgainst / Math.max(home.homeGames, 1);
  const awayGF = away.awayGoalsFor / Math.max(away.awayGames, 1);
  const awayGA = away.awayGoalsAgainst / Math.max(away.awayGames, 1);
  const leagueAverageGoals = stats.averageGoalsPerTeam;

  // Regularisation bayesienne : chaque equipe est tiree vers la moyenne de la
  // ligue avec un poids de PRIOR_GAMES matchs fictifs. Valide en walk-forward
  // (scripts/experiment.ts) : log loss 1.106 -> 1.05 vs l'ancien poids fixe 0.6.
  const PRIOR_GAMES = 10;
  const shrunk = (total: number, games: number) =>
    (total + PRIOR_GAMES * leagueAverageGoals) /
    (games + PRIOR_GAMES) /
    leagueAverageGoals;

  const adjHomeAttack = shrunk(home.homeGoalsFor, home.homeGames);
  const adjAwayDefense = shrunk(away.awayGoalsAgainst, away.awayGames);
  const adjAwayAttack = shrunk(away.awayGoalsFor, away.awayGames);
  const adjHomeDefense = shrunk(home.homeGoalsAgainst, home.homeGames);

  const eloDiff = home.elo + HOME_ADVANTAGE - away.elo;
  const eloFactor = 1 + eloDiff / 1600;

  let lambdaHome =
    adjHomeAttack * adjAwayDefense * leagueAverageGoals * 1.08 * eloFactor;

  let lambdaAway =
    adjAwayAttack * adjHomeDefense * leagueAverageGoals * (2 - eloFactor);

  lambdaHome = Math.max(0.6, Math.min(lambdaHome, 3.2));
  lambdaAway = Math.max(0.5, Math.min(lambdaAway, 3.0));

  let homeWin = 0;
  let draw = 0;
  let awayWin = 0;
  let over25 = 0;
  let btts = 0;

  const scoreMap: Record<string, number> = {};
  const totalGoalsDist: number[] = Array(MAX_GOALS + 1).fill(0);

  // Le VFL ne depasse jamais 6 buts au total par match : grille tronquee h+a<=6.
  for (let h = 0; h <= MAX_GOALS; h++) {
    for (let a = 0; a + h <= MAX_GOALS; a++) {
      let prob = poisson(lambdaHome, h) * poisson(lambdaAway, a);

      prob *= dixonColesAdjustment(h, a, lambdaHome, lambdaAway);

      scoreMap[`${h}-${a}`] = prob;
      totalGoalsDist[h + a] += prob;

      if (h > a) homeWin += prob;
      else if (h === a) draw += prob;
      else awayWin += prob;

      if (h + a > 2) over25 += prob;
      if (h > 0 && a > 0) btts += prob;
    }
  }

  // Correction de calibration (mesuree en walk-forward sur 550 matchs) : le Poisson
  // sous-estime les totaux moyens (3 buts : 22,9 % predit vs 27,1 % reel) et
  // surestime les tres gros (6 buts : 6,2 % vs 3,8 %). On melange a 50 % avec la
  // repartition reellement observee ; le total exact passe de 24,4 % a 27,5 %.
  if (stats.matchCount >= 50) {
    const gridTotal = totalGoalsDist.reduce((s, v) => s + v, 0);
    const ratio = totalGoalsDist.map((p, k) => {
      if (p <= 0) return 1;
      const model = p / gridTotal;
      return ((1 - TOTAL_BLEND) * model + TOTAL_BLEND * stats.totalGoalsDist[k]) / model;
    });
    homeWin = 0;
    draw = 0;
    awayWin = 0;
    over25 = 0;
    btts = 0;
    totalGoalsDist.fill(0);
    for (const key of Object.keys(scoreMap)) {
      const [h, a] = key.split("-").map(Number);
      const prob = scoreMap[key] * ratio[h + a];
      scoreMap[key] = prob;
      totalGoalsDist[h + a] += prob;
      if (h > a) homeWin += prob;
      else if (h === a) draw += prob;
      else awayWin += prob;
      if (h + a > 2) over25 += prob;
      if (h > 0 && a > 0) btts += prob;
    }
  }

  const total = homeWin + draw + awayWin;
  over25 /= total;
  btts /= total;
  Object.keys(scoreMap).forEach((k) => (scoreMap[k] /= total));
  const totalGoalsProbs = totalGoalsDist.map((p) => p / total);
  const predictedTotalGoals = totalGoalsProbs.indexOf(
    Math.max(...totalGoalsProbs),
  );

  const homeProb = Math.round((homeWin / total) * 100);
  const drawProb = Math.round((draw / total) * 100);
  const awayProb = 100 - homeProb - drawProb;

  const over25Prob = Math.round(over25 * 100);
  const bttsProb = Math.round(btts * 100);

  const topScores = Object.entries(scoreMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([score, prob]) => ({
      score,
      prob: Math.max(5, Math.round(prob * 100)),
    }));

  // Score le plus probable PARMI ceux qui correspondent a chaque resultat (pour
  // afficher un score coherent avec le pronostic 1/X/2 retenu).
  const bestScoreByOutcome: Record<"home" | "draw" | "away", string> = {
    home: "1-0",
    draw: "1-1",
    away: "0-1",
  };
  const bestProb = { home: -1, draw: -1, away: -1 };
  for (const [score, prob] of Object.entries(scoreMap)) {
    const [h, a] = score.split("-").map(Number);
    const k = h > a ? "home" : h === a ? "draw" : "away";
    if (prob > bestProb[k]) {
      bestProb[k] = prob;
      bestScoreByOutcome[k] = score;
    }
  }

  const predictedWinner =
    homeProb > awayProb && homeProb > drawProb
      ? "home"
      : awayProb > homeProb && awayProb > drawProb
        ? "away"
        : "draw";

  const confidence =
    Math.max(homeProb, drawProb, awayProb) >= 60
      ? "high"
      : Math.max(homeProb, drawProb, awayProb) >= 45
        ? "medium"
        : "low";

  let valueBet = "No strong bet";
  if (over25Prob > 60) valueBet = "Over 2.5";
  else if (bttsProb > 65) valueBet = "BTTS";
  else if (homeProb > 60) valueBet = "Home Win";
  else if (awayProb > 60) valueBet = "Away Win";

  const riskLevel =
    confidence === "high" ? "low" : confidence === "medium" ? "medium" : "high";

  return {
    home_win_prob: homeProb,
    draw_prob: drawProb,
    away_win_prob: awayProb,
    over_25_prob: over25Prob,
    under_25_prob: 100 - over25Prob,
    btts_prob: bttsProb,
    expected_goals_home: Number(lambdaHome.toFixed(2)),
    expected_goals_away: Number(lambdaAway.toFixed(2)),
    home_elo: Math.round(home.elo),
    away_elo: Math.round(away.elo),
    home_matches_at_home: home.homeGames,
    away_matches_away: away.awayGames,
    home_attack_avg: Number(homeGF.toFixed(2)),
    home_defense_avg: Number(homeGA.toFixed(2)),
    away_attack_avg: Number(awayGF.toFixed(2)),
    away_defense_avg: Number(awayGA.toFixed(2)),
    league_average_goals_per_team: Number(leagueAverageGoals.toFixed(2)),
    predicted_winner: predictedWinner,
    confidence,
    exact_score_prediction: topScores[0].score,
    best_score_by_outcome: bestScoreByOutcome,
    predicted_total_goals: predictedTotalGoals,
    total_goals_probs: totalGoalsProbs.map((p) => Number(p.toFixed(4))),
    value_bet_suggestion: valueBet,
    risk_level: riskLevel,
    top_scores: topScores,
  };
}
