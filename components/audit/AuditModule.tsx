"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Card, CardTitle } from "@/components/ui/Card";
import { download, testsToCsv } from "@/lib/audit/export";
import type { AuditReport, AuditTest, ModuleKey } from "@/lib/audit/types";
import { AuditChart } from "./Charts";
import { Badge, CheckList, CLASS_LABEL, TestTable } from "./TestTable";

const TABS = [
  { id: "vue", label: "Vue générale" },
  { id: "quality", label: "Qualité des données" },
  { id: "temporal", label: "Audit temporel" },
  { id: "distributions", label: "Distributions" },
  { id: "odds", label: "Analyse des cotes" },
  { id: "dependencies", label: "Dépendances" },
  { id: "breaks", label: "Ruptures statistiques" },
  { id: "validation", label: "Validation" },
  { id: "rapports", label: "Rapports" },
] as const;
type TabId = (typeof TABS)[number]["id"];

const INTRO: Record<ModuleKey, string> = {
  quality: "",
  temporal: "Les résultats d'une équipe, ou d'une journée à l'autre, ont-ils une mémoire ? Autocorrélation, Ljung-Box, séries, répétitions, changement de comportement.",
  distributions: "Les buts, scores, résultats 1X2 et écarts de buts se répartissent-ils de la même façon entre saisons, journées et périodes ? Le total est plafonné à 6 (les tests regroupent « 6 et plus »).",
  odds: "Les cotes (marge retirée) annoncent-elles les bonnes fréquences ? Calibration, Brier, log loss, écarts par saison, gain d'une recalibration hors échantillon.",
  dependencies: "Un résultat en influence-t-il un autre : entre matchs d'une journée (sans supposer d'ordre), entre journées, entre saisons, après un résultat précédent ?",
  breaks: "Le comportement du jeu change-t-il à un moment du temps ? CUSUM, point de rupture, comparaison de périodes, persistance.",
  validation: "Criblage en 3 étapes chronologiques (équipe, journée, heure), expérience « hasard calibré », gain prédictif et rendement hors échantillon.",
};

function Stat({ label, value, tone }: { label: string; value: string | number; tone?: string }) {
  return (
    <div className="rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2.5">
      <p className="text-[10px] uppercase tracking-wider text-white/45">{label}</p>
      <p className={`font-display text-3xl leading-none ${tone ?? "text-white"}`}>{value}</p>
    </div>
  );
}

function ModuleTab({ report, module, extra }: { report: AuditReport; module: ModuleKey; extra?: React.ReactNode }) {
  const tests = report.tests.filter((t) => t.module === module);
  const charts = report.charts.filter((c) => c.module === module);
  const flagged = tests.filter((t) => t.classification !== "aucune" && t.classification !== "rentabilite_non_demontree").length;
  return (
    <div className="space-y-4">
      <Card>
        <CardTitle className="mb-1">{TABS.find((t) => t.id === module)?.label}</CardTitle>
        <p className="text-[12px] leading-relaxed text-white/60">{INTRO[module]}</p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <Stat label="Tests" value={tests.length} />
          <Stat label="Écarts signalés" value={flagged} tone={flagged ? "text-accent-amber" : "text-accent-green"} />
          <Stat label="Période" value={report.params.minPeriod.slice(0, 10)} tone="text-white/80 !text-lg" />
        </div>
        <p className="mt-2 text-[10px] text-white/40">Paramètres : {report.params.permutations} permutations, graine {report.params.seed}, découpage {report.params.split}. Période : {report.params.minPeriod.slice(0, 10)} → {report.params.maxPeriod.slice(0, 10)}.</p>
      </Card>
      {extra}
      {charts.length > 0 && <div className="grid gap-3 lg:grid-cols-2">{charts.map((c) => <AuditChart key={c.id} chart={c} />)}</div>}
      <Card>
        <CardTitle className="mb-3">Tests</CardTitle>
        <TestTable tests={tests} />
        <p className="mt-3 text-[10px] leading-relaxed text-white/40">
          Cliquez une ligne pour voir l&apos;hypothèse, la période, les paramètres, l&apos;intervalle de confiance, la conclusion et les limites. « p corrigée » : correction de Holm au sein de la famille de tests.
        </p>
      </Card>
    </div>
  );
}

