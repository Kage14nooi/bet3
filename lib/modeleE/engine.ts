// Modele E (etude docs/RAPPORT-ROBUSTESSE-GENERATEUR-E.md) utilise comme PREDICTEUR de scores.
// Principe : le resultat 1X2 vient des cotes sans marge ; la distribution des scores est EMPIRIQUE (scores reellement observes),
// choisie parmi les matchs passes comparables : meme resultat, meme niveau de favori, meme profil de buts attendus
// (total attendu et part du domicile, calcules avec les forces offensives/defensives de chaque equipe a domicile et a l'exterieur).
// LECTURE SEULE : un SELECT via lib/audit/data. Aucune ecriture.
import { loadRaw } from "@/lib/audit/data";
import { buildCtx, type Row } from "@/lib/audit/context";

const CAP = 6, ALPHA = 20, BW = 0.5;
const resOfCell = (c: number) => { const h = (c / 7) | 0, a = c % 7; return h > a ? 0 : h === a ? 1 : 2; };
const validOf = (y: number, c: number) => resOfCell(c) === y && ((c / 7) | 0) + (c % 7) <= CAP;

interface Fit {
  bh: number; ba: number; aH: Map<string, number>; dH: Map<string, number>; aA: Map<string, number>; dA: Map<string, number>;
  m1: number; m2: number; s1: number; s2: number; ref: { x: number; z: number; c: number }[][]; parent: Float64Array[]; fe1: number; fe2: number;
  n: number; teams: Set<string>;
}

/** Forces offensives et defensives distinctes a domicile et a l'exterieur (4 parametres par equipe), ajustees par Poisson multiplicatif. */
function fitStrengths(rs: Row[]) {
  const tn = [...new Set(rs.flatMap((r) => [r.h, r.a]))];
  const aH = new Map<string, number>(), dH = new Map<string, number>(), aA = new Map<string, number>(), dA = new Map<string, number>();
  tn.forEach((t) => { aH.set(t, 1); dH.set(t, 1); aA.set(t, 1); dA.set(t, 1); });
  let bh = rs.reduce((s, r) => s + r.hg, 0) / rs.length, ba = rs.reduce((s, r) => s + r.ag, 0) / rs.length;
  const byTeamHome = new Map<string, Row[]>(), byTeamAway = new Map<string, Row[]>();
  for (const r of rs) { (byTeamHome.get(r.h) ?? byTeamHome.set(r.h, []).get(r.h)!).push(r); (byTeamAway.get(r.a) ?? byTeamAway.set(r.a, []).get(r.a)!).push(r); }
  for (let it = 0; it < 50; it++) {
    for (const t of tn) {
      let n1 = 0, d1 = 0, n2 = 0, d2 = 0, n3 = 0, d3 = 0, n4 = 0, d4 = 0;
      for (const r of byTeamHome.get(t) ?? []) { n1 += r.hg; d1 += bh * dA.get(r.a)!; n2 += r.ag; d2 += ba * aA.get(r.a)!; }
      for (const r of byTeamAway.get(t) ?? []) { n3 += r.ag; d3 += ba * dH.get(r.h)!; n4 += r.hg; d4 += bh * aH.get(r.h)!; }
      if (d1 > 0) aH.set(t, n1 / d1); if (d2 > 0) dH.set(t, n2 / d2); if (d3 > 0) aA.set(t, n3 / d3); if (d4 > 0) dA.set(t, n4 / d4);
    }
  }
  return { aH, dH, aA, dA, bh, ba, teams: new Set(tn) };
}

const lambdas = (f: { bh: number; ba: number; aH: Map<string, number>; dH: Map<string, number>; aA: Map<string, number>; dA: Map<string, number> }, h: string, a: string): [number, number] => {
  const g = (m: Map<string, number>, k: string) => m.get(k) ?? 1;
  return [Math.max(0.15, f.bh * g(f.aH, h) * g(f.dA, a)), Math.max(0.15, f.ba * g(f.aA, a) * g(f.dH, h))];
};

