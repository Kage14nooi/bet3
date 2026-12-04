import { Card, CardTitle } from "@/components/ui/Card";
import type { OneXTwoPredictionResult } from "@/types";
import type { MlPredictionResult } from "@/components/modules/PredictionMlCard";

type Sel = "home" | "draw" | "away";
type Probs = { home: number; draw: number; away: number };
const SELS: Sel[] = ["home", "draw", "away"];
const LABEL: Record<Sel, string> = { home: "1", draw: "X", away: "2" };
const argmax = (p: Probs): Sel => SELS.reduce((a, b) => (p[b] > p[a] ? b : a), "home" as Sel);

interface Pick {
  key: string;
  home: string;
  away: string;
  sel: Sel;
  prob: number; // consensus moyen
  odds: number | null;
  agree: boolean; // toutes les sources choisissent le même résultat
  sources: number;
  names: string[];
}

/** Croise cotes du marché + modèle Elo/Poisson + PrédiML (quand disponibles). */
function buildPicks(
  pred: OneXTwoPredictionResult | null,
  ml: MlPredictionResult | null,
): Pick[] {
  const byMatch = new Map<
    string,
    { home: string; away: string; odds: Probs | null | undefined; sources: { name: string; p: Probs }[] }
  >();
  const entry = (home: string, away: string) => {
    const key = `${home}|${away}`;
    if (!byMatch.has(key)) byMatch.set(key, { home, away, odds: null, sources: [] });
    return byMatch.get(key)!;
  };

  for (const p of pred?.predictions ?? []) {
    const e = entry(p.home, p.away);
    e.odds = p.odds as unknown as Probs;
    if (p.marketProbabilities) e.sources.push({ name: "Cotes", p: p.marketProbabilities });
    e.sources.push({ name: "Elo + Poisson", p: p.modelProbabilities });
  }
  for (const p of ml?.predictions ?? []) {
    const e = entry(p.home, p.away);
    if (!e.odds) e.odds = p.odds as unknown as Probs;
    if (p.marketProbabilities && !e.sources.some((s) => s.name === "Cotes"))
      e.sources.push({ name: "Cotes", p: p.marketProbabilities });
    if (p.mlProbabilities) e.sources.push({ name: "PrédiML", p: p.mlProbabilities });
  }

  const picks: Pick[] = [];
  for (const [key, e] of byMatch) {
    if (!e.sources.length) continue;
    const avg: Probs = { home: 0, draw: 0, away: 0 };
    for (const s of e.sources) for (const k of SELS) avg[k] += s.p[k] / e.sources.length;
    const sel = argmax(avg);
    picks.push({
      key,
      home: e.home,
      away: e.away,
      sel,
      prob: avg[sel],
      odds: e.odds ? (e.odds[sel] ?? null) : null,
      agree: e.sources.length >= 2 && e.sources.every((s) => argmax(s.p) === sel),
      sources: e.sources.length,
      names: e.sources.map((s) => s.name),
    });
  }
  return picks.sort((a, b) => b.prob - a.prob);
}

function Ring({ value, color }: { value: number; color: string }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-14 w-14 shrink-0">
      <svg viewBox="0 0 56 56" className="h-14 w-14 -rotate-90">
        <circle cx="28" cy="28" r={r} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="5" />
        <circle
          cx="28"
          cy="28"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={`${c * value} ${c}`}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-mono text-[11px] font-bold text-white">
        {Math.round(value * 100)}%
      </span>
    </div>
  );
}

const MEDALS = ["🥇", "🥈", "🥉"];
const COLORS = ["#c6f432", "#38e1ff", "#8b7bff"];

