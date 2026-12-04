import { Card, CardTitle } from "@/components/ui/Card";
import type { WalkForwardEvaluation } from "@/lib/evaluate1X2";
import type { RecordedOneXTwoPrediction } from "@/types";

function percent(value: number | null): string {
  return value == null ? "--" : `${(value * 100).toFixed(1)}%`;
}

export function WalkForwardCard({
  evaluation,
  error,
  historyCount,
  predictionArchive,
  bare = false,
}: {
  evaluation: WalkForwardEvaluation | null;
  error: string | null;
  historyCount: number;
  predictionArchive: RecordedOneXTwoPrediction[];
  /** Sans cadre propre (quand la fiche est déjà dans un bloc repliable). */
  bare?: boolean;
}) {
  const Wrapper = bare ? "div" : Card;
  const settledPredictions = predictionArchive.filter(
    (prediction) => prediction.actualOutcome !== null,
  );
  const settledCorrect = settledPredictions.filter(
    (prediction) => prediction.predictedWinner === prediction.actualOutcome,
  ).length;
  const settledHighConfidence = settledPredictions.filter(
    (prediction) => prediction.confidence === "high",
  );
  const settledHighConfidenceCorrect = settledHighConfidence.filter(
    (prediction) => prediction.predictedWinner === prediction.actualOutcome,
  ).length;

  return (
    <Wrapper className="dashboard-evaluation">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <CardTitle className="mb-1">Controle historique 1X2</CardTitle>
          <p className="text-[10px] text-white/40">
            Replay chronologique · chaque round est prédit avec les rounds précédents uniquement
          </p>
        </div>
        <span className="rounded-full border border-amber-300/15 bg-amber-300/[0.05] px-2.5 py-1 text-[9px] uppercase tracking-wide text-amber-200/75">
          Cible initiale 50%
        </span>
      </div>

      {error ? (
        <p className="mt-3 text-xs text-red-300">{error}</p>
      ) : !evaluation ? (
        <p className="mt-3 text-xs text-white/45">
          {historyCount}/30 résultats minimum avant le premier test chronologique.
        </p>
      ) : (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-5">
            <div>
              <p className="font-display text-3xl text-white">
                {percent(evaluation.accuracy)}
              </p>
              <p className="text-[9px] uppercase tracking-wide text-white/35">
                Exactitude · {evaluation.evaluatedMatches} matchs
              </p>
            </div>
            <div>
              <p className="font-display text-3xl text-white">
                {percent(evaluation.majorityBaselineAccuracy)}
              </p>
              <p className="text-[9px] uppercase tracking-wide text-white/35">
                Baseline choix majoritaire
              </p>
            </div>
            <div>
              <p className="font-display text-3xl text-white">
                {percent(evaluation.highConfidenceAccuracy)}
              </p>
              <p className="text-[9px] uppercase tracking-wide text-white/35">
                Signaux ≥60% · {evaluation.highConfidenceMatches} matchs
              </p>
            </div>
            <div>
              <p className="font-display text-3xl text-white">
                {evaluation.brierScore?.toFixed(3) ?? "--"}
              </p>
              <p className="text-[9px] uppercase tracking-wide text-white/35">
                Brier · plus bas = mieux
              </p>
            </div>
            <div>
              <p className="font-display text-3xl text-white">
                {evaluation.logLoss?.toFixed(3) ?? "--"}
              </p>
              <p className="text-[9px] uppercase tracking-wide text-white/35">
                Log loss · plus bas = mieux
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 divide-x divide-white/[0.08] border-y border-white/[0.08] py-2 text-center text-[10px] text-white/45">
            <span>1 correct: {evaluation.outcomes.home.predictedCorrect}/{evaluation.outcomes.home.actual}</span>
            <span>X correct: {evaluation.outcomes.draw.predictedCorrect}/{evaluation.outcomes.draw.actual}</span>
            <span>2 correct: {evaluation.outcomes.away.predictedCorrect}/{evaluation.outcomes.away.actual}</span>
          </div>

          <p className="mt-3 text-[10px] leading-relaxed text-amber-100/65">
            {evaluation.warning} Cotes historiques indisponibles pour ce replay; aucune comparaison au marché ni modification automatique des poids.
          </p>
        </>
      )}

      <div className="mt-4 border-t border-white/[0.08] pt-3">
        <p className="text-[9px] uppercase tracking-wide text-white/35">
          Pronostics emis puis regles sur cet appareil
        </p>
        <p className="mt-1 text-sm font-semibold text-white">
          {settledCorrect}/{settledPredictions.length} corrects
          {settledPredictions.length > 0 && (
            <span className="ml-2 font-mono text-emerald-200">
              {((settledCorrect / settledPredictions.length) * 100).toFixed(1)}%
            </span>
          )}
        </p>
        <p className="mt-1 text-[10px] text-white/40">
          Signaux ≥60%: {settledHighConfidenceCorrect}/{settledHighConfidence.length} corrects
          {settledHighConfidence.length > 0 && (
            <span className="ml-1 font-mono text-emerald-200/75">
              ({((settledHighConfidenceCorrect / settledHighConfidence.length) * 100).toFixed(1)}%)
            </span>
          )}
        </p>
        <p className="mt-1 text-[9px] text-white/35">
          Stockage local au navigateur · pas encore synchronise entre appareils
        </p>
      </div>
    </Wrapper>
  );
}