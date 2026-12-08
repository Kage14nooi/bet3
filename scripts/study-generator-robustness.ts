// Audit de robustesse du generateur de reference : l etude precedente tient-elle si le generateur tient compte des equipes ?
// Modeles : A (actuel), B (equipes : attaque/defense/domicile, ajustes sur les 60 % anciens), C (temporel : forces estimees avec le passe seulement),
// D1 (grille de scores calee sur les cotes 1X2), D2 (D1 recalee sur la distribution des totaux, 60 % anciens).
//   npx tsx --env-file=.env.local scripts/study-generator-robustness.ts   (lecture seule)   STUDY_SIMS=2000
import { writeFileSync } from "node:fs";
import { loadRaw } from "../lib/audit/data";
import { buildCtx, fairProbs, type Row } from "../lib/audit/context";
import { holm, benjaminiHochberg, makeRng } from "../lib/audit/stats";

const N_SIMS = Number(process.env.STUDY_SIMS || 2000);
const NP = 60; // periodes testees 2..60

interface D {
  n: number; T: number; hT: Int16Array; aT: Int16Array; pW: Float64Array; pD: Float64Array; pL: Float64Array;
  yReal: Uint8Array; codeReal: Uint8Array; seasonOf: Int16Array; hour: Int8Array; rpos: Int8Array;
  rounds: number[][]; roundSeason: number[]; nSeasons: number; favBin: Uint8Array; seg: Uint8Array;
  orig: Int32Array; trig: Uint8Array; catMap: Int8Array; nCat: number; thr: [number, number, number]; mu: number; label: string;
}

function prepare(rows: Row[], label: string): D {
  const n = rows.length;
  const teams = new Map<string, number>(); const tid = (s: string) => { let v = teams.get(s); if (v === undefined) { v = teams.size; teams.set(s, v); } return v; };
  const seasons = new Map<string, number>();
  const hT = new Int16Array(n), aT = new Int16Array(n), pW = new Float64Array(n), pD = new Float64Array(n), pL = new Float64Array(n);
  const y = new Uint8Array(n), code = new Uint8Array(n), seasonOf = new Int16Array(n), hour = new Int8Array(n), rpos = new Int8Array(n), seg = new Uint8Array(n);
  const roundMap = new Map<string, number>(); const rounds: number[][] = []; const roundSeason: number[] = [];
  rows.forEach((r, i) => {
    hT[i] = tid(r.h); aT[i] = tid(r.a);
    [pW[i], pD[i], pL[i]] = r.p as [number, number, number];
    y[i] = r.hg > r.ag ? 0 : r.hg === r.ag ? 1 : 2; code[i] = r.hg * 7 + r.ag;
    let s = seasons.get(r.s); if (s === undefined) { s = seasons.size; seasons.set(r.s, s); } seasonOf[i] = s;
    hour[i] = new Date(r.t).getUTCHours(); rpos[i] = Math.min(r.r, 40); seg[i] = r.seg;
    const k = r.s + "#" + r.r; let g = roundMap.get(k); if (g === undefined) { g = rounds.length; roundMap.set(k, g); rounds.push([]); roundSeason.push(s); } rounds[g].push(i);
  });
  const d = Array.from({ length: n }, (_, i) => Math.abs(pW[i] - pL[i])); const sd = [...d].sort((a, b) => a - b);
  const e1 = sd[Math.floor(n / 3)], e2 = sd[Math.floor((2 * n) / 3)];
  const favBin = new Uint8Array(n); for (let i = 0; i < n; i++) favBin[i] = d[i] < e1 ? 0 : d[i] < e2 ? 1 : 2;
  const freq = new Map<number, number>(); for (let i = 0; i < n; i++) freq.set(code[i], (freq.get(code[i]) || 0) + 1);
  const catMap = new Int8Array(49).fill(-1); let nCat = 0;
  for (const [c, f] of [...freq].sort((a, b) => b[1] - a[1])) if (f / n >= 0.006) catMap[c] = nCat++;
  const other = nCat; for (let c = 0; c < 49; c++) if (catMap[c] < 0) catMap[c] = other; nCat++;
  const q = (vals: number[], f: number) => { const s = [...vals].sort((a, b) => a - b); return Math.max(1, s[Math.floor(s.length * f)]); };
  const wins = rounds.map((r) => r.filter((i) => y[i] === 0).length), draws = rounds.map((r) => r.filter((i) => y[i] === 1).length), big = rounds.map((r) => r.filter((i) => (code[i] / 7 | 0) + code[i] % 7 >= 5).length);
  const mu = rows.reduce((s, r) => s + r.tot, 0) / n;
  return { n, T: teams.size, hT, aT, pW, pD, pL, yReal: y, codeReal: code, seasonOf, hour, rpos, rounds, roundSeason, nSeasons: seasons.size, favBin, seg,
    orig: Int32Array.from(rows.map((r) => r.idx)), trig: Uint8Array.from(rows.map((r) => (r.prevTotH !== null && r.prevTotH >= 4 ? 1 : 0))), catMap, nCat, thr: [q(wins, 0.88), q(draws, 0.88), q(big, 0.88)], mu, label };
}

const ent = (c: number[]) => { const s = c.reduce((a, b) => a + b, 0); if (!s) return 0; let h = 0; for (const x of c) if (x > 0) h -= (x / s) * Math.log(x / s); return h; };
/** information mutuelle (nats) d'un tableau etat x issue */
function mi(counts: ArrayLike<number>, ns: number, no: number): number {
  const rowS = new Array(ns).fill(0), colS = new Array(no).fill(0); let tot = 0;
  for (let s = 0; s < ns; s++) for (let o = 0; o < no; o++) { const c = counts[s * no + o]; rowS[s] += c; colS[o] += c; tot += c; }
  if (!tot) return 0; let m = 0;
  for (let s = 0; s < ns; s++) for (let o = 0; o < no; o++) { const c = counts[s * no + o]; if (c > 0) m += (c / tot) * Math.log((c * tot) / (rowS[s] * colS[o])); }
  return m;
}

