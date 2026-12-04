"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Card, CardTitle } from "@/components/ui/Card";
import { RoundCountdown } from "@/components/modules/RoundCountdown";
import type { MlPredictionResult } from "@/components/modules/PredictionMlCard";
import type { FixtureAlertHit } from "@/lib/ml/patterns";
import type { DrawLead } from "@/lib/ml/drawLead";
import { GapLine } from "@/components/modules/MatchSchemas";

interface Fixture {
  matchId: number;
  seasonId: string;
  round: number;
  scheduledAt: string;
  home: string;
  away: string;
  odds: { home: number | null; draw: number | null; away: number | null };
}

interface AlertsResponse {
  studyAt: string | null;
  activeAlerts: number;
  hits: FixtureAlertHit[];
}

type Sel = "home" | "draw" | "away";
const SELS: Sel[] = ["home", "draw", "away"];
const SEL_LABEL: Record<Sel, string> = { home: "1", draw: "X", away: "2" };
const SEL_TONE: Record<Sel, string> = { home: "bg-accent-green", draw: "bg-accent-amber", away: "bg-accent-blue" };

const LEVEL = {
  opportunity: { emoji: "🚨", tag: "OPPORTUNITÉ", box: "border-accent-green/50 bg-accent-green/[0.08]", pill: "bg-accent-green/25 text-accent-green", chip: "border-accent-green/50 bg-accent-green/15 text-accent-green" },
  solid: { emoji: "✅", tag: "CONSTAT SOLIDE", box: "border-accent-blue/40 bg-accent-blue/[0.07]", pill: "bg-accent-blue/25 text-accent-blue", chip: "border-accent-blue/40 bg-accent-blue/15 text-accent-blue" },
  watch: { emoji: "👀", tag: "À SURVEILLER", box: "border-accent-amber/35 bg-accent-amber/[0.06]", pill: "bg-accent-amber/25 text-accent-amber", chip: "border-accent-amber/35 bg-accent-amber/10 text-accent-amber" },
} as const;
const RANK = { opportunity: 0, solid: 1, watch: 2 } as const;

const pct = (v: number) => `${Math.round(v * 100)}%`;
const key = (home: string, away: string) => `${home}|${away}`;

function strength(prob: number, agrees: boolean) {
  if (prob >= 0.6 && agrees) return { label: "★ Sûr", cls: "bg-accent-green/20 text-accent-green" };
  if (prob >= 0.45) return { label: "Moyen", cls: "bg-accent-amber/15 text-accent-amber" };
  return { label: "Incertain", cls: "bg-white/[0.08] text-white/55" };
}

/** Libellé court d'un schéma pour la pastille (le détail complet est dans le dépliant). */
function statText(h: FixtureAlertHit): string {
  return h.unit === "%" ? `${h.observed.toFixed(0)}% vs ${h.expected.toFixed(0)}%` : `${h.observed.toFixed(1)} vs ${h.expected.toFixed(1)} buts`;
}

function shortLabel(h: FixtureAlertHit): string {
  if (h.family === "Jeu égal" && /match nul/.test(h.label)) return "Jeu égal → nul";
  const text = h.label
    .replace(/^Équipe /, "")
    .replace(/ : gagne$/, "")
    .replace(/^Buts dans les matchs de /, "Buts : ");
  return text.length > 52 ? `${text.slice(0, 50)}…` : text;
}

