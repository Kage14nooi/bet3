// Module B : audit temporel (autocorrelation, Ljung-Box, series, repetitions, changement de comportement).
import { groupRounds, mkTest, type Ctx, type ModuleOut, type Row } from "../context";
import { autocorr, chi2Homogeneity, ljungBox, mean, normCdf, pTwoSided, runsTest, sd, shuffle, sum, variance } from "../stats";
import type { AuditTest, ChartSeries } from "../types";

const LB_LAG = 10;

export function runTemporal(ctx: Ctx): ModuleOut {
  const tests: AuditTest[] = [];
  const charts: ChartSeries[] = [];
  const rows = ctx.rows.filter((r) => r.p && r.z);

  // ---------- séries par équipe (ordre chronologique, tous matchs de l'équipe)
  const teamRows = new Map<string, { pts: number[]; tot: number[]; totRaw: number[]; season: string[] }>();
  for (const r of rows) {
    const p = r.p as [number, number, number];
    for (const side of [0, 1] as const) {
      const team = side === 0 ? r.h : r.a;
      const win = side === 0 ? r.hg > r.ag : r.ag > r.hg, draw = r.hg === r.ag;
      const exp = (side === 0 ? p[0] : p[2]) + 0.5 * p[1];
      const e = teamRows.get(team) ?? { pts: [], tot: [], totRaw: [], season: [] };
      e.pts.push((win ? 1 : draw ? 0.5 : 0) - exp);
      e.tot.push((r.tot - ctx.muTot) / ctx.sdTot);
      e.totRaw.push(r.tot);
      e.season.push(r.s);
      teamRows.set(team, e);
    }
  }
  const teams = [...teamRows.keys()].sort();
  let qPts = 0, dfPts = 0, qTot = 0, dfTot = 0, nPooled = 0;
  const acfPts = Array.from({ length: LB_LAG }, () => 0), acfTot = Array.from({ length: LB_LAG }, () => 0);
  for (const t of teams) {
    const e = teamRows.get(t) as NonNullable<ReturnType<typeof teamRows.get>>;
    if (e.pts.length < 100) continue;
    const a = ljungBox(e.pts, LB_LAG), b = ljungBox(e.tot, LB_LAG);
    qPts += a.q; dfPts += a.df; qTot += b.q; dfTot += b.df; nPooled += e.pts.length;
    for (let k = 1; k <= LB_LAG; k++) { acfPts[k - 1] += autocorr(e.pts, k) * e.pts.length; acfTot[k - 1] += autocorr(e.tot, k) * e.tot.length; }
    tests.push(mkTest({ id: `temporal:lb-pts:${t}`, module: "temporal", family: "temporal-lb-equipe", ctx, n: e.pts.length,
      title: `Ljung-Box · points de ${t}`, hypothesis: `Les écarts de ${t} aux cotes (points gagnés − points attendus) sont indépendants d'un match à l'autre.`,
      statLabel: `Q (${a.df} ddl)`, statistic: a.q, p: a.p, params: `retards 1 à ${LB_LAG} · série de l'équipe, tous lieux confondus`,
      limits: "Suppose des écarts de variance à peu près constante ; les séries de deux équipes se partagent des matchs (non indépendantes entre elles)." }));
    tests.push(mkTest({ id: `temporal:lb-tot:${t}`, module: "temporal", family: "temporal-lb-equipe", ctx, n: e.tot.length,
      title: `Ljung-Box · total de buts de ${t}`, hypothesis: `Le total de buts des matchs de ${t} est indépendant d'un match à l'autre.`,
      statLabel: `Q (${b.df} ddl)`, statistic: b.q, p: b.p, params: `retards 1 à ${LB_LAG} · total centré-réduit`,
      limits: "Total plafonné à 6 : distribution asymétrique, l'approximation du chi-deux reste correcte pour de longues séries." }));
  }
  if (nPooled) {
    tests.push(mkTest({ id: "temporal:lb-pts:pooled", module: "temporal", family: "temporal-lb-global", ctx, n: nPooled / 2,
      title: "Ljung-Box groupé · points (toutes équipes)", hypothesis: "Aucune équipe n'a de mémoire dans ses écarts aux cotes (somme des statistiques de toutes les équipes).",
      statLabel: `Σ Q (${dfPts} ddl)`, statistic: qPts, p: chi2P(qPts, dfPts), params: `retard ${LB_LAG} · somme sur ${teams.length} équipes`,
      limits: "Les 20 séries partagent leurs matchs : les statistiques ne sont pas parfaitement indépendantes (le p-value est approximatif)." }));
    tests.push(mkTest({ id: "temporal:lb-tot:pooled", module: "temporal", family: "temporal-lb-global", ctx, n: nPooled / 2,
      title: "Ljung-Box groupé · total de buts (toutes équipes)", hypothesis: "Aucune équipe n'a de mémoire dans le total de buts de ses matchs.",
      statLabel: `Σ Q (${dfTot} ddl)`, statistic: qTot, p: chi2P(qTot, dfTot), params: `retard ${LB_LAG} · somme sur ${teams.length} équipes`,
      limits: "Même réserve que le test précédent." }));
    charts.push({ id: "temporal-acf", module: "temporal", title: "Autocorrélation moyenne par retard (toutes équipes)", kind: "bar", xLabel: "retard (matchs)", yLabel: "autocorrélation", keys: ["points", "buts"],
      data: acfPts.map((v, i) => ({ retard: i + 1, points: Number((v / nPooled).toFixed(4)), buts: Number((acfTot[i] / nPooled).toFixed(4)) })),
      note: `Sous l'indépendance, chaque barre vaut ≈ 0 ± ${(1.96 / Math.sqrt(nPooled / teams.length)).toFixed(3)} (par équipe).` });
  }

  // ---------- série de la ligue : moyenne par journée, par saison, Ljung-Box groupé par saison
  const rounds = groupRounds(rows);
  const seasonsRounds = new Map<string, typeof rounds>();
  for (const g of rounds) { const a = seasonsRounds.get(g.s) ?? []; a.push(g); seasonsRounds.set(g.s, a); }
  const series: { id: string; label: string; f: (g: (typeof rounds)[number]) => number }[] = [
    { id: "dom", label: "victoire à domicile (écart aux cotes)", f: (g) => mean(g.rows.map((r) => (r.z as number[])[0])) },
    { id: "nul", label: "nul (écart aux cotes)", f: (g) => mean(g.rows.map((r) => (r.z as number[])[1])) },
    { id: "buts", label: "total de buts moyen", f: (g) => mean(g.rows.map((r) => (r.tot - ctx.muTot) / ctx.sdTot)) },
  ];
  for (const s of series) {
    let q = 0, df = 0, n = 0;
    for (const list of seasonsRounds.values()) {
      if (list.length < 30) continue;
      const x = list.map(s.f);
      const r = ljungBox(x, LB_LAG); q += r.q; df += r.df; n += x.length;
    }
    if (!df) continue;
    tests.push(mkTest({ id: `temporal:lb-ligue:${s.id}`, module: "temporal", family: "temporal-ligue", ctx, n,
      title: `Ljung-Box de la ligue · ${s.label}`, hypothesis: `La moyenne de ${s.label} par journée ne dépend pas des journées précédentes.`,
      statLabel: `Σ Q (${df} ddl)`, statistic: q, p: chi2P(q, df), params: `retards 1 à ${LB_LAG} · une série par saison de 30 journées ou plus, statistiques additionnées`,
      limits: "Les saisons sont traitées séparément (pas de lien supposé entre fin et début de saison)." }));
  }

  // ---------- test des séries (runs)
  for (const t of teams) {
    const e = teamRows.get(t) as NonNullable<ReturnType<typeof teamRows.get>>;
    const med = [...e.totRaw].sort((a, b) => a - b)[e.totRaw.length >> 1];
    const r = runsTest(e.totRaw.map((x) => x > med));
    if (!r) continue;
    tests.push(mkTest({ id: `temporal:runs:${t}`, module: "temporal", family: "temporal-runs", ctx, n: e.totRaw.length,
      title: `Test des séries · total de buts de ${t}`, hypothesis: `Les totaux supérieurs/inférieurs à la médiane (${med}) de ${t} alternent comme au hasard.`,
      statLabel: "z", statistic: r.z, p: r.p, params: `seuil = médiane (${med}) · ${r.runs} séries observées`,
      limits: "Les égalités avec la médiane sont classées « pas au-dessus » : léger déséquilibre sans conséquence sur le test." }));
  }
  {
    const zs: number[] = [];
    for (const list of seasonsRounds.values()) {
      if (list.length < 30) continue;
      const x = list.map((g) => mean(g.rows.map((r) => r.tot)));
      const med = [...x].sort((a, b) => a - b)[x.length >> 1];
      const r = runsTest(x.map((v) => v > med));
      if (r) zs.push(r.z);
    }
    if (zs.length) {
      const z = sum(zs) / Math.sqrt(zs.length);
      tests.push(mkTest({ id: "temporal:runs:ligue", module: "temporal", family: "temporal-runs-ligue", ctx, n: zs.length,
        title: "Test des séries · total de buts de la ligue par journée", hypothesis: "Les journées à beaucoup / peu de buts alternent comme au hasard (une série par saison, combinées).",
        statLabel: "z combiné (Stouffer)", statistic: z, p: pTwoSided(z), params: `${zs.length} saisons, seuil = médiane de la saison`, limits: "Chaque saison fournit une seule série d'environ 38 journées : peu de puissance par saison." }));
    }
  }

  // ---------- répétitions anormales (permutation en conservant saison et équipe)
  {
    const chunks: number[][] = [];
    for (const t of teams) {
      const e = teamRows.get(t) as NonNullable<ReturnType<typeof teamRows.get>>;
      let cur: number[] = [], s = "";
      e.totRaw.forEach((v, i) => { if (e.season[i] !== s) { if (cur.length) chunks.push(cur); cur = []; s = e.season[i]; } cur.push(v); });
      if (cur.length) chunks.push(cur);
    }
    const count = (cs: number[][]) => { let c = 0; for (const a of cs) for (let i = 1; i < a.length; i++) if (a[i] === a[i - 1]) c++; return c; };
    const obs = count(chunks);
    const nulls: number[] = [];
    const work = chunks.map((c) => [...c]);
    for (let b = 0; b < ctx.perms; b++) { work.forEach((c) => shuffle(c, ctx.rng)); nulls.push(count(work)); }
    const mu = mean(nulls), s = sd(nulls) || 1;
    tests.push(mkTest({ id: "temporal:repeat-total", module: "temporal", family: "temporal-repetition", ctx, n: sum(chunks.map((c) => c.length)),
      title: "Répétition du même total de buts pour une équipe", hypothesis: "Une équipe ne répète pas son total de buts d'un match à l'autre plus souvent que si l'ordre de ses matchs était aléatoire.",
      statLabel: "z de permutation", statistic: (obs - mu) / s, p: Math.min(1, 2 * Math.min(pUp(obs, nulls), pUp(-obs, nulls.map((x) => -x)))),
      params: `${obs} répétitions observées (${mu.toFixed(0)} en moyenne sous permutation) · séries d'équipe permutées à l'intérieur de chaque saison`, permutationBased: true,
      limits: "Compare à un ordre aléatoire des mêmes matchs de l'équipe dans la saison : conserve donc la force de l'équipe." }));
  }
  {
    const bySeason = new Map<string, string[]>();
    for (const g of rounds) { const key = g.rows.map((r) => `${r.hg}-${r.ag}`).sort().join(","); const a = bySeason.get(g.s) ?? []; a.push(key); bySeason.set(g.s, a); }
    const count = (m: Map<string, string[]>) => { let c = 0; for (const a of m.values()) for (let i = 1; i < a.length; i++) if (a[i] === a[i - 1]) c++; return c; };
    const obs = count(bySeason);
    const work = new Map([...bySeason].map(([k, v]) => [k, [...v]]));
    const nulls: number[] = [];
    for (let b = 0; b < ctx.perms; b++) { for (const a of work.values()) shuffle(a, ctx.rng); nulls.push(count(work)); }
    tests.push(mkTest({ id: "temporal:repeat-round", module: "temporal", family: "temporal-repetition", ctx, n: rounds.length,
      title: "Journée identique à la précédente", hypothesis: "Deux journées consécutives n'ont jamais exactement la même liste de 10 scores plus souvent qu'au hasard.",
      statLabel: "paires identiques", statistic: obs, p: permP1(obs, nulls), params: `${obs} paires de journées consécutives identiques (liste de scores triée)`, permutationBased: true,
      limits: "Compare à un ordre aléatoire des journées de la saison ; un seul compteur, très rare : la puissance vient surtout d'un éventuel bug de génération." }));
  }

  // ---------- changement de comportement : première moitié vs seconde moitié du temps
  {
    const half = rows.length >> 1;
    const a = rows.slice(0, half), b = rows.slice(half);
    const cnt = (x: Row[]) => [x.filter((r) => r.hg > r.ag).length, x.filter((r) => r.hg === r.ag).length, x.filter((r) => r.hg < r.ag).length];
    const c = chi2Homogeneity([cnt(a), cnt(b)]);
    if (c) tests.push(mkTest({ id: "temporal:half-1x2", module: "temporal", family: "temporal-changement", ctx, n: rows.length,
      title: "1X2 : première moitié contre seconde moitié du temps", hypothesis: "La répartition domicile / nul / extérieur est la même au début et à la fin de la période.",
      statLabel: `chi² (${c.df} ddl)`, statistic: c.stat, p: c.p, params: `moitiés de ${half} matchs`, limits: "Compare les fréquences brutes, sans tenir compte des cotes de chaque match." }));
    const ta = a.map((r) => r.tot), tb = b.map((r) => r.tot);
    const z = (mean(ta) - mean(tb)) / Math.sqrt(variance(ta) / ta.length + variance(tb) / tb.length);
    tests.push(mkTest({ id: "temporal:half-total", module: "temporal", family: "temporal-changement", ctx, n: rows.length,
      title: "Total de buts moyen : première moitié contre seconde moitié", hypothesis: "Le nombre moyen de buts par match est le même au début et à la fin.",
      statLabel: "z de Welch", statistic: z, p: pTwoSided(z), ci: ciDiff(ta, tb), ciLabel: "différence de moyennes (95 %)", params: `moyennes ${mean(ta).toFixed(3)} puis ${mean(tb).toFixed(3)}`,
      limits: "Suppose des matchs indépendants (vérifié par les modules Dépendances)." }));
  }
  return { tests, charts };
}

function chi2P(q: number, df: number) {
  // approximation normale de Wilson-Hilferty pour df grand, sinon exacte via ljungBox utilitaire
  if (df >= 200) { const z = (Math.cbrt(q / df) - (1 - 2 / (9 * df))) / Math.sqrt(2 / (9 * df)); return 1 - normCdf(z); }
  return exactChi2(q, df);
}
import { chi2Sf } from "../stats";
const exactChi2 = (q: number, df: number) => chi2Sf(q, df);
const pUp = (obs: number, nulls: number[]) => (1 + nulls.filter((x) => x >= obs).length) / (nulls.length + 1);
const permP1 = pUp;
function ciDiff(a: number[], b: number[]): [number, number] {
  const d = mean(a) - mean(b), se = Math.sqrt(variance(a) / a.length + variance(b) / b.length);
  return [d - 1.96 * se, d + 1.96 * se];
}
