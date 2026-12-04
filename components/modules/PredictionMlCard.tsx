import { Card, CardTitle } from "@/components/ui/Card";
import { GapLine, SchemaChips, hitsFor } from "@/components/modules/MatchSchemas";
import type { MlFixturePrediction } from "@/lib/ml/core";
import type { FixtureAlertHit } from "@/lib/ml/patterns";
import type { DrawLead } from "@/lib/ml/drawLead";

export interface MlPredictionResult {
  generatedAt: string;
  model: {
    trainedAt: string;
    validated: boolean;
    verdict: string;
    matchesWithOdds: number;
    nTest: number;
    smokeTest: boolean;
    accuracy: number;
    marketAccuracy: number;
    logLoss: number;
    marketLogLoss: number;
  };
  predictions: MlFixturePrediction[];
}

const labels = { home: "1", draw: "X", away: "2" } as const;
const pct = (v: number) => `${(v * 100).toFixed(0)}%`;

function Row({ p, hits, lead }: { p: MlFixturePrediction; hits: FixtureAlertHit[]; lead?: DrawLead | null }) {
  if (!p.mlProbabilities || !p.pick) {
    return (
      <article className="rounded-xl border border-white/[0.1] bg-gradient-to-br from-accent-violet/[0.12] to-white/[0.02] p-3.5">
        <h4 className="truncate text-sm font-semibold text-white/80">
          {p.home} <span className="text-white/35">vs</span> {p.away}
        </h4>
        <p className="mt-1 text-[11px] text-white/40">Cotes indisponibles : pas de prédiction ML.</p>
      </article>
    );
  }
  const prob = p.mlProbabilities[p.pick];
  const marketProb = p.marketProbabilities?.[p.pick];
  return (
    <article className="rounded-xl border border-white/[0.1] bg-gradient-to-br from-accent-violet/[0.12] to-white/[0.02] p-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h4 className="truncate text-sm font-semibold text-white">
            {p.home} <span className="text-white/35">vs</span> {p.away}
          </h4>
          <p className="mt-1 text-[11px] text-white/45">
            1 {pct(p.mlProbabilities.home)} · X {pct(p.mlProbabilities.draw)} · 2{" "}
            {pct(p.mlProbabilities.away)}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <div className="inline-flex items-center gap-1.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent-violet to-accent-pink font-display text-2xl leading-none text-white">{labels[p.pick]}</span>
            <span className="font-mono text-sm tabular-nums text-accent-violet">{pct(prob)}</span>
          </div>
          <p className="mt-1 text-[10px] text-white/40">
            marché {marketProb != null ? pct(marketProb) : "--"} ·{" "}
            <span className={p.agreesWithMarket ? "text-white/50" : "text-amber-200"}>
              {p.agreesWithMarket ? "même choix" : "diffère du marché"}
            </span>
          </p>
        </div>
      </div>
      <GapLine odds={p.odds} lead={lead} />
      <SchemaChips hits={hits} />
    </article>
  );
}

export function PredictionMlCard({
  result,
  hits,
  lead,
}: {
  result: MlPredictionResult;
  /** Schémas / opportunités repérés par l'étude pour les matchs de ce round. */
  hits?: FixtureAlertHit[];
  lead?: DrawLead | null;
}) {
  const { model } = result;
  const sorted = [...result.predictions].sort(
    (a, b) =>
      Math.max(...Object.values(b.mlProbabilities ?? { x: 0 })) -
      Math.max(...Object.values(a.mlProbabilities ?? { x: 0 })),
  );

  return (
    <Card className="dashboard-prediction-ml">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <CardTitle className="mb-0">PrédiML · Round {result.predictions[0]?.round}</CardTitle>
        <span
          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
            model.validated ? "bg-accent-green/20 text-accent-green" : "bg-accent-amber/15 text-accent-amber"
          }`}
        >
          {model.validated ? "Modèle validé" : "Modèle non validé"}
        </span>
      </div>

      {!model.validated && (
        <p className="mt-3 rounded-md border border-amber-300/15 bg-amber-300/[0.05] px-3 py-2 text-[11px] leading-relaxed text-amber-100/80">
          {model.verdict} Aujourd&apos;hui le modèle appris fait{" "}
          {model.logLoss > model.marketLogLoss ? "moins bien" : "à peine mieux"} que les cotes (log
          loss {model.logLoss.toFixed(2)} contre {model.marketLogLoss.toFixed(2)}) : prenez ces
          probabilités comme un second avis, pas comme une consigne.
        </p>
      )}

      <p className="mb-3 mt-3 text-[11px] text-white/45">
        {result.predictions.length} matchs · appris sur {model.matchesWithOdds} matchs avec cotes ·
        entraîné le {new Date(model.trainedAt).toLocaleString("fr-FR")}
      </p>

      <div className="space-y-2.5">
        {sorted.map((p) => (
          <Row key={p.matchId} p={p} hits={hitsFor(hits, p.home, p.away)} lead={lead} />
        ))}
      </div>
    </Card>
  );
}
