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

const pickLabels: Record<PredictedWinner, string> = {
  home: "1",
  draw: "X",
  away: "2",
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

function strength(probability: number): {
  label: string;
  className: string;
} {
  if (probability >= 0.6)
    return { label: "★ Sûr", className: "bg-accent-green/20 text-accent-green" };
  if (probability >= 0.45)
    return { label: "Moyen", className: "bg-accent-amber/15 text-accent-amber" };
  return { label: "Incertain", className: "bg-white/[0.08] text-white/55" };
}

function MatchPrediction({ prediction }: { prediction: OneXTwoPrediction }) {
  const pick = prediction.predictedWinner;
  const pickProbability = prediction.modelProbabilities[pick];
  const pickOdds = prediction.odds[pick];
  const tag = strength(pickProbability);
  const totalProbability =
    prediction.predictedTotalGoals != null
      ? prediction.totalGoalsProbabilities?.[prediction.predictedTotalGoals]
      : undefined;

  return (
    <article className="rounded-xl border border-white/[0.1] bg-gradient-to-br from-white/[0.07] to-white/[0.02] p-3.5">
      {/* ── L'essentiel ── */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h4 className="truncate text-sm font-semibold text-white">
            {prediction.home} <span className="text-white/35">vs</span>{" "}
            {prediction.away}
          </h4>
          <p className="mt-1 text-[11px] text-white/45">
            Score probable{" "}
            <span className="font-mono text-white/80">{prediction.mostLikelyScore}</span>
            {prediction.predictedTotalGoals != null && (
              <>
                {" · "}
                <span className="font-mono text-white/80">
                  {prediction.predictedTotalGoals} but
                  {prediction.predictedTotalGoals > 1 ? "s" : ""}
                </span>
                {totalProbability != null && (
                  <span className="text-white/35">
                    {" "}
                    ({Math.round(totalProbability * 100)}%)
                  </span>
                )}
              </>
            )}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <div className="inline-flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent-green to-accent-blue font-display text-2xl leading-none text-bg">
              {pickLabels[pick]}
            </span>
            <span className="font-mono text-sm tabular-nums text-accent-green">
              {percentage(pickProbability)}
            </span>
          </div>
          <p className="mt-1 text-[10px] text-white/45">
            cote{" "}
            <span className="font-mono text-white/80">
              {pickOdds?.toFixed(2) ?? "--"}
            </span>
          </p>
          <span
            className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${tag.className}`}
          >
            {tag.label}
          </span>
        </div>
      </div>

      {/* ── Détails (repliés) ── */}
      <details className="group mt-3">
        <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-medium text-white/60 transition-colors hover:border-white/30 hover:bg-white/[0.1] hover:text-white [&::-webkit-details-marker]:hidden">
          <span className="transition-transform group-open:rotate-90">›</span>
          Détails du calcul
        </summary>

        <div className="mt-3 grid grid-cols-3 divide-x divide-white/[0.08] rounded-md bg-white/[0.025]">
          {outcomes.map(({ key, label }) => (
            <div key={key} className="min-w-0 px-2 py-2.5 text-center">
              <p className="text-[10px] font-bold text-white/55">{label}</p>
              <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-white">
                {prediction.odds[key]?.toFixed(2) ?? "--"}
              </p>
              <p className="mt-1 text-[9px] text-white/35">
                Marché {percentage(prediction.marketProbabilities?.[key])}
              </p>
              <p className="text-[9px] text-accent-green">
                Modèle {percentage(prediction.modelProbabilities[key])}
              </p>
              <p className="font-mono text-[10px] text-white/45">
                {signedPoints(prediction.edgePercentagePoints?.[key])}
              </p>
              <p className="mt-0.5 text-[8px] text-white/25">
                EV brut {signedPercent(prediction.theoreticalReturnPercentage?.[key])}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-[10px] text-white/45">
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
            Forme {prediction.home}:{" "}
            <span className="font-mono text-white/75">
              {prediction.homeForm.results || "--"}
            </span>
          </p>
          <p>
            Forme {prediction.away}:{" "}
            <span className="font-mono text-white/75">
              {prediction.awayForm.results || "--"}
            </span>
          </p>
          <p>
            Marge des cotes:{" "}
            <span className="font-mono text-white/75">
              {prediction.marketOverroundPercentage == null
                ? "--"
                : `${prediction.marketOverroundPercentage.toFixed(1)}%`}
            </span>
          </p>
          <p>
            Matchs analysés:{" "}
            <span className="font-mono text-white/75">
              {prediction.homeAtHomeMatches}/{prediction.awayAwayMatches}
            </span>
          </p>
        </div>

        {prediction.dataWarnings.length > 0 && (
          <ul className="mt-2 space-y-1 text-[9px] text-amber-200/60">
            {prediction.dataWarnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        )}
      </details>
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
  const strongCount = sortedPredictions.filter(
    (p) => Math.max(...Object.values(p.modelProbabilities)) >= 0.6,
  ).length;

  return (
    <Card className="dashboard-prediction-results">
      <CardTitle className="mb-1">Prédictions · Round {result.day}</CardTitle>
      <p className="mb-4 text-[11px] text-white/45">
        {result.predictions.length} matchs · classés du plus au moins sûr ·{" "}
        {strongCount > 0
          ? `${strongCount} signal${strongCount > 1 ? "s" : ""} fort${strongCount > 1 ? "s" : ""} (≥60%)`
          : "aucun signal fort sur ce round"}
      </p>
      <div className="space-y-2.5">
        {sortedPredictions.map((prediction) => (
          <MatchPrediction
            key={`${prediction.home}-${prediction.away}`}
            prediction={prediction}
          />
        ))}
      </div>
      <p className="mt-4 border-t border-white/[0.07] pt-3 text-[10px] leading-relaxed text-white/35">
        Indicatif : le jeu est largement aléatoire, la précision réelle mesurée est
        d&apos;environ 50 %. Calcul local (Elo + Poisson + cotes), calculé à{" "}
        {new Date(result.generatedAt).toLocaleTimeString("fr-FR", {
          hour: "2-digit",
          minute: "2-digit",
        })}
        .
      </p>
    </Card>
  );
}