export function fitModel(rows: Row[]): Fit {
  const st = fitStrengths(rows);
  const feat = (r: { h: string; a: string }) => { const [lh, la] = lambdas(st, r.h, r.a); return { tot: lh + la, shr: lh / (lh + la) }; };
  const fs = rows.map(feat);
  const m1 = fs.reduce((s, x) => s + x.tot, 0) / rows.length, m2 = fs.reduce((s, x) => s + x.shr, 0) / rows.length;
  const s1 = Math.sqrt(fs.reduce((s, x) => s + (x.tot - m1) ** 2, 0) / rows.length) || 1, s2 = Math.sqrt(fs.reduce((s, x) => s + (x.shr - m2) ** 2, 0) / rows.length) || 1;
  const d = rows.map((r) => Math.abs((r.p as number[])[0] - (r.p as number[])[2])).sort((a, b) => a - b);
  const fe1 = d[Math.floor(d.length / 3)], fe2 = d[Math.floor((2 * d.length) / 3)];
  const ref: Fit["ref"] = [[], [], []]; const pc = Array.from({ length: 9 }, () => new Float64Array(49));
  rows.forEach((r, i) => {
    const y = r.hg > r.ag ? 0 : r.hg === r.ag ? 1 : 2, c = r.hg * 7 + r.ag, dd = Math.abs((r.p as number[])[0] - (r.p as number[])[2]);
    ref[y].push({ x: (fs[i].tot - m1) / s1, z: (fs[i].shr - m2) / s2, c });
    pc[y * 3 + (dd < fe1 ? 0 : dd < fe2 ? 1 : 2)][c]++;
  });
  const parent = pc.map((arr, k) => { const y = Math.floor(k / 3); let nv = 0; for (let c = 0; c < 49; c++) if (validOf(y, c)) nv++; const s = arr.reduce((a, b) => a + b, 0) + 0.5 * nv; return Float64Array.from(arr, (v, c) => (validOf(y, c) ? (v + 0.5) / s : 0)); });
  return { ...st, m1, m2, s1, s2, ref, parent, fe1, fe2, n: rows.length };
}

export interface MatchPrediction {
  lamH: number; lamA: number; teamsKnown: boolean;
  p1x2: [number, number, number];
  /** probabilite de chaque score (index = buts domicile * 7 + buts exterieur) */
  scores: Float64Array;
  eTotal: number;
  over: Record<"1.5" | "2.5" | "3.5" | "4.5", number>;
  ge5: number;
  btts: number;
}
const MARKETS = (mix: Float64Array) => {
  const o = { 1.5: 0, 2.5: 0, 3.5: 0, 4.5: 0 } as Record<"1.5" | "2.5" | "3.5" | "4.5", number>; let ge5 = 0, btts = 0, et = 0;
  for (let c = 0; c < 49; c++) { const p = mix[c]; if (!p) continue; const h = (c / 7) | 0, a = c % 7, t = h + a; et += p * t; if (t > 1) o["1.5"] += p; if (t > 2) o["2.5"] += p; if (t > 3) o["3.5"] += p; if (t > 4) o["4.5"] += p; if (t >= 5) ge5 += p; if (h > 0 && a > 0) btts += p; }
  return { o, ge5, btts, et };
};

/** Distribution de scores d'un match : melange des 3 resultats ponderes par les probabilites 1X2 sans marge. */
export function predictMatch(f: Fit, home: string, away: string, p1x2: [number, number, number], useTeams = true): MatchPrediction {
  const [lh, la] = useTeams ? lambdas(f, home, away) : [f.bh, f.ba];
  const x = (lh + la - f.m1) / f.s1, z = (lh / (lh + la) - f.m2) / f.s2;
  const dd = Math.abs(p1x2[0] - p1x2[2]), fav = dd < f.fe1 ? 0 : dd < f.fe2 ? 1 : 2;
  const mix = new Float64Array(49);
  for (let y = 0; y < 3; y++) {
    const par = f.parent[y * 3 + fav]; const w = new Float64Array(49); let sw = 0;
    if (useTeams) for (const q of f.ref[y]) { const d = ((x - q.x) ** 2 + (z - q.z) ** 2) / (BW * BW); if (d < 18) { const wt = Math.exp(-0.5 * d); w[q.c] += wt; sw += wt; } }
    for (let c = 0; c < 49; c++) mix[c] += p1x2[y] * ((w[c] + ALPHA * par[c]) / (sw + ALPHA));
  }
  const m = MARKETS(mix);
  return { lamH: lh, lamA: la, teamsKnown: f.teams.has(home) && f.teams.has(away), p1x2, scores: mix, eTotal: m.et, over: m.o, ge5: m.ge5, btts: m.btts };
}

