// Module F : ruptures statistiques (CUSUM, point de rupture, comparaison de periodes, persistance).
import { groupRounds, mkTest, type Ctx, type ModuleOut, type Row } from "../context";
import { bestChange, chi2Homogeneity, cusum, kolmogorovSf, mean, shuffle } from "../stats";
import type { AuditTest, ChartSeries } from "../types";

export function runBreaks(ctx: Ctx): ModuleOut {
  const tests: AuditTest[] = [];
  const charts: ChartSeries[] = [];
  const rows = ctx.rows.filter((r) => r.z);
  const rounds = groupRounds(rows);
  if (rounds.length < 120) return { tests, charts };
  const series: { id: string; label: string; f: (r: Row) => number }[] = [
    { id: "dom", label: "victoire à domicile (écart aux cotes)", f: (r) => (r.z as number[])[0] },
    { id: "nul", label: "nul (écart aux cotes)", f: (r) => (r.z as number[])[1] },
    { id: "buts", label: "total de buts (centré-réduit)", f: (r) => (r.tot - ctx.muTot) / ctx.sdTot },
  ];
  const cusumRows: Record<string, number | string>[] = [];
  const step = Math.max(1, Math.floor(rounds.length / 200));
  for (const s of series) {
    const z = rounds.map((g) => g.rows.reduce((a, r) => a + s.f(r), 0) / Math.sqrt(g.rows.length)); // ~ N(0,1) par journée si tout est aleatoire
    const cu = cusum(z);
    tests.push(mkTest({ id: `breaks:cusum:${s.id}`, module: "breaks", family: "breaks-cusum", ctx, n: z.length,
      title: `CUSUM · ${s.label}`, hypothesis: `La moyenne de « ${s.label} » par journée reste constante dans le temps.`,
      statLabel: "max |CUSUM| / √n", statistic: cu.max, p: kolmogorovSf(cu.max),
      params: `série de ${z.length} journées · maximum à la journée ${cu.arg + 1} (${new Date(rounds[cu.arg].t).toISOString().slice(0, 10)}) · loi de Kolmogorov`,
      limits: "La loi de référence suppose des journées indépendantes (vérifié par le module Dépendances) ; sensible surtout à un changement de niveau durable." }));
    const bc = bestChange(z, 30);
    const nulls: number[] = [];
    const work = [...z];
    for (let b = 0; b < ctx.perms; b++) { shuffle(work, ctx.rng); nulls.push(bestChange(work, 30).stat); }
    const left = z.slice(0, bc.k), right = z.slice(bc.k);
    const halfSign = (a: number[]) => Math.sign(mean(a.slice(0, a.length >> 1)) - mean(z)) === Math.sign(mean(a.slice(a.length >> 1)) - mean(z));
    const persists = bc.m1 !== bc.m2 && halfSign(left) && halfSign(right);
    const sdz = Math.sqrt(1 / bc.k + 1 / (z.length - bc.k));
    tests.push(mkTest({ id: `breaks:rupture:${s.id}`, module: "breaks", family: "breaks-point", ctx, n: z.length,
      title: `Point de rupture unique · ${s.label}`, hypothesis: `Aucun point du temps ne sépare deux périodes de moyennes différentes pour « ${s.label} ».`,
      statLabel: "t maximal", statistic: bc.stat, p: (1 + nulls.filter((x) => x >= bc.stat).length) / (nulls.length + 1),
      ci: [bc.m1 - bc.m2 - 1.96 * sdz, bc.m1 - bc.m2 + 1.96 * sdz], ciLabel: "différence avant − après (IC 95 %, avant sélection du point)",
      params: `meilleur point : journée ${bc.k} (${new Date(rounds[bc.k].t).toISOString().slice(0, 10)}) · moyennes ${bc.m1.toFixed(3)} puis ${bc.m2.toFixed(3)} · persistance dans les deux sous-périodes : ${persists ? "oui" : "non"}`, permutationBased: true,
      limits: "Le point est choisi au maximum : le p-value de permutation en tient compte, pas l'intervalle de confiance (trop étroit). Un seul point de rupture est cherché." }));
    z.forEach((_, i) => { if (i % step === 0) { const row = (cusumRows[Math.floor(i / step)] ??= { journee: i + 1 }); row[s.id] = Number(cu.path[i].toFixed(3)); } });
  }
  charts.push({ id: "breaks-cusum", module: "breaks", title: "CUSUM normalisé par journée (au-delà de ±1,36 : écart à 5 %)", kind: "line", xLabel: "journée (ordre du temps)", yLabel: "CUSUM / √n", keys: series.map((s) => s.id), data: cusumRows.map((r) => ({ ...r, borne: 1.36, "-borne": -1.36 })),
    note: "Une dérive régulière dans un sens signale un changement de niveau ; une courbe qui reste dans la bande est compatible avec un niveau constant. dom = victoires à domicile, nul = nuls, buts = total de buts." });

  // comparaison de distributions : premier tiers contre dernier tiers
  const third = Math.floor(ctx.rows.length / 3);
  const a = ctx.rows.slice(0, third), b = ctx.rows.slice(ctx.rows.length - third);
  const res = (x: Row[]) => [x.filter((r) => r.hg > r.ag).length, x.filter((r) => r.hg === r.ag).length, x.filter((r) => r.hg < r.ag).length];
  const tot = (x: Row[]) => { const h = new Array<number>(7).fill(0); for (const r of x) h[Math.min(r.tot, 6)]++; return h; };
  for (const [id, label, f] of [["1x2", "résultats 1X2", res], ["total", "total de buts (0 à 6+)", tot]] as const) {
    const c = chi2Homogeneity([f(a), f(b)]);
    if (c) tests.push(mkTest({ id: `breaks:tiers:${id}`, module: "breaks", family: "breaks-periodes", ctx, n: a.length + b.length,
      title: `Premier tiers contre dernier tiers · ${label}`, hypothesis: `La distribution de ${label} est la même dans le premier et le dernier tiers de la période.`,
      statLabel: `chi² (${c.df} ddl)`, statistic: c.stat, p: c.p, params: `${a.length} matchs contre ${b.length} matchs`, limits: "Deux fenêtres seulement : un changement temporaire au milieu ne serait pas vu." }));
  }
  return { tests: tests as AuditTest[], charts };
}
