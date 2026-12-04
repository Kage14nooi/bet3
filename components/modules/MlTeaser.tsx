"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface MlSummary {
  configured: boolean;
  latest?: {
    generatedAt: string;
    result: {
      matchesWithOdds: number;
      nTest: number;
      validated: boolean;
      market: { accuracy: number; logLoss: number };
      model: { accuracy: number; logLoss: number };
    };
  } | null;
}

const NEEDED = 500;

/** Carte d'accès au tableau de bord ML, avec l'avancement en un coup d'œil. */
export function MlTeaser() {
  const [data, setData] = useState<MlSummary | null>(null);

  useEffect(() => {
    let active = true;
    const load = () =>
      fetch("/api/ml", { cache: "no-store" })
        .then((r) => r.json())
        .then((j: MlSummary) => active && setData(j))
        .catch(() => {});
    load();
    const id = setInterval(load, 120_000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, []);

  const r = data?.latest?.result;
  const progress = r ? Math.min(1, r.matchesWithOdds / NEEDED) : 0;

  return (
    <Link
      href="/ml"
      className="group block rounded-2xl border border-accent-blue/30 bg-gradient-to-r from-accent-violet/20 via-accent-blue/10 to-transparent p-4 transition-all hover:border-accent-blue/60"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-xl tracking-wide text-white">
            🧠 Apprentissage automatique
          </p>
          <p className="mt-0.5 text-[11px] text-white/55">
            {!data
              ? "Chargement…"
              : !data.configured
                ? "Base non connectée"
                : !r
                  ? "Premier entraînement en attente"
                  : r.validated
                    ? "Modèle validé : il bat les cotes sur des matchs jamais vus"
                    : `${r.matchesWithOdds}/${NEEDED} matchs avant verdict · précision ${(r.model.accuracy * 100).toFixed(0)}% (cotes : ${(r.market.accuracy * 100).toFixed(0)}%)`}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-white/[0.1] px-3 py-1.5 text-[11px] font-semibold text-white transition-transform group-hover:translate-x-0.5">
          Voir l&apos;avancement →
        </span>
      </div>
      {r && (
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/[0.1]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-accent-violet via-accent-blue to-accent-green transition-all"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      )}
    </Link>
  );
}