export function AuditModule() {
  const [report, setReport] = useState<AuditReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<TabId>("vue");
  const [perms, setPerms] = useState(300);

  const load = useCallback(async (refresh: boolean) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/audit?perms=${perms}${refresh ? "&refresh=1" : ""}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Erreur lors de l'audit.");
      setReport(json);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur.");
    } finally {
      setLoading(false);
    }
  }, [perms]);
  useEffect(() => { void load(false); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const summary = useMemo(() => {
    if (!report) return null;
    const p = report.tests.filter((t) => t.p !== null);
    return {
      raw: p.filter((t) => (t.p as number) < 0.05).length,
      holm: p.filter((t) => (t.pHolm ?? 1) < 0.05).length,
      bh: p.filter((t) => (t.pBH ?? 1) < 0.05).length,
      expected: Math.round(p.length * 0.05),
      n: p.length,
      byClass: Object.keys(CLASS_LABEL).map((k) => ({ k: k as AuditTest["classification"], n: report.tests.filter((t) => t.classification === k).length })),
    };
  }, [report]);

  const d = report?.dashboard;
  const tone = d?.status === "clean" ? "border-accent-green/40 bg-accent-green/[0.07]" : d?.status === "watch" ? "border-accent-amber/40 bg-accent-amber/[0.07]" : "border-accent-pink/40 bg-accent-pink/[0.07]";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => void load(true)} disabled={loading}
          className="rounded-2xl bg-gradient-to-r from-accent-green to-accent-blue px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-accent-green/25 hover:brightness-110 disabled:opacity-60">
          {loading ? "Calcul en cours (~30 s)…" : "🔄 Recalculer l'audit"}
        </button>
        <label className="flex items-center gap-2 text-[11px] text-white/60">
          Permutations
          <select value={perms} onChange={(e) => setPerms(Number(e.target.value))} className="rounded-lg border border-white/[0.1] bg-[#0a0d1f] px-2 py-1 text-white">
            {[100, 300, 600].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        {report && <span className="text-[10px] text-white/40">calculé le {new Date(report.generatedAt).toLocaleString("fr-FR")} en {(report.durationMs / 1000).toFixed(0)} s (résultat gardé 1 h)</span>}
      </div>

      <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1">
        {TABS.map((t) => (
          <button key={t.id} type="button" onClick={() => setTab(t.id)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all ${tab === t.id ? "bg-accent-green/25 text-accent-green" : "bg-white/[0.05] text-white/55 hover:text-white/80"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {error && <Card className="border-accent-pink/40 text-xs text-accent-pink">{error}</Card>}
      {!report && !error && <Card className="text-sm text-white/60">Chargement des données et calcul des tests (lecture seule de la base)… la première fois, comptez 30 secondes.</Card>}

      {report && d && summary && (
        <>
          {tab === "vue" && (
            <div className="space-y-4">
              <div className={`rounded-2xl border p-4 ${tone}`}>
                <p className="text-[10px] uppercase tracking-widest text-white/50">Statut général de l&apos;audit</p>
                <p className="mt-1 text-sm font-semibold leading-snug text-white">{d.statusLabel}</p>
                <p className="mt-2 text-[11px] leading-relaxed text-white/60">
                  {summary.n} tests ont une p-value ; le hasard seul en donnerait environ {summary.expected} sous 0,05 sans correction. Observé : {summary.raw} sans correction, {summary.holm} après Holm, {summary.bh} après Benjamini-Hochberg.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                <Stat label="Saisons analysées" value={d.seasons} />
                <Stat label="Saisons complètes" value={d.seasonsComplete} />
                <Stat label="Matchs (joués)" value={`${d.matches} (${d.played})`} tone="text-white !text-2xl" />
                <Stat label="Journées" value={d.rounds} />
                <Stat label="Matchs manquants" value={d.missingMatches} tone={d.missingMatches ? "text-accent-amber" : "text-accent-green"} />
                <Stat label="Doublons" value={d.duplicates} tone={d.duplicates ? "text-accent-pink" : "text-accent-green"} />
                <Stat label="Anomalies de données" value={d.qualityAnomalies} tone={d.qualityAnomalies ? "text-accent-amber" : "text-accent-green"} />
                <Stat label="Hypothèses testées" value={d.hypotheses} />
                <Stat label="Anomalies détectées" value={d.anomaliesDetected} tone={d.anomaliesDetected ? "text-accent-amber" : "text-accent-green"} />
                <Stat label="Anomalies confirmées" value={d.anomaliesConfirmed} tone={d.anomaliesConfirmed ? "text-accent-pink" : "text-accent-green"} />
              </div>
              <Card>
                <CardTitle className="mb-2">Répartition des résultats</CardTitle>
                <div className="flex flex-wrap gap-2">
                  {summary.byClass.map(({ k, n }) => (
                    <div key={k} className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2"><Badge c={k} /><span className="font-display text-xl text-white">{n}</span></div>
                  ))}
                </div>
                <p className="mt-3 text-[11px] leading-relaxed text-white/50">
                  « Anomalie statistique détectée » : écart au-delà du hasard après correction des tests multiples. « Confirmée » : l&apos;écart se retrouve sur de nouvelles données (validation puis confirmation chronologiques). « Dépendance prédictive » et « avantage hors échantillon » : le modèle améliore réellement des prévisions sur des matchs non vus. « Rentabilité non démontrée » : aucun rendement positif établi.
                </p>
              </Card>
              {report.tests.filter((t) => t.classification !== "aucune" && t.classification !== "rentabilite_non_demontree").length > 0 && (
                <Card>
                  <CardTitle className="mb-2">Écarts signalés</CardTitle>
                  <TestTable tests={report.tests.filter((t) => t.classification !== "aucune" && t.classification !== "rentabilite_non_demontree")} />
                </Card>
              )}
              <Card>
                <CardTitle className="mb-2">Limites de l&apos;audit</CardTitle>
                <ul className="list-disc space-y-1 pl-4 text-[11px] leading-relaxed text-white/55">{report.limits.map((l) => <li key={l}>{l}</li>)}</ul>
              </Card>
            </div>
          )}
          {tab === "quality" && (
            <div className="space-y-4">
              <Card>
                <CardTitle className="mb-1">Qualité des données</CardTitle>
                <p className="mb-3 text-[12px] text-white/60">Saisons, 38 journées attendues, 10 matchs par journée, doublons, matchs manquants, chronologie, scores et cotes. Contrôles de cohérence, pas des tests d&apos;hypothèse.</p>
                <CheckList checks={report.checks.filter((c) => !c.id.startsWith("odds-margin") && !c.id.startsWith("odds-brier") && !c.id.startsWith("odds-logloss"))} />
              </Card>
            </div>
          )}
          {tab === "temporal" && <ModuleTab report={report} module="temporal" />}
          {tab === "distributions" && <ModuleTab report={report} module="distributions" />}
          {tab === "odds" && (
            <ModuleTab report={report} module="odds" extra={
              <Card>
                <CardTitle className="mb-2">Cotes : disponibilité et qualité</CardTitle>
                <CheckList checks={report.checks.filter((c) => c.id.startsWith("odds-"))} />
              </Card>
            } />
          )}
          {tab === "dependencies" && <ModuleTab report={report} module="dependencies" />}
          {tab === "breaks" && <ModuleTab report={report} module="breaks" />}
          {tab === "validation" && (
            <ModuleTab report={report} module="validation" extra={
              <Card>
                <CardTitle className="mb-2">Correction des tests multiples</CardTitle>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <Stat label="Tests avec p-value" value={summary.n} />
                  <Stat label="p < 0,05 sans correction" value={summary.raw} tone="text-accent-amber" />
                  <Stat label="Après Holm" value={summary.holm} />
                  <Stat label="Après Benjamini-Hochberg" value={summary.bh} />
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-white/50">Le hasard donnerait environ {summary.expected} résultats sous 0,05 sans correction. Holm contrôle le risque d&apos;au moins un faux positif ; Benjamini-Hochberg contrôle la part de fausses découvertes. Les deux sont appliqués par famille de tests.</p>
                {report.nullExperiment && (
                  <div className="mt-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3 text-[11px] leading-relaxed text-white/70">
                    <p className="font-semibold text-white">Expérience « hasard calibré » ({report.nullExperiment.runs} simulations)</p>
                    <p>On rejoue le criblage complet sur des résultats tirés au hasard d&apos;après les cotes. Anomalies détectées : {report.nullExperiment.nullDetectedMean.toFixed(1)} en moyenne contre {report.nullExperiment.realDetected} sur les vraies données. Confirmées : {report.nullExperiment.nullConfirmedMean.toFixed(2)} en moyenne (maximum {report.nullExperiment.nullConfirmedMax}) contre {report.nullExperiment.realConfirmed} observées.</p>
                  </div>
                )}
              </Card>
            } />
          )}
          {tab === "rapports" && (
            <div className="space-y-4">
              <Card>
                <CardTitle className="mb-2">Exporter</CardTitle>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => download(`audit-generateur-${report.generatedAt.slice(0, 10)}.json`, JSON.stringify(report, null, 2), "application/json")} className="rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-white hover:bg-white/10">⬇️ Rapport complet (JSON)</button>
                  <button type="button" onClick={() => download(`audit-generateur-tests-${report.generatedAt.slice(0, 10)}.csv`, testsToCsv(report), "text/csv;charset=utf-8")} className="rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-white hover:bg-white/10">⬇️ Tests (CSV)</button>
                </div>
                <p className="mt-3 text-[11px] leading-relaxed text-white/50">
                  Chaque test exporté contient : identifiant, hypothèse, période, nombre d&apos;observations, statistique, p-value, p-value corrigée (Holm et Benjamini-Hochberg), intervalle de confiance, conclusion, fiabilité, classification, paramètres et limites.
                </p>
              </Card>
              <Card>
                <CardTitle className="mb-2">Tous les tests ({report.tests.length})</CardTitle>
                <TestTable tests={report.tests} pageSize={40} />
              </Card>
            </div>
          )}
        </>
      )}
    </div>
  );
}
