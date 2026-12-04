import { Card, CardTitle } from "@/components/ui/Card";
import type {
  OneXTwoPrediction,
  OneXTwoPredictionResult,
  PredictedWinner,
} from "@/types";

const outcomes: { key: PredictedWinner; label: string }[] = [
  { key: "home", label: "1" },
  { key: "draw", label: "X" },
  { key: "away", label: "2" },
];

const winnerLabels: Record<PredictedWinner, string> = {
  home: "Domicile",
  draw: "Nul",
  away: "Exterieur",
};

function percentage(value: number | null | undefined): string {
  return value == null || !Number.isFinite(value)
    ? "--"
    : `${(value * 100).toFixed(1)}%`;
}

function signedPoints(value: number | null | undefined): string {
  return value == null || !Number.isFinite(value)
    ? "--"
    : `${value > 0 ? "+" : ""}${value.toFixed(1)} pp`;
}

function signedPercent(value: number | null | undefined): string {
  return value == null || !Number.isFinite(value)
    ? "--"
    : `${value > 0 ? "+" : ""}${value.toFixed(1)}%`;
}

function EdgeValue({ value }: { value: number | null | undefined }) {
  const color =
    value == null
      ? "text-white/30"
      : value > 0
        ? "text-emerald-300"
        : value < 0
          ? "text-orange-300"
          : "text-white/55";

  return (
    <span className={`font-mono text-[10px] ${color}`}>
      {signedPoints(value)}
    </span>
  );
}

function MatchPrediction({ prediction }: { prediction: OneXTwoPrediction }) {
  return (
    <article className="border-t border-white/[0.08] py-4 first:border-t-0 first:pt-0">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h4 className="truncate text-sm font-semibold text-white">
            {prediction.home} <span className="text-white/35">vs</span>{" "}
            {prediction.away}
          </h4>
          <p className="mt-1 text-[10px] text-white/40">
            Forme 5 matchs: {prediction.home}{" "}
            {prediction.homeForm.results || "--"} · {prediction.away}{" "}
            {prediction.awayForm.results || "--"}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-emerald-300/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-200">
          {winnerLabels[prediction.predictedWinner]} · confiance{" "}
          {prediction.confidence}
        </span>
      </div>

      <div className="grid grid-cols-3 divide-x divide-white/[0.08] rounded-md bg-white/[0.025]">
        {outcomes.map(({ key, label }) => (
          <div key={key} className="min-w-0 px-2 py-2.5 text-center">
            <p className="text-[10px] font-bold text-white/55">{label}</p>
            <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-white">
              {prediction.odds[key]?.toFixed(2) ?? "--"}
            </p>
            <p className="mt-1 text-[9px] text-white/35">
              Marche {percentage(prediction.marketProbabilities?.[key])}
            </p>
            <p className="text-[9px] text-emerald-200">
              Modele {percentage(prediction.modelProbabilities[key])}
            </p>
            <EdgeValue value={prediction.edgePercentagePoints?.[key]} />
            <p className="mt-0.5 text-[8px] text-white/25">
              EV brut{" "}
              {signedPercent(prediction.theoreticalReturnPercentage?.[key])}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-[10px] text-white/45 sm:grid-cols-4">
        <p>
          Score central:{" "}
          <span className="font-mono text-white/75">
            {prediction.mostLikelyScore}
          </span>
        </p>
        <p>
          Total buts (max 6):{" "}
          <span className="font-mono text-white/75">
            {prediction.predictedTotalGoals ?? "--"}
            {prediction.totalGoalsProbabilities &&
            prediction.predictedTotalGoals != null
              ? ` (${Math.round(
                  prediction.totalGoalsProbabilities[
                    prediction.predictedTotalGoals
                  ] * 100,
                )}%)`
              : ""}
          </span>
        </p>
        <p>
          Buts attendus:{" "}
          <span className="font-mono text-white/75">
            {prediction.expectedGoalsHome.toFixed(2)}–
            {prediction.expectedGoalsAway.toFixed(2)}
          </span>
        </p>
        <p>
          Elo:{" "}
          <span className="font-mono text-white/75">
            {prediction.homeElo}–{prediction.awayElo}
          </span>
        </p>
        <p>
          Marge cotes:{" "}
          <span className="font-mono text-white/75">
            {prediction.marketOverroundPercentage == null
              ? "--"
              : `${prediction.marketOverroundPercentage.toFixed(1)}%`}
          </span>
        </p>
        <p>
          {prediction.home} a domicile:{" "}
          <span className="font-mono text-white/75">
            {prediction.homeAtHomeMatches}
          </span>
        </p>
        <p>
          {prediction.away} a l'exterieur:{" "}
          <span className="font-mono text-white/75">
            {prediction.awayAwayMatches}
          </span>
        </p>
        <p>
          Forme domicile:{" "}
          <span className="font-mono text-white/75">
            {prediction.homeForm.wins}V {prediction.homeForm.draws}N{" "}
            {prediction.homeForm.losses}D · {prediction.homeForm.points} pts
          </span>
        </p>
        <p>
          Forme exterieur:{" "}
          <span className="font-mono text-white/75">
            {prediction.awayForm.wins}V {prediction.awayForm.draws}N{" "}
            {prediction.awayForm.losses}D · {prediction.awayForm.points} pts
          </span>
        </p>
      </div>

      {prediction.dataWarnings.length > 0 && (
        <ul className="mt-2 space-y-1 text-[9px] text-amber-200/70">
          {prediction.dataWarnings.map((warning) => (
            <li key={warning}>{warning}</li>
          ))}
        </ul>
      )}
    </article>
  );
}

export function Prediction1X2Card({
  result,
}: {
  result: OneXTwoPredictionResult;
}) {
  if (!result.predictions.length) return null;
  const sortedPredictions = [...result.predictions].sort((left, right) => {
    const leftConfidence = Math.max(...Object.values(left.modelProbabilities));
    const rightConfidence = Math.max(...Object.values(right.modelProbabilities));
    return rightConfidence - leftConfidence;
  });

  return (
    <Card className="dashboard-prediction-results">
      <CardTitle>Analyse 1X2 · Round {result.day}</CardTitle>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-[10px] text-white/40">
        <span>
          {result.historicalMatchCount} resultats historiques ·{" "}
          {result.predictions.length} matchs analyses
        </span>
        <span>
          Elo + Poisson · calcule a{" "}
          {new Date(result.generatedAt).toLocaleTimeString("fr-FR", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </div>
      <div className="mb-4 grid grid-cols-3 gap-2 text-[9px] text-white/35">
        <span>Cotes: marche Bet261</span>
        <span>Signaux hauts: probabilite max ≥60%</span>
        <span>EV brut: non calibre</span>
      </div>
      <div className="divide-y divide-white/[0.06]">
        {sortedPredictions.map((prediction) => (
          <MatchPrediction
            key={`${prediction.home}-${prediction.away}`}
            prediction={prediction}
          />
        ))}
      </div>
    </Card>
  );
}