type Stats = Record<string, number[]>;
/** Toutes les statistiques d'un jeu de resultats (reel ou simule), calculees de la meme facon. */
function compute(D: D, y: Uint8Array, code: Uint8Array, states?: { s: Int16Array[] }): Stats {
  const { n, T } = D;
  const h5 = new Int16Array(T), cnt = new Int32Array(T), lastTot = new Int8Array(T).fill(-1);
  const l1 = new Int16Array(T).fill(-1), l2 = new Int16Array(T).fill(-1), l3 = new Int16Array(T).fill(-1);
  const run = new Int32Array(T * 5);
  const mi1 = new Float64Array(9), mi2 = new Float64Array(27), mi3 = new Float64Array(81), mit = new Float64Array(18), mip = new Float64Array(27);
  const pat4 = new Array(81).fill(0), pat5 = new Array(243).fill(0), stk = new Array(60).fill(0);
  const rep = new Array(9).fill(0), repN = new Array(3).fill(0), fx = new Array(3).fill(0); let fxN = 0;
  const last1 = new Int16Array(T * T).fill(-1);
  const lag = Array.from({ length: 21 }, () => new Float64Array(9));
  const pm = Array.from({ length: NP + 1 }, (_, m) => new Float64Array(m || 1));
  const ph1 = new Int8Array(T).fill(-1); // dernier resultat
  const upd = (t: number, r: number, tot: number, c: number) => {
    // r : 0 V, 1 N, 2 D (point de vue equipe)
    const h = h5[t];
    run[t * 5 + 0] = r === 0 ? run[t * 5] + 1 : (stk[0 * 12 + Math.min(run[t * 5], 11)] += run[t * 5] > 0 ? 1 : 0, 0);
    run[t * 5 + 1] = r === 1 ? run[t * 5 + 1] + 1 : (stk[12 + Math.min(run[t * 5 + 1], 11)] += run[t * 5 + 1] > 0 ? 1 : 0, 0);
    run[t * 5 + 2] = r === 2 ? run[t * 5 + 2] + 1 : (stk[24 + Math.min(run[t * 5 + 2], 11)] += run[t * 5 + 2] > 0 ? 1 : 0, 0);
    run[t * 5 + 3] = r !== 2 ? run[t * 5 + 3] + 1 : (stk[36 + Math.min(run[t * 5 + 3], 11)] += run[t * 5 + 3] > 0 ? 1 : 0, 0);
    run[t * 5 + 4] = r !== 0 ? run[t * 5 + 4] + 1 : (stk[48 + Math.min(run[t * 5 + 4], 11)] += run[t * 5 + 4] > 0 ? 1 : 0, 0);
    const nh = (h * 3 + r) % 243; cnt[t]++;
    if (cnt[t] >= 4) pat4[nh % 81]++; if (cnt[t] >= 5) pat5[nh]++;
    h5[t] = nh;
    if (l1[t] >= 0) { rep[0] += l1[t] === c ? 1 : 0; rep[3] += ((l1[t] / 7 | 0) + l1[t] % 7) === tot ? 1 : 0; repN[0]++; }
    if (l2[t] >= 0) { rep[1] += l2[t] === c ? 1 : 0; rep[4] += ((l2[t] / 7 | 0) + l2[t] % 7) === tot ? 1 : 0; repN[1]++; }
    if (l3[t] >= 0) { rep[2] += l3[t] === c ? 1 : 0; rep[5] += ((l3[t] / 7 | 0) + l3[t] % 7) === tot ? 1 : 0; repN[2]++; }
    l3[t] = l2[t]; l2[t] = l1[t]; l1[t] = c; lastTot[t] = tot; ph1[t] = r;
  };
  for (let i = 0; i < n; i++) {
    const c = code[i], hg = (c / 7) | 0, ag = c % 7, tot = hg + ag, ry = y[i], hT = D.hT[i], aT = D.aT[i];
    const hr = ry, ar = 2 - ry;
    for (const [t, r] of [[hT, hr], [aT, ar]] as const) {
      if (cnt[t] >= 1) mi1[ph1[t] * 3 + r]++;
      if (cnt[t] >= 2) mi2[(h5[t] % 9) * 3 + r]++;
      if (cnt[t] >= 3) mi3[(h5[t] % 27) * 3 + r]++;
      if (lastTot[t] >= 0) mit[Math.min(Math.max(lastTot[t] - 1, 0), 5) * 3 + r]++;
    }
    if (cnt[hT] >= 1 && cnt[aT] >= 1) mip[(ph1[hT] * 3 + ph1[aT]) * 3 + ry]++;
    const fk = hT * T + aT; // meme affiche (domicile, exterieur) deja jouee
    if (last1[fk] >= 0) { const lc = last1[fk]; fxN++; fx[0] += lc === c ? 1 : 0; fx[1] += ((lc / 7 | 0) + lc % 7) === tot ? 1 : 0; fx[2] += Math.sign((lc / 7 | 0) - lc % 7) === Math.sign(hg - ag) ? 1 : 0; }
    last1[fk] = c;
    const cH = c, cA = ag * 7 + hg;
    upd(hT, hr, tot, cH); upd(aT, ar, tot, cA);
    for (let L = 1; L <= 20; L++) if (i >= L) lag[L][y[i - L] * 3 + ry]++;
    const zw = (ry === 0 ? 1 : 0) - D.pW[i];
    for (let m = 2; m <= NP; m++) pm[m][i % m] += zw;
  }
  const out: Stats = {};
  out.mi_prev1 = [mi(mi1, 3, 3)]; out.mi_prev2 = [mi(mi2, 9, 3)]; out.mi_prev3 = [mi(mi3, 27, 3)];
  out.mi_prevTot = [mi(mit, 6, 3)]; out.mi_pair = [mi(mip, 9, 3)];
  out.mi_lags = []; for (let L = 1; L <= 20; L++) out.mi_lags.push(mi(lag[L], 3, 3));
  const tpat = (p: number[]) => { const s = p.reduce((a, b) => a + b, 0) || 1; return p.map((x) => x / s); };
  out.pat4 = tpat(pat4); out.pat5 = tpat(pat5);
  out.streaks = stk.slice();
  out.rep_team = rep.map((x, j) => x / (repN[j % 3] || 1));
  out.rep_fixture = fx.map((x) => x / (fxN || 1));
  out.mod_rows = []; for (let m = 2; m <= NP; m++) { let s = 0; for (const v of pm[m]) s += v * v; out.mod_rows.push(s / (n / m)); }
  // ---- niveau journee ----
  const R = D.rounds.length; const SW = new Float64Array(R), SD = new Float64Array(R), ST = new Float64Array(R), nW = new Int16Array(R), nD = new Int16Array(R), nB = new Int16Array(R);
  const distinct: number[] = []; const keys = new Map<string, number>(); let dup = 0;
  for (let g = 0; g < R; g++) {
    const codes: number[] = [];
    for (const i of D.rounds[g]) {
      const c = code[i], t = (c / 7 | 0) + c % 7;
      SW[g] += (y[i] === 0 ? 1 : 0) - D.pW[i]; SD[g] += (y[i] === 1 ? 1 : 0) - D.pD[i]; ST[g] += t - D.mu;
      nW[g] += y[i] === 0 ? 1 : 0; nD[g] += y[i] === 1 ? 1 : 0; nB[g] += t >= 5 ? 1 : 0; codes.push(c);
    }
    distinct.push(new Set(codes).size);
    if (D.rounds[g].length === 10) { const k = codes.sort((a, b) => a - b).join(","); if (keys.has(k)) dup++; else keys.set(k, 1); }
  }
  const vr = (S: Float64Array) => { let s = 0; for (const v of S) s += v * v; return s / R; };
  out.round_var = [vr(SW), vr(SD), vr(ST)];
  out.round_distinct = [distinct.reduce((a, b) => a + b, 0) / R]; out.round_dup = [dup];
  const ac = (S: Float64Array, k: number) => { let a = 0, b = 0, c = 0; for (let g = 0; g + k < R; g++) if (D.roundSeason[g] === D.roundSeason[g + k]) { a += S[g] * S[g + k]; b += S[g] ** 2; c += S[g + k] ** 2; } return a / Math.sqrt((b * c) || 1); };
  out.interround = []; for (const S of [SW, SD, ST]) for (let k = 1; k <= 3; k++) out.interround.push(ac(S, k));
  out.after_event = [];
  const evs: [Int16Array, number][] = [[nW, D.thr[0]], [nD, D.thr[1]], [nB, D.thr[2]]];
  for (const [cn, th] of evs) for (const S of [SW, SD, ST]) { let s = 0, k = 0; for (let g = 0; g + 1 < R; g++) if (cn[g] >= th && D.roundSeason[g] === D.roundSeason[g + 1]) { s += S[g + 1]; k++; } out.after_event.push(k ? s / k : 0); }
  const sS = [new Float64Array(D.nSeasons), new Float64Array(D.nSeasons), new Float64Array(D.nSeasons)], sN = new Float64Array(D.nSeasons);
  for (let g = 0; g < R; g++) { const s = D.roundSeason[g]; sS[0][s] += SW[g]; sS[1][s] += SD[g]; sS[2][s] += ST[g]; sN[s] += D.rounds[g].length; }
  out.season_het = sS.map((arr) => { let s = 0; for (let k = 0; k < arr.length; k++) s += arr[k] ** 2 / (sN[k] || 1); return s / arr.length; });
  const cc = Array.from({ length: D.nSeasons }, () => new Float64Array(D.nCat)); const pool = new Float64Array(D.nCat);
  for (let i = 0; i < n; i++) { const k = D.catMap[code[i]]; cc[D.seasonOf[i]][k]++; pool[k]++; }
  let chi = 0; for (let s = 0; s < D.nSeasons; s++) for (let k = 0; k < D.nCat; k++) { const e = (sN[s] * pool[k]) / n; if (e > 0) chi += (cc[s][k] - e) ** 2 / e; }
  out.season_scores = [chi];
  const modr = (S: Float64Array) => { const r: number[] = []; for (let m = 2; m <= NP; m++) { const a = new Float64Array(m); for (let g = 0; g < R; g++) a[g % m] += S[g]; let s = 0; for (const v of a) s += v * v; r.push(s / (R / m)); } return r; };
  out.mod_round_W = modr(SW); out.mod_round_D = modr(SD); out.mod_round_T = modr(ST);
  void states;
  return out;
}

