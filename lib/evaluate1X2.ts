import type { Match, PredictedWinner } from "@/types";
import { buildStats, simulateFixture } from "@/lib/engine";

const MIN_TRAINING_MATCHES = 30;
const PROBABILITY_FLOOR = 0.000001;

export interface OutcomeEvaluation {
  actual: number;
  predictedCorrect: number;
}

export interface WalkForwardEvaluation {
  method: "walk-forward";
  minimumTrainingMatches: number;
  trainingStartDay: number | null;
  testStartDay: number | null;
  testEndDay: number | null;
  evaluatedRounds: number;
  eligibleMatches: number;
  evaluatedMatches: number;
  skippedMatches: number;
  accuracy: number | null;
  majorityBaselineAccuracy: number | null;
  highConfidenceMatches: number;
  highConfidenceCorrect: number;
  highConfidenceAccuracy: number | null;
  brierScore: number | null;
  logLoss: number | null;
  outcomes: Record<PredictedWinner, OutcomeEvaluation>;
  warning: string | null;
}

function actualOutcome(match: Match): PredictedWinner {
  if (match.home_goals > match.away_goals) return "home";
  if (match.home_goals < match.away_goals) return "away";
  return "draw";
}

function majorityOutcome(matches: Match[]): PredictedWinner {
  const counts: Record<PredictedWinner, number> = {
    home: 0,
    draw: 0,
    away: 0,
  };
  matches.forEach((match) => {
    counts[actualOutcome(match)] += 1;
  });
  return (Object.entries(counts) as [PredictedWinner, number][]).sort(
    (left, right) => right[1] - left[1],
  )[0][0];
}

export function evaluate1X2WalkForward(
  matches: Match[],
): WalkForwardEvaluation {
  const orderedMatches = matches
    .filter(
      (match) =>
        match.home &&
        match.away &&
        Number.isInteger(match.home_goals) &&
        match.home_goals >= 0 &&
        Number.isInteger(match.away_goals) &&
        match.away_goals >= 0,
    )
    .sort((left, right) => left.day - right.day);
  const testDays = [...new Set(orderedMatches.map((match) => match.day))]
    .sort((left, right) => left - right)
    .filter(
      (day) =>
        orderedMatches.filter((match) => match.day < day).length >=
        MIN_TRAINING_MATCHES,
    );

  const outcomes: Record<PredictedWinner, OutcomeEvaluation> = {
    home: { actual: 0, predictedCorrect: 0 },
    draw: { actual: 0, predictedCorrect: 0 },
    away: { actual: 0, predictedCorrect: 0 },
  };
  let eligibleMatches = 0;
  let evaluatedMatches = 0;
  let skippedMatches = 0;
  let correctPredictions = 0;
  let correctMajorityPredictions = 0;
  let highConfidenceMatches = 0;
  let highConfidenceCorrect = 0;
  let brierTotal = 0;
  let logLossTotal = 0;

  for (const testDay of testDays) {
    const trainingMatches = orderedMatches.filter(
      (match) => match.day < testDay,
    );
    const testMatches = orderedMatches.filter((match) => match.day === testDay);
    eligibleMatches += testMatches.length;

    const stats = buildStats(trainingMatches);
    const majority = majorityOutcome(trainingMatches);

    for (const match of testMatches) {
      let model;
      try {
        model = simulateFixture(match, stats);
      } catch {
        skippedMatches += 1;
        continue;
      }

      const actual = actualOutcome(match);
      const predicted = model.predicted_winner as PredictedWinner;
      const probabilities: Record<PredictedWinner, number> = {
        home: model.home_win_prob / 100,
        draw: model.draw_prob / 100,
        away: model.away_win_prob / 100,
      };

      outcomes[actual].actual += 1;
      if (predicted === actual) {
        correctPredictions += 1;
        outcomes[actual].predictedCorrect += 1;
      }
      if (majority === actual) correctMajorityPredictions += 1;

      const maxProbability = Math.max(
        probabilities.home,
        probabilities.draw,
        probabilities.away,
      );
      if (maxProbability >= 0.6) {
        highConfidenceMatches += 1;
        if (predicted === actual) highConfidenceCorrect += 1;
      }

      brierTotal +=
        (probabilities.home - Number(actual === "home")) ** 2 +
        (probabilities.draw - Number(actual === "draw")) ** 2 +
        (probabilities.away - Number(actual === "away")) ** 2;
      logLossTotal -= Math.log(
        Math.max(PROBABILITY_FLOOR, probabilities[actual]),
      );
      evaluatedMatches += 1;
    }
  }

  const accuracy = evaluatedMatches
    ? correctPredictions / evaluatedMatches
    : null;

  return {
    method: "walk-forward",
    minimumTrainingMatches: MIN_TRAINING_MATCHES,
    trainingStartDay: orderedMatches[0]?.day ?? null,
    testStartDay: testDays[0] ?? null,
    testEndDay: testDays.at(-1) ?? null,
    evaluatedRounds: testDays.length,
    eligibleMatches,
    evaluatedMatches,
    skippedMatches,
    accuracy,
    majorityBaselineAccuracy: evaluatedMatches
      ? correctMajorityPredictions / evaluatedMatches
      : null,
    highConfidenceMatches,
    highConfidenceCorrect,
    highConfidenceAccuracy: highConfidenceMatches
      ? highConfidenceCorrect / highConfidenceMatches
      : null,
    brierScore: evaluatedMatches
      ? brierTotal / (evaluatedMatches * 3)
      : null,
    logLoss: evaluatedMatches ? logLossTotal / evaluatedMatches : null,
    outcomes,
    warning:
      evaluatedMatches < 100
        ? "Moins de 100 predictions hors echantillon : resultats exploratoires, ajustement automatique des poids desactive."
        : "Evaluation chronologique uniquement; les poids restent inchanges jusqu'a une comparaison sur une periode de test distincte.",
  };
}