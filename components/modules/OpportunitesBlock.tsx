"use client";

import { useEffect, useState } from "react";
import { Card, CardTitle } from "@/components/ui/Card";
import type { Opportunity } from "@/lib/opportunities";
import type { PatternAlert } from "@/lib/patternAlerts";

export interface OppMatch {
  matchId: number;
  round: number;
  home: string;
  away: string;
  opps?: Opportunity[];
  alerts?: PatternAlert[];
}

const LEVEL = {
  retenue: { tag: "★ RETENUE", box: "border-accent-green/45 bg-accent-green/[0.07]", pill: "bg-accent-green/25 text-accent-green", badge: "from-accent-green to-accent-blue" },
  surveiller: { tag: "👀 À SURVEILLER", box: "border-accent-amber/35 bg-accent-amber/[0.06]", pill: "bg-accent-amber/25 text-accent-amber", badge: "from-accent-amber to-accent-pink" },
} as const;

/** Bloc "Opportunités à gros gain" : s'affiche seulement quand une piste s'applique à un match du prochain round. */
export function OpportunitesBlock({ matches }: { matches: OppMatch[] }) {
  const list = matches.flatMap((m) => (m.opps ?? []).map((o) => ({ m, o })));
  const round = matches[0]?.round;
  if (!matches.length) return null;
  return (
    <Card accent={list.some((x) => x.o.level === "retenue")}>
      <CardTitle className="mb-1">🎯 Opportunités à gros gain · Round {round ?? "—"}</CardTitle>
      <p className="mb-3 text-[11px] leading-relaxed text-white/50">
        Pistes repérées dans l&apos;archive (scores précis, grosses cotes). <b className="text-white/70">Aucune n&apos;est prouvée rentable</b> : la plupart
        sont probablement dues au hasard et seront confirmées ou non sur les prochains matchs. Misez très peu.
      </p>
      {list.length === 0 ? (
        <p className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3 text-[12px] text-white/55">
          Aucune opportunité ce round : aucun match ne correspond aux pistes suivies.
        </p>
      ) : (
        <div className="space-y-2.5">
          {list.map(({ m, o }) => {
            const t = LEVEL[o.level];
            return (
              <div key={m.matchId + o.id} className={`rounded-xl border p-3 ${t.box}`}>
                <div className="flex items-start gap-3">
                  <span className={`flex h-11 min-w-[2.75rem] shrink-0 items-center justify-center rounded-xl bg-gradient-to-br px-2 font-display text-xl leading-none text-white ${t.badge}`}>
                    {o.score}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white">
                      {m.home} <span className="text-white/35">vs</span> {m.away}
                    </p>
                    <p className="text-[12px] text-white/80">{o.title}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-white/55">
                      cote <b className="text-white">{o.odds.toFixed(2)}</b> (suppose {o.impliedPct}%) ·{" "}
                      {o.ratio != null
                        ? `sorti ${o.ratio}× plus souvent que la cote le suppose (${o.hits} fois sur ${o.n} matchs)`
                        : `sorti ${o.histRatePct}% (${o.hits}/${o.n} matchs)`}
                    </p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-bold ${t.pill}`}>{t.tag}</span>
                </div>
                {o.highOdds && (
                  <p className="mt-2 rounded-lg border border-accent-pink/30 bg-accent-pink/[0.08] px-2 py-1 text-[10px] leading-snug text-accent-pink/90">
                    ⚠️ Cote très haute (≥ 50) : les paris à cette tranche ont perdu en moyenne 52 % dans l&apos;archive (le jeu surcote les scores rares). Piste non testée à ce niveau de cote : à éviter.
                  </p>
                )}
                <p className="mt-2 text-[10px] leading-snug text-white/45">
                  Rendement passé {o.roiPct > 0 ? "+" : ""}{o.roiPct}% avec une marge d&apos;erreur de ±{o.roiMargin} points : indiscernable de zéro. {o.why}
                </p>
              </div>
            );
          })}
        </div>
      )}
      {matches.some((m) => m.alerts?.length) && (
        <div className="mt-4 space-y-2 border-t border-white/[0.07] pt-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-white/55">🔎 Schémas détectés ce round (non prouvés)</p>
          {matches.flatMap((m) => (m.alerts ?? []).map((a) => (
            <div key={m.matchId + a.id} className="rounded-xl border border-accent-violet/30 bg-accent-violet/[0.06] p-3">
              <p className="text-sm font-semibold text-white">{m.home} <span className="text-white/35">vs</span> {m.away}</p>
              <p className="text-[12px] text-white/85">{a.title}</p>
              <p className="mt-1 text-[11px] text-white/60">{a.detail}</p>
              <p className="mt-1 text-[10px] leading-snug text-white/45">{a.verdict}</p>
            </div>
          )))}
        </div>
      )}
    </Card>
  );
}

/** Version autonome (tableau de bord) : charge elle-même les matchs à venir. */
export function OpportunitesLive() {
  const [matches, setMatches] = useState<OppMatch[]>([]);
  useEffect(() => {
    let active = true;
    const load = () =>
      fetch("/api/paris", { cache: "no-store" })
        .then((r) => r.json())
        .then((j) => active && setMatches(j.matches ?? []))
        .catch(() => {});
    void load();
    const id = setInterval(load, 20_000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, []);
  return <OpportunitesBlock matches={matches} />;
}