import { wilson } from "../lib/audit/stats";

// ======================= modeles de reference =======================
const KEYS = ["mi_prev1", "mi_prev2", "mi_prev3", "mi_prevTot", "mi_pair", "mi_lags", "pat5", "streaks", "rep_team", "rep_fixture", "round_var", "interround", "season_het", "season_scores"];
const KEY_LABEL: Record<string, string> = {
  mi_prev1: "Info. mutuelle résultat précédent → résultat", mi_prev2: "Entropie conditionnelle, ordre 2", mi_prev3: "Entropie conditionnelle, ordre 3",
  mi_prevTot: "Info. mutuelle total de buts précédent → résultat", mi_pair: "Dépendance (précédent dom × précédent ext) → résultat",
  mi_lags: "Info. mutuelle à distance 1-20", pat5: "Séquences rares (motifs de 5)", streaks: "Longueur des séries", rep_team: "Répétitions de score par équipe",
  rep_fixture: "Répétitions de score par affiche", round_var: "Dépendances dans la journée", interround: "Dépendances entre journées",
  season_het: "Changements entre saisons (écarts V/N/total)", season_scores: "Changements entre saisons (scores)",
};
let CAP = 6;
const pois = (l: number) => { const a: number[] = []; let p = Math.exp(-l); for (let k = 0; k <= 6; k++) { a.push(p); p = (p * l) / (k + 1); } return a; };
function grid(lh: number, la: number): Float64Array {
  const g = new Float64Array(49), ph = pois(lh), pa = pois(la); let s = 0;
  for (let h = 0; h <= 6; h++) for (let a = 0; a <= 6; a++) if (h + a <= CAP) { g[h * 7 + a] = ph[h] * pa[a]; s += g[h * 7 + a]; }
  for (let k = 0; k < 49; k++) g[k] /= s; return g;
}
const resOfCell = (c: number) => { const h = (c / 7) | 0, a = c % 7; return h > a ? 0 : h === a ? 1 : 2; };

interface Tables { cond?: Float32Array; free?: Float32Array }
function condTable(size: number, lam: (idx: number) => [number, number] | null, rowsIdx: number[]): Float32Array {
  const t = new Float32Array(size * 3 * 49);
  for (const idx of rowsIdx) { const l = lam(idx); if (!l) continue; const g = grid(l[0], l[1]);
    for (let y = 0; y < 3; y++) { let s = 0; for (let c = 0; c < 49; c++) if (resOfCell(c) === y) s += g[c]; let cum = 0; const base = (idx * 3 + y) * 49;
      for (let c = 0; c < 49; c++) { if (resOfCell(c) === y) cum += g[c] / s; t[base + c] = cum; } t[base + 48] = 1; } }
  return t;
}
function freeTable(size: number, gridOf: (idx: number) => Float64Array, rowsIdx: number[]): Float32Array {
  const t = new Float32Array(size * 49);
  for (const idx of rowsIdx) { const g = gridOf(idx); let cum = 0; for (let c = 0; c < 49; c++) { cum += g[c]; t[idx * 49 + c] = cum; } t[idx * 49 + 48] = 1; }
  return t;
}
function pick(tab: Float32Array, base: number, u: number): number { for (let c = 0; c < 49; c++) if (tab[base + c] > u) return c; return 48; }

