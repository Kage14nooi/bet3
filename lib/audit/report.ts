// Orchestration de l'audit : charge les donnees (lecture seule), execute les 7 modules, applique la correction des tests multiples,
// rejoue les tests detectes sur chaque moitie du temps, classe les resultats et produit le rapport.
import { buildCtx, subCtx, type Ctx, type ModuleOut } from "./context";
import { loadRaw } from "./data";
import { runBreaks } from "./modules/breaks";
import { runDependencies } from "./modules/dependencies";
import { runDistributions } from "./modules/distributions";
import { runOdds } from "./modules/odds";
import { runQuality } from "./modules/quality";
import { runTemporal } from "./modules/temporal";
import { runValidation } from "./modules/validation";
import { runScreen } from "./screen";
import { benjaminiHochberg, holm } from "./stats";
import type { AuditReport, AuditTest } from "./types";

const fmtP = (p: number | null) => (p === null ? "—" : p < 0.0001 ? "< 0,0001" : p.toFixed(4).replace(".", ","));

/** Correction par famille (Holm et Benjamini-Hochberg) + classification + conclusion. */
function finalize(tests: AuditTest[], replicate: (pending: AuditTest[]) => Map<string, [number | null, number | null]>) {
  const families = new Map<string, AuditTest[]>();
  for (const t of tests) { const a = families.get(t.family) ?? []; a.push(t); families.set(t.family, a); }
  for (const list of families.values()) {
    const withP = list.filter((t) => t.p !== null);
    const h = holm(withP.map((t) => t.p as number)), b = benjaminiHochberg(withP.map((t) => t.p as number));
    withP.forEach((t, i) => { t.pHolm = h[i]; t.pBH = b[i]; });
  }
  const pending: AuditTest[] = [];
  for (const t of tests) {
    if (t.stages) continue; // classement deja fait par le criblage en 3 etapes
    const detected = t.pHolm !== null && t.pHolm < 0.05;
    if (detected && t.structural) t.classification = "aucune";
    else if (detected && t.onDetect) t.classification = t.onDetect;
    else if (detected) { t.classification = "anomalie_detectee"; pending.push(t); }
    else t.classification = t.defaultClass ?? "aucune";
  }
  if (pending.length) {
    const rep = replicate(pending);
    for (const t of pending) {
      const r = rep.get(t.id);
      if (!r) continue;
      t.replication = { p1: r[0], p2: r[1] };
      if (r[0] !== null && r[1] !== null && r[0] < 0.05 && r[1] < 0.05) t.classification = "anomalie_confirmee";
    }
  }
  for (const t of tests) {
    const pr = `p = ${fmtP(t.p)}, corrigé (Holm) = ${fmtP(t.pHolm)}`;
    if (t.stages) {
      const s = t.stages;
      const z = (x: { z: number; p: number }) => `z ${x.z >= 0 ? "+" : ""}${x.z.toFixed(2)} (p ${fmtP(x.p)})`;
      t.conclusion =
        t.classification === "anomalie_confirmee"
          ? `Anomalie statistique confirmée : détectée en exploration (${z(s.explo)}), retrouvée dans le même sens en validation (${z(s.valid)}) et en confirmation (${z(s.conf)}). Ce n'est pas une preuve de rentabilité.`
          : t.classification === "anomalie_detectee"
            ? `Anomalie détectée en exploration (${z(s.explo)}) mais non confirmée ensuite (validation ${z(s.valid)}, confirmation ${z(s.conf)}) : compatible avec le hasard.`
            : `Aucune anomalie : exploration ${z(s.explo)}, validation ${z(s.valid)}, confirmation ${z(s.conf)}.`;
    } else if (t.structural && t.pHolm !== null && t.pHolm < 0.05) {
      t.conclusion = `Dépendance statistique présente (${pr}) mais attendue, donc pas une anomalie : ${t.structural}`;
    } else if (t.classification === "anomalie_confirmee") {
      t.conclusion = `Anomalie statistique confirmée (${pr}) : l'écart se retrouve sur chacune des deux moitiés du temps (p ${fmtP(t.replication?.p1 ?? null)} et ${fmtP(t.replication?.p2 ?? null)}). À examiner, sans en déduire un avantage de pari.`;
    } else if (t.classification === "anomalie_detectee") {
      t.conclusion = `Anomalie statistique détectée mais non confirmée (${pr}) : l'écart ne se retrouve pas sur les deux moitiés du temps (p ${fmtP(t.replication?.p1 ?? null)} et ${fmtP(t.replication?.p2 ?? null)}).`;
    } else if (t.classification === "dependance_predictive") {
      t.conclusion = `Dépendance prédictive mesurée hors échantillon (${pr}) : le modèle appris sur le passé améliore les prévisions sur des matchs qu'il n'a pas vus.`;
    } else if (t.classification === "avantage_hors_echantillon") {
      t.conclusion = `Avantage hors échantillon mesuré (${pr}). À confirmer sur de nouveaux matchs avant toute conclusion.`;
    } else if (t.classification === "rentabilite_non_demontree") {
      t.conclusion = `Rentabilité non démontrée (${pr}) : le rendement mesuré n'est pas significativement positif.`;
    } else {
      t.conclusion = t.p === null ? "Sans test d'hypothèse." : `Aucune anomalie : l'écart observé est compatible avec le hasard (${pr}).`;
    }
  }
}

