// Module D : audit des cotes (probabilites sans marge, calibration, Brier, log loss, recalibration hors echantillon).
import { mkTest, type Ctx, type ModuleOut, type Row } from "../context";
import { chi2Sf, mean, pOneSidedUpper, sd } from "../stats";
import type { AuditTest, ChartSeries, Check } from "../types";

const OUT = ["domicile", "nul", "extérieur"] as const;
const yOf = (r: Row, k: number) => (k === 0 ? (r.hg > r.ag ? 1 : 0) : k === 1 ? (r.hg === r.ag ? 1 : 0) : r.hg < r.ag ? 1 : 0);
const llOf = (r: Row, p: number[]) => -Math.log(Math.max(1e-9, p[r.hg > r.ag ? 0 : r.hg === r.ag ? 1 : 2]));

export function runOdds(ctx: Ctx): ModuleOut {
  const tests: AuditTest[] = [];
  const charts: ChartSeries[] = [];
  const checks: Check[] = [];
  const rows = ctx.rows.filter((r) => r.p && r.o);
  if (rows.length < 300) return { tests, charts, checks };
  const P = (r: Row) => r.p as [number, number, number];

  // ---- marge du bookmaker
  const margins = rows.map((r) => (r.o as number[]).reduce((s, x) => s + 1 / x, 0) - 1);
  checks.push({ id: "odds-margin", label: "Marge du bookmaker (1X2)", value: `${(100 * mean(margins)).toFixed(2)} % (écart-type ${(100 * sd(margins)).toFixed(2)})`, expected: "—", status: "info",
    detail: "Somme des probabilités implicites − 1. La marge est retirée proportionnellement pour obtenir les probabilités « justes »." });

  // ---- Brier et log loss : cotes contre fréquences globales (sans information sur le match)
  const freq = [0, 1, 2].map((k) => mean(rows.map((r) => yOf(r, k))));
  const brier = (f: (r: Row) => number[]) => mean(rows.map((r) => [0, 1, 2].reduce((s, k) => s + (f(r)[k] - yOf(r, k)) ** 2, 0)));
  const ll = (f: (r: Row) => number[]) => mean(rows.map((r) => llOf(r, f(r))));
  const bM = brier(P), bC = brier(() => freq), lM = ll(P), lC = ll(() => freq);
  checks.push({ id: "odds-brier", label: "Brier score", value: `cotes ${bM.toFixed(4)} · fréquences globales ${bC.toFixed(4)}`, expected: "plus bas = mieux", status: "info", detail: "Écart quadratique entre probabilités prévues et résultat (somme sur les 3 issues)." });
  checks.push({ id: "odds-logloss", label: "Log loss", value: `cotes ${lM.toFixed(4)} · fréquences globales ${lC.toFixed(4)}`, expected: "plus bas = mieux", status: "info", detail: `Les cotes apportent de l'information sur chaque match (gain de ${(lC - lM).toFixed(4)} nat), ce qui est attendu d'un jeu qui génère ses résultats à partir de ces probabilités.` });

  // ---- calibration par issue (déciles) : Hosmer-Lemeshow
  const cal: Record<string, number | string>[] = [];
  for (let k = 0; k < 3; k++) {
    const sorted = [...rows].sort((a, b) => P(a)[k] - P(b)[k]);
    const B = 10, sz = sorted.length / B;
    let stat = 0;
    for (let b = 0; b < B; b++) {
      const bin = sorted.slice(Math.floor(b * sz), Math.floor((b + 1) * sz));
      const e = bin.reduce((s, r) => s + P(r)[k], 0), o = bin.reduce((s, r) => s + yOf(r, k), 0), v = bin.reduce((s, r) => s + P(r)[k] * (1 - P(r)[k]), 0);
      stat += (o - e) ** 2 / v;
      const row: Record<string, number | string> = { x: Number((e / bin.length).toFixed(4)) };
      row["y" + OUT[k]] = Number((o / bin.length).toFixed(4));
      cal.push(row);
    }
    tests.push(mkTest({ id: `odds:calibration:${OUT[k]}`, module: "odds", family: "odds-calibration", ctx, n: rows.length,
      title: `Calibration des cotes · ${OUT[k]}`, hypothesis: `La fréquence réelle de « ${OUT[k]} » est égale à la probabilité (sans marge) annoncée par les cotes, dans les 10 tranches de probabilité.`,
      statLabel: "chi² de Hosmer-Lemeshow (10 ddl)", statistic: stat, p: chi2Sf(stat, 10), params: "10 tranches de même effectif · probabilités sans marge (méthode proportionnelle)",
      limits: "Une calibration parfaite ne prouve pas l'absence de structure ailleurs ; la méthode proportionnelle de retrait de marge est une hypothèse (la marge réelle peut être répartie autrement entre favoris et outsiders)." }));
  }
  charts.push({ id: "odds-calibration", module: "odds", title: "Calibration : probabilité annoncée (x) contre fréquence réelle (y)", kind: "scatter", xLabel: "probabilité annoncée", yLabel: "fréquence réelle", keys: OUT.map((o) => "y" + o), data: cal,
    note: "Les points doivent suivre la diagonale y = x." });

  // ---- écarts par saison : somme des z² (chaque saison compte pour un degré de liberté)
  const bySeason = new Map<string, Row[]>();
  for (const r of rows) { const a = bySeason.get(r.s) ?? []; a.push(r); bySeason.set(r.s, a); }
  const seasons = [...bySeason.entries()].filter(([, v]) => v.length >= 300);
  if (seasons.length >= 5) {
    const zData: Record<string, number | string>[] = seasons.map(([, v], i) => ({ saison: `S${i + 1}` }));
    for (let k = 0; k < 3; k++) {
      let stat = 0;
      seasons.forEach(([, v], i) => { const e = v.reduce((s, r) => s + P(r)[k], 0), o = v.reduce((s, r) => s + yOf(r, k), 0), va = v.reduce((s, r) => s + P(r)[k] * (1 - P(r)[k]), 0); const z = (o - e) / Math.sqrt(va); stat += z * z; zData[i]["z" + OUT[k]] = Number(z.toFixed(2)); });
      tests.push(mkTest({ id: `odds:ecart-saison:${OUT[k]}`, module: "odds", family: "odds-saisons", ctx, n: sum1(seasons.map(([, v]) => v.length)),
        title: `Écart aux cotes par saison · ${OUT[k]}`, hypothesis: `Aucune saison ne s'écarte de ses cotes pour « ${OUT[k]} » plus que le hasard ne le permet.`,
        statLabel: `Σ z² (${seasons.length} ddl)`, statistic: stat, p: chi2Sf(stat, seasons.length), params: `${seasons.length} saisons de 300 matchs ou plus`,
        limits: "Chaque saison contribue pour un z ; teste l'hétérogénéité (changements de comportement entre saisons), pas le biais moyen." }));
    }
    charts.push({ id: "odds-ecart-saison", module: "odds", title: "Écart aux cotes par saison (z)", kind: "line", xLabel: "saison", yLabel: "z (0 = conforme aux cotes)", keys: OUT.map((o) => "z" + o), data: zData,
      note: "Hors de ±2 : écart notable ; avec 3 issues × saisons, quelques sorties de la bande sont normales." });
  }

  // ---- Multi-Buts > 4 : proportion réelle contre cote (marge ajustée)
  {
    const r4 = ctx.rows.filter((r) => r.o4 && r.o4 > 1);
    if (r4.length >= 500) {
      const y = (r: Row) => (r.tot >= 5 ? 1 : 0);
      const c = r4.reduce((s, r) => s + y(r), 0) / r4.reduce((s, r) => s + 1 / (r.o4 as number), 0); // facteur de marge
      const sorted = [...r4].sort((a, b) => 1 / (a.o4 as number) - 1 / (b.o4 as number));
      const B = 8, sz = sorted.length / B;
      let stat = 0;
      for (let b = 0; b < B; b++) {
        const bin = sorted.slice(Math.floor(b * sz), Math.floor((b + 1) * sz));
        const e = bin.reduce((s, r) => s + c / (r.o4 as number), 0), o = bin.reduce((s, r) => s + y(r), 0), v = bin.reduce((s, r) => s + (c / (r.o4 as number)) * (1 - c / (r.o4 as number)), 0);
        stat += (o - e) ** 2 / v;
      }
      tests.push(mkTest({ id: "odds:calibration:multibuts4", module: "odds", family: "odds-calibration", ctx, n: r4.length,
        title: "Calibration · total de buts supérieur à 4", hypothesis: "La fréquence réelle d'un total ≥ 5 buts suit la probabilité implicite de la cote, à un facteur de marge près.",
        statLabel: "chi² (7 ddl)", statistic: stat, p: chi2Sf(stat, B - 1), params: `8 tranches · facteur de marge estimé ${(1 / c).toFixed(3)} (surcote ≈ ${((1 / c - 1) * 100).toFixed(1)} %)`,
        limits: "Le facteur de marge est ajusté sur les mêmes données : le test mesure la forme de la relation cote → fréquence, pas son niveau." }));
    }
  }

  // ---- recalibration hors échantillon : une transformation puissance des cotes bat-elle les cotes brutes ?
  {
    const train = rows.filter((r) => r.seg === 0), test = rows.filter((r) => r.seg > 0);
    const calib = (p: number[], a: number) => { const q = p.map((x) => x ** a); const s = q[0] + q[1] + q[2]; return q.map((x) => x / s); };
    let bestA = 1, bestL = Infinity;
    for (let a = 0.7; a <= 1.3001; a += 0.02) { const l = mean(train.map((r) => llOf(r, calib(P(r), a)))); if (l < bestL) { bestL = l; bestA = a; } }
    const d = test.map((r) => llOf(r, P(r)) - llOf(r, calib(P(r), bestA)));
    const m = mean(d), se = sd(d) / Math.sqrt(d.length);
    tests.push(mkTest({ id: "odds:recalibration-oos", module: "odds", family: "odds-oos", ctx, n: test.length,
      title: "Recalibration des cotes : gain hors échantillon", hypothesis: "Corriger les cotes par une puissance apprise sur les 60 % premiers matchs ne réduit pas le log loss sur les 40 % suivants.",
      statLabel: "gain moyen de log loss (nat/match)", statistic: m, p: pOneSidedUpper(m / se), ci: [m - 1.96 * se, m + 1.96 * se], ciLabel: "IC à 95 % du gain",
      params: `puissance apprise a = ${bestA.toFixed(2)} sur ${train.length} matchs, évaluée sur ${test.length} matchs suivants`,
      limits: "Une seule transformation à un paramètre ; ne teste pas des corrections plus riches (par équipe, par tranche).", onDetect: "avantage_hors_echantillon" }));
  }
  return { tests, charts, checks };
}
const sum1 = (a: number[]) => a.reduce((s, x) => s + x, 0);
export type { AuditTest };