type Sampler = (D: D, rng: () => number, tilt?: Float64Array | null) => { y: Uint8Array; code: Uint8Array };
function drawY(D: D, i: number, u: number, d: number): number {
  const w = D.pW[i] + d, pd = D.pD[i] - (d * D.pD[i]) / (D.pD[i] + D.pL[i]);
  return u < w ? 0 : u < w + pd ? 1 : 2;
}
const poolCache = new WeakMap<D, number[][]>();
const samplerA: Sampler = (D, rng, tilt) => {
  let pools = poolCache.get(D); if (!pools) { pools = Array.from({ length: 9 }, () => []); for (let i = 0; i < D.n; i++) pools[D.yReal[i] * 3 + D.favBin[i]].push(D.codeReal[i]); poolCache.set(D, pools); }
  const y = new Uint8Array(D.n), code = new Uint8Array(D.n);
  for (let i = 0; i < D.n; i++) { y[i] = drawY(D, i, rng(), tilt ? tilt[i] : 0); const pl = pools[y[i] * 3 + D.favBin[i]]; code[i] = pl[Math.floor(rng() * pl.length)]; }
  return { y, code };
};
const samplerCond = (tab: Float32Array): Sampler => (D, rng, tilt) => {
  const y = new Uint8Array(D.n), code = new Uint8Array(D.n);
  for (let i = 0; i < D.n; i++) { y[i] = drawY(D, i, rng(), tilt ? tilt[i] : 0); code[i] = pick(tab, (D.orig[i] * 3 + y[i]) * 49, rng()); }
  return { y, code };
};
const samplerFree = (tab: Float32Array): Sampler => (D, rng) => {
  const y = new Uint8Array(D.n), code = new Uint8Array(D.n);
  for (let i = 0; i < D.n; i++) { code[i] = pick(tab, D.orig[i] * 49, rng()); y[i] = resOfCell(code[i]); }
  return { y, code };
};

/** Controle de qualite : meme calcul sur donnees reelles et simulees. */
const QBLOCKS: [string, string][] = [["q_res", "Fréquences de résultats (V/N/D)"], ["q_scores", "Distribution des scores exacts"], ["q_teamFor", "Buts marqués par équipe"], ["q_teamAgainst", "Buts encaissés par équipe"],
  ["q_teamHome", "Buts à domicile par équipe"], ["q_teamAway", "Buts à l'extérieur par équipe"], ["q_homeDist", "Distribution des buts domicile"], ["q_awayDist", "Distribution des buts extérieur"],
  ["q_seasonTot", "Total de buts par saison"], ["q_condTot", "Total moyen selon résultat × favori"], ["q_cond5", "P(total ≥ 5) selon résultat × favori"]];
function quality(D: D, y: Uint8Array, code: Uint8Array): Stats {
  const T = D.T, res = [0, 0, 0], sc = new Array(D.nCat).fill(0), gf = new Array(T).fill(0), ga = new Array(T).fill(0), hf = new Array(T).fill(0), af = new Array(T).fill(0);
  const hd = new Array(7).fill(0), ad = new Array(7).fill(0), st = new Array(D.nSeasons).fill(0), cm = new Array(9).fill(0), cn = new Array(9).fill(0), c5 = new Array(9).fill(0);
  for (let i = 0; i < D.n; i++) {
    const c = code[i], h = (c / 7) | 0, a = c % 7, k = y[i] * 3 + D.favBin[i];
    res[y[i]]++; sc[D.catMap[c]]++; gf[D.hT[i]] += h; gf[D.aT[i]] += a; ga[D.hT[i]] += a; ga[D.aT[i]] += h; hf[D.hT[i]] += h; af[D.aT[i]] += a;
    hd[h]++; ad[a]++; st[D.seasonOf[i]] += h + a; cm[k] += h + a; cn[k]++; c5[k] += h + a >= 5 ? 1 : 0;
  }
  return { q_res: res, q_scores: sc, q_teamFor: gf, q_teamAgainst: ga, q_teamHome: hf, q_teamAway: af, q_homeDist: hd, q_awayDist: ad, q_seasonTot: st,
    q_condTot: cm.map((v, k) => v / (cn[k] || 1)), q_cond5: c5.map((v, k) => v / (cn[k] || 1)) };
}

interface TestRes { key: string; z: number; p: number; lo: number; hi: number; obs: number[]; simMean: number[] }
interface ModelRun { name: string; tests: TestRes[]; qual: { key: string; label: string; p: number; zmax: number }[]; power: { delta: number; power: number }[]; nSims: number }
function runModel(D: D, name: string, sampler: Sampler, N: number, seed: number, opt: { keys?: string[]; qual?: boolean; power?: { deltas: number[]; M: number; key: string } } = {}): ModelRun {
  const keys = opt.keys ?? KEYS, rng = makeRng(seed);
  const real = compute(D, D.yReal, D.codeReal); const rq = opt.qual === false ? null : quality(D, D.yReal, D.codeReal);
  const S: Record<string, number[][]> = {}, Q: Record<string, number[][]> = {};
  for (const k of keys) S[k] = []; if (rq) for (const [k] of QBLOCKS) Q[k] = [];
  for (let s = 0; s < N; s++) { const { y, code } = sampler(D, rng); const st = compute(D, y, code); for (const k of keys) S[k].push(st[k]); if (rq) { const q = quality(D, y, code); for (const [k] of QBLOCKS) Q[k].push(q[k]); } }
  const moments = (arr: number[][], m: number) => { const mean = Array.from({ length: m }, (_, j) => arr.reduce((a, v) => a + v[j], 0) / arr.length); const sd = mean.map((mu, j) => Math.sqrt(arr.reduce((a, v) => a + (v[j] - mu) ** 2, 0) / (arr.length - 1)) || 1e-12); return { mean, sd }; };
  const maxZof = (v: number[], mo: { mean: number[]; sd: number[] }) => Math.max(...v.map((x, j) => Math.abs((x - mo.mean[j]) / mo.sd[j])));
  const sumZof = (v: number[], mo: { mean: number[]; sd: number[] }) => v.reduce((a, x, j) => a + ((x - mo.mean[j]) / mo.sd[j]) ** 2, 0);
  const tests: TestRes[] = keys.map((k) => { const mo = moments(S[k], real[k].length); const o = maxZof(real[k], mo); const sims = S[k].map((v) => maxZof(v, mo)); const c = sims.filter((x) => x >= o).length;
    const [lo, hi] = wilson(c, N); return { key: k, z: o, p: (1 + c) / (1 + N), lo: lo, hi: hi, obs: real[k], simMean: mo.mean }; });
  const qual: ModelRun["qual"] = [];
  if (rq) for (const [k, label] of QBLOCKS) { const mo = moments(Q[k], rq[k].length); const o = sumZof(rq[k], mo); const c = Q[k].filter((v) => sumZof(v, mo) >= o).length; qual.push({ key: k, label, p: (1 + c) / (1 + N), zmax: maxZof(rq[k], mo) }); }
  const power: ModelRun["power"] = [];
  if (opt.power) { const pk = opt.power.key; const mo = moments(S[pk], real[pk].length); const nullMax = S[pk].map((v) => maxZof(v, mo)).sort((a, b) => a - b); const thr = nullMax[Math.floor(0.95 * N)];
    for (const delta of opt.power.deltas) { const tilt = new Float64Array(D.n); for (let i = 0; i < D.n; i++) tilt[i] = D.trig[i] ? delta : 0; let hit = 0; const r2 = makeRng(seed + 777);
      for (let m = 0; m < opt.power.M; m++) { const { y, code } = sampler(D, r2, tilt); if (maxZof(compute(D, y, code)[pk], mo) >= thr) hit++; } power.push({ delta, power: hit / opt.power.M }); } }
  return { name, tests, qual, power, nSims: N };
}

