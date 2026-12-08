"use client";

import { useCallback, useEffect, useState } from "react";
import { Card, CardTitle } from "@/components/ui/Card";
import { RoundCountdown } from "@/components/modules/RoundCountdown";
import type { MatchSafeBets, SafeBet, Tone } from "@/lib/safeBets";
import type { Opportunity } from "@/lib/opportunities";
import { OpportunitesBlock } from "@/components/modules/OpportunitesBlock";

interface ParisMatch {
  matchId: number;
  seasonId: string;
  round: number;
  scheduledAt: string;
  home: string;
  away: string;
  odds: { home: number | null; draw: number | null; away: number | null };
  bets: MatchSafeBets;
  opps?: Opportunity[];
  alerts?: import("@/lib/patternAlerts").PatternAlert[];
}

const TONE: Record<Tone, { box: string; badge: string; pill: string; label: string }> = {
  green: { box: "border-accent-green/40 bg-accent-green/[0.07]", badge: "from-accent-green to-accent-blue", pill: "bg-accent-green/20 text-accent-green", label: "★ Très sûr" },
  blue: { box: "border-accent-blue/40 bg-accent-blue/[0.07]", badge: "from-accent-blue to-accent-violet", pill: "bg-accent-blue/20 text-accent-blue", label: "Sûr" },
  amber: { box: "border-accent-amber/35 bg-accent-amber/[0.06]", badge: "from-accent-amber to-accent-pink", pill: "bg-accent-amber/20 text-accent-amber", label: "Moyen" },
  grey: { box: "border-white/[0.08] bg-white/[0.03] opacity-70", badge: "from-white/20 to-white/10", pill: "bg-white/[0.08] text-white/55", label: "Pas assez sûr" },
};

const pct = (v: number) => `${Math.round(v * 100)}%`;

/** Valeur de tri d'un match : moyenne des taux historiques de ses paris qualifiés. */
const score = (m: ParisMatch) => {
  const list = [m.bets.over15, m.bets.dc, m.bets.fav].filter((b): b is SafeBet => !!b && b.qualifies);
  return list.length ? list.reduce((s, b) => s + b.histRate, 0) / list.length : 0;
};

function BetRow({ bet }: { bet: SafeBet }) {
  const t = TONE[bet.tone];
  return (
    <div className={`flex items-center gap-3 rounded-xl border p-2.5 ${t.box}`}>
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br font-display text-xl leading-none text-white ${t.badge}`}>
        {bet.badge}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-white/45">{bet.title}</p>
        <p className="text-[13px] font-semibold leading-tight text-white">{bet.pickLabel}</p>
        <p className="mt-0.5 font-mono text-[10px] text-white/55">
          probabilité {pct(bet.prob)} · cote {bet.odds ? bet.odds.toFixed(2) : "—"}
        </p>
        {bet.note && <p className="mt-0.5 text-[10px] text-white/40">{bet.note}</p>}
      </div>
      <div className="shrink-0 text-right">
        <p className="font-display text-2xl leading-none text-white">{bet.histRate.toFixed(0)}%</p>
        <p className="text-[9px] text-white/40">réussite passée</p>
        <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${t.pill}`}>{t.label}</span>
      </div>
    </div>
  );
}

export function ParisModule() {
  const [matches, setMatches] = useState<ParisMatch[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/paris", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Erreur de chargement.");
      setMatches(json.matches ?? []);
      setUpdatedAt(new Date());
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur.");
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const id = setInterval(() => void refresh(), 15_000);
    return () => clearInterval(id);
  }, [refresh]);

  const cards = [...matches].sort((a, b) => score(b) - score(a));
  const round = matches[0]?.round;
  const triple = matches.filter((m) => m.bets.over15 && m.bets.dc && m.bets.fav?.qualifies).length;

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => void refresh()}
        disabled={refreshing}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-accent-green to-accent-blue px-4 py-3 text-sm font-bold text-white shadow-lg shadow-accent-green/25 transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
      >
        <span className={refreshing ? "animate-spin" : ""}>🔄</span>
        {refreshing ? "Actualisation en cours…" : "Actualiser les matchs"}
        {updatedAt && !refreshing && (
          <span className="text-[10px] font-medium text-white/70">
            · mis à jour à {updatedAt.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
          </span>
        )}
      </button>

      <div className="grid grid-cols-2 gap-3">
        <RoundCountdown target={matches[0]?.scheduledAt} />
        <div className="rounded-2xl border border-accent-green/35 bg-accent-green/10 px-4 py-3 text-center">
          <p className="text-[10px] uppercase tracking-widest text-white/55">Round {round ?? "—"}</p>
          <p className="font-display text-4xl leading-none text-accent-green">{triple}</p>
          <p className="mt-0.5 text-[10px] text-white/45">match{triple > 1 ? "s" : ""} avec les 3 paris sûrs</p>
        </div>
      </div>

      {error && <Card className="border-accent-pink/40 text-xs text-accent-pink">{error}</Card>}
      {!matches.length && !error && <Card className="text-sm text-white/60">Chargement des matchs à venir…</Card>}

      <OpportunitesBlock matches={matches} />

      {cards.length > 0 && (
        <Card>
          <CardTitle className="mb-1">Les 3 paris de chaque match · Round {round}</CardTitle>
          <p className="mb-4 text-[11px] text-white/45">
            Pour chaque match : Plus de 1,5 buts, double chance, et le favori (s&apos;il atteint 60 %). Le pourcentage à
            droite est le taux de réussite réellement observé sur ~16 000 matchs passés pour ce niveau de probabilité.
          </p>
          <div className="space-y-3">
            {cards.map((m) => (
              <article key={m.matchId} className="rounded-xl border border-white/[0.1] bg-gradient-to-br from-white/[0.07] to-white/[0.02] p-3.5">
                <div className="mb-2.5 flex items-start justify-between gap-3">
                  <h4 className="truncate text-sm font-semibold text-white">
                    {m.home} <span className="text-white/35">vs</span> {m.away}
                  </h4>
                  <div className="flex shrink-0 gap-1">
                    {[m.odds.home, m.odds.draw, m.odds.away].map((o, i) => (
                      <span key={i} className={`rounded-md bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] font-semibold ${["text-accent-green", "text-accent-amber", "text-accent-blue"][i]}`}>
                        {["1", "X", "2"][i]} {o ? o.toFixed(2) : "—"}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  {m.bets.over15 && <BetRow bet={m.bets.over15} />}
                  {m.bets.dc && <BetRow bet={m.bets.dc} />}
                  {m.bets.fav && <BetRow bet={m.bets.fav} />}
                  {!m.bets.over15 && !m.bets.dc && <p className="text-[11px] text-white/40">Cotes indisponibles pour ce match.</p>}
                </div>
              </article>
            ))}
          </div>
          <p className="mt-4 border-t border-white/[0.07] pt-3 text-[10px] leading-relaxed text-white/40">
            ⚠️ Ces paris gagnent souvent (70 à 85 %) mais leurs cotes sont petites : sur la durée, la marge du bookmaker
            les rend perdants d&apos;environ 5 %. Gagner les 3 paris d&apos;un même match arrive environ 1 fois sur 2. À
            vous de décider : jouez ce que vous pouvez vous permettre de perdre.
          </p>
        </Card>
      )}
    </div>
  );
}