export function RadarModule() {
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [ml, setMl] = useState<MlPredictionResult | null>(null);
  const [alerts, setAlerts] = useState<AlertsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const analysedRound = useRef<number | null>(null);

  // Piste "jeu égal → nul" : taux de nuls observé dans la zone d'écart de cotes de chaque match.
  const [lead, setLead] = useState<DrawLead | null>(null);
  useEffect(() => {
    let active = true;
    const load = () =>
      fetch("/api/ml", { cache: "no-store" })
        .then((r) => r.json())
        .then((j) => active && setLead(j?.latest?.result?.drawLead ?? null))
        .catch(() => {});
    void load();
    const id = setInterval(load, 120_000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, []);

  const analyse = useCallback(async (list: Fixture[]) => {
    setBusy(true);
    setError(null);
    try {
      const [mlRes, alertRes] = await Promise.all([
        fetch("/api/predict/ml", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fixtures: list.map((f) => ({
              matchId: f.matchId,
              round: f.round,
              scheduledAt: f.scheduledAt,
              seasonId: f.seasonId,
              home: f.home,
              away: f.away,
              odds: f.odds,
            })),
          }),
        }),
        fetch("/api/alerts/upcoming", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fixtures: list.map((f) => ({
              home: f.home,
              away: f.away,
              round: f.round,
              seasonId: f.seasonId,
              odds: f.odds,
            })),
          }),
        }),
      ]);
      const mlJson = await mlRes.json();
      const alertJson = await alertRes.json();
      if (!mlRes.ok) throw new Error(mlJson.error ?? "Erreur PrédiML.");
      if (!alertRes.ok) throw new Error(alertJson.error ?? "Erreur des cas de figure.");
      setMl(mlJson as MlPredictionResult);
      setAlerts(alertJson as AlertsResponse);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur.");
    } finally {
      setBusy(false);
    }
  }, []);

  // Recharge les matchs à venir ; un nouveau round (ou un clic sur « Actualiser ») recalcule tout.
  const refresh = useCallback(
    async (force: boolean) => {
      setRefreshing(true);
      try {
        const res = await fetch("/api/fixtures", { cache: "no-store" });
        const json = await res.json();
        const list: Fixture[] = json.fixtures ?? [];
        if (!list.length) return;
        setFixtures(list);
        setUpdatedAt(new Date());
        const round = list[0].round;
        if (force || analysedRound.current !== round) {
          if (analysedRound.current !== round) {
            // Nouveau round : on efface l'ancien calcul pour ne jamais mélanger deux rounds.
            setMl(null);
            setAlerts(null);
          }
          analysedRound.current = round;
          await analyse(list);
        }
      } catch {
        /* nouvel essai au prochain passage */
      } finally {
        setRefreshing(false);
      }
    },
    [analyse],
  );

  // Vérification automatique toutes les 15 s (le bouton force l'actualisation immédiate).
  useEffect(() => {
    void refresh(false);
    const id = setInterval(() => void refresh(false), 15_000);
    return () => clearInterval(id);
  }, [refresh]);

  const hitsBy = new Map<string, FixtureAlertHit[]>();
  for (const h of alerts?.hits ?? []) {
    const k = key(h.home, h.away);
    hitsBy.set(k, [...(hitsBy.get(k) ?? []), h].sort((a, b) => RANK[a.level] - RANK[b.level]));
  }
  const mlBy = new Map((ml?.predictions ?? []).map((p) => [key(p.home, p.away), p]));
  const topProb = (f: Fixture) => {
    const p = mlBy.get(key(f.home, f.away))?.mlProbabilities;
    return p ? Math.max(p.home, p.draw, p.away) : 0;
  };

  // Comme la page Prédictions : classés du plus au moins sûr.
  const cards = [...fixtures].sort((a, b) => topProb(b) - topProb(a));
  const sure = cards.filter((f) => {
    const p = mlBy.get(key(f.home, f.away));
    return p?.pick && p.mlProbabilities && p.agreesWithMarket && p.mlProbabilities[p.pick] >= 0.6;
  });
  const withTags = cards.filter((f) => (hitsBy.get(key(f.home, f.away)) ?? []).length > 0).length;
  const round = fixtures[0]?.round;

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => void refresh(true)}
        disabled={refreshing || busy}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-accent-violet to-accent-blue px-4 py-3 text-sm font-bold text-white shadow-lg shadow-accent-violet/25 transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
      >
        <span className={refreshing || busy ? "animate-spin" : ""}>🔄</span>
        {refreshing || busy ? "Actualisation en cours…" : "Actualiser : nouveau round et prédictions"}
        {updatedAt && !(refreshing || busy) && (
          <span className="text-[10px] font-medium text-white/70">
            · mis à jour à {updatedAt.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
          </span>
        )}
      </button>

      <div className="grid grid-cols-2 gap-3">
        <RoundCountdown target={fixtures[0]?.scheduledAt} />
        <div className="rounded-2xl border border-accent-violet/35 bg-accent-violet/10 px-4 py-3 text-center">
          <p className="text-[10px] uppercase tracking-widest text-white/55">Round {round ?? "—"}</p>
          <p className="font-display text-4xl leading-none text-accent-violet">{busy ? "…" : sure.length}</p>
          <p className="mt-0.5 text-[10px] text-white/45">
            pick{sure.length > 1 ? "s" : ""} sûr{sure.length > 1 ? "s" : ""} · {withTags} match{withTags > 1 ? "s" : ""} avec schéma
          </p>
        </div>
      </div>

      {error && <Card className="border-accent-pink/40 text-xs text-accent-pink">{error}</Card>}
      {!fixtures.length && !error && <Card className="text-sm text-white/60">Chargement des matchs à venir…</Card>}

      {ml && !ml.model.validated && (
        <p className="rounded-xl border border-accent-amber/25 bg-accent-amber/[0.06] px-3 py-2 text-[11px] leading-relaxed text-accent-amber/90">
          Modèle non validé : il suit presque toujours les cotes du marché. Les schémas ci-dessous sont des écarts repérés
          dans le passé, pas des certitudes. À vous de décider.
        </p>
      )}

      {/* ── Picks sûrs du round (avis concordants entre PrédiML et le marché, 60 % ou plus) ── */}
      {ml && fixtures.length > 0 && (
        <Card accent={sure.length > 0}>
          <CardTitle className="mb-1 text-gradient">
            {sure.length ? `★ Picks sûrs du round (${sure.length})` : "Aucun pick sûr ce round"}
          </CardTitle>
          <p className="mb-3 text-[11px] text-white/50">
            {sure.length
              ? "PrédiML et le marché choisissent le même résultat, avec 60 % ou plus. Le ⭐ est le plus probable."
              : "Aucun match n'atteint 60 % avec un avis concordant. Voir la liste ci-dessous, à jouer avec prudence."}
          </p>
          <div className="space-y-2">
            {sure.map((f, i) => {
              const p = mlBy.get(key(f.home, f.away))!;
              const prob = p.mlProbabilities![p.pick!];
              const tags = hitsBy.get(key(f.home, f.away)) ?? [];
              return (
                <div key={f.matchId} className="flex items-center gap-3 rounded-xl border border-white/[0.1] bg-white/[0.05] p-3">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-display text-2xl text-bg ${SEL_TONE[p.pick!]}`}>
                    {SEL_LABEL[p.pick!]}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white">
                      {f.home} <span className="text-white/35">vs</span> {f.away}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px]">
                      <span className="font-mono text-white/60">
                        {pct(prob)} · cote {f.odds[p.pick!]?.toFixed(2) ?? "--"}
                      </span>
                      {i === 0 && <span className="rounded-full bg-accent-amber/20 px-2 py-0.5 font-semibold text-accent-amber">⭐ Pick du round</span>}
                      {prob >= 0.65 && <span className="rounded-full bg-accent-blue/20 px-2 py-0.5 font-semibold text-accent-blue">très sûr</span>}
                      {tags.length > 0 && (
                        <span className="rounded-full bg-white/[0.1] px-2 py-0.5 font-semibold text-white/70">
                          {tags.length} schéma{tags.length > 1 ? "s" : ""}
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* ── La liste des prédictions, avec les schémas suivis par chaque match ── */}
      {cards.length > 0 && (
        <Card>
          <CardTitle className="mb-1">Prédictions · Round {round}</CardTitle>
          <p className="mb-4 text-[11px] text-white/45">
            {cards.length} matchs · classés du plus au moins sûr · les pastilles colorées indiquent les schémas ou
            opportunités que le match suit
          </p>
          <div className="space-y-2.5">
            {cards.map((f) => {
              const tags = hitsBy.get(key(f.home, f.away)) ?? [];
              const p = mlBy.get(key(f.home, f.away));
              const pick = p?.pick ?? null;
              const prob = pick && p?.mlProbabilities ? p.mlProbabilities[pick] : null;
              const st = prob != null ? strength(prob, !!p?.agreesWithMarket) : null;
              const odds = [f.odds.home, f.odds.draw, f.odds.away];
              return (
                <article
                  key={f.matchId}
                  className={`rounded-xl border bg-gradient-to-br from-white/[0.07] to-white/[0.02] p-3.5 ${
                    tags.some((t) => t.level === "opportunity") ? "border-accent-green/50" : "border-white/[0.1]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h4 className="truncate text-sm font-semibold text-white">
                        {f.home} <span className="text-white/35">vs</span> {f.away}
                      </h4>
                      <div className="mt-1.5 flex gap-1.5">
                        {odds.map((o, i) => (
                          <span
                            key={i}
                            className={`rounded-md bg-white/[0.06] px-2 py-0.5 font-mono text-[11px] font-semibold ${["text-accent-green", "text-accent-amber", "text-accent-blue"][i]}`}
                          >
                            {["1", "X", "2"][i]} {o ? o.toFixed(2) : "—"}
                          </span>
                        ))}
                      </div>
                      <GapLine odds={f.odds} lead={lead} />
                    </div>
                    {pick && prob != null && st && (
                      <div className="shrink-0 text-right">
                        <div className="inline-flex items-center gap-2">
                          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent-violet to-accent-pink font-display text-2xl leading-none text-white">
                            {SEL_LABEL[pick]}
                          </span>
                          <span className="font-mono text-sm tabular-nums text-accent-violet">{pct(prob)}</span>
                        </div>
                        <p className="mt-1 text-[10px] text-white/45">
                          cote <span className="font-mono text-white/80">{f.odds[pick]?.toFixed(2) ?? "--"}</span>
                        </p>
                        <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${st.cls}`}>{st.label}</span>
                      </div>
                    )}
                  </div>

                  {/* Schémas / opportunités suivis par ce match */}
                  {tags.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {tags.map((h) => (
                        <span
                          key={h.family + h.label}
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${LEVEL[h.level].chip}`}
                        >
                          {LEVEL[h.level].emoji} {shortLabel(h)} · {statText(h)}
                          <span className="opacity-70">{h.observed >= h.expected ? "▲" : "▼"}</span>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2.5 text-[10px] text-white/30">
                      {alerts ? "Ce match ne suit aucun schéma repéré." : "Calcul des prédictions et des schémas en cours…"}
                    </p>
                  )}

                  <details className="group mt-3">
                    <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-medium text-white/60 transition-colors hover:border-white/30 hover:bg-white/[0.1] hover:text-white [&::-webkit-details-marker]:hidden">
                      <span className="transition-transform group-open:rotate-90">›</span>
                      Détails
                    </summary>
                    <div className="animate-fade-up mt-3 space-y-3 rounded-xl border border-white/[0.08] bg-black/20 p-3">
                      {p?.mlProbabilities && (
                        <div className="space-y-2">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-white/45">PrédiML contre marché</p>
                          {SELS.map((s) => {
                            const model = p.mlProbabilities![s];
                            const market = p.marketProbabilities?.[s];
                            return (
                              <div key={s}>
                                <div className="mb-1 flex items-center gap-2 text-[11px]">
                                  <span className={`flex h-5 w-5 items-center justify-center rounded-md text-[10px] font-bold text-bg ${SEL_TONE[s]}`}>{SEL_LABEL[s]}</span>
                                  <span className="font-mono font-semibold text-white">{pct(model)}</span>
                                  <span className="text-white/35">marché {market != null ? pct(market) : "--"}</span>
                                </div>
                                <div className="relative h-2 overflow-hidden rounded-full bg-white/[0.07]">
                                  {market != null && <div className="absolute inset-y-0 left-0 rounded-full bg-white/25" style={{ width: `${Math.min(100, market * 100)}%` }} />}
                                  <div className={`absolute left-0 rounded-full opacity-80 ${SEL_TONE[s]}`} style={{ width: `${Math.min(100, model * 100)}%`, height: "50%", top: "25%" }} />
                                </div>
                              </div>
                            );
                          })}
                          <p className="text-[9px] text-white/30">barre claire : marché · barre colorée : PrédiML</p>
                        </div>
                      )}

                      {tags.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-white/45">Schémas suivis</p>
                          {tags.map((h) => (
                            <div key={h.family + h.label} className={`rounded-xl border p-2.5 ${LEVEL[h.level].box}`}>
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-[11px] leading-snug text-white/90">
                                  <span className="text-white/45">{h.family} · </span>
                                  {h.label}
                                </span>
                                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-bold ${LEVEL[h.level].pill}`}>
                                  {LEVEL[h.level].emoji} {LEVEL[h.level].tag}
                                </span>
                              </div>
                              <p className={`mt-1 text-[10px] font-semibold ${h.observed >= h.expected ? "text-accent-green" : "text-accent-pink"}`}>
                                {h.observed >= h.expected ? "▲ arrive plus souvent que prévu" : "▼ arrive moins souvent que prévu"}
                              </p>
                              <p className="mt-0.5 font-mono text-[10px] text-white/55">
                                {h.n} cas passés · observé {h.observed.toFixed(1)}
                                {h.unit === "%" ? "%" : ""} vs attendu {h.expected.toFixed(1)}
                                {h.unit === "%" ? "%" : ""}
                                {h.roiPct != null ? ` · rendement ${h.roiPct > 0 ? "+" : ""}${h.roiPct.toFixed(0)}%` : ""}
                              </p>
                              <p className="mt-1 text-[10px] leading-snug text-white/40">{h.note}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </details>
                </article>
              );
            })}
          </div>
          <p className="mt-4 border-t border-white/[0.07] pt-3 text-[10px] leading-relaxed text-white/35">
            🚨 opportunité (confirmée et rentable) · ✅ constat solide (non pariable directement) · 👀 à surveiller (pas
            confirmé) · ▲ plus souvent que prévu · ▼ moins souvent. Aucune 🚨 n&apos;existe encore. La marge du bookmaker
            (6 à 12 %) rend le gain moyen négatif.
            {alerts?.studyAt
              ? ` Dernière étude : ${new Date(alerts.studyAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}.`
              : ""}
          </p>
        </Card>
      )}
    </div>
  );
}