// ======================= modele predictif valide chronologiquement =======================
interface Cov { lamH: Float64Array; lamA: Float64Array } // forces estimees avec le passe seulement (modele C), par index de ligne
function markov2(rows: Row[], D: D, y: Uint8Array, code: Uint8Array, cov: Cov) {
  const n = D.n, hist = new Map<string, number>(), tot = new Map<string, number>();
  const names = ["prev1", "prevTot", "equipeDom", "equipeExt", "forceC"] as const;
  const st: Record<string, Int16Array> = Object.fromEntries(names.map((k) => [k, new Int16Array(n)]));
  const tb = (t: number | undefined) => (t === undefined ? 6 : Math.min(Math.max(t - 1, 0), 5));
  const teamIds = new Map<string, number>(); const tid = (x: string) => { let v = teamIds.get(x); if (v === undefined) { v = teamIds.size; teamIds.set(x, v); } return v; };
  const ratio = rows.map((r) => Math.log(cov.lamH[r.idx] / cov.lamA[r.idx])); const sr = [...ratio].sort((a, b) => a - b); const edges = Array.from({ length: 7 }, (_, k) => sr[Math.floor(((k + 1) * n) / 8)]);
  rows.forEach((r, i) => {
    st.prev1[i] = (hist.get(r.h) ?? 3) * 4 + (hist.get(r.a) ?? 3); st.prevTot[i] = tb(tot.get(r.h)) * 7 + tb(tot.get(r.a));
    st.equipeDom[i] = tid(r.h); st.equipeExt[i] = tid(r.a); st.forceC[i] = edges.filter((e) => ratio[i] > e).length;
    const hg = (code[i] / 7) | 0, ag = code[i] % 7; hist.set(r.h, y[i]); hist.set(r.a, 2 - y[i]); tot.set(r.h, hg + ag); tot.set(r.a, hg + ag);
  });
  const ps = [D.pW, D.pD, D.pL]; const out: { name: string; seg1: number; seg2: number; se2: number; lo: number; hi: number }[] = [];
  for (const name of names) {
    const S = st[name], K = 1 + Math.max(...S), O = new Float64Array(K * 3), E = new Float64Array(K * 3), lam = 30;
    for (let i = 0; i < n; i++) if (D.seg[i] === 0) for (let k = 0; k < 3; k++) { O[S[i] * 3 + k] += y[i] === k ? 1 : 0; E[S[i] * 3 + k] += ps[k][i]; }
    const g = (i: number) => { const w = [0, 1, 2].map((k) => ps[k][i] * ((O[S[i] * 3 + k] + lam) / (E[S[i] * 3 + k] + lam))); return -Math.log(ps[y[i]][i]) + Math.log(w[y[i]] / (w[0] + w[1] + w[2])); };
    const a1: number[] = [], a2: number[] = []; for (let i = 0; i < n; i++) { if (D.seg[i] === 1) a1.push(g(i)); else if (D.seg[i] === 2) a2.push(g(i)); }
    const m = (a: number[]) => a.reduce((s, x) => s + x, 0) / (a.length || 1), m2 = m(a2), se = Math.sqrt(a2.reduce((s, x) => s + (x - m2) ** 2, 0) / Math.max(1, a2.length - 1) / a2.length);
    out.push({ name, seg1: m(a1), seg2: m2, se2: se, lo: m2 - 1.96 * se, hi: m2 + 1.96 * se });
  }
  return out;
}