export function PicksSpotlight({
  pred,
  ml,
}: {
  pred: OneXTwoPredictionResult | null;
  ml: MlPredictionResult | null;
}) {
  const picks = buildPicks(pred, ml);
  if (picks.length < 3) return null;

  // Pick "sûr" = toutes les sources choisissent le même résultat ET consensus ≥ 60 %
  // (critère mesuré en test réel : 22/28 = 79 % sur 7 rounds, le 4 déc. 2026).
  const sure = picks.filter((p) => p.agree && p.prob >= 0.6);
  const hasSure = sure.length > 0;
  // Tous les picks sûrs sont affichés ; le premier (le plus probable) est le "pick du round".
  const top = hasSure ? sure : picks.slice(0, 3);
  const risky = picks
    .filter((p) => !p.agree || p.prob < 0.42)
    .slice(-3)
    .reverse();

  return (
    <Card accent className="animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <CardTitle className="mb-0 text-gradient">
          {hasSure ? `★ Picks sûrs du round (${sure.length})` : "⚡ Sélection du round"}
        </CardTitle>
        <span className="text-[10px] uppercase tracking-widest text-white/45">
          {ml ? "Cotes + Elo/Poisson + PrédiML" : "Cotes + Elo/Poisson"}
        </span>
      </div>
      <p className="mb-4 mt-1 text-[11px] text-white/50">
        {hasSure
          ? "Cotes et modèles d'accord, probabilité de 60 % ou plus (environ 3 sur 4 gagnés, mesuré). Le ⭐ est le pick du round, le plus probable."
          : "Aucun pick sûr sur ce round (aucun match à 60 % avec avis concordants) : voici les 3 meilleurs, à jouer avec prudence."}
      </p>

      <div className="space-y-2.5">
        {top.map((p, i) => (
          <div
            key={p.key}
            className="animate-fade-up flex items-center gap-3 rounded-xl border border-white/[0.1] bg-gradient-to-r from-white/[0.08] to-white/[0.02] p-3"
            style={{ animationDelay: `${i * 90}ms` }}
          >
            <Ring value={p.prob} color={COLORS[i % 3]} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">
                <span className="mr-1">{hasSure ? "★" : MEDALS[i]}</span>
                {p.home} <span className="text-white/35">vs</span> {p.away}
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px]">
                {p.agree ? (
                  <span className="rounded-full bg-accent-green/20 px-2 py-0.5 font-semibold text-accent-green">
                    ✓ {p.sources} avis concordants
                  </span>
                ) : (
                  <span className="rounded-full bg-accent-amber/15 px-2 py-0.5 font-semibold text-accent-amber">
                    avis partagés
                  </span>
                )}
                {hasSure && i === 0 && (
                  <span className="rounded-full bg-accent-amber/20 px-2 py-0.5 font-semibold text-accent-amber">
                    ⭐ Pick du round
                  </span>
                )}
                {hasSure && p.prob >= 0.65 && (
                  <span className="rounded-full bg-accent-blue/20 px-2 py-0.5 font-semibold text-accent-blue">
                    très sûr
                  </span>
                )}
                {p.odds != null && (
                  <span className="font-mono text-white/55">cote {p.odds.toFixed(2)}</span>
                )}
              </p>
            </div>
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-display text-3xl text-bg"
              style={{ background: COLORS[i % 3] }}
            >
              {LABEL[p.sel]}
            </div>
          </div>
        ))}
      </div>

      {risky.length > 0 && (
        <div className="mt-4 rounded-xl border border-accent-pink/25 bg-accent-pink/[0.06] p-3">
          <p className="text-[11px] font-semibold text-accent-pink">⚠ Matchs piégeux à éviter</p>
          <ul className="mt-1.5 space-y-1 text-[11px] text-white/60">
            {risky.map((p) => (
              <li key={p.key} className="flex items-center justify-between gap-2">
                <span className="truncate">
                  {p.home} vs {p.away}
                </span>
                <span className="shrink-0 font-mono text-white/40">
                  {p.agree ? "incertain" : "avis opposés"} · {Math.round(p.prob * 100)}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-3 text-[10px] leading-relaxed text-white/35">
        Le foot virtuel reste très aléatoire : la précision mesurée est d&apos;environ 50 %. Ces
        suggestions sont indicatives, jouez avec modération.
      </p>
    </Card>
  );
}
