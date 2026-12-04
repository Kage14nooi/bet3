import { Card, CardTitle } from "@/components/ui/Card";
import { GapLine, SchemaChips, SchemaDetails, hitsFor } from "@/components/modules/MatchSchemas";
import type { FixtureAlertHit } from "@/lib/ml/patterns";
import type { DrawLead } from "@/lib/ml/drawLead";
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

const OUTCOME_TONE: Record<PredictedWinner, { bg: string }> = {
  home: { bg: "bg-accent-green" },
  draw: { bg: "bg-accent-amber" },
  away: { bg: "bg-accent-blue" },
};

function MatchPrediction({
  prediction,
  hits,
  lead,
}: {
  prediction: OneXTwoPrediction;
  hits: FixtureAlertHit[];
  lead?: DrawLead | null;
}) {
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

      {/* ── Schémas / opportunités suivis par ce match, et zone d'écart de cotes ── */}
      <GapLine odds={prediction.odds} lead={lead} />
      <SchemaChips hits={hits} />

      {/* ── Détails (repliés) ── */}
      <details className="group mt-3">
        <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-medium text-white/60 transition-colors hover:border-white/30 hover:bg-white/[0.1] hover:text-white [&::-webkit-details-marker]:hidden">
          <span className="transition-transform group-open:rotate-90">›</span>
          Détails du calcul
        </summary>

        <div className="animate-fade-up mt-3 space-y-3 rounded-xl border border-white/[0.08] bg-black/20 p-3">
          {/* Probabilités : barre claire = marché, barre colorée = estimation retenue */}
          <div className="space-y-2.5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-white/45">
              Probabilités
            </p>
            {outcomes.map(({ key, label }) => {
              const model = prediction.modelProbabilities[key];
              const market = prediction.marketProbabilities?.[key];
              const edge = prediction.edgePercentagePoints?.[key];
              const tone = OUTCOME_TONE[key];
              return (
                <div key={key}>
                  <div className="mb-1 flex items-center gap-2 text-[11px]">
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-md text-[10px] font-bold text-bg ${tone.bg}`}
                    >
                      {label}
                    </span>
                    <span className="font-mono font-semibold text-white">
                      {percentage(model)}
                    </span>
                    <span className="text-white/35">
                      cote{" "}
                      <span className="font-mono text-white/70">
                        {prediction.odds[key]?.toFixed(2) ?? "--"}
                      </span>
                    </span>
                    {edge != null && Math.abs(edge) >= 1 && (
                      <span
                        className={`ml-auto rounded-full px-1.5 py-0.5 font-mono text-[9px] ${
                          edge > 0
                            ? "bg-accent-green/15 text-accent-green"
                            : "bg-accent-pink/15 text-accent-pink"
                        }`}
                      >
                        {signedPoints(edge)} vs marché
                      </span>
                    )}
                  </div>
                  <div className="relative h-2 overflow-hidden rounded-full bg-white/[0.07]">
                    {market != null && (
                      <div
                        className="absolute inset-y-0 left-0 rounded-full bg-white/25"
                        style={{ width: `${Math.min(100, market * 100)}%` }}
                      />
                    )}
                    <div
                      className={`absolute inset-y-0 left-0 rounded-full opacity-80 ${tone.bg}`}
                      style={{ width: `${Math.min(100, model * 100)}%`, height: "50%", top: "25%" }}
                    />
                  </div>
                </div>
              );
            })}
            <p className="text-[9px] text-white/30">
              <span className="mr-1 inline-block h-1.5 w-3 rounded-full bg-white/25 align-middle" />
              marché
              <span className="mx-1.5 text-white/20">·</span>
              <span className="mr-1 inline-block h-1.5 w-3 rounded-full bg-accent-green align-middle" />
              estimation retenue
            </p>
          </div>

          {/* Buts attendus */}
          <div>
            <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/45">
              Buts attendus
            </p>
            <div className="flex items-center gap-2 text-[11px]">
              <span className="w-12 truncate text-right text-white/50">{prediction.home}</span>
              <span className="font-mono font-semibold text-accent-green">
                {prediction.expectedGoalsHome.toFixed(1)}
              </span>
              <div className="flex h-2 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
                <div
                  className="bg-accent-green/80"
                  style={{
                    width: `${(prediction.expectedGoalsHome / (prediction.expectedGoalsHome + prediction.expectedGoalsAway)) * 100}%`,
                  }}
                />
                <div className="flex-1 bg-accent-blue/80" />
              </div>
              <span className="font-mono font-semibold text-accent-blue">
                {prediction.expectedGoalsAway.toFixed(1)}
              </span>
              <span className="w-12 truncate text-white/50">{prediction.away}</span>
            </div>
          </div>

          {/* Forme sur les 5 derniers matchs */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { name: prediction.home, form: prediction.homeForm.results },
              { name: prediction.away, form: prediction.awayForm.results },
            ].map((t) => (
              <div key={t.name}>
                <p className="mb-1 truncate text-[10px] text-white/45">Forme · {t.name}</p>
                <div className="flex gap-1">
                  {t.form ? (
                    t.form.split("").map((c, i) => (
                      <span
                        key={i}
                        className={`flex h-5 w-5 items-center justify-center rounded-md text-[10px] font-bold ${
                          c === "W"
                            ? "bg-accent-green/25 text-accent-green"
                            : c === "D"
                              ? "bg-accent-amber/25 text-accent-amber"
                              : "bg-accent-pink/25 text-accent-pink"
                        }`}
                      >
                        {c === "W" ? "V" : c === "L" ? "D" : "N"}
                      </span>
                    ))
                  ) : (
                    <span className="text-[10px] text-white/30">--</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Repères */}
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              { label: "Elo", value: `${prediction.homeElo} – ${prediction.awayElo}` },
              {
                label: "Marge cotes",
                value:
                  prediction.marketOverroundPercentage == null
                    ? "--"
                    : `${prediction.marketOverroundPercentage.toFixed(1)}%`,
              },
              {
                label: "Matchs analysés",
                value: `${prediction.homeAtHomeMatches} / ${prediction.awayAwayMatches}`,
              },
            ].map((s) => (
              <div key={s.label} className="rounded-lg bg-white/[0.05] px-2 py-1.5">
                <p className="font-mono text-[11px] font-semibold text-white">{s.value}</p>
                <p className="text-[9px] uppercase tracking-wide text-white/40">{s.label}</p>
              </div>
            ))}
          </div>

          <SchemaDetails hits={hits} />

          {prediction.dataWarnings.length > 0 && (
            <ul className="space-y-1 border-t border-white/[0.06] pt-2 text-[9px] leading-relaxed text-white/35">
              {prediction.dataWarnings.map((warning) => (
                <li key={warning} className="flex gap-1.5">
                  <span className="text-accent-amber/70">ⓘ</span>
                  <span>{warning}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </details>
    </article>
  );
}

export function Prediction1X2Card({
  result,
  hits,
  lead,
}: {
  result: OneXTwoPredictionResult;
  /** Schémas / opportunités repérés par l'étude pour les matchs de ce round. */
  hits?: FixtureAlertHit[];
  lead?: DrawLead | null;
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
            hits={hitsFor(hits, prediction.home, prediction.away)}
            lead={lead}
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
