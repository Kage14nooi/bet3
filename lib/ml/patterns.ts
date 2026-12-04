// Chasse aux schemas exploitables, avec garde-fous statistiques.
//
// Tester beaucoup d'hypotheses fait apparaitre des "decouvertes" par pur hasard
// (a 5 %, 1 test sur 20). On protege donc l'analyse :
//  1. DECOUVERTE sur les 60 % de matchs les plus anciens,
//  2. CONFIRMATION sur les 40 % recents (jamais utilises pour decouvrir),
//  3. correction de Bonferroni sur le nombre total d'hypotheses testees.
// Un schema n'est "confirme" que s'il est significatif en decouverte ET dans le
// meme sens en confirmation.
import type { PlayedMatch } from "./core";

export interface PatternFinding {
  family: string;
  label: string;
  n: number;
  observed: number; // % (binaire) ou buts (moyenne)
  expected: number;
  unit: "%" | "buts";
  z: number;
  pBonferroni: number;
  zDiscovery: number | null;
  zConfirm: number | null;
  roiPct: number | null; // rendement si on avait mise a chaque fois (binaire avec cotes)
  confirmed: boolean;
}

export interface PatternReport {
  tested: number;
  significantRaw: number; // |z| >= 1.96 sans correction
  confirmedCount: number;
  expectedFalsePositives: number; // ~ 5 % des hypotheses
  findings: PatternFinding[]; // les plus marquants (|z| decroissant)
}

interface PRow {
  m: PlayedMatch;
  res: 0 | 1 | 2;
  total: number;
  hour: number; // heure locale Madagascar (UTC+3)
  p: [number, number, number] | null; // proba marche normalisees
  odds: [number, number, number] | null;
  prevGoals: number | null; // buts moyens du round precedent
  prevFav: number | null; // taux de favoris gagnants du round precedent
}

type Pick =
  | { event: boolean; p: number; odds?: number }
  | null;

type Hyp =
  | { family: string; label: string; kind: "binary"; pick: (r: PRow) => Pick }
  | { family: string; label: string; kind: "mean"; pick: (r: PRow) => { value: number } | null };

const MIN_N = 30;

const mean = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

function erfc(x: number): number {
  // Abramowitz-Stegun 7.1.26
  const t = 1 / (1 + 0.3275911 * x);
  const y =
    t *
    (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) *
    Math.exp(-x * x);
  return y;
}
const pTwoSided = (z: number) => Math.min(1, erfc(Math.abs(z) / Math.SQRT2));

function fact(n: number): number {
  return n <= 1 ? 1 : n * fact(n - 1);
}
const poisson = (l: number, k: number) => (l ** k * Math.exp(-l)) / fact(k);

function buildRows(matches: PlayedMatch[]): PRow[] {
  const sorted = [...matches].sort((a, b) => a.t - b.t || a.home.localeCompare(b.home));
  const rows: PRow[] = sorted.map((m) => {
    const res = m.hg > m.ag ? 0 : m.hg === m.ag ? 1 : 2;
    let p: PRow["p"] = null;
    if (m.odds) {
      const q = m.odds.map((o) => 1 / o);
      const s = q[0] + q[1] + q[2];
      p = [q[0] / s, q[1] / s, q[2] / s];
    }
    return {
      m,
      res,
      total: m.hg + m.ag,
      hour: (new Date(m.t).getUTCHours() + 3) % 24,
      p,
      odds: m.odds,
      prevGoals: null,
      prevFav: null,
    } as PRow;
  });

  // Contexte du round precedent (buts moyens, favoris gagnants).
  const groups: PRow[][] = [];
  for (const r of rows) {
    const g = groups.at(-1);
    if (g && g[0].m.t === r.m.t) g.push(r);
    else groups.push([r]);
  }
  for (let i = 1; i < groups.length; i++) {
    const prev = groups[i - 1];
    const goals = mean(prev.map((r) => r.total));
    const withP = prev.filter((r) => r.p);
    const fav = withP.length
      ? mean(withP.map((r) => (r.res === r.p!.indexOf(Math.max(...r.p!)) ? 1 : 0)))
      : null;
    for (const r of groups[i]) {
      r.prevGoals = goals;
      r.prevFav = fav;
    }
  }
  return rows;
}

function quantile(values: number[], q: number): number {
  const s = [...values].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(q * s.length))];
}

