// Contexte commun des modules : matchs joues, probabilites sans marge, residus, historique des equipes (sans fuite du futur).
import type { RawMatch, RawSeason } from "./data";
import type { AuditTest, Check, ChartSeries, Classification, ModuleKey, Reliability } from "./types";
import { makeRng } from "./stats";

export type Res = "W" | "D" | "L";
export interface Row {
  idx: number;
  s: string;
  r: number;
  t: number;
  h: string;
  a: string;
  hg: number;
  ag: number;
  tot: number;
  /** probabilites 1X2 sans marge (methode proportionnelle), null si pas de cotes */
  p: [number, number, number] | null;
  o: [number, number, number] | null;
  o4: number | null;
  /** 0 = exploration (60 %), 1 = validation (20 %), 2 = confirmation (20 %) : decoupage chronologique */
  seg: 0 | 1 | 2;
  /** residus standardises (y - p) / sqrt(p (1 - p)) : domicile, nul, exterieur */
  z: [number, number, number] | null;
  /** resultat precedent / total precedent de chaque equipe (calcule uniquement avec le passe) */
  prevH: Res | null;
  prevA: Res | null;
  prevTotH: number | null;
  prevTotA: number | null;
}
export interface SeasonInfo { id: string; status: string; expectedRounds: number | null; rounds: number; matches: number; played: number; first: number }
export interface Ctx {
  rows: Row[];
  raw: RawMatch[];
  seasons: SeasonInfo[];
  perms: number;
  seed: number;
  rng: () => number;
  muTot: number;
  sdTot: number;
  label: string;
}

export const fairProbs = (o: [number, number, number]): [number, number, number] => {
  const q = o.map((x) => 1 / x);
  const s = q[0] + q[1] + q[2];
  return [q[0] / s, q[1] / s, q[2] / s];
};
export const resOf = (gf: number, ga: number): Res => (gf > ga ? "W" : gf === ga ? "D" : "L");

export function buildCtx(raw: RawMatch[], rawSeasons: RawSeason[], perms: number, seed: number): Ctx {
  const played = raw.filter((m) => m.hg !== null && m.ag !== null);
  const n = played.length;
  const hist = new Map<string, { res: Res; tot: number }>();
  const rows: Row[] = played.map((m, i) => {
    const hg = m.hg as number, ag = m.ag as number;
    const valid = m.o && m.o.every((x) => x > 1);
    const p = valid ? fairProbs(m.o as [number, number, number]) : null;
    const y = [hg > ag ? 1 : 0, hg === ag ? 1 : 0, hg < ag ? 1 : 0];
    const z = p ? (p.map((pp, k) => (y[k] - pp) / Math.sqrt(pp * (1 - pp))) as [number, number, number]) : null;
    const ph = hist.get(m.h), pa = hist.get(m.a);
    const row: Row = {
      idx: i, s: m.s, r: m.r, t: m.t, h: m.h, a: m.a, hg, ag, tot: hg + ag, p, o: valid ? m.o : null, o4: m.o4,
      seg: i < n * 0.6 ? 0 : i < n * 0.8 ? 1 : 2, z,
      prevH: ph?.res ?? null, prevA: pa?.res ?? null, prevTotH: ph?.tot ?? null, prevTotA: pa?.tot ?? null,
    };
    hist.set(m.h, { res: resOf(hg, ag), tot: hg + ag });
    hist.set(m.a, { res: resOf(ag, hg), tot: hg + ag });
    return row;
  });
  const tots = rows.map((r) => r.tot);
  const muTot = tots.reduce((s, x) => s + x, 0) / (tots.length || 1);
  const sdTot = Math.sqrt(tots.reduce((s, x) => s + (x - muTot) ** 2, 0) / Math.max(1, tots.length - 1)) || 1;
  const seasons: SeasonInfo[] = rawSeasons.map((se) => {
    const all = raw.filter((m) => m.s === se.id);
    const pl = all.filter((m) => m.hg !== null);
    return {
      id: se.id, status: se.status, expectedRounds: se.expectedRounds, rounds: new Set(all.map((m) => m.r)).size,
      matches: all.length, played: pl.length, first: all.length ? Math.min(...all.map((m) => m.t)) : 0,
    };
  }).sort((a, b) => a.first - b.first);
  return { rows, raw, seasons, perms, seed, rng: makeRng(seed), muTot, sdTot, label: "toute la période" };
}

/** Sous-contexte sur un sous-ensemble de matchs (meme historique, memes segments). */
export function subCtx(ctx: Ctx, rows: Row[], label: string, perms: number, seedOffset: number): Ctx {
  return { ...ctx, rows, label, perms, rng: makeRng(ctx.seed + seedOffset) };
}

export interface Round { s: string; r: number; t: number; rows: Row[] }
export function groupRounds(rows: Row[]): Round[] {
  const out: Round[] = [];
  const map = new Map<string, Round>();
  for (const row of rows) {
    const k = row.s + "#" + row.r;
    let g = map.get(k);
    if (!g) { g = { s: row.s, r: row.r, t: row.t, rows: [] }; map.set(k, g); out.push(g); }
    g.rows.push(row);
  }
  return out;
}
export const periodOf = (rows: Row[]) =>
  rows.length ? `${new Date(rows[0].t).toISOString().slice(0, 10)} → ${new Date(rows[rows.length - 1].t).toISOString().slice(0, 10)}` : "—";

export interface ModuleOut { tests: AuditTest[]; charts: ChartSeries[]; checks?: Check[] }

/** Fabrique un test avec les valeurs par defaut ; la correction et la conclusion sont ajoutees ensuite (report.ts). */
export function mkTest(o: {
  id: string; module: ModuleKey; family?: string; title: string; hypothesis: string; ctx: Ctx; n: number;
  statLabel: string; statistic: number; p: number | null; ci?: [number, number] | null; ciLabel?: string;
  params: string; limits: string; reliability?: Reliability; permutationBased?: boolean; period?: string;
  onDetect?: Classification; defaultClass?: Classification; structural?: string;
}): AuditTest {
  const rel: Reliability = o.reliability ?? (o.n >= 3000 ? "élevée" : o.n >= 300 ? "moyenne" : "faible");
  return {
    id: o.id, module: o.module, family: o.family ?? o.module, title: o.title, hypothesis: o.hypothesis,
    period: o.period ?? o.ctx.label + " · " + periodOf(o.ctx.rows), n: o.n, statLabel: o.statLabel, statistic: o.statistic,
    p: o.p, pHolm: null, pBH: null, ci: o.ci ?? null, ciLabel: o.ciLabel, conclusion: "", reliability: rel,
    classification: "aucune", onDetect: o.onDetect, defaultClass: o.defaultClass, structural: o.structural, params: o.params + (o.permutationBased ? ` · ${o.ctx.perms} permutations` : ""), limits: o.limits,
  };
}
