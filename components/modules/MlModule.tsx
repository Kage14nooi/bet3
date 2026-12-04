"use client";

import { useEffect, useState } from "react";
import { Card, CardTitle } from "@/components/ui/Card";
import type { StudyResult } from "@/lib/ml/core";

interface ApiResponse {
  configured: boolean;
  error?: string;
  latest?: { generatedAt: string; result: StudyResult } | null;
  history?: {
    generatedAt: string;
    matches: number;
    marketLogLoss: number | null;
    modelLogLoss: number | null;
  }[];
}

const TARGET_PCT = 70;
const pct = (v: number | null | undefined, d = 1) =>
  v == null || !Number.isFinite(v) ? "--" : `${(v * 100).toFixed(d)}%`;
const num = (v: number | null | undefined, d = 3) =>
  v == null || !Number.isFinite(v) ? "--" : v.toFixed(d);

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-md bg-white/[0.03] px-3 py-2.5">
      <p className="text-[10px] uppercase tracking-wide text-white/40">{label}</p>
      <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-white">{value}</p>
      {hint && <p className="mt-0.5 text-[10px] text-white/35">{hint}</p>}
    </div>
  );
}

export function MlModule() {
  const [data, setData] = useState<ApiResponse | null>(null);
  const [failed, setFailed] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = () =>
      fetch("/api/ml", { cache: "no-store" })
        .then((r) => r.json())
        .then((j: ApiResponse) => active && setData(j))
        .catch((e) => active && setFailed(String(e)));
    load();
    const id = setInterval(load, 60_000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, []);

  if (failed) return <Card>Erreur de chargement : {failed}</Card>;
  if (!data) return <Card>Chargement…</Card>;
  if (!data.configured)
    return (
      <Card>
        <CardTitle>Base non connectée</CardTitle>
        <p className="text-sm text-white/60">
          Ajoutez la variable <span className="font-mono">DATABASE_URL</span> dans les
          réglages Vercel (Settings → Environment Variables), puis redéployez.
        </p>
      </Card>
    );
  if (data.error) return <Card>Erreur : {data.error}</Card>;
  if (!data.latest)
    return (
      <Card>
        <CardTitle>Pas encore d&apos;apprentissage</CardTitle>
        <p className="text-sm text-white/60">
          Le premier entraînement automatique n&apos;a pas encore eu lieu (toutes les 2 heures
          via GitHub Actions).
        </p>
      </Card>
    );

  const r = data.latest.result;
  const best = Math.max(r.model.accuracy, r.market.accuracy) * 100;
  const betterThanMarket = r.model.logLoss < r.market.logLoss;

  return (
    <div className="space-y-4">
      <Card accent={r.validated}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="mb-0">Verdict</CardTitle>
          <span
            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
              r.validated
                ? "bg-emerald-300/15 text-emerald-200"
                : "bg-amber-300/10 text-amber-200"
            }`}
          >
            {r.validated ? "Modèle validé" : "Non validé"}
          </span>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-white/75">{r.verdict}</p>
        <p className="mt-2 text-[10px] text-white/35">
          Dernier apprentissage : {new Date(data.latest.generatedAt).toLocaleString("fr-FR")} ·
          automatique, toutes les 2 h · données : Neon
        </p>
      </Card>

      {(() => {
        const alerts = r.patterns?.alerts ?? [];
        const count = (l: string) => alerts.filter((a) => a.level === l).length;
        const opp = count("opportunity");
        const levelStyle = {
          opportunity: { tag: "🚨 OPPORTUNITÉ", box: "border-accent-green/50 bg-accent-green/[0.08]", pill: "bg-accent-green/25 text-accent-green" },
          solid: { tag: "✅ CONSTAT SOLIDE", box: "border-accent-blue/40 bg-accent-blue/[0.07]", pill: "bg-accent-blue/25 text-accent-blue" },
          watch: { tag: "👀 À SURVEILLER", box: "border-accent-amber/35 bg-accent-amber/[0.06]", pill: "bg-accent-amber/25 text-accent-amber" },
        } as const;
        return (
          <Card accent={opp > 0} className={opp > 0 ? "" : "border-accent-amber/30"}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="mb-0">🚨 Alertes &amp; opportunités</CardTitle>
              <div className="flex gap-1.5 text-[10px] font-semibold">
                <span className="rounded-full bg-accent-green/20 px-2 py-0.5 text-accent-green">🚨 {opp}</span>
                <span className="rounded-full bg-accent-blue/20 px-2 py-0.5 text-accent-blue">✅ {count("solid")}</span>
                <span className="rounded-full bg-accent-amber/20 px-2 py-0.5 text-accent-amber">👀 {count("watch")}</span>
              </div>
            </div>
            {alerts.length === 0 ? (
              <p className="mt-3 text-xs leading-relaxed text-white/60">
                Aucune opportunité exploitable pour l&apos;instant. Le système re-teste toutes les 2 heures
                et s&apos;allumera dès qu&apos;un schéma est confirmé sur des matchs récents et rentable.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {alerts.map((a) => {
                  const st = levelStyle[a.level];
                  return (
                    <div key={a.family + a.label} className={`rounded-xl border p-3 ${st.box}`}>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[11px] leading-snug text-white/90">
                          <span className="text-white/45">{a.family} · </span>
                          {a.label}
                        </span>
                        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-bold ${st.pill}`}>{st.tag}</span>
                      </div>
                      <p className="mt-1.5 font-mono text-[10px] text-white/55">
                        {a.n} cas · observé {a.observed.toFixed(1)}
                        {a.unit === "%" ? "%" : ""} vs attendu {a.expected.toFixed(1)}
                        {a.unit === "%" ? "%" : ""} · z {a.z.toFixed(1)}
                        {a.roiPct != null ? ` · rendement ${a.roiPct > 0 ? "+" : ""}${a.roiPct.toFixed(0)}%` : ""}
                      </p>
                      <p className="mt-1 text-[10px] leading-snug text-white/45">{a.note}</p>
                    </div>
                  );
                })}
              </div>
            )}
            <p className="mt-3 text-[10px] leading-relaxed text-white/35">
              🚨 confirmé sur des matchs récents et rentable · ✅ effet réel mais non pariable directement · 👀 écart net
              mais pas encore confirmé. Un « à surveiller » n&apos;est pas une consigne : avec des dizaines de tests, certains
              paraissent gagnants par hasard.
            </p>
          </Card>
        );
      })()}

      {r.drawLead && (
        <Card className="border-accent-amber/40">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="mb-0">🎯 Piste : jeu égal → nul</CardTitle>
            <span
              className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                r.drawLead.status === "confirmé" ? "bg-accent-green/25 text-accent-green" : "bg-accent-amber/25 text-accent-amber"
              }`}
            >
              {r.drawLead.status === "confirmé" ? "✅ CONFIRMÉE" : "👀 À SURVEILLER"}
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-white/65">
            Quand les cotes 1 et 2 diffèrent de moins de {r.drawLead.gapPts} points (deux équipes au même niveau), le match nul sort plus
            souvent que ne l&apos;annoncent les cotes.
          </p>

          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-accent-amber/40 bg-accent-amber/10 p-3">
              <p className="font-display text-3xl leading-none text-accent-amber">{r.drawLead.observedPct.toFixed(1)}%</p>
              <p className="mt-1 text-[9px] uppercase tracking-wide text-white/50">nuls observés</p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/[0.04] p-3">
              <p className="font-display text-3xl leading-none text-white">{r.drawLead.expectedPct.toFixed(1)}%</p>
              <p className="mt-1 text-[9px] uppercase tracking-wide text-white/50">annoncé par les cotes</p>
            </div>
            <div className="rounded-xl border border-accent-green/40 bg-accent-green/10 p-3">
              <p className="font-display text-3xl leading-none text-accent-green">
                {r.drawLead.roiPct > 0 ? "+" : ""}
                {r.drawLead.roiPct.toFixed(0)}%
              </p>
              <p className="mt-1 text-[9px] uppercase tracking-wide text-white/50">rendement observé</p>
            </div>
          </div>
          <p className="mt-2 font-mono text-[10px] leading-relaxed text-white/50">
            {r.drawLead.draws} nuls sur {r.drawLead.n} matchs · intervalle à 95 % : {r.drawLead.ci95Pct[0].toFixed(0)}% à{" "}
            {r.drawLead.ci95Pct[1].toFixed(0)}% · cote moyenne du nul {r.drawLead.avgDrawOdds.toFixed(2)} → il faut{" "}
            {r.drawLead.breakEvenPct.toFixed(0)}% de nuls pour ne pas perdre d&apos;argent
          </p>

          <div className="mt-4">
            <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/45">
              Plus les équipes sont proches, plus le nul sort (nuls observés / annoncés)
            </p>
            <div className="space-y-1.5">
              {r.drawLead.bins.map((b) => (
                <div key={b.label} className="grid grid-cols-[7.2rem_1fr_auto] items-center gap-2 text-[10px]">
                  <span className="text-white/60">{b.label}</span>
                  <div className="relative h-2.5 overflow-hidden rounded-full bg-white/[0.07]">
                    <div className="absolute inset-y-0 left-0 rounded-full bg-white/25" style={{ width: `${Math.min(100, b.expectedPct * 2)}%` }} />
                    <div
                      className={`absolute left-0 rounded-full ${b.observedPct > b.expectedPct + 3 ? "bg-accent-amber" : b.observedPct < b.expectedPct - 3 ? "bg-accent-blue" : "bg-white/60"}`}
                      style={{ width: `${Math.min(100, b.observedPct * 2)}%`, height: "50%", top: "25%" }}
                    />
                  </div>
                  <span className="whitespace-nowrap font-mono text-white/70">
                    {b.observedPct.toFixed(0)}% / {b.expectedPct.toFixed(0)}% <span className="text-white/35">({b.n})</span>
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-1.5 text-[9px] leading-snug text-white/35">
              barre claire : annoncé par les cotes · barre colorée : observé (orange = plus de nuls que prévu, bleu = moins). Les cotes du
              nul bougent peu avec l&apos;écart, alors que les nuls réels, eux, en dépendent beaucoup.
            </p>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
            <div className="rounded-lg bg-white/[0.04] px-3 py-2">
              <p className="text-[9px] uppercase tracking-wide text-white/40">Par saison</p>
              {r.drawLead.bySeason
                .filter((s) => s.n >= 10)
                .map((s) => (
                  <p key={s.season} className="font-mono text-white/70">
                    {s.observedPct.toFixed(0)}% <span className="text-white/35">vs {s.expectedPct.toFixed(0)}% ({s.n})</span>
                  </p>
                ))}
            </div>
            <div className="rounded-lg bg-white/[0.04] px-3 py-2">
              <p className="text-[9px] uppercase tracking-wide text-white/40">Depuis la découverte (hors échantillon)</p>
              <p className="font-mono text-white/80">
                {r.drawLead.sinceDiscovery.observedPct.toFixed(0)}%{" "}
                <span className="text-white/35">
                  vs {r.drawLead.sinceDiscovery.expectedPct.toFixed(0)}% ({r.drawLead.sinceDiscovery.n} cas)
                </span>
              </p>
              {r.drawLead.sinceDiscovery.roiPct != null && (
                <p className="font-mono text-[10px] text-white/50">
                  rendement {r.drawLead.sinceDiscovery.roiPct > 0 ? "+" : ""}
                  {r.drawLead.sinceDiscovery.roiPct.toFixed(0)}%
                </p>
              )}
            </div>
          </div>

          <div className="mt-3">
            <div className="mb-1 flex items-center justify-between text-[11px]">
              <span className="text-white/60">Progression vers la confirmation</span>
              <span className="font-mono text-white">
                {r.drawLead.n}/{r.drawLead.confirmation.matchesNeeded} cas
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/[0.1]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-accent-amber to-accent-green"
                style={{ width: `${Math.min(100, (r.drawLead.n / r.drawLead.confirmation.matchesNeeded) * 100)}%` }}
              />
            </div>
            <p className="mt-1.5 text-[10px] leading-relaxed text-white/45">
              Environ {r.drawLead.confirmation.casesPerHour.toFixed(0)} cas par heure
              {r.drawLead.confirmation.hoursLeft != null && r.drawLead.confirmation.hoursLeft > 0
                ? ` : il manque ${r.drawLead.confirmation.matchesLeft} cas, soit environ ${Math.ceil(r.drawLead.confirmation.hoursLeft)} h de collecte`
                : ""}
              . La rigueur exigée (z de {r.drawLead.confirmation.requiredZ.toFixed(1)}) tient compte des {" "}
              ~200 hypothèses testées.
            </p>
          </div>

          <p className="mt-3 rounded-lg border border-accent-amber/25 bg-accent-amber/[0.06] px-3 py-2 text-[10px] leading-relaxed text-accent-amber/90">
            Piste repérée après coup parmi de nombreux tests : elle n&apos;est pas prouvée. Ne rien miser dessus tant que le statut n&apos;est
            pas « confirmée ». Même alors, la marge du bookmaker et la variance (un nul sort 1 fois sur 3) restent là.
          </p>
        </Card>
      )}

      {r.phase && (
        <Card className="border-accent-pink/30">
          <CardTitle>🌡️ Phase du jeu</CardTitle>
          <div className="grid grid-cols-2 gap-2.5">
            {(() => {
              const p = r.phase!;
              const inst = p.instability;
              const instTone =
                inst.label === "instable"
                  ? "border-accent-pink/50 bg-accent-pink/10 text-accent-pink"
                  : inst.label === "favoris solides"
                    ? "border-accent-green/50 bg-accent-green/10 text-accent-green"
                    : "border-white/15 bg-white/[0.04] text-white";
              const goalTone =
                p.goals.label === "explosion"
                  ? "border-accent-amber/50 bg-accent-amber/10 text-accent-amber"
                  : p.goals.label === "restriction"
                    ? "border-accent-blue/50 bg-accent-blue/10 text-accent-blue"
                    : "border-white/15 bg-white/[0.04] text-white";
              return (
                <>
                  <div className={`rounded-xl border p-3 ${instTone}`}>
                    <p className="text-[10px] uppercase tracking-wide text-white/55">Favoris</p>
                    <p className="mt-1 font-display text-2xl capitalize leading-none">{inst.label}</p>
                    <p className="mt-1.5 text-[10px] leading-snug text-white/50">
                      {inst.failures} favoris sans victoire (nul ou défaite) sur {inst.matches}, {inst.expected.toFixed(1)} attendus
                    </p>
                  </div>
                  <div className={`rounded-xl border p-3 ${goalTone}`}>
                    <p className="text-[10px] uppercase tracking-wide text-white/55">Buts</p>
                    <p className="mt-1 font-display text-2xl capitalize leading-none">{p.goals.label}</p>
                    <p className="mt-1.5 text-[10px] leading-snug text-white/50">
                      {p.goals.last5.toFixed(2)} buts par match sur 5 rounds, {p.goals.seasonAvg.toFixed(2)} sur la saison
                    </p>
                  </div>
                </>
              );
            })()}
          </div>

          <div className="mt-3">
            <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/45">
              12 derniers rounds · buts (barres) et favoris en échec
            </p>
            <div className="flex items-end gap-1">
              {r.phase.history.map((h) => (
                <div key={h.round} className="flex flex-1 flex-col items-center gap-1" title={`Round ${h.round} : ${h.avgGoals.toFixed(1)} buts, favoris en échec ${h.failRatePct.toFixed(0)}% (attendu ${h.expectedFailPct.toFixed(0)}%)`}>
                  <span
                    className={`text-[8px] font-bold ${h.failRatePct - h.expectedFailPct >= 15 ? "text-accent-pink" : h.failRatePct - h.expectedFailPct <= -15 ? "text-accent-green" : "text-white/30"}`}
                  >
                    {h.failRatePct.toFixed(0)}
                  </span>
                  <div
                    className={`w-full rounded-t ${h.avgGoals >= r.phase!.goals.seasonAvg + 0.5 ? "bg-accent-amber/80" : h.avgGoals <= r.phase!.goals.seasonAvg - 0.5 ? "bg-accent-blue/70" : "bg-white/25"}`}
                    style={{ height: `${Math.max(6, (h.avgGoals / 5) * 56)}px` }}
                  />
                  <span className="font-mono text-[8px] text-white/35">{h.round}</span>
                </div>
              ))}
            </div>
          </div>

          {r.phase.recentUpsets.length > 0 && (
            <div className="mt-3">
              <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/45">
                Derniers coups de théâtre (favori à 60 % ou plus qui ne gagne pas)
              </p>
              <ul className="space-y-1 text-[11px]">
                {r.phase.recentUpsets.slice(0, 5).map((u) => (
                  <li key={u.round + u.home + u.away} className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.04] px-3 py-1.5">
                    <span className="truncate text-white/85">
                      {u.home} {u.score} {u.away}
                    </span>
                    <span className="shrink-0 font-mono text-[10px] text-accent-pink">
                      {u.favourite} ({u.favouriteProbPct}%) · {u.outcome}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <p className="mt-3 text-[10px] leading-relaxed text-white/40">
            Indicateur descriptif sur les 5 derniers rounds. Le détecteur vérifie à chaque passage si une phase « instable » ou en
            « explosion » annonce vraiment quelque chose pour les rounds suivants (famille « Phases ») : pour l&apos;instant, rien de confirmé.
          </p>
        </Card>
      )}

      <Card className="border-accent-violet/30">
        <CardTitle>Comment il apprend, tout seul</CardTitle>
        <ol className="space-y-2 text-xs text-white/70">
          {[
            ["1", "Chaque 40 s, les cotes avant match et les scores sont enregistrés dans Neon."],
            ["2", "Toutes les 2 h, le modèle se réentraîne sur tout l'historique."],
            ["3", "Il est testé match après match sur des résultats qu'il n'avait pas vus."],
            ["4", "Plus il y a de données, plus ses erreurs diminuent : la courbe ci-dessous le montre."],
          ].map(([n, t]) => (
            <li key={n} className="flex gap-2.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-violet/30 text-[10px] font-bold text-white">
                {n}
              </span>
              <span>{t}</span>
            </li>
          ))}
        </ol>

        <div className="mt-4">
          <div className="mb-1 flex items-center justify-between text-[11px]">
            <span className="text-white/60">Données avant verdict</span>
            <span className="font-mono text-white">
              {r.matchesWithOdds}/500
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/[0.1]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-accent-violet via-accent-blue to-accent-green"
              style={{ width: `${Math.min(100, (r.matchesWithOdds / 500) * 100)}%` }}
            />
          </div>
        </div>

        {data.history && data.history.length > 1 && (
          <div className="mt-4">
            <p className="mb-2 text-[11px] text-white/60">
              Courbe d&apos;apprentissage (log loss, plus bas = mieux)
            </p>
            <div className="space-y-1.5">
              {data.history.slice(-8).map((h) => {
                const max = 1.4;
                const m = h.modelLogLoss ?? 0;
                const k = h.marketLogLoss ?? 0;
                return (
                  <div key={h.generatedAt} className="grid grid-cols-[52px_1fr] items-center gap-2 text-[10px]">
                    <span className="font-mono text-white/45">{h.matches}m</span>
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <div className="h-1.5 rounded-full bg-accent-violet" style={{ width: `${Math.min(100, (m / max) * 100)}%` }} />
                        <span className="font-mono text-accent-violet">{m.toFixed(2)}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="h-1.5 rounded-full bg-accent-green/70" style={{ width: `${Math.min(100, (k / max) * 100)}%` }} />
                        <span className="font-mono text-accent-green/80">{k.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="mt-2 text-[10px] text-white/40">
              <span className="text-accent-violet">■</span> modèle appris ·{" "}
              <span className="text-accent-green">■</span> cotes du marché
            </p>
          </div>
        )}
      </Card>

      <Card>
        <CardTitle>Objectif {TARGET_PCT} %</CardTitle>
        <div className="h-3 w-full overflow-hidden rounded-full bg-white/[0.06]">
          <div
            className="h-full bg-emerald-400/70"
            style={{ width: `${Math.min(100, (best / TARGET_PCT) * 100)}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-white/60">
          Meilleure précision 1X2 mesurée hors échantillon :{" "}
          <span className="font-mono text-white">{best.toFixed(1)}%</span> sur {r.nTest} matchs
          (±{r.accuracyMarginPts.toFixed(1)} pts). Le modèle ne se règle pas pour atteindre
          l&apos;objectif : il est mesuré sur des matchs qu&apos;il n&apos;a jamais vus.
        </p>
      </Card>

      <Card>
        <CardTitle>Modèle contre marché (cotes)</CardTitle>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat label="Précision marché" value={pct(r.market.accuracy)} hint="favori des cotes" />
          <Stat label="Précision modèle" value={pct(r.model.accuracy)} />
          <Stat
            label="Log loss marché"
            value={num(r.market.logLoss)}
            hint={`hasard = ${num(r.randomLogLoss)}`}
          />
          <Stat
            label="Log loss modèle"
            value={num(r.model.logLoss)}
            hint={betterThanMarket ? "meilleur que le marché" : "moins bon que le marché"}
          />
        </div>
        <p className="mt-2 text-[10px] text-white/35">
          Log loss : plus bas = meilleur. Le modèle n&apos;a de valeur que s&apos;il passe
          clairement sous le marché.
        </p>
      </Card>

      <Card>
        <CardTitle>Rentabilité après marge</CardTitle>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat
            label="Toujours le favori"
            value={`${r.favoriteRoiPct.toFixed(1)}%`}
            hint="coût de la marge du bookmaker"
          />
          <Stat label="Paris « value »" value={String(r.valueBets.n)} hint={`p×cote ≥ ${r.valueBets.edge}`} />
          <Stat
            label="Réussite value"
            value={r.valueBets.hitRatePct == null ? "--" : `${r.valueBets.hitRatePct.toFixed(1)}%`}
          />
          <Stat
            label="Rendement value"
            value={r.valueBets.roiPct == null ? "--" : `${r.valueBets.roiPct.toFixed(1)}%`}
          />
        </div>
      </Card>

      <Card>
        <CardTitle>5 buts ou plus</CardTitle>
        <div className="grid grid-cols-3 gap-2">
          <Stat label="Fréquence réelle" value={`${r.over5.baseRatePct.toFixed(1)}%`} />
          <Stat label="Log loss modèle" value={num(r.over5.modelLogLoss)} />
          <Stat label="Log loss taux de base" value={num(r.over5.baseLogLoss)} hint="modèle utile si plus bas" />
        </div>
      </Card>

      <Card>
        <CardTitle>Phases du jeu</CardTitle>
        <p className="text-sm text-white/70">
          Autocorrélation entre rounds consécutifs :{" "}
          <span className="font-mono text-white">{num(r.phases.autocorrelation)}</span>{" "}
          <span className="text-white/40">
            (bruit attendu ±{num(r.phases.noiseBound, 2)}, {r.phases.rounds} rounds)
          </span>
        </p>
        <p className="mt-1 text-[10px] text-white/35">
          Au-delà du bruit, il y aurait des « phases » exploitables ; en dessous, c&apos;est du hasard.
        </p>
      </Card>

      {r.track && (
        <Card accent>
          <CardTitle>📈 Suivi réel : ce qui s&apos;est vraiment passé</CardTitle>
          <p className="text-xs leading-relaxed text-white/70">
            Pour chacun des <span className="font-mono text-white">{r.track.rounds}</span> rounds déjà
            joués, on rejoue ce que « Prédire » aurait annoncé <em>avant</em> le match (cotes
            d&apos;ouverture archivées, matchs précédents seulement), puis on compare au vrai score.
            Mis à jour automatiquement.
          </p>

          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {(() => {
              const t = r.track!;
              const pc = (a: number, b: number) => (b ? `${((100 * a) / b).toFixed(1)}%` : "--");
              const roi = (v: number | null) => (v == null ? "--" : `${v > 0 ? "+" : ""}${v.toFixed(1)}%`);
              return [
                { label: "Prédire, tous les matchs", value: pc(t.predire.hit, t.predire.n), sub: `${t.predire.hit}/${t.predire.n} · cotes seules ${pc(t.market.hit, t.market.n)}`, tone: "border-white/15" },
                { label: "Picks sûrs (≥ 60 %)", value: pc(t.sure60.hit, t.sure60.n), sub: `${t.sure60.n} picks · rendement ${roi(t.sure60.roiPct)}`, tone: "border-accent-green/40" },
                { label: "Très sûrs (≥ 65 %)", value: pc(t.sure65.hit, t.sure65.n), sub: `${t.sure65.n} picks · rendement ${roi(t.sure65.roiPct)}`, tone: "border-accent-blue/40" },
                { label: "⭐ Pick du round", value: pc(t.topPick.hit, t.topPick.rounds), sub: `${t.topPick.rounds} rounds · cote moy. ${t.topPick.avgOdds?.toFixed(2) ?? "--"} · rendement ${roi(t.topPick.roiPct)}`, tone: "border-accent-amber/40" },
              ].map((x) => (
                <div key={x.label} className={`rounded-xl border bg-white/[0.04] p-3 ${x.tone}`}>
                  <p className="text-[10px] uppercase tracking-wide text-white/50">{x.label}</p>
                  <p className="mt-1 font-display text-3xl leading-none text-white">{x.value}</p>
                  <p className="mt-1.5 text-[10px] leading-snug text-white/45">{x.sub}</p>
                </div>
              ));
            })()}
          </div>

          <div className="mt-3 space-y-1 text-[11px]">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-white/45">Par saison</p>
            {r.track.bySeason.map((s) => (
              <div key={s.season} className="flex items-center justify-between rounded-lg bg-white/[0.04] px-3 py-1.5">
                <span className="font-mono text-white/55">saison {s.season}</span>
                <span className="font-mono text-white/80">
                  {s.sureN ? `${s.sureHit}/${s.sureN} sûrs (${Math.round((100 * s.sureHit) / s.sureN)}%)` : "--"}
                </span>
              </div>
            ))}
          </div>

          {r.track.recent.length > 0 && (
            <div className="mt-3">
              <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/45">
                Derniers rounds : les picks sûrs
              </p>
              <div className="space-y-1.5">
                {r.track.recent.slice(0, 5).map((rd) => (
                  <div key={rd.season + rd.round} className="rounded-lg bg-white/[0.04] px-3 py-2 text-[11px]">
                    <p className="mb-1 font-mono text-[10px] text-white/40">
                      round {rd.round} · {rd.picks.filter((p) => p.win).length}/{rd.picks.length}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {rd.picks.map((p) => (
                        <span
                          key={p.home + p.away}
                          className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                            p.win ? "bg-accent-green/20 text-accent-green" : "bg-accent-pink/20 text-accent-pink"
                          }`}
                        >
                          {p.win ? "✔" : "✘"} {p.home} {p.pick === "home" ? "1" : p.pick === "draw" ? "X" : "2"} @{p.odds.toFixed(2)}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="mt-3 text-[10px] leading-relaxed text-white/40">
            Le rendement reste proche de zéro : les picks gagnent souvent, mais à des cotes basses, et
            la marge du bookmaker (environ 6 %) absorbe l&apos;avantage. L&apos;incertitude sur le
            rendement est de plusieurs points.
          </p>
        </Card>
      )}

      {r.patterns && (
        <Card className="border-accent-amber/30">
          <CardTitle>🔎 Chasse aux schémas exploitables</CardTitle>
          <p className="text-xs leading-relaxed text-white/70">
            <span className="font-mono text-white">{r.patterns.tested}</span> hypothèses testées
            (équipes, heures, numéro de round, séries de buts, scores, cotes). Par pur hasard,
            environ <span className="font-mono text-white">{r.patterns.expectedFalsePositives}</span>{" "}
            paraîtraient « gagnantes » ; il y en a{" "}
            <span className="font-mono text-white">{r.patterns.significantRaw}</span>. Seuls les
            schémas trouvés sur les matchs anciens <em>puis</em> reconfirmés sur les matchs récents
            comptent :{" "}
            <span
              className={`font-mono font-bold ${r.patterns.confirmedCount ? "text-accent-green" : "text-white"}`}
            >
              {r.patterns.confirmedCount} confirmé{r.patterns.confirmedCount > 1 ? "s" : ""}
            </span>
            .
          </p>
          <div className="mt-3 space-y-1.5">
            {r.patterns.findings.slice(0, 8).map((f) => (
              <div
                key={f.family + f.label}
                className={`rounded-lg border px-3 py-2 text-[11px] ${
                  f.confirmed
                    ? "border-accent-green/40 bg-accent-green/[0.08]"
                    : "border-white/[0.08] bg-white/[0.03]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-white/85">
                    <span className="text-white/40">{f.family} · </span>
                    {f.label}
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-semibold ${
                      f.confirmed
                        ? "bg-accent-green/25 text-accent-green"
                        : "bg-white/[0.08] text-white/45"
                    }`}
                  >
                    {f.confirmed ? "confirmé" : "bruit probable"}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[10px] text-white/50">
                  {f.n} cas · observé {f.observed.toFixed(1)}
                  {f.unit === "%" ? "%" : ""} vs attendu {f.expected.toFixed(1)}
                  {f.unit === "%" ? "%" : ""} · z {f.z.toFixed(1)}
                  {f.roiPct != null ? ` · rendement ${f.roiPct.toFixed(0)}%` : ""}
                  {" · "}p corrigé {f.pBonferroni.toFixed(2)}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[10px] leading-relaxed text-white/40">
            Un schéma n&apos;est fiable que si p corrigé &lt; 0,05 <em>et</em> confirmé sur de nouveaux
            matchs. Tout le reste est du hasard : en tester beaucoup en fait toujours surgir.
          </p>
        </Card>
      )}

      {r.seasons && (
        <Card className="border-accent-blue/30">
          <CardTitle>📅 Ce qui dure… et ce qui disparaît</CardTitle>
          <p className="text-xs leading-relaxed text-white/70">{r.seasons.interpretation}</p>

          <div className="mt-3 grid grid-cols-[1fr_auto_auto] gap-x-3 gap-y-1.5 text-[11px]">
            <span className="text-[10px] uppercase tracking-wider text-white/40">Effet d&apos;équipe</span>
            <span className="text-[10px] uppercase tracking-wider text-white/40">Dans la saison</span>
            <span className="text-[10px] uppercase tracking-wider text-white/40">Saison suivante</span>
            {r.seasons.withinSeason.map((w, i) => {
              const a = r.seasons!.acrossSeasons[i];
              const cell = (c: number | null) => (
                <span
                  className={`text-right font-mono ${
                    c == null
                      ? "text-white/30"
                      : c > r.seasons!.noiseBound
                        ? "text-accent-green"
                        : "text-white/55"
                  }`}
                >
                  {c == null ? "--" : c.toFixed(2)}
                </span>
              );
              return (
                <div key={w.metric} className="contents">
                  <span className="text-white/80">{w.metric}</span>
                  {cell(w.corr)}
                  {cell(a?.corr ?? null)}
                </div>
              );
            })}
          </div>
          <p className="mt-2 text-[10px] text-white/40">
            Corrélation entre équipes (−1 à 1). Vert = au-dessus du bruit (±
            {r.seasons.noiseBound.toFixed(2)}) : l&apos;effet dure vraiment.
          </p>

          {r.seasons.hotTeams.length > 0 && (
            <div className="mt-4">
              <p className="mb-1.5 text-[11px] font-semibold text-white/80">
                Équipes à part cette saison
              </p>
              <ul className="space-y-1 text-[11px]">
                {r.seasons.hotTeams.slice(0, 6).map((h) => (
                  <li
                    key={h.team + h.metric}
                    className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.04] px-3 py-1.5"
                  >
                    <span className="text-white/85">
                      {h.team} <span className="text-white/45">· {h.metric}</span>
                    </span>
                    <span
                      className={`font-mono ${h.value > 0 ? "text-accent-green" : "text-accent-pink"}`}
                    >
                      {h.value > 0 ? "+" : ""}
                      {h.value.toFixed(2)}/match
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[10px] leading-relaxed text-white/40">
                Valables pour la saison en cours ; le modèle repart de zéro à chaque nouvelle saison et
                mesure de nouveau.
              </p>
            </div>
          )}
        </Card>
      )}

      {r.seasons?.standings && r.seasons.standings.length > 0 && (
        <Card className="border-accent-amber/30">
          <CardTitle>🏆 Classement · saison {r.seasons.activeSeason}</CardTitle>
          <p className="text-[11px] leading-relaxed text-white/50">
            Reconstitué à partir des scores (3 points la victoire, 1 le nul). La flèche montre les places
            gagnées ou perdues en 5 rounds.
          </p>
          <div className="mt-3 overflow-hidden rounded-xl border border-white/[0.08] text-[11px]">
            {r.seasons.standings.map((s, i, all) => (
              <div
                key={s.team}
                className={`grid grid-cols-[2.6rem_minmax(0,1fr)_auto_2rem_auto] items-center gap-2 border-b border-white/[0.05] px-3 py-1.5 last:border-b-0 ${
                  i < 3 ? "bg-accent-green/[0.07]" : i >= all.length - 3 ? "bg-accent-pink/[0.06]" : ""
                }`}
              >
                <span className="font-mono text-white/60">
                  {s.rank}
                  {s.rankChange != null && s.rankChange !== 0 && (
                    <span className={s.rankChange > 0 ? "ml-0.5 text-accent-green" : "ml-0.5 text-accent-pink"}>
                      {s.rankChange > 0 ? "▲" : "▼"}
                      {Math.abs(s.rankChange)}
                    </span>
                  )}
                </span>
                <span className="truncate text-white/90">{s.team}</span>
                <span className="font-mono text-white/45">
                  {s.w}V {s.d}N {s.l}D
                </span>
                <span className="text-right font-mono font-semibold text-white">{s.pts}</span>
                <span className="flex gap-0.5">
                  {s.form.split("").map((c, k) => (
                    <span
                      key={k}
                      className={`flex h-4 w-4 items-center justify-center rounded text-[8px] font-bold ${
                        c === "W"
                          ? "bg-accent-green/25 text-accent-green"
                          : c === "D"
                            ? "bg-accent-amber/25 text-accent-amber"
                            : "bg-accent-pink/25 text-accent-pink"
                      }`}
                    >
                      {c === "W" ? "V" : c === "L" ? "D" : "N"}
                    </span>
                  ))}
                </span>
              </div>
            ))}
          </div>

          {r.seasons.highScoring && r.seasons.highScoring.length > 0 && (
            <div className="mt-4">
              <p className="mb-1.5 text-[11px] font-semibold text-white/80">
                Équipes aux matchs à 5 buts ou plus, cette saison
              </p>
              <ul className="space-y-1 text-[11px]">
                {r.seasons.highScoring.map((h) => (
                  <li key={h.team} className="flex items-center justify-between rounded-lg bg-white/[0.04] px-3 py-1.5">
                    <span className="text-white/85">{h.team}</span>
                    <span className="font-mono text-white/60">
                      {h.high}/{h.n} · {h.ratePct.toFixed(0)}% <span className="text-white/35">(ligue {h.leagueRatePct.toFixed(0)}%)</span>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[10px] leading-relaxed text-white/40">
                Le détecteur vérifie à chaque passage si ces matchs se répètent (famille « Récidive »).
              </p>
            </div>
          )}
        </Card>
      )}

      {r.featureAblation && r.featureAblation.length > 0 && (
        <Card>
          <CardTitle>🧪 Quelles variables servent vraiment ?</CardTitle>
          <div className="space-y-1.5">
            {r.featureAblation.map((a) => {
              const best = Math.min(...r.featureAblation!.map((x) => x.logLoss));
              return (
                <div
                  key={a.name}
                  className="grid grid-cols-[1fr_auto_auto] items-center gap-3 text-[11px]"
                >
                  <span className={a.logLoss === best ? "text-accent-green" : "text-white/75"}>
                    {a.name}
                  </span>
                  <span className="font-mono text-white/55">{(a.accuracy * 100).toFixed(0)}%</span>
                  <span className="font-mono text-white">{a.logLoss.toFixed(3)}</span>
                </div>
              );
            })}
            <div className="grid grid-cols-[1fr_auto_auto] items-center gap-3 border-t border-white/[0.08] pt-1.5 text-[11px]">
              <span className="text-white/60">Cotes du marché (référence)</span>
              <span className="font-mono text-white/55">{(r.market.accuracy * 100).toFixed(0)}%</span>
              <span className="font-mono text-white">{r.market.logLoss.toFixed(3)}</span>
            </div>
          </div>
          <p className="mt-2 text-[10px] text-white/40">
            Précision · log loss (plus bas = mieux). Une variable qui n&apos;améliore pas les
            « cotes seules » est inutile ou redondante.
          </p>
          {r.redundantPairs && r.redundantPairs.length > 0 && (
            <div className="mt-3 rounded-lg border border-accent-amber/25 bg-accent-amber/[0.06] p-3">
              <p className="text-[11px] font-semibold text-accent-amber">Variables redondantes</p>
              <ul className="mt-1 space-y-0.5 text-[10px] text-white/60">
                {r.redundantPairs.slice(0, 4).map((p) => (
                  <li key={p.a + p.b}>
                    {p.a} ↔ {p.b} <span className="font-mono text-white/45">({p.corr.toFixed(2)})</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      )}

      <Card>
        <CardTitle>Les cotes disent-elles vrai ?</CardTitle>
        <div className="space-y-1.5">
          {r.calibration.map((c) => (
            <div key={c.range} className="grid grid-cols-[64px_1fr_auto] items-center gap-2 text-[11px]">
              <span className="font-mono text-white/50">{c.range}</span>
              <span className="text-white/70">
                attendu {c.expectedPct.toFixed(1)}% · réel{" "}
                <span className="text-white">{c.actualPct.toFixed(1)}%</span>
              </span>
              <span className="font-mono text-white/35">{c.n}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <CardTitle>Données & scores</CardTitle>
        <p className="text-xs text-white/60">
          {r.matchesPlayed} matchs joués · {r.matchesWithOdds} avec cotes avant match ·{" "}
          {r.nTest} utilisés en test.
        </p>
        <p className="mt-2 text-xs text-white/60">
          Scores les plus fréquents :{" "}
          {r.topScores.map((s) => `${s.score} (${s.n})`).join(" · ")}
        </p>
      </Card>

      {data.history && data.history.length > 1 && (
        <Card>
          <CardTitle>Historique des apprentissages</CardTitle>
          <div className="space-y-1 text-[11px]">
            {[...data.history].reverse().slice(0, 10).map((h) => (
              <div key={h.generatedAt} className="grid grid-cols-[1fr_auto_auto] gap-3 text-white/60">
                <span>{new Date(h.generatedAt).toLocaleString("fr-FR")}</span>
                <span className="font-mono">{h.matches} matchs</span>
                <span className="font-mono">
                  {num(h.modelLogLoss, 3)} / {num(h.marketLogLoss, 3)}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[10px] text-white/35">log loss modèle / marché</p>
        </Card>
      )}
    </div>
  );
}