function buildHypotheses(rows: PRow[]): Hyp[] {
  const hyps: Hyp[] = [];
  const NAMES = ["1", "X", "2"];

  // 1) Cotes : chaque resultat par tranche de cote
  const bands: [number, number][] = [[1, 1.5], [1.5, 2], [2, 3], [3, 5], [5, 100]];
  for (let k = 0; k < 3; k++)
    for (const [lo, hi] of bands)
      hyps.push({
        family: "Cotes",
        label: `${NAMES[k]} avec cote ${lo}–${hi === 100 ? "+" : hi}`,
        kind: "binary",
        pick: (r) =>
          r.p && r.odds && r.odds[k] >= lo && r.odds[k] < hi
            ? { event: r.res === k, p: r.p[k], odds: r.odds[k] }
            : null,
      });

  // 2) Equipes : gagne-t-elle plus/moins que ses cotes ? marque-t-on plus dans ses matchs ?
  const teams = [...new Set(rows.flatMap((r) => [r.m.home, r.m.away]))];
  for (const t of teams) {
    hyps.push({
      family: "Équipes",
      label: `${t} gagne`,
      kind: "binary",
      pick: (r) => {
        if (!r.p || !r.odds) return null;
        if (r.m.home === t) return { event: r.res === 0, p: r.p[0], odds: r.odds[0] };
        if (r.m.away === t) return { event: r.res === 2, p: r.p[2], odds: r.odds[2] };
        return null;
      },
    });
    hyps.push({
      family: "Équipes",
      label: `Buts dans les matchs de ${t}`,
      kind: "mean",
      pick: (r) => (r.m.home === t || r.m.away === t ? { value: r.total } : null),
    });
  }

  // 3) Numero de round dans la saison (tranches de 5)
  for (let start = 1; start <= 36; start += 5) {
    const end = start + 4;
    const inBin = (r: PRow) => r.m.round >= start && r.m.round <= end;
    const tag = `rounds ${start}–${Math.min(end, 38)}`;
    for (let k = 0; k < 3; k++)
      hyps.push({
        family: "Rounds",
        label: `${NAMES[k]} aux ${tag}`,
        kind: "binary",
        pick: (r) => (inBin(r) && r.p && r.odds ? { event: r.res === k, p: r.p[k], odds: r.odds[k] } : null),
      });
    hyps.push({
      family: "Rounds",
      label: `Buts aux ${tag}`,
      kind: "mean",
      pick: (r) => (inBin(r) ? { value: r.total } : null),
    });
  }

  // 4) Heure du coup d'envoi (heure de Madagascar)
  const hours = [...new Set(rows.map((r) => r.hour))].sort((a, b) => a - b);
  for (const h of hours) {
    for (let k = 0; k < 3; k++)
      hyps.push({
        family: "Heures",
        label: `${NAMES[k]} à ${h}h`,
        kind: "binary",
        pick: (r) => (r.hour === h && r.p && r.odds ? { event: r.res === k, p: r.p[k], odds: r.odds[k] } : null),
      });
    hyps.push({
      family: "Heures",
      label: `Buts à ${h}h`,
      kind: "mean",
      pick: (r) => (r.hour === h ? { value: r.total } : null),
    });
  }

  // 5) Series : apres un round tres / peu prolifique, ou avec peu / beaucoup de favoris gagnants
  const prevGoals = rows.map((r) => r.prevGoals).filter((v): v is number => v !== null);
  const prevFav = rows.map((r) => r.prevFav).filter((v): v is number => v !== null);
  if (prevGoals.length > MIN_N) {
    const lo = quantile(prevGoals, 1 / 3);
    const hi = quantile(prevGoals, 2 / 3);
    hyps.push({
      family: "Séries",
      label: "Buts après un round à peu de buts",
      kind: "mean",
      pick: (r) => (r.prevGoals !== null && r.prevGoals <= lo ? { value: r.total } : null),
    });
    hyps.push({
      family: "Séries",
      label: "Buts après un round riche en buts",
      kind: "mean",
      pick: (r) => (r.prevGoals !== null && r.prevGoals >= hi ? { value: r.total } : null),
    });
  }
  if (prevFav.length > MIN_N) {
    const lo = quantile(prevFav, 1 / 3);
    const hi = quantile(prevFav, 2 / 3);
    const fav = (r: PRow) => (r.p ? r.p.indexOf(Math.max(...r.p)) : -1);
    hyps.push({
      family: "Séries",
      label: "Favori gagne après un round où peu de favoris ont gagné",
      kind: "binary",
      pick: (r) =>
        r.prevFav !== null && r.prevFav <= lo && r.p && r.odds
          ? { event: r.res === fav(r), p: r.p[fav(r)], odds: r.odds[fav(r)] }
          : null,
    });
    hyps.push({
      family: "Séries",
      label: "Favori gagne après un round où beaucoup de favoris ont gagné",
      kind: "binary",
      pick: (r) =>
        r.prevFav !== null && r.prevFav >= hi && r.p && r.odds
          ? { event: r.res === fav(r), p: r.p[fav(r)], odds: r.odds[fav(r)] }
          : null,
    });
  }

  // 6) Scores et totaux : frequence reelle vs loi de Poisson (hors marche : sans cote)
  const lamH = mean(rows.map((r) => r.m.hg)) || 1.3;
  const lamA = mean(rows.map((r) => r.m.ag)) || 1.1;
  const grid: Record<string, number> = {};
  const totals = Array(7).fill(0);
  let z = 0;
  for (let h = 0; h <= 6; h++)
    for (let a = 0; a + h <= 6; a++) {
      const pr = poisson(lamH, h) * poisson(lamA, a);
      grid[`${h}-${a}`] = pr;
      totals[h + a] += pr;
      z += pr;
    }
  for (const k of Object.keys(grid)) grid[k] /= z;
  for (let i = 0; i <= 6; i++) totals[i] /= z;
  for (const s of ["0-0", "1-0", "0-1", "1-1", "2-0", "0-2", "2-1", "1-2", "2-2", "3-0", "0-3", "3-1", "1-3"])
    hyps.push({
      family: "Scores",
      label: `Score ${s} (vs Poisson)`,
      kind: "binary",
      pick: (r) => ({ event: `${r.m.hg}-${r.m.ag}` === s, p: grid[s] }),
    });
  hyps.push({
    family: "Scores",
    label: "0 but au total (vs Poisson)",
    kind: "binary",
    pick: (r) => ({ event: r.total === 0, p: totals[0] }),
  });
  hyps.push({
    family: "Scores",
    label: "5 buts ou plus (vs Poisson)",
    kind: "binary",
    pick: (r) => ({ event: r.total >= 5, p: totals[5] + totals[6] }),
  });

  return hyps;
}