let cache: { at: number; key: string; report: AuditReport } | null = null;
const TTL = 60 * 60 * 1000;

export async function runAudit(opts: { perms?: number; seed?: number; refresh?: boolean } = {}): Promise<AuditReport> {
  const perms = Math.max(50, Math.min(1000, opts.perms ?? 300));
  const seed = opts.seed ?? 20261208;
  const key = `${perms}:${seed}`;
  if (!opts.refresh && cache && cache.key === key && Date.now() - cache.at < TTL) return cache.report;
  const t0 = Date.now();
  const { matches, seasons: rawSeasons } = await loadRaw();
  const ctx = buildCtx(matches, rawSeasons, perms, seed);

  const quality = runQuality(ctx);
  const screen = runScreen(ctx.rows);
  const outs: ModuleOut[] = [runTemporal(ctx), runDistributions(ctx), runOdds(ctx), runDependencies(ctx, screen), runBreaks(ctx)];
  const val = runValidation(ctx, screen, Math.min(30, Math.floor(perms / 10)));
  outs.push(val);
  const tests = outs.flatMap((o) => o.tests);
  const charts = outs.flatMap((o) => o.charts);
  const checks = [...quality.checks, ...outs.flatMap((o) => o.checks ?? [])];

  // rejeu des tests detectes sur chaque moitie du temps (sans le criblage en 3 etapes ni la validation)
  const replicate = (pending: AuditTest[]) => {
    const ids = new Set(pending.map((t) => t.id));
    const half = ctx.rows.length >> 1;
    const parts: Ctx[] = [subCtx(ctx, ctx.rows.slice(0, half), "première moitié", Math.min(perms, 200), 11), subCtx(ctx, ctx.rows.slice(half), "seconde moitié", Math.min(perms, 200), 23)];
    const res = new Map<string, [number | null, number | null]>();
    parts.forEach((c, i) => {
      const o = [runTemporal(c), runDistributions(c), runOdds(c), runDependencies(c, []), runBreaks(c)];
      for (const t of o.flatMap((x) => x.tests)) if (ids.has(t.id)) { const cur = res.get(t.id) ?? [null, null]; cur[i] = t.p; res.set(t.id, cur); }
    });
    return res;
  };
  finalize(tests, replicate);

  const detectedSet = new Set(["anomalie_detectee", "anomalie_confirmee", "dependance_predictive", "avantage_hors_echantillon"]);
  const confirmedSet = new Set(["anomalie_confirmee", "dependance_predictive", "avantage_hors_echantillon"]);
  const detected = tests.filter((t) => detectedSet.has(t.classification)).length;
  const confirmed = tests.filter((t) => confirmedSet.has(t.classification)).length;
  const completeSeasons = ctx.seasons.filter((s) => s.status !== "active" && s.matches === 380 && s.rounds === 38).length;
  const status: AuditReport["dashboard"]["status"] = confirmed > 0 ? "alert" : detected > 0 ? "watch" : "clean";
  const report: AuditReport = {
    generatedAt: new Date().toISOString(), durationMs: Date.now() - t0,
    params: { permutations: perms, seed, split: "60 % exploration / 20 % validation / 20 % confirmation (chronologique)", minPeriod: ctx.rows.length ? new Date(ctx.rows[0].t).toISOString() : "", maxPeriod: ctx.rows.length ? new Date(ctx.rows[ctx.rows.length - 1].t).toISOString() : "" },
    dashboard: {
      seasons: ctx.seasons.filter((s) => s.played > 0).length, seasonsComplete: completeSeasons, matches: ctx.raw.length, played: ctx.rows.length, rounds: quality.rounds,
      missingMatches: quality.missingMatches, duplicates: quality.duplicates, qualityAnomalies: quality.problems, hypotheses: tests.length, anomaliesDetected: detected, anomaliesConfirmed: confirmed, status,
      statusLabel: status === "clean" ? "Aucune anomalie confirmée : le générateur se comporte comme un tirage calibré sur ses cotes."
        : status === "watch" ? "Écarts détectés mais non confirmés : compatibles avec le hasard à ce stade."
          : "Au moins une anomalie confirmée : à examiner (ce n'est pas une preuve d'exploitabilité).",
    },
    checks, tests, charts,
    nullExperiment: val.nullExp ? { runs: val.nullExp.runs, realDetected: val.nullExp.realDetected, realConfirmed: val.nullExp.realConfirmed, nullDetectedMean: val.nullExp.nullDetectedMean, nullConfirmedMean: val.nullExp.nullConfirmedMean, nullConfirmedMax: val.nullExp.nullConfirmedMax } : null,
    limits: [
      "Toutes les cotes enregistrées sont des cotes d'ouverture identiques aux dernières cotes : on ne peut pas prouver qu'elles étaient disponibles avant chaque match.",
      "Aucun ordre de génération des 10 matchs d'une journée n'est connu : les tests de dépendance ne l'utilisent pas.",
      "Avec plusieurs centaines de tests, quelques écarts « significatifs » sont attendus par hasard ; la classification repose sur la correction des tests multiples et sur la confirmation chronologique.",
      "Une anomalie statistique confirmée n'est pas une rentabilité : seul un avantage hors échantillon, stable sur de nouveaux matchs, pourrait l'être.",
      "Les saisons tronquées de l'historique (début de collecte) sont analysées mais exclues des comparaisons entre saisons.",
    ],
  };
  cache = { at: Date.now(), key, report };
  return report;
}
