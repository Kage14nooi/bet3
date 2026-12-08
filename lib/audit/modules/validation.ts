// Module G : validation scientifique : criblage en 3 etapes (equipe, journee, heure), experience "hasard calibre",
// gain predictif hors echantillon, rendement des paris simples. (La correction Holm / BH est appliquee dans report.ts.)
import { mkTest, type Ctx, type ModuleOut, type Row } from "../context";
import { countScreen, runScreen, type ScreenItem } from "../screen";
import { screenTests } from "../screenTests";
import { mean, pOneSidedUpper, sd } from "../stats";
import type { AuditTest } from "../types";

const llOf = (r: Row, p: number[]) => -Math.log(Math.max(1e-9, p[r.hg > r.ag ? 0 : r.hg === r.ag ? 1 : 2]));
const yv = (r: Row) => [r.hg > r.ag ? 1 : 0, r.hg === r.ag ? 1 : 0, r.hg < r.ag ? 1 : 0];
function norm(p: number[]) { const q = p.map((x) => Math.max(0.005, x)); const s = q[0] + q[1] + q[2]; return q.map((x) => x / s); }

export interface NullExp { runs: number; realDetected: number; realConfirmed: number; nullDetectedMean: number; nullConfirmedMean: number; nullConfirmedMax: number; pValue: number }