// ======================= principal =======================
async function main() {
  const t0 = Date.now(); const N = N_SIMS;
  const { matches, seasons } = await loadRaw();
  const ctx = buildCtx(matches, seasons, 0, 7);
  const rows = ctx.rows.filter((r) => r.p);
  CAP = Math.max(...rows.map((r) => r.tot)); const maxG = Math.max(...rows.map((r) => Math.max(r.hg, r.ag)));
  const size = Math.max(...rows.map((r) => r.idx)) + 1; const idxs = rows.map((r) => r.idx);
  const byIdx = new Map(rows.map((r) => [r.idx, r])); const seg0 = rows.filter((r) => r.seg === 0);
  console.log(`matchs ${rows.length}, plafond total ${CAP}, buts max par équipe ${maxG}`);

  // ---- Modele B : attaque / defense / domicile ajustes sur le segment 0 (60 % anciens)
  const att = new Map<string, number>(), def = new Map<string, number>(); const tn = [...new Set(rows.flatMap((r) => [r.h, r.a]))]; tn.forEach((t) => { att.set(t, 1); def.set(t, 1); });
  let bh = seg0.reduce((s, r) => s + r.hg, 0) / seg0.length, ba = seg0.reduce((s, r) => s + r.ag, 0) / seg0.length;
  for (let it = 0; it < 80; it++) {
    for (const t of tn) {
      let nf = 0, df = 0, na = 0, da = 0;
      for (const r of seg0) { if (r.h === t) { nf += r.hg; df += bh * def.get(r.a)!; na += r.ag; da += ba * att.get(r.a)!; } else if (r.a === t) { nf += r.ag; df += ba * def.get(r.h)!; na += r.hg; da += bh * att.get(r.h)!; } }
      att.set(t, nf / df); def.set(t, na / da);
    }
    bh = seg0.reduce((s, r) => s + r.hg, 0) / seg0.reduce((s, r) => s + att.get(r.h)! * def.get(r.a)!, 0);
    ba = seg0.reduce((s, r) => s + r.ag, 0) / seg0.reduce((s, r) => s + att.get(r.a)! * def.get(r.h)!, 0);
  }
  const lamB = (idx: number): [number, number] => { const r = byIdx.get(idx)!; return [bh * att.get(r.h)! * def.get(r.a)!, ba * att.get(r.a)! * def.get(r.h)!]; };
  const lamHB = new Float64Array(size), lamAB = new Float64Array(size); for (const i of idxs) { const l = lamB(i); lamHB[i] = l[0]; lamAB[i] = l[1]; }
  // ---- Modele C : forces estimees avec le passe seulement (EWMA, mise a jour a la fin de chaque journee)
  const lamHC = new Float64Array(size), lamAC = new Float64Array(size);
  { const wf = new Map<string, number>(), wa = new Map<string, number>(), ww = new Map<string, number>(); let sumG = 0, nG = 0, sumH = 0, sumA = 0; const rho = 0.98, k = 8;
    let i = 0; while (i < rows.length) { let j = i; while (j < rows.length && rows[j].s === rows[i].s && rows[j].r === rows[i].r) j++;
      const mu = nG ? sumG / nG : 1.4, H = sumA > 0 ? Math.min(1.8, Math.max(0.8, sumH / sumA)) : 1.15;
      for (let q = i; q < j; q++) { const r = rows[q]; const f = (t: string) => { const w = ww.get(t) ?? 0; return [((wf.get(t) ?? 0) + k * mu) / (w + k), ((wa.get(t) ?? 0) + k * mu) / (w + k)]; };
        const [ah, ch] = f(r.h), [aa, ca] = f(r.a); const base = (mu * 2) / (1 + H); lamHC[r.idx] = Math.max(0.15, H * base * (ah / mu) * (ca / mu)); lamAC[r.idx] = Math.max(0.15, base * (aa / mu) * (ch / mu)); }
      for (let q = i; q < j; q++) { const r = rows[q]; for (const [t, gF, gA] of [[r.h, r.hg, r.ag], [r.a, r.ag, r.hg]] as const) { wf.set(t, (wf.get(t) ?? 0) * rho + gF); wa.set(t, (wa.get(t) ?? 0) * rho + gA); ww.set(t, (ww.get(t) ?? 0) * rho + 1); } sumG += r.hg + r.ag; nG += 2; sumH += r.hg; sumA += r.ag; }
      i = j; } }
  // ---- Modeles D : grille de scores calee sur les cotes 1X2
  const look: { lh: number; la: number; pw: number; pd: number }[] = []; for (let a = 1; a <= 45; a++) for (let b = 1; b <= 45; b++) { const lh = a * 0.1, la = b * 0.1, g = grid(lh, la); let pw = 0, pd = 0; for (let c = 0; c < 49; c++) { const y = resOfCell(c); if (y === 0) pw += g[c]; else if (y === 1) pd += g[c]; } look.push({ lh, la, pw, pd }); }
  const gridD1 = (idx: number) => { const r = byIdx.get(idx)!; const [pw, pd] = r.p as [number, number, number]; let best = look[0], bd = 9; for (const l of look) { const d = (l.pw - pw) ** 2 + (l.pd - pd) ** 2; if (d < bd) { bd = d; best = l; } } return grid(best.lh, best.la); };
  const cacheD1 = new Map<number, Float64Array>(); const gD1 = (idx: number) => { let g = cacheD1.get(idx); if (!g) { g = gridD1(idx); cacheD1.set(idx, g); } return g; };
  const wTot = new Array(CAP + 1).fill(1); { const mod = new Array(CAP + 1).fill(0), obs = new Array(CAP + 1).fill(0); for (const r of seg0) { obs[r.tot]++; const g = gD1(r.idx); for (let c = 0; c < 49; c++) { const t = ((c / 7) | 0) + (c % 7); if (t <= CAP) mod[t] += g[c]; } }
    for (let t = 0; t <= CAP; t++) wTot[t] = mod[t] > 0 && obs[t] > 0 ? Math.min(5, Math.max(0.2, obs[t] / mod[t])) : 1; }
  const gD2 = (idx: number) => { const g = Float64Array.from(gD1(idx)); let s = 0; for (let c = 0; c < 49; c++) { g[c] *= wTot[((c / 7) | 0) + (c % 7)] ?? 1; s += g[c]; } for (let c = 0; c < 49; c++) g[c] /= s; return g; };
  const tabB = condTable(size, (i) => lamB(i), idxs);
  const tabC = condTable(size, (i) => [lamHC[i], lamAC[i]], idxs);
  const tabD1 = freeTable(size, gD1, idxs), tabD2 = freeTable(size, gD2, idxs);
  console.log(`modèles prêts (${((Date.now() - t0) / 1000).toFixed(0)} s)`);

  const D1 = prepare(rows, "toutes les données");
  const models: [string, Sampler][] = [["A", samplerA], ["B", samplerCond(tabB)], ["C", samplerCond(tabC)], ["D1", samplerFree(tabD1)], ["D2", samplerFree(tabD2)]];
  const runs: ModelRun[] = [];
  for (const [name, smp] of models) { const t = Date.now(); runs.push(runModel(D1, name, smp, N, 100 + runs.length, { power: name === "A" || name === "B" || name === "C" ? { deltas: [0.02, 0.04], M: 150, key: "mi_prevTot" } : undefined })); console.log(`modèle ${name} fait (${((Date.now() - t) / 1000).toFixed(0)} s)`); }
  // ---- stabilite : 4 blocs chronologiques de saisons
  const sIds = [...new Set(rows.map((r) => r.s))]; const blocks = [0, 1, 2, 3].map((b) => new Set(sIds.slice(Math.floor((b * sIds.length) / 4), Math.floor(((b + 1) * sIds.length) / 4))));
  const stab: { block: number; model: string; n: number; tests: TestRes[] }[] = [];
  for (let b = 0; b < 4; b++) { const Db = prepare(rows.filter((r) => blocks[b].has(r.s)), "bloc " + (b + 1));
    for (const [name, smp] of models.filter((m) => m[0] === "A" || m[0] === "B" || m[0] === "C")) stab.push({ block: b + 1, model: name, n: Db.n, tests: runModel(Db, name, smp, Math.min(N, 800), 300 + b, { keys: ["mi_prevTot", "mi_prev2", "round_var", "season_scores"], qual: false }).tests }); }
  console.log("stabilité faite");
  // ---- predictif
  const cov: Cov = { lamH: lamHC, lamA: lamAC };
  const mk = markov2(rows, D1, D1.yReal, Uint8Array.from(rows.map((r) => r.hg * 7 + r.ag)), cov);
  const best = mk.reduce((a, b) => (b.seg1 > a.seg1 ? b : a));
  const rngN = makeRng(555); const nullZ: number[] = [];
  for (let s = 0; s < 40; s++) { const { y, code } = models[1][1](D1, rngN); const r = markov2(rows, D1, y, code, cov); const b = r.reduce((a, c) => (c.seg1 > a.seg1 ? c : a)); nullZ.push(b.seg2 / (b.se2 || 1)); }
  const zBest = best.seg2 / best.se2, nExceed = nullZ.filter((z) => z >= zBest).length;

  // ======================= rapport =======================
  const f = (x: number, d = 4) => x.toFixed(d), pmin = 1 / (N + 1);
  const pf = (p: number) => (p <= pmin + 1e-12 ? `≤ ${f(pmin, 4)}` : f(p, 4));
  const L: string[] = [];
  L.push("# Robustesse du générateur de référence", "", `Généré le ${new Date().toISOString().slice(0, 10)} par \`scripts/study-generator-robustness.ts\` (lecture seule ; aucune table, page ni étude existante modifiée). ${rows.length} matchs avec cotes, ${D1.rounds.length} journées, ${D1.nSeasons} saisons, ${N} simulations par modèle.`, "");
  L.push("## 1. Audit du modèle précédent (`study-hidden.ts`)", "",
    "- **Résultat** : tiré au hasard d'après les cotes 1X2 converties en probabilités par la méthode proportionnelle (1/cote divisé par la somme). La marge est répartie au prorata, sans correction favori/outsider.",
    "- **Score** : tiré parmi les scores réels du même résultat et du même niveau de favori (3 classes de |P(dom) − P(ext)|). Plafond de " + CAP + " buts au total et " + maxG + " buts par équipe respecté par construction.",
    "- **Variables conservées** : saison, journée, équipes présentes, cotes, résultat tiré. **Ignorées** : identité, attaque et défense des équipes, évolution dans le temps, lien entre cote Multi-Buts et score.",
    "- **Conséquence** : dans la simulation, le total de buts précédent d'une équipe n'a aucun lien avec sa force. Dans les vraies données si, puisque les équipes à beaucoup de buts sont aussi les plus fortes. Cela peut fabriquer une dépendance qui n'est qu'un effet d'équipe.",
    "- **Valeur p** : rang de la donnée réelle parmi les simulations, avec correction (1 + c)/(1 + N). Pas d'intervalle d'incertitude sur la valeur p (ajouté ici).",
    "- **Séparation apprentissage / validation** : aucune pour le générateur (distribution de scores estimée sur toutes les données). Pour le modèle de Markov : 60 % apprentissage, 20 % sélection, 20 % lecture.", "");
  L.push("## 2. Modèles de référence", "",
    "| Modèle | Principe | Estimation |", "|---|---|---|",
    "| A | Actuel : score tiré selon résultat × niveau du favori | toutes les données |",
    `| B | Équipes : λ domicile = base_dom × attaque(dom) × défense(ext), λ ext = base_ext × attaque(ext) × défense(dom) ; score tiré dans la grille de Poisson tronquée au plafond de ${CAP}, conditionnée sur le résultat déjà tiré d'après les cotes | 60 % les plus anciens seulement |`,
    "| C | Temporel : mêmes formules, forces = moyenne pondérée à décroissance (0,98 par match, lissage vers la moyenne) des buts passés ; mise à jour à la fin de chaque journée, aucune information d'un match futur | passé seulement, match après match |",
    "| D1 | Grille de scores (Poisson tronqué) dont les probabilités 1X2 collent aux cotes sans marge ; le résultat découle du score | cotes seulement |",
    "| D2 | D1 réajustée pour que la distribution des totaux de buts colle à celle des 60 % anciens | 60 % les plus anciens |", "",
    "Le Poisson simple n'est pas supposé juste : il sert de base, puis sa qualité est mesurée à l'étape suivante, et D2 corrige une partie de ses défauts.", "");
  L.push("## 3. Qualité des modèles de référence", "", "Chaque ligne : valeur p de l'écart cumulé entre les données réelles et ce que le modèle produit (une p très petite = le modèle ne reproduit pas ce critère). Seuil retenu : 0,005 (0,05 divisé par 11 critères).", "",
    "| Critère | " + runs.map((r) => r.name).join(" | ") + " |", "|---|" + runs.map(() => "---").join("|") + "|");
  QBLOCKS.forEach(([k, label]) => L.push(`| ${label} | ${runs.map((r) => { const q = r.qual.find((x) => x.key === k)!; return pf(q.p) + (q.p < 0.005 ? " ✗" : ""); }).join(" | ")} |`));
  const okModel = (r: ModelRun) => r.qual.every((q) => q.p >= 0.005);
  L.push("", ...runs.map((r) => `- Modèle ${r.name} : ${okModel(r) ? "**calibré** sur les 11 critères" : "**mal calibré** sur : " + r.qual.filter((q) => q.p < 0.005).map((q) => q.label).join(", ")}.`), "",
    "Un modèle mal calibré ne sert pas à conclure : ses résultats sont affichés mais exclus du verdict.", "");
  L.push("## 4. Tests refaits, modèle par modèle", "", "Valeur p Monte-Carlo (rang corrigé) avec intervalle de Wilson à 95 % sur la proportion de simulations dépassant la donnée réelle (incertitude due au nombre de simulations). Holm calculé par modèle sur les " + KEYS.length + " tests.", "",
    "| Test | " + runs.map((r) => `${r.name} p [IC] (Holm)`).join(" | ") + " |", "|---|" + runs.map(() => "---").join("|") + "|");
  const holmBy = runs.map((r) => holm(r.tests.map((t) => t.p)));
  KEYS.forEach((k, ki) => L.push(`| ${KEY_LABEL[k]} | ${runs.map((r, mi2) => { const t = r.tests[ki]; return `${pf(t.p)} [${f(t.lo, 3)}–${f(t.hi, 3)}] (${pf(holmBy[mi2][ki])})`; }).join(" | ")} |`));
  const calibrated = runs.filter(okModel);
  const surviving = KEYS.filter((_, ki) => calibrated.length > 0 && calibrated.every((r) => holmBy[runs.indexOf(r)][ki] < 0.05));
  const ki = KEYS.indexOf("mi_prevTot");
  L.push("", `Valeurs observées de l'information mutuelle total précédent → résultat : ${runs[0].tests[ki].obs[0].toPrecision(4)} ; moyennes simulées : ${runs.map((r) => `${r.name} ${r.tests[ki].simMean[0].toPrecision(4)}`).join(", ")}.`, "");
  L.push("## 5. Puissance des tests", "", "On injecte artificiellement un vrai effet : la probabilité de victoire à domicile augmente de δ quand l'équipe à domicile a fait au moins 4 buts au match précédent. Puissance = part des 150 jeux truqués où le test d'information mutuelle (total précédent → résultat) passe sous 0,05.", "", "| Modèle | δ = +2 points | δ = +4 points |", "|---|---|---|");
  runs.filter((r) => r.power.length).forEach((r) => L.push(`| ${r.name} | ${f(r.power[0].power * 100, 0)} % | ${f(r.power[1].power * 100, 0)} % |`));
  L.push("", "Un test à faible puissance ne prouve pas l'absence d'effet : il prouve seulement que l'effet, s'il existe, est plus petit que ce qu'il détecte.", "");
  L.push("## 6. Stabilité entre saisons (4 blocs chronologiques)", "", "| Bloc (matchs) | Modèle | Info. mutuelle total précédent (p) | Entropie ordre 2 (p) | Dépendances journée (p) | Scores par saison (p) |", "|---|---|---|---|---|---|");
  stab.forEach((s) => L.push(`| ${s.block} (${s.n}) | ${s.model} | ${s.tests.map((t) => pf(t.p)).join(" | ")} |`));
  L.push("");
  L.push("## 7. Information prédictive supplémentaire par rapport aux cotes", "", "Les cotes sans marge sont multipliées par un facteur appris sur les 60 % anciens selon un « état » (séquence récente, total précédent, équipe, force estimée avec le passe). Sélection du meilleur état sur les 20 % suivants, lecture sur les 20 % les plus récents. Gain = perte logarithmique des cotes moins celle du modèle, par match (positif = mieux que les cotes).", "",
    "| État | Gain sélection | Gain confirmation | IC 95 % |", "|---|---|---|---|", ...mk.map((m) => `| ${m.name} | ${f(m.seg1, 5)} | ${f(m.seg2, 5)} | ${f(m.lo, 5)} à ${f(m.hi, 5)} |`), "",
    `État retenu à la sélection : **${best.name}**, gain de confirmation ${f(best.seg2, 5)} (z = ${f(zBest, 2)}). Avec le modèle B sans aucune structure, ${nExceed}/40 jeux simulés font aussi bien ou mieux ; z moyen simulé ${f(nullZ.reduce((a, b) => a + b, 0) / nullZ.length, 2)}.`, "");
  L.push("## 8. Réponses", "");
  const aq = runs[0].qual.filter((q) => q.p < 0.005).map((q) => q.label);
  L.push(`1. **Le générateur précédent était-il assez réaliste ?** ${aq.length ? "Non, pas entièrement : il ne reproduit pas " + aq.join(", ") + "." : "Oui sur les 11 critères testés."}`);
  const tB = runs[1].tests[ki], tA = runs[0].tests[ki], tC = runs[2].tests[ki];
  L.push(`2. **Le signal d'information mutuelle persiste-t-il avec le modèle par équipe ?** Modèle A : p = ${pf(tA.p)}. Modèle B : p = ${pf(tB.p)}. Modèle C : p = ${pf(tC.p)}${calibrated.some((r) => r.name === "B" || r.name === "C") ? "" : " (ces modèles sont mal calibrés : lecture prudente)"}. Il ${tB.p < 0.05 && tC.p < 0.05 ? "persiste, mais ne passe la correction de Holm que s'il apparaît dans le tableau 4" : "ne persiste pas à 0,05 avec au moins un des modèles par équipe, ce qui est compatible avec un simple effet d'équipe"}.`);
  const diff = KEYS.filter((_, i) => new Set(runs.map((r) => r.tests[i].p < 0.05)).size > 1).map((k) => KEY_LABEL[k]);
  L.push(`3. **Les résultats changent-ils selon le modèle ?** ${diff.length ? "Oui pour : " + diff.join(", ") + " (significatif à 0,05 pour certains modèles seulement)." : "Non : aucun test ne change de côté de 0,05 selon le modèle."}`);
  L.push(`4. **Une anomalie résiste-t-elle à toutes les validations ?** ${surviving.length ? "À examiner : " + surviving.map((k) => KEY_LABEL[k]).join(", ") + " (Holm < 0,05 pour tous les modèles calibrés)." : "Non. Aucun test ne passe Holm sur tous les modèles calibrés."}`);
  L.push(`5. **Information prédictive en plus des cotes ?** ${best.lo > 0 && nExceed <= 2 ? "Possible : à confirmer sur de nouvelles données." : "Non. Le meilleur état sélectionné donne un gain de confirmation dont l'intervalle contient 0 ou est négatif, comparable à ce que fait un jeu sans structure."}`);
  const worst = Math.min(...stab.filter((s) => s.model === "B").map((s) => s.tests[0].p));
  L.push(`6. **Stabilité entre saisons ?** Plus petite valeur p du test total précédent → résultat sur les 4 blocs avec le modèle B : ${pf(worst)}. ${worst < 0.0125 ? "Un bloc ressort ; voir le tableau 6." : "Aucun bloc ne ressort individuellement après correction (4 blocs, seuil 0,0125)."}`);
  L.push("", "## 9. Trois catégories, sans les confondre", "", "- **Anomalie statistique** : " + (surviving.length ? "voir question 4." : "aucune confirmée."), "- **Signal prédictif hors échantillon** : " + (best.lo > 0 && nExceed <= 2 ? "à confirmer." : "aucun."), "- **Rentabilité économique** : aucune. Ce rapport ne teste pas de stratégie de pari et ne recommande aucun pari.", "",
    "## 10. Limites", "", `- Le modèle B est estimé sur les 60 % anciens puis appliqué à toute la période : les forces d'équipe évoluent peut-être (le modèle C en tient compte, mais avec un lissage choisi sans optimisation).`, "- La grille de Poisson suppose l'indépendance des buts domicile et extérieur à l'intérieur d'un match ; D2 corrige les totaux, pas la corrélation.", "- Les seuils de calibration (0,005) et le lissage (k = 8, décroissance 0,98) sont des choix, pas des optimums.", "- Les données de confirmation ont déjà été vues par l'étude précédente : une vraie confirmation indépendante demande de nouvelles données collectées après aujourd'hui.", "- La disponibilité des cotes avant chaque match reste impossible à prouver à partir de la base.");
  writeFileSync("docs/RAPPORT-ROBUSTESSE-GENERATEUR.md", L.join("\n") + "\n");
  console.log(L.join("\n")); console.log(`\nDurée ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
main().catch((e) => { console.error(e); process.exit(1); });
