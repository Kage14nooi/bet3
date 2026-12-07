// Etude "paris a grosse cote" (>= 4) (tourne dans GitHub Actions) : calibration par tranche de cote (biais favori/outsider, cotes plafonnees a 100)
// puis combinaisons de signaux (1 a 3) pour chaque pari a grosse cote, avec decouverte/validation/final et tirages "hasard pur".
// decouverte (60 %) -> validation (20 %) -> test final (20 %), plus des tirages "hasard pur" (resultats melanges) pour
// savoir combien de strategies gagnantes apparaissent par simple chance.
//   npx tsx scripts/study-combo.ts   (STUDY_SYNTH=1 pour tester sans reseau)
import { neon } from "@neondatabase/serverless";

interface M { s: string; r: number; t: number; h: string; a: string; o: [number, number, number] | null; hg: number; ag: number; mk: Record<string, Record<string, number>> | null; tot: number }
function synth(): M[] {
  const out: M[] = []; let t = Date.UTC(2026, 0, 1); const teams = Array.from({ length: 20 }, (_, i) => "T" + i);
  for (let se = 0; se < 8; se++) for (let r = 1; r <= 38; r++) { t += 120000; for (let k = 0; k < 10; k++) { const hg = Math.floor(Math.random() * 4), ag = Math.floor(Math.random() * 3);
    out.push({ s: "S" + se, r, t, h: teams[(k + r) % 20], a: teams[(k + r + 7) % 20], o: [1.6 + Math.random() * 2, 3.3, 2 + Math.random() * 3], hg, ag, tot: 0,
      mk: { "+/-": { "< 1.5": 5.7, "> 1.5": 1.13, "< 2.5": 2.5, "> 2.5": 1.5, "< 3.5": 1.49, "> 3.5": 2.57 }, "G/NG": { Non: 1.96, Oui: 1.82 } } }); } }
  return out;
}
async function load(): Promise<M[]> {
  if (process.env.STUDY_SYNTH) return synth();
  const sql = neon(process.env.DATABASE_URL!);
  const rows = await sql`SELECT season_id s, round_number r, round_starts_at t, home_team h, away_team a, opening_odds_home o1, opening_odds_draw ox, opening_odds_away o2,
    home_goals hg, away_goals ag, markets m FROM vfl_matches WHERE home_goals IS NOT NULL AND away_goals IS NOT NULL ORDER BY round_starts_at, home_team, away_team`;
  return rows.map((x) => ({ s: String(x.s), r: Number(x.r), t: new Date(x.t as string).getTime(), h: String(x.h), a: String(x.a), o: x.o1 && x.ox && x.o2 ? [Number(x.o1), Number(x.ox), Number(x.o2)] : null, hg: Number(x.hg), ag: Number(x.ag), mk: (x.m as M["mk"]) ?? null, tot: 0 }));
}

const erf = (x: number) => { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); };
const pOne = (z: number) => 0.5 * (1 - erf(z / Math.SQRT2));
function zBonf(m: number) { let lo = 0, hi = 10; for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (pOne(mid) > 0.05 / Math.max(1, m)) lo = mid; else hi = mid; } return hi; }
const pc = (x: number, d = 1) => Number((x * 100).toFixed(d));

// ---- contexte pre-match (aucune fuite : uniquement ce qui est connu avant le coup d'envoi) ----
interface Ctx { p1: number; pX: number; p2: number; pfav: number; ovr: number; ou15: number; ou25: number; ou35: number; btts: number; hl5: number; al5: number; prevTot: number; round: number; hour: number;
  rh: number; ra: number; ppgH: number; ppgA: number; hW: boolean; hL: boolean; aW: boolean; aL: boolean; hLT: number; aLT: number; gdH: number; gdA: number }