interface Stat {
  n: number;
  observed: number;
  expected: number;
  z: number;
  roiPct: number | null;
}

function evaluate(h: Hyp, rows: PRow[], baseline: { mean: number; sd: number }): Stat | null {
  if (h.kind === "binary") {
    let n = 0, obs = 0, exp = 0, variance = 0, roi = 0, roiN = 0;
    for (const r of rows) {
      const k = h.pick(r);
      if (!k) continue;
      n++;
      if (k.event) obs++;
      exp += k.p;
      variance += k.p * (1 - k.p);
      if (k.odds) {
        roiN++;
        roi += k.event ? k.odds - 1 : -1;
      }
    }
    if (n === 0 || variance <= 0) return null;
    return {
      n,
      observed: (100 * obs) / n,
      expected: (100 * exp) / n,
      z: (obs - exp) / Math.sqrt(variance),
      roiPct: roiN === n ? (100 * roi) / n : null,
    };
  }
  const values: number[] = [];
  for (const r of rows) {
    const k = h.pick(r);
    if (k) values.push(k.value);
  }
  if (!values.length || baseline.sd <= 0) return null;
  const m = mean(values);
  return {
    n: values.length,
    observed: m,
    expected: baseline.mean,
    z: (m - baseline.mean) / (baseline.sd / Math.sqrt(values.length)),
    roiPct: null,
  };
}

export function scanPatterns(matches: PlayedMatch[]): PatternReport | null {
  const rows = buildRows(matches);
  if (rows.length < 100) return null;

  const hyps = buildHypotheses(rows);
  const cut = Math.floor(rows.length * 0.6);
  const discovery = rows.slice(0, cut);
  const confirm = rows.slice(cut);

  const base = (rs: PRow[]) => {
    const t = rs.map((r) => r.total);
    const m = mean(t);
    return { mean: m, sd: Math.sqrt(mean(t.map((v) => (v - m) ** 2))) };
  };
  const bAll = base(rows), bD = base(discovery), bC = base(confirm);

  const results: { h: Hyp; all: Stat; d: Stat | null; c: Stat | null }[] = [];
  for (const h of hyps) {
    const all = evaluate(h, rows, bAll);
    if (!all || all.n < MIN_N) continue;
    results.push({ h, all, d: evaluate(h, discovery, bD), c: evaluate(h, confirm, bC) });
  }

  const M = results.length;
  let significantRaw = 0;
  let confirmedCount = 0;
  const findings: PatternFinding[] = results.map(({ h, all, d, c }) => {
    const zd = d && d.n >= 10 ? d.z : null;
    const zc = c && c.n >= 10 ? c.z : null;
    const confirmed =
      zd !== null && zc !== null && Math.abs(zd) >= 1.96 && Math.sign(zd) === Math.sign(zc) && Math.abs(zc) >= 1.65;
    if (Math.abs(all.z) >= 1.96) significantRaw++;
    if (confirmed) confirmedCount++;
    return {
      family: h.family,
      label: h.label,
      n: all.n,
      observed: all.observed,
      expected: all.expected,
      unit: h.kind === "binary" ? "%" : "buts",
      z: all.z,
      pBonferroni: Math.min(1, pTwoSided(all.z) * M),
      zDiscovery: zd,
      zConfirm: zc,
      roiPct: all.roiPct,
      confirmed,
    };
  });

  findings.sort((a, b) => Number(b.confirmed) - Number(a.confirmed) || Math.abs(b.z) - Math.abs(a.z));

  return {
    tested: M,
    significantRaw,
    confirmedCount,
    expectedFalsePositives: Math.round(M * 0.05 * 10) / 10,
    findings: findings.slice(0, 15),
  };
}