export const fairFromOdds = (o: [number, number, number]): [number, number, number] => { const q = o.map((v) => 1 / v); const s = q[0] + q[1] + q[2]; return [q[0] / s, q[1] / s, q[2] / s]; };

// ---------------- controle hors echantillon (ajuste sur 80 % anciens, lu sur 20 % recents) ----------------
export interface EvalRow { market: string; n: number; baseRate: number; llBase: number; llA: number; llE: number; gainVsA: number; gainLo: number; gainHi: number; gainVsBase: number }
const EVENTS: [string, (h: number, a: number) => boolean, (m: MatchPrediction) => number][] = [
  ["Plus de 1,5 buts", (h, a) => h + a > 1, (m) => m.over["1.5"]], ["Plus de 2,5 buts", (h, a) => h + a > 2, (m) => m.over["2.5"]],
  ["Plus de 3,5 buts", (h, a) => h + a > 3, (m) => m.over["3.5"]], ["Plus de 4,5 buts (5 et +)", (h, a) => h + a > 4, (m) => m.over["4.5"]],
  ["Les deux équipes marquent", (h, a) => h > 0 && a > 0, (m) => m.btts],
];
export function evaluateOutOfSample(rows: Row[]): { rows: EvalRow[]; nFit: number; nEval: number } {
  const cut = Math.floor(rows.length * 0.8), train = rows.slice(0, cut), test = rows.slice(cut);
  const f = fitModel(train); const eps = 1e-6; const clip = (p: number) => Math.min(1 - eps, Math.max(eps, p));
  const preds = test.map((r) => ({ r, e: predictMatch(f, r.h, r.a, r.p as [number, number, number], true), a: predictMatch(f, r.h, r.a, r.p as [number, number, number], false) }));
  const out: EvalRow[] = EVENTS.map(([name, ev, get]) => {
    const base = train.filter((r) => ev(r.hg, r.ag)).length / train.length; let sE = 0, sA = 0, sB = 0; const diffs: number[] = [];
    for (const { r, e, a } of preds) { const y = ev(r.hg, r.ag) ? 1 : 0, pe = clip(get(e)), pa = clip(get(a)), pb = clip(base); const le = -(y ? Math.log(pe) : Math.log(1 - pe)), la = -(y ? Math.log(pa) : Math.log(1 - pa)), lb = -(y ? Math.log(pb) : Math.log(1 - pb)); sE += le; sA += la; sB += lb; diffs.push(la - le); }
    const n = preds.length, md = diffs.reduce((s, x) => s + x, 0) / n, se = Math.sqrt(diffs.reduce((s, x) => s + (x - md) ** 2, 0) / (n - 1) / n);
    return { market: name, n, baseRate: base, llBase: sB / n, llA: sA / n, llE: sE / n, gainVsA: md, gainLo: md - 1.96 * se, gainHi: md + 1.96 * se, gainVsBase: (sB - sE) / n };
  });
  return { rows: out, nFit: train.length, nEval: test.length };
}

// ---------------- cache 1 h ----------------
let cache: { at: number; fit: Fit; evalRes: ReturnType<typeof evaluateOutOfSample>; nRows: number } | null = null;
export async function getModel(refresh = false) {
  if (!refresh && cache && Date.now() - cache.at < 3_600_000) return cache;
  const { matches, seasons } = await loadRaw();
  const ctx = buildCtx(matches, seasons, 0, 7);
  const rows = ctx.rows.filter((r) => r.p);
  cache = { at: Date.now(), fit: fitModel(rows), evalRes: evaluateOutOfSample(rows), nRows: rows.length };
  return cache;
}