const SIGNALS: { name: string; f: (c: Ctx) => boolean }[] = [
  { name: "dom>=50%", f: (c) => c.p1 >= 0.5 }, { name: "dom>=60%", f: (c) => c.p1 >= 0.6 }, { name: "dom>=70%", f: (c) => c.p1 >= 0.7 },
  { name: "ext>=40%", f: (c) => c.p2 >= 0.4 }, { name: "ext>=50%", f: (c) => c.p2 >= 0.5 },
  { name: "nul>=28%", f: (c) => c.pX >= 0.28 }, { name: "nul<=22%", f: (c) => c.pX <= 0.22 },
  { name: "favori<45%", f: (c) => c.pfav < 0.45 }, { name: "favori>=60%", f: (c) => c.pfav >= 0.6 }, { name: "favori>=70%", f: (c) => c.pfav >= 0.7 },
  { name: "ecart1-2<10pts", f: (c) => Math.abs(c.p1 - c.p2) < 0.1 }, { name: "ecart1-2>40pts", f: (c) => Math.abs(c.p1 - c.p2) > 0.4 },
  { name: "+1,5>=85%", f: (c) => c.ou15 >= 0.85 }, { name: "+1,5>=90%", f: (c) => c.ou15 >= 0.9 }, { name: "+1,5<80%", f: (c) => c.ou15 < 0.8 },
  { name: "+2,5>=60%", f: (c) => c.ou25 >= 0.6 }, { name: "+2,5<45%", f: (c) => c.ou25 < 0.45 },
  { name: "+3,5>=35%", f: (c) => c.ou35 >= 0.35 }, { name: "+3,5<20%", f: (c) => c.ou35 < 0.2 },
  { name: "BTTS>=55%", f: (c) => c.btts >= 0.55 }, { name: "BTTS<45%", f: (c) => c.btts < 0.45 },
  { name: "marge1X2>=6,5%", f: (c) => c.ovr >= 1.065 }, { name: "marge1X2<=5,5%", f: (c) => c.ovr <= 1.055 },
  { name: "buts dom 5 derniers>=3,5", f: (c) => c.hl5 >= 3.5 }, { name: "buts dom 5 derniers<=2,3", f: (c) => c.hl5 <= 2.3 },
  { name: "buts ext 5 derniers>=3,5", f: (c) => c.al5 >= 3.5 }, { name: "buts ext 5 derniers<=2,3", f: (c) => c.al5 <= 2.3 },
  { name: "round precedent>=3,2 buts", f: (c) => c.prevTot >= 3.2 }, { name: "round precedent<=2,7 buts", f: (c) => c.prevTot <= 2.7 },
  { name: "round<=8", f: (c) => c.round <= 8 }, { name: "round 9-29", f: (c) => c.round >= 9 && c.round <= 29 }, { name: "round>=30", f: (c) => c.round >= 30 },
  { name: "rang dom<=5", f: (c) => c.rh <= 5 }, { name: "rang dom>=16", f: (c) => c.rh >= 16 }, { name: "rang ext<=5", f: (c) => c.ra <= 5 }, { name: "rang ext>=16", f: (c) => c.ra >= 16 },
  { name: "dom fort (pts/match>=1,8)", f: (c) => c.ppgH >= 1.8 }, { name: "dom faible (<=1,1)", f: (c) => c.ppgH <= 1.1 },
  { name: "ext fort (>=1,8)", f: (c) => c.ppgA >= 1.8 }, { name: "ext faible (<=1,1)", f: (c) => c.ppgA <= 1.1 },
  { name: "dom a gagne avant", f: (c) => c.hW }, { name: "dom a perdu avant", f: (c) => c.hL }, { name: "ext a gagne avant", f: (c) => c.aW }, { name: "ext a perdu avant", f: (c) => c.aL },
  { name: "dernier match dom>2,5 buts", f: (c) => c.hLT > 2.5 }, { name: "dernier match ext>2,5 buts", f: (c) => c.aLT > 2.5 },
  { name: "heure paire", f: (c) => c.hour % 2 === 0 }, { name: "round pair", f: (c) => c.round % 2 === 0 },
  { name: "dom diff buts>0,5/match", f: (c) => c.gdH > 0.5 }, { name: "ext diff buts>0,5/match", f: (c) => c.gdA > 0.5 },
];
let BETS: string[] = [];


