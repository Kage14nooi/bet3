"use client";

import { useCallback, useEffect, useState } from "react";
import { Card, CardTitle } from "@/components/ui/Card";
import { RoundCountdown } from "@/components/modules/RoundCountdown";

interface Top { score: string; p: number; bookOdds: number | null }
interface M {
  matchId: number; round: number; scheduledAt: string; home: string; away: string;
  odds: { home: number | null; draw: number | null; away: number | null };
  ready: boolean; p1x2?: [number, number, number]; lamH?: number; lamA?: number; teamsKnown?: boolean; eTotal?: number;
  over?: Record<"1.5" | "2.5" | "3.5" | "4.5", number>; ge5?: number; btts?: number; top?: Top[];
  book?: { over15: number | null; bttsYes: number | null; bttsNo: number | null };
}
interface EvalRow { market: string; n: number; baseRate: number; llBase: number; llA: number; llE: number; gainVsA: number; gainLo: number; gainHi: number; gainVsBase: number }
interface Resp { generatedAt: string; modelAt: string; fitMatches: number; evaluation: { rows: EvalRow[]; nFit: number; nEval: number }; matches: M[] }

const pct = (v: number, d = 0) => `${(v * 100).toFixed(d)}%`;
const fair = (p: number) => (p > 0 ? (1 / p).toFixed(2) : "—");

function Chip({ label, p, book, note }: { label: string; p: number; book?: number | null; note?: string }) {
  const edge = book ? p * book - 1 : null;
  return (
    <div className="rounded-xl border border-white/[0.1] bg-white/[0.04] px-2.5 py-2">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-white/45">{label}</p>
      <p className="font-display text-2xl leading-none text-white">{pct(p)}</p>
      <p className="mt-0.5 font-mono text-[10px] text-white/50">cote juste {fair(p)}</p>
      {book ? (
        <p className="font-mono text-[10px] text-white/50">
          cote Bet261 {book.toFixed(2)} · <span className={edge! >= 0 ? "text-accent-amber" : "text-white/40"}>{edge! >= 0 ? "+" : ""}{(edge! * 100).toFixed(0)}%</span>
        </p>
      ) : null}
      {note && <p className="text-[9px] text-white/35">{note}</p>}
    </div>
  );
}

export function ModeleEModule() {
  const [data, setData] = useState<Resp | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async (refresh = false) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/modele-e${refresh ? "?refresh=1" : ""}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Erreur de chargement.");
      setData(json); setError(null);
    } catch (e) { setError(e instanceof Error ? e.message : "Erreur."); } finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); const id = setInterval(() => void load(), 30_000); return () => clearInterval(id); }, [load]);

  const matches = data?.matches ?? [];
  const round = matches[0]?.round;

  return (
    <div className="space-y-4">
      <Card className="border-accent-amber/40 bg-accent-amber/[0.06]">
        <p className="text-[12px] font-semibold text-accent-amber">À lire avant d&apos;utiliser cette page</p>
        <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[11px] leading-relaxed text-white/65">
          <li>Le <b>1X2</b> vient simplement des cotes sans marge : le modèle E ne fait pas mieux que les cotes (étude : gain prédictif nul sur 4 500 matchs de confirmation).</li>
          <li>Le modèle E apporte surtout une <b>distribution de scores</b> qui tient compte des forces d&apos;attaque et de défense des deux équipes. Les pourcentages de buts et de scores sont des estimations, pas des certitudes.</li>
          <li>Le contrôle ci-dessous mesure si cette information améliore réellement la prédiction des totaux de buts. Les colonnes « écart » comparent la probabilité du modèle à la cote Bet261 : une valeur positive <b>n&apos;est pas</b> une preuve de rentabilité, la marge du bookmaker et le hasard dominent.</li>
        </ul>
      </Card>

      <button type="button" onClick={() => void load(true)} disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-accent-violet to-accent-blue px-4 py-3 text-sm font-bold text-white shadow-lg shadow-accent-violet/25 transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-60">
        <span className={loading ? "animate-spin" : ""}>🔄</span>{loading ? "Calcul du modèle…" : "Actualiser et recalculer le modèle"}
        {data && !loading && <span className="text-[10px] font-medium text-white/70">· modèle ajusté à {new Date(data.modelAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })} sur {data.fitMatches} matchs</span>}
      </button>

      <div className="grid grid-cols-2 gap-3">
        <RoundCountdown target={matches[0]?.scheduledAt} />
        <div className="rounded-2xl border border-accent-violet/35 bg-accent-violet/10 px-4 py-3 text-center">
          <p className="text-[10px] uppercase tracking-widest text-white/55">Round {round ?? "—"}</p>
          <p className="font-display text-4xl leading-none text-accent-violet">{matches.filter((m) => m.ready).length}</p>
          <p className="mt-0.5 text-[10px] text-white/45">matchs avec cotes</p>
        </div>
      </div>

      {error && <Card className="border-accent-pink/40 text-xs text-accent-pink">{error}</Card>}
      {!data && !error && <Card className="text-sm text-white/60">Premier calcul du modèle (20 à 40 secondes), puis il est gardé 1 heure…</Card>}

      {data && (
        <Card>
          <CardTitle className="mb-1">Contrôle du modèle sur des matchs jamais vus</CardTitle>
          <p className="mb-3 text-[11px] text-white/45">
            Ajusté sur les {data.evaluation.nFit} matchs les plus anciens, lu sur les {data.evaluation.nEval} plus récents. Perte logarithmique par match (plus bas = mieux). « Sans équipes » = même méthode sans la force des équipes. Gain positif = les équipes aident.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-[11px]">
              <thead className="text-white/45"><tr><th className="py-1 pr-2 font-medium">Marché</th><th className="px-2 font-medium">Fréquence</th><th className="px-2 font-medium">Taux fixe</th><th className="px-2 font-medium">Sans équipes</th><th className="px-2 font-medium">Modèle E</th><th className="px-2 font-medium">Gain (IC 95 %)</th></tr></thead>
              <tbody className="font-mono text-white/75">
                {data.evaluation.rows.map((r) => {
                  const sig = r.gainLo > 0;
                  return (
                    <tr key={r.market} className="border-t border-white/[0.06]">
                      <td className="py-1.5 pr-2 font-sans text-white/80">{r.market}</td>
                      <td className="px-2">{pct(r.baseRate, 1)}</td><td className="px-2">{r.llBase.toFixed(4)}</td><td className="px-2">{r.llA.toFixed(4)}</td><td className="px-2">{r.llE.toFixed(4)}</td>
                      <td className={`px-2 ${sig ? "text-accent-green" : "text-white/55"}`}>{r.gainVsA >= 0 ? "+" : ""}{r.gainVsA.toFixed(4)} ({r.gainLo.toFixed(4)} à {r.gainHi.toFixed(4)}){sig ? " ✓" : ""}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-[10px] text-white/40">✓ = l&apos;intervalle est entièrement positif : les forces d&apos;équipe améliorent cette prédiction par rapport à un modèle sans elles. Cela mesure la qualité des probabilités, pas la rentabilité face à la cote.</p>
        </Card>
      )}

      {matches.length > 0 && (
        <Card>
          <CardTitle className="mb-1">Prédictions · Round {round}</CardTitle>
          <div className="space-y-3">
            {matches.map((m) => (
              <article key={m.matchId} className="rounded-xl border border-white/[0.1] bg-gradient-to-br from-white/[0.07] to-white/[0.02] p-3.5">
                <div className="mb-2.5 flex items-start justify-between gap-3">
                  <h4 className="truncate text-sm font-semibold text-white">{m.home} <span className="text-white/35">vs</span> {m.away}</h4>
                  <div className="flex shrink-0 gap-1">
                    {[m.odds.home, m.odds.draw, m.odds.away].map((o, i) => (
                      <span key={i} className={`rounded-md bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] font-semibold ${["text-accent-green", "text-accent-amber", "text-accent-blue"][i]}`}>{["1", "X", "2"][i]} {o ? o.toFixed(2) : "—"}</span>
                    ))}
                  </div>
                </div>
                {!m.ready ? <p className="text-[11px] text-white/40">Cotes indisponibles pour ce match.</p> : (
                  <>
                    <div className="mb-2 flex h-2.5 overflow-hidden rounded-full bg-white/[0.06]">
                      <div className="bg-accent-green" style={{ width: pct(m.p1x2![0]) }} /><div className="bg-accent-amber" style={{ width: pct(m.p1x2![1]) }} /><div className="bg-accent-blue" style={{ width: pct(m.p1x2![2]) }} />
                    </div>
                    <p className="mb-3 font-mono text-[10px] text-white/55">
                      1X2 sans marge : {pct(m.p1x2![0])} · {pct(m.p1x2![1])} · {pct(m.p1x2![2])} — buts attendus {m.lamH!.toFixed(2)} (dom.) / {m.lamA!.toFixed(2)} (ext.) — total {m.eTotal!.toFixed(2)}
                      {!m.teamsKnown && <span className="text-accent-amber"> · équipe peu connue</span>}
                    </p>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      <Chip label="Plus de 1,5" p={m.over!["1.5"]} book={m.book?.over15} />
                      <Chip label="Plus de 2,5" p={m.over!["2.5"]} />
                      <Chip label="Plus de 3,5" p={m.over!["3.5"]} />
                      <Chip label="5 buts et +" p={m.ge5!} note="= Multi-Buts > 4" />
                      <Chip label="Les 2 marquent" p={m.btts!} book={m.book?.bttsYes} />
                      <Chip label="Une équipe ne marque pas" p={1 - m.btts!} book={m.book?.bttsNo} />
                    </div>
                    <p className="mb-1.5 mt-3 text-[10px] font-semibold uppercase tracking-wider text-white/45">Scores les plus probables</p>
                    <div className="flex flex-wrap gap-1.5">
                      {m.top!.map((t) => {
                        const edge = t.bookOdds ? t.p * t.bookOdds - 1 : null;
                        return (
                          <span key={t.score} className="rounded-lg border border-white/[0.1] bg-white/[0.04] px-2 py-1 font-mono text-[10px] text-white/75">
                            <b className="text-white">{t.score}</b> {pct(t.p, 1)}{t.bookOdds ? ` · cote ${t.bookOdds.toFixed(1)} (${edge! >= 0 ? "+" : ""}${(edge! * 100).toFixed(0)}%)` : ""}
                          </span>
                        );
                      })}
                    </div>
                  </>
                )}
              </article>
            ))}
          </div>
          <p className="mt-4 border-t border-white/[0.07] pt-3 text-[10px] leading-relaxed text-white/40">
            ⚠️ Page d&apos;information, pas de recommandation de pari. Les pourcentages « écart » comparent la probabilité du modèle à la cote ; l&apos;étude du générateur n&apos;a trouvé aucune stratégie rentable ni aucun signal prédictif confirmé face aux cotes. Les cotes de score exact ont des marges très élevées. Ne misez que ce que vous pouvez perdre.
          </p>
        </Card>
      )}
    </div>
  );
}