export function runValidation(ctx: Ctx, screen: ScreenItem[], nullRuns: number): ModuleOut & { nullExp: NullExp | null } {
  const tests: AuditTest[] = [];
  tests.push(...screenTests(screen, "validation", ctx, ["team", "round", "hour"]));
  const rows = ctx.rows.filter((r) => r.p);
  let nullExp: NullExp | null = null;

  // ---- experience du hasard calibre : memes criblages sur des resultats tires au hasard d'apres les cotes
  if (rows.length >= 2000 && nullRuns > 0) {
    const real = countScreen(screen);
    const det: number[] = [], conf: number[] = [];
    for (let k = 0; k < nullRuns; k++) {
      const sim = rows.map((r) => { const p = r.p as number[]; const u = ctx.rng(); return u < p[0] ? "H" : u < p[0] + p[1] ? "D" : "A"; }) as ("H" | "D" | "A")[];
      const c = countScreen(runScreen(rows, sim));
      det.push(c.detected); conf.push(c.confirmed);
    }
    const pv = (1 + conf.filter((x) => x >= real.confirmed).length) / (conf.length + 1);
    nullExp = { runs: nullRuns, realDetected: real.detected, realConfirmed: real.confirmed, nullDetectedMean: mean(det), nullConfirmedMean: mean(conf), nullConfirmedMax: Math.max(...conf), pValue: pv };
    tests.push(mkTest({ id: "valid:null-experiment", module: "validation", family: "validation-global", ctx, n: rows.length,
      title: "Anomalies confirmées : plus que le hasard calibré n'en produit ?", hypothesis: "Le nombre d'anomalies confirmées (détection puis validation puis confirmation) n'excède pas celui obtenu quand les résultats sont tirés au hasard d'après les cotes.",
      statLabel: "anomalies confirmées observées", statistic: real.confirmed, p: pv,
      params: `${nullRuns} simulations · confirmées en moyenne ${mean(conf).toFixed(2)} (max ${Math.max(...conf)}) contre ${real.confirmed} observées ; détectées ${mean(det).toFixed(1)} contre ${real.detected}`, permutationBased: true,
      limits: "Le hasard simulé reproduit exactement les cotes (1X2) mais pas les buts ; le nombre de simulations borne la précision du p-value (minimum 1/(n+1))." }));
  }

  // ---- gain predictif hors echantillon : modeles appris sur les 60 % premiers matchs, evalues sur les 40 % suivants
  const train = rows.filter((r) => r.seg === 0), test = rows.filter((r) => r.seg > 0);
  if (train.length > 3000 && test.length > 1000) {
    // 1. forme : (resultat precedent de l'equipe a domicile, de l'equipe a l'exterieur)
    const cell = (r: Row) => `${r.prevH}|${r.prevA}`;
    const acc = new Map<string, { n: number; d: number[] }>();
    for (const r of train) { if (!r.prevH || !r.prevA) continue; const a = acc.get(cell(r)) ?? { n: 0, d: [0, 0, 0] }; a.n++; yv(r).forEach((y, k) => (a.d[k] += y - (r.p as number[])[k])); acc.set(cell(r), a); }
    const predForm = (r: Row) => { const a = r.prevH && r.prevA ? acc.get(cell(r)) : undefined; if (!a) return r.p as number[]; const w = a.n / (a.n + 300); return norm((r.p as number[]).map((p, k) => p + (w * a.d[k]) / a.n)); };
    const d1 = test.map((r) => llOf(r, r.p as number[]) - llOf(r, predForm(r)));
    const m1 = mean(d1), se1 = sd(d1) / Math.sqrt(d1.length);
    tests.push(mkTest({ id: "valid:oos-forme", module: "validation", family: "validation-oos", ctx, n: test.length,
      title: "Gain hors échantillon · résultats précédents des deux équipes", hypothesis: "Ajuster les cotes selon le résultat précédent des deux équipes ne réduit pas le log loss hors échantillon.",
      statLabel: "gain moyen de log loss (nat/match)", statistic: m1, p: pOneSidedUpper(m1 / se1), ci: [m1 - 1.96 * se1, m1 + 1.96 * se1], ciLabel: "IC 95 % du gain",
      params: `9 cases (résultat précédent domicile × extérieur), correction rétrécie (n/(n+300)), apprise sur ${train.length} matchs, testée sur ${test.length} matchs suivants`,
      limits: "Un modèle simple parmi d'autres possibles : l'absence de gain ne prouve pas qu'aucun modèle plus riche n'existe.", onDetect: "dependance_predictive" }));
    // 2. équipes : biais propre à chaque équipe, à domicile et à l'extérieur
    const th = new Map<string, { n: number; d: number[] }>(), ta = new Map<string, { n: number; d: number[] }>();
    for (const r of train) {
      for (const [m, key] of [[th, r.h], [ta, r.a]] as const) { const a = m.get(key) ?? { n: 0, d: [0, 0, 0] }; a.n++; yv(r).forEach((y, k) => (a.d[k] += y - (r.p as number[])[k])); m.set(key, a); }
    }
    const predTeam = (r: Row) => {
      const p = r.p as number[]; const a = th.get(r.h), b = ta.get(r.a);
      return norm(p.map((x, k) => x + (a ? ((a.n / (a.n + 200)) * a.d[k]) / a.n : 0) + (b ? ((b.n / (b.n + 200)) * b.d[k]) / b.n : 0)));
    };
    const d2 = test.map((r) => llOf(r, r.p as number[]) - llOf(r, predTeam(r)));
    const m2 = mean(d2), se2 = sd(d2) / Math.sqrt(d2.length);
    tests.push(mkTest({ id: "valid:oos-equipes", module: "validation", family: "validation-oos", ctx, n: test.length,
      title: "Gain hors échantillon · biais propre à chaque équipe", hypothesis: "Ajuster les cotes selon le biais passé de chaque équipe (domicile et extérieur) ne réduit pas le log loss hors échantillon.",
      statLabel: "gain moyen de log loss (nat/match)", statistic: m2, p: pOneSidedUpper(m2 / se2), ci: [m2 - 1.96 * se2, m2 + 1.96 * se2], ciLabel: "IC 95 % du gain",
      params: `biais estimé par équipe et par lieu sur ${train.length} matchs, rétréci (n/(n+200)), testé sur ${test.length} matchs suivants`,
      limits: "Suppose des biais stables dans le temps ; un biais qui changerait de saison en saison serait mal capté.", onDetect: "avantage_hors_echantillon" }));
  }

  // ---- rendement : parier systematiquement une issue, sur les 40 % de matchs les plus recents (jamais vus a l'apprentissage)
  if (test.length > 1000) {
    const t2 = test.filter((r) => r.o);
    ["domicile", "nul", "extérieur"].forEach((name, k) => {
      const profits = t2.map((r) => (yv(r)[k] ? (r.o as number[])[k] - 1 : -1));
      const m = mean(profits), se = sd(profits) / Math.sqrt(profits.length);
      const t = mkTest({ id: `valid:roi:${name}`, module: "validation", family: "validation-rendement", ctx, n: profits.length,
        title: `Rendement · toujours parier « ${name} » (40 % de matchs les plus récents)`, hypothesis: `Parier « ${name} » à chaque match, aux cotes proposées, donne un rendement positif.`,
        statLabel: "rendement moyen par mise", statistic: m, p: pOneSidedUpper(m / se), ci: [m - 1.96 * se, m + 1.96 * se], ciLabel: "IC 95 % du rendement",
        params: `${profits.length} matchs · mise unitaire · cotes d'ouverture`, limits: "Stratégie la plus simple possible : sert de référence pour dire que la marge du bookmaker n'est pas compensée. N'écarte pas une stratégie plus fine, testée par les études du projet.",
        onDetect: "avantage_hors_echantillon", defaultClass: "rentabilite_non_demontree" });
      tests.push(t);
    });
  }
  return { tests, charts: [], nullExp };
}