interface Sel { id: string; o: number; hit: boolean; fam: string }
function sels(m: M): Sel[] {
  const out: Sel[] = []; const tot = m.tot; const mk = m.mk ?? {}; const ok = (o: number) => Number.isFinite(o) && o > 1.0 && o <= 100;
  if (m.o) { if (ok(m.o[0])) out.push({ id: "1X2|1", o: m.o[0], hit: m.hg > m.ag, fam: "1X2" }); if (ok(m.o[1])) out.push({ id: "1X2|X", o: m.o[1], hit: m.hg === m.ag, fam: "1X2" }); if (ok(m.o[2])) out.push({ id: "1X2|2", o: m.o[2], hit: m.hg < m.ag, fam: "1X2" }); }
  for (const [k, o] of Object.entries(mk["Total de buts"] ?? {})) { const v = Number(k); if (ok(o)) out.push({ id: "TOT|" + k, o, hit: v >= 6 ? tot >= 6 : tot === v, fam: "TOT" }); }
  for (const [k, o] of Object.entries(mk["G/NG"] ?? {})) { const y = /oui/i.test(k); if (ok(o)) out.push({ id: "GNG|" + (y ? "Oui" : "Non"), o, hit: y ? m.hg > 0 && m.ag > 0 : !(m.hg > 0 && m.ag > 0), fam: "GNG" }); }
  for (const [k, o] of Object.entries(mk["+/-"] ?? {})) { const q = k.match(/([<>])\s*(\d+(?:\.\d+)?)/); if (!q || !ok(o)) continue; const Lh = Number(q[2]), ov = q[1] === ">"; out.push({ id: "OU" + Lh + "|" + (ov ? "Plus" : "Moins"), o, hit: ov ? tot > Lh : tot < Lh, fam: "OU" }); }
  for (const [k, o] of Object.entries(mk["Multi-Buts"] ?? {})) { if (!ok(o)) continue; const sup = k.match(/sup[ée]rieur [àa] (\d+)/i); let hit: boolean; let id: string; if (sup) { hit = tot > Number(sup[1]); id = "MULTI|>" + sup[1]; } else { const nums = (k.match(/\d+/g) ?? []).map(Number); if (!nums.length) continue; hit = nums.includes(tot); id = "MULTI|" + Math.min(...nums) + "-" + Math.max(...nums); } out.push({ id, o, hit, fam: "MULTI" }); }
  for (const [k, o] of Object.entries(mk["Score exact"] ?? {})) { const q = k.match(/^(\d+)-(\d+)$/); if (q && ok(o)) out.push({ id: "SCORE|" + k, o, hit: Number(q[1]) === m.hg && Number(q[2]) === m.ag, fam: "SCORE" }); }
  return out;
}

async function main() {
  const t0 = Date.now(); const all = await load();
  const D = all.filter((m) => m.o && m.mk); D.forEach((m) => (m.tot = m.hg + m.ag)); const n = D.length;
  const c1 = Math.floor(n * 0.6), c2 = Math.floor(n * 0.8); const spOf = (i: number) => (i < c1 ? 0 : i < c2 ? 1 : 2);
  const idxOf = new Map<M, number>(); D.forEach((m, i) => idxOf.set(m, i));
  const ok = (o: number | undefined) => typeof o === "number" && Number.isFinite(o) && o > 1.0 && o < 99.9;

  // ---- contexte + signaux + paris ----
  const gAvg = D.reduce((s, m) => s + m.tot, 0) / n;
  const ctxs: Ctx[] = new Array(n); const cum = new Map<string, { pts: number; n: number }>();
  const bySeason = new Map<string, M[]>(); for (const m of D) (bySeason.get(m.s) ?? bySeason.set(m.s, []).get(m.s)!).push(m);
  const s4 = (a: number[], p: number) => (a.reduce((x, y) => x + y, 0) + p * 4) / (a.length + 4);
  for (const [, ms] of bySeason) {
    interface TS { tot: number[]; pts: number; gd: number; played: number; last: "W" | "D" | "L" | null; lastTot: number }
    const st = new Map<string, TS>(); const get = (t: string) => st.get(t) ?? st.set(t, { tot: [], pts: 0, gd: 0, played: 0, last: null, lastTot: 0 }).get(t)!;
    const rounds = new Map<number, M[]>(); for (const m of ms) (rounds.get(m.r) ?? rounds.set(m.r, []).get(m.r)!).push(m);
    let prevTot = gAvg;
    for (const r of [...rounds.keys()].sort((a, b) => a - b)) {
      const rm = rounds.get(r)!; const rank = [...st.entries()].sort((a, b) => b[1].pts - a[1].pts || b[1].gd - a[1].gd).map(([t]) => t);
      const ppg = (t: string) => { const c = cum.get(t); return ((c?.pts ?? 0) + 1.4 * 20) / ((c?.n ?? 0) + 20); };
      for (const m of rm) {
        const hs = get(m.h), as = get(m.a); const q = m.o!.map((o) => 1 / o); const ov = q[0] + q[1] + q[2];
        const mk = m.mk!; const ou = (L: number) => { const a = mk["+/-"]?.[`> ${L}`], b = mk["+/-"]?.[`< ${L}`]; return ok(a) && ok(b) ? (1 / a) / (1 / a + 1 / b) : NaN; };
        const g = mk["G/NG"]; const okr = rank.length >= 10 && hs.played >= 4;
        ctxs[idxOf.get(m)!] = { p1: q[0] / ov, pX: q[1] / ov, p2: q[2] / ov, pfav: Math.max(q[0], q[2]) / ov, ovr: ov, ou15: ou(1.5), ou25: ou(2.5), ou35: ou(3.5),
          btts: ok(g?.Oui) && ok(g?.Non) ? (1 / g.Oui) / (1 / g.Oui + 1 / g.Non) : NaN, hl5: s4(hs.tot.slice(-5), gAvg), al5: s4(as.tot.slice(-5), gAvg), prevTot, round: m.r, hour: new Date(m.t).getUTCHours(),
          rh: okr ? rank.indexOf(m.h) + 1 : 10, ra: okr ? rank.indexOf(m.a) + 1 : 10, ppgH: ppg(m.h), ppgA: ppg(m.a), hW: hs.last === "W", hL: hs.last === "L", aW: as.last === "W", aL: as.last === "L",
          hLT: hs.lastTot, aLT: as.lastTot, gdH: hs.gd / Math.max(1, hs.played), gdA: as.gd / Math.max(1, as.played) };
      }
      for (const m of rm) {
        const hs = get(m.h), as = get(m.a); const hp = m.hg > m.ag ? 3 : m.hg === m.ag ? 1 : 0, ap = m.hg < m.ag ? 3 : m.hg === m.ag ? 1 : 0;
        hs.tot.push(m.tot); as.tot.push(m.tot); hs.pts += hp; as.pts += ap; hs.gd += m.hg - m.ag; as.gd += m.ag - m.hg; hs.played++; as.played++;
        hs.last = hp === 3 ? "W" : hp === 1 ? "D" : "L"; as.last = ap === 3 ? "W" : ap === 1 ? "D" : "L"; hs.lastTot = m.tot; as.lastTot = m.tot;
        for (const [t, p] of [[m.h, hp], [m.a, ap]] as const) { const c = cum.get(t) ?? { pts: 0, n: 0 }; c.pts += p; c.n++; cum.set(t, c); }
      }
      prevTot = rm.reduce((s, x) => s + x.tot, 0) / rm.length;
    }
  }

  // ---- paris a grosse cote (>= 4) : un "type de pari" par selection, valable les matchs ou sa cote est >= 4 (jusqu'au plafond 100) ----
  const MINO = 4; const entries: { i: number; id: string; o: number; h: boolean; fam: string }[] = [];
  D.forEach((m, i) => { for (const s of sels(m)) if (s.o >= MINO) entries.push({ i, id: s.id, o: s.o, h: s.hit, fam: s.fam }); });
  const cnt = new Map<string, { n: number; h: number }>(); for (const e of entries) { const c = cnt.get(e.id) ?? { n: 0, h: 0 }; c.n++; c.h += e.h ? 1 : 0; cnt.set(e.id, c); }
  BETS = [...cnt.entries()].filter(([, c]) => c.n >= 300 && c.h >= 25).map(([id]) => id).sort();
  const lsMap = new Map<string, number>(); BETS.forEach((id, k) => lsMap.set(id, k));
  const B = BETS.length; const hit: Uint8Array[] = BETS.map(() => new Uint8Array(n)); const odd: Float32Array[] = BETS.map(() => new Float32Array(n));
  for (const e of entries) { const k = lsMap.get(e.id); if (k === undefined) continue; odd[k][e.i] = e.o; hit[k][e.i] = e.h ? 1 : 0; }

  // ---- A) calibration par famille et tranche de cote (tous les paris a cote >= 4, sans signal) ----
  const BANDS: [number, number][] = [[4, 6], [6, 10], [10, 20], [20, 50], [50, 100.01]];
  const calib = new Map<string, { n: number; h: number; sp: number; sp2: number; imp: number }[]>();
  for (const e of entries) { const bi = BANDS.findIndex(([lo, hi]) => e.o >= lo && e.o < hi); if (bi < 0) continue; const key = e.fam + "|" + BANDS[bi][0] + "-" + Math.floor(BANDS[bi][1]);
    let arr = calib.get(key); if (!arr) { arr = [0, 1, 2].map(() => ({ n: 0, h: 0, sp: 0, sp2: 0, imp: 0 })); calib.set(key, arr); } const c = arr[spOf(e.i)]; const p = e.h ? e.o - 1 : -1; c.n++; c.h += e.h ? 1 : 0; c.sp += p; c.sp2 += p * p; c.imp += 1 / e.o; }
  const calibRows = [...calib.entries()].sort().map(([k, arr]) => { const all = arr.reduce((s, x) => ({ n: s.n + x.n, h: s.h + x.h, sp: s.sp + x.sp, sp2: s.sp2 + x.sp2, imp: s.imp + x.imp }), { n: 0, h: 0, sp: 0, sp2: 0, imp: 0 });
    const mu = all.sp / all.n, se = Math.sqrt(Math.max(0, all.sp2 / all.n - mu * mu) / all.n);
    return { famille_tranche: k, paris: all.n, reussiteObservee: pc(all.h / all.n, 2), reussiteImpliqueParCotes: pc(all.imp / all.n, 2), roi: pc(mu, 1), ic95: [pc(mu - 1.96 * se, 1), pc(mu + 1.96 * se, 1)],
      roiParPeriode: arr.map((x) => (x.n ? pc(x.sp / x.n, 1) : null)) }; });

  // ---- masques binaires des signaux ----
  const W = Math.ceil(n / 32); const NS = SIGNALS.length;
  const masks = SIGNALS.map((s) => { const w = new Uint32Array(W); for (let i = 0; i < n; i++) if (s.f(ctxs[i])) w[i >> 5] |= 1 << (i & 31); return w; });
  const ones = new Uint32Array(W).fill(0xffffffff); if (n & 31) ones[W - 1] = (1 << (n & 31)) - 1;
  const combos: number[][] = [[]]; // [] = aucun filtre (reference)
  for (let a = 0; a < NS; a++) { combos.push([a]); for (let b = a + 1; b < NS; b++) { combos.push([a, b]); for (let c = b + 1; c < NS; c++) combos.push([a, b, c]); } }
  const tmp = new Uint32Array(W); const popDisc = (w: Uint32Array) => { let k = 0; for (let i = 0; i < n && i < c1; i++) if (w[i >> 5] & (1 << (i & 31))) k++; return k; };
  const andInto = (cb: number[]) => { const A = cb.length ? masks[cb[0]] : ones, Bm = cb.length > 1 ? masks[cb[1]] : ones, C = cb.length > 2 ? masks[cb[2]] : ones; for (let w = 0; w < W; w++) tmp[w] = A[w] & Bm[w] & C[w]; };
  const kept: number[][] = []; for (const cb of combos) { andInto(cb); if (cb.length === 0 || popDisc(tmp) >= 150) kept.push(cb); }
  const K = kept.length; const STR = 12; // par (combinaison, pari) : 3 phases x (n, gagnes, somme gains, somme gains^2)

  const run = (H: Uint8Array[], O: Float32Array[]): Float64Array => {
    const R = new Float64Array(K * B * STR);
    for (let ci = 0; ci < K; ci++) {
      andInto(kept[ci]); const base = ci * B * STR;
      for (let w = 0; w < W; w++) { let x = tmp[w]; while (x) { const lsb = x & -x; const i = (w << 5) + (31 - Math.clz32(lsb)); x ^= lsb; const sp = spOf(i);
        for (let b = 0; b < B; b++) { const o = O[b][i]; if (!o) continue; const h = H[b][i]; const p = h ? o - 1 : -1; const k = base + b * STR + sp * 4; R[k]++; R[k + 1] += h; R[k + 2] += p; R[k + 3] += p * p; } } }
    }
    return R;
  };
  const cell = (R: Float64Array, ci: number, b: number, sp: number) => { const k = (ci * B + b) * STR + sp * 4; return { n: R[k], h: R[k + 1], sp: R[k + 2], sp2: R[k + 3] }; };
  const roiOf = (a: { n: number; sp: number }) => (a.n ? a.sp / a.n : 0);
  const tOf = (a: { n: number; sp: number; sp2: number }) => { if (a.n < 2) return 0; const mu = a.sp / a.n, v = a.sp2 / a.n - mu * mu; return v > 0 ? mu / Math.sqrt(v / a.n) : 0; };
  const sumA = (...xs: { n: number; h: number; sp: number; sp2: number }[]) => xs.reduce((s, x) => ({ n: s.n + x.n, h: s.h + x.h, sp: s.sp + x.sp, sp2: s.sp2 + x.sp2 }), { n: 0, h: 0, sp: 0, sp2: 0 });

  const funnel = (R: Float64Array) => {
    let tested = 0, s1 = 0; const s2: number[][] = [];
    for (let ci = 0; ci < K; ci++) for (let b = 0; b < B; b++) { const d = cell(R, ci, b, 0); if (d.n < 100 || d.h < 10) continue; tested++;
      if (tOf(d) < 2.5) continue; s1++; const v = cell(R, ci, b, 1); if (v.n >= 50 && v.h >= 3 && roiOf(v) > 0) s2.push([ci, b]); }
    const m2 = s2.length; const zB = zBonf(m2); let finalPos = 0, finalT165 = 0, finalBonf = 0; const surv: { ci: number; b: number; tf: number }[] = [];
    for (const [ci, b] of s2) { const f = cell(R, ci, b, 2); if (f.n >= 50 && f.h >= 3 && roiOf(f) > 0) { finalPos++; const t = tOf(f); if (t >= 1.65) finalT165++; if (t >= zB) finalBonf++; surv.push({ ci, b, tf: t }); } }
    return { strategiesTestees: tested, passeDecouverte_t25: s1, passeValidation_roiPositif: m2, passeFinal_roiPositif: finalPos, passeFinal_t165: finalT165, passeFinal_bonferroni: finalBonf, seuilBonferroniZ: Number(zB.toFixed(2)), surv };
  };

  const R = run(hit, odd); const real = funnel(R);

  // ---- tirages "hasard pur" : on melange les resultats entre matchs (les signaux restent, le lien signal/resultat disparait) ----
  const NPERM = 3; const nulls: object[] = [];
  for (let p = 0; p < NPERM; p++) {
    const perm = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
    const Hp = hit.map((a) => { const x = new Uint8Array(n); for (let i = 0; i < n; i++) x[i] = a[perm[i]]; return x; });
    const Op = odd.map((a) => { const x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = a[perm[i]]; return x; });
    const f = funnel(run(Hp, Op)); const { surv, ...rest } = f; void surv; nulls.push(rest);
  }

  // ---- lecture des resultats reels ----
  const nameOf = (ci: number) => (kept[ci].length ? kept[ci].map((s) => SIGNALS[s].name).join(" ET ") : "(aucun filtre)");
  const fmt = (a: { n: number; h: number; sp: number; sp2: number }) => ({ n: a.n, reussite: a.n ? pc(a.h / a.n) : null, roi: a.n ? pc(roiOf(a), 1) : null, t: Number(tOf(a).toFixed(2)) });
  const ci95 = (a: { n: number; sp: number; sp2: number }) => { const mu = a.sp / a.n, v = Math.max(0, a.sp2 / a.n - mu * mu), se = Math.sqrt(v / a.n); return [pc(mu - 1.96 * se, 1), pc(mu + 1.96 * se, 1)]; };
  const row = (ci: number, b: number) => { const d = cell(R, ci, b, 0), v = cell(R, ci, b, 1), f = cell(R, ci, b, 2); const all3 = sumA(d, v, f);
    return { pari: BETS[b], signaux: nameOf(ci), decouverte: fmt(d), validation: fmt(v), final: fmt(f), toutesPeriodes: { ...fmt(all3), ic95_roi: all3.n ? ci95(all3) : null } }; };

  // (1) chaque pari a grosse cote sans aucun filtre, classes par rendement
  const sf = BETS.map((id, k) => ({ id, a: sumA(cell(R, 0, k, 0), cell(R, 0, k, 1), cell(R, 0, k, 2)) })).filter((x) => x.a.n >= 300).sort((x, y) => roiOf(y.a) - roiOf(x.a));
  const sfRow = (x: { id: string; a: { n: number; h: number; sp: number; sp2: number } }) => ({ pari: x.id, ...fmt(x.a), ic95_roi: ci95(x.a) });
  const sansFiltre = { nbParis: sf.length, nbRoiPositif: sf.filter((x) => roiOf(x.a) > 0).length, meilleurs: sf.slice(0, 12).map(sfRow), pires: sf.slice(-5).map(sfRow) };
  // (2) survivants du test final, classes par t final
  const survivants = real.surv.sort((x, y) => y.tf - x.tf).slice(0, 15).map((s) => row(s.ci, s.b));
  // (3) les moins mauvaises strategies, toutes periodes (>= 30 paris gagnes), pour dire "la meilleure"
  const pool: { ci: number; b: number; roi: number }[] = [];
  for (let ci = 0; ci < K; ci++) for (let b2 = 0; b2 < B; b2++) { const x = sumA(cell(R, ci, b2, 0), cell(R, ci, b2, 1), cell(R, ci, b2, 2)); if (x.h >= 30 && x.n >= 150) pool.push({ ci, b: b2, roi: roiOf(x) }); }
  pool.sort((x, y) => y.roi - x.roi); const moinsMauvaises = pool.slice(0, 15).map((q) => row(q.ci, q.b));

  const report = {
    generatedAt: new Date().toISOString(), secondes: Math.round((Date.now() - t0) / 1000),
    donnees: { matchs: n, decouverte: c1, validation: c2 - c1, final: n - c2, signaux: NS, typesDeParisGrosseCote: B, combinaisonsRetenues: K, strategiesTotal: K * B, coteMin: MINO, coteMax: 100,
      note: "cotes >= 4 jusqu'au plafond de 100 ; un type de pari n'est teste que s'il a >= 300 occurrences et >= 25 gagnes" },
    A_calibrationParTranche: calibRows,
    B_sansFiltre: sansFiltre,
    C_entonnoirReel: { ...real, surv: undefined },
    C_entonnoirHasardPur: nulls,
    lecture: "Si le nombre de survivants reels est proche de celui du hasard pur, il n'y a aucun signal : les gagnantes apparentes sont dues a la chance.",
    D_survivantsTestFinal: survivants, E_moinsMauvaisesToutesPeriodes: moinsMauvaises,
  };
  console.log(JSON.stringify(report, null, 1).slice(0, 60000));
  if (process.env.STUDY_SYNTH) return;
  const sql = neon(process.env.DATABASE_URL!);
  await sql`CREATE TABLE IF NOT EXISTS study_reports (id BIGSERIAL PRIMARY KEY, generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), report JSONB NOT NULL)`;
  await sql`INSERT INTO study_reports (report) VALUES (${JSON.stringify({ kind: "longshot", ...report })}::jsonb)`;
  console.log("Rapport longshot enregistre.");
}
main().then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });
