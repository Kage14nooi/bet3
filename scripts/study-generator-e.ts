// Modele E : generateur de reference EMPIRIQUE conditionnel (scores reels, mais selon la force offensive/defensive attendue des deux equipes).
// Candidats (sources de force x categorisation, ou noyau continu) choisis sur la validation (20 %), apprentissage 60 %, confirmation 20 % jamais utilisee pour ajuster.
// Compare a A, B, C, D1, D2 sur 11 criteres + diagnostics (par equipe, par saison, scores, log-vraisemblance).
//   npx tsx --env-file=.env.local scripts/study-generator-e.ts   (lecture seule)   STUDY_SIMS=3000 (E, E2, A) ; STUDY_SIMS_OLD=1000 (B, C, D1, D2)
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


// ======================= qualite par plage + execution =======================
function quality2(D: D, y: Uint8Array, code: Uint8Array, lo: number, hi: number): Stats {
  const T = D.T, res = [0, 0, 0], sc = new Array(D.nCat).fill(0), gf = new Array(T).fill(0), ga = new Array(T).fill(0), hf = new Array(T).fill(0), af = new Array(T).fill(0);
  const hd = new Array(7).fill(0), ad = new Array(7).fill(0), st = new Array(D.nSeasons).fill(0), cm = new Array(9).fill(0), cn = new Array(9).fill(0), c5 = new Array(9).fill(0);
  for (let i = lo; i < hi; i++) {
    const c = code[i], h = (c / 7) | 0, a = c % 7, k = y[i] * 3 + D.favBin[i];
    res[y[i]]++; sc[D.catMap[c]]++; gf[D.hT[i]] += h; gf[D.aT[i]] += a; ga[D.hT[i]] += a; ga[D.aT[i]] += h; hf[D.hT[i]] += h; af[D.aT[i]] += a;
    hd[h]++; ad[a]++; st[D.seasonOf[i]] += h + a; cm[k] += h + a; cn[k]++; c5[k] += h + a >= 5 ? 1 : 0;
  }
  return { q_res: res, q_scores: sc, q_teamFor: gf, q_teamAgainst: ga, q_teamHome: hf, q_teamAway: af, q_homeDist: hd, q_awayDist: ad, q_seasonTot: st,
    q_condTot: cm.map((v, k) => v / (cn[k] || 1)), q_cond5: c5.map((v, k) => v / (cn[k] || 1)) };
}
interface Detail { obs: number[]; mean: number[]; sd: number[]; lo: number[]; hi: number[] }
interface QRes { key: string; label: string; p: number; zmax: number; tv?: number; tv95?: number }
interface RunE { name: string; nSims: number; tests: TestRes[]; qual: Record<string, QRes[]>; detail: Record<string, Record<string, Detail>>; power: { delta: number; power: number }[] }
const DETAIL_KEYS = ["q_scores", "q_teamHome", "q_teamAway", "q_teamFor", "q_teamAgainst", "q_seasonTot", "q_homeDist", "q_awayDist"];
function runModelE(D: D, name: string, sampler: Sampler, N: number, seed: number, ranges: { name: string; lo: number; hi: number }[],
  opt: { keys?: string[]; power?: { deltas: number[]; M: number; key: string }; noQual?: boolean } = {}): RunE {
  const keys = opt.keys ?? KEYS, rng = makeRng(seed);
  const real = compute(D, D.yReal, D.codeReal);
  const rq: Record<string, Stats> = {}; if (!opt.noQual) for (const r of ranges) rq[r.name] = quality2(D, D.yReal, D.codeReal, r.lo, r.hi);
  const S: Record<string, number[][]> = {}, Q: Record<string, Record<string, number[][]>> = {};
  for (const k of keys) S[k] = []; if (!opt.noQual) for (const r of ranges) { Q[r.name] = {}; for (const [k] of QBLOCKS) Q[r.name][k] = []; }
  for (let s = 0; s < N; s++) {
    const { y, code } = sampler(D, rng); const st = compute(D, y, code); for (const k of keys) S[k].push(st[k]);
    if (!opt.noQual) for (const r of ranges) { const q = quality2(D, y, code, r.lo, r.hi); for (const [k] of QBLOCKS) Q[r.name][k].push(q[k]); }
  }
  const moments = (arr: number[][], m: number) => {
    const mean = Array.from({ length: m }, (_, j) => arr.reduce((a, v) => a + v[j], 0) / arr.length);
    const sd = mean.map((mu, j) => Math.sqrt(arr.reduce((a, v) => a + (v[j] - mu) ** 2, 0) / (arr.length - 1)) || 1e-9);
    const sorted = Array.from({ length: m }, (_, j) => arr.map((v) => v[j]).sort((a, b) => a - b));
    return { mean, sd, lo: sorted.map((c) => c[Math.floor(0.025 * arr.length)]), hi: sorted.map((c) => c[Math.floor(0.975 * arr.length)]) };
  };
  type Mo = { mean: number[]; sd: number[] };
  const maxZ = (v: number[], mo: Mo) => Math.max(...v.map((x, j) => Math.abs((x - mo.mean[j]) / mo.sd[j])));
  const sumZ = (v: number[], mo: Mo) => v.reduce((a, x, j) => a + ((x - mo.mean[j]) / mo.sd[j]) ** 2, 0);
  const tests: TestRes[] = keys.map((k) => { const mo = moments(S[k], real[k].length); const o = maxZ(real[k], mo); const c = S[k].filter((v) => maxZ(v, mo) >= o).length;
    const [lo, hi] = wilson(c, N); return { key: k, z: o, p: (1 + c) / (1 + N), lo, hi, obs: real[k], simMean: mo.mean }; });
  const qual: Record<string, QRes[]> = {}, detail: Record<string, Record<string, Detail>> = {};
  if (!opt.noQual) for (const r of ranges) {
    qual[r.name] = []; detail[r.name] = {};
    for (const [k, label] of QBLOCKS) {
      const arr = Q[r.name][k], obs = rq[r.name][k], mo = moments(arr, obs.length); const o = sumZ(obs, mo); const c = arr.filter((v) => sumZ(v, mo) >= o).length;
      const item: QRes = { key: k, label, p: (1 + c) / (1 + N), zmax: maxZ(obs, mo) };
      if (k === "q_scores") { const tot = (v: number[]) => v.reduce((a, b) => a + b, 0), tv = (v: number[]) => { const t = tot(v), tm = tot(mo.mean); return 0.5 * v.reduce((a, x, j) => a + Math.abs(x / t - mo.mean[j] / tm), 0); };
        item.tv = tv(obs); item.tv95 = arr.map(tv).sort((a, b) => a - b)[Math.floor(0.95 * N)]; }
      qual[r.name].push(item);
      if (DETAIL_KEYS.includes(k)) detail[r.name][k] = { obs, mean: mo.mean, sd: mo.sd, lo: mo.lo, hi: mo.hi };
    }
  }
  const power: RunE["power"] = [];
  if (opt.power) { const pk = opt.power.key, mo = moments(S[pk], real[pk].length); const nullMax = S[pk].map((v) => maxZ(v, mo)).sort((a, b) => a - b), thr = nullMax[Math.floor(0.95 * N)];
    for (const delta of opt.power.deltas) { const tilt = new Float64Array(D.n); for (let i = 0; i < D.n; i++) tilt[i] = D.trig[i] ? delta : 0; let hit = 0; const r2 = makeRng(seed + 777);
      for (let m = 0; m < opt.power.M; m++) { const { y, code } = sampler(D, r2, tilt); if (maxZ(compute(D, y, code)[pk], mo) >= thr) hit++; } power.push({ delta, power: hit / opt.power.M }); } }
  return { name, nSims: N, tests, qual, detail, power };
}

// ======================= modele E : candidats =======================
const VALID: boolean[][] = [0, 1, 2].map((y) => Array.from({ length: 49 }, (_, c) => resOfCell(c) === y && ((c / 7) | 0) + (c % 7) <= CAPV()));
function CAPV() { return CAP; }
const validOf = (y: number, c: number) => resOfCell(c) === y && ((c / 7) | 0) + (c % 7) <= CAP;
interface Cand { name: string; family: string; prob: (idx: number, y: number, code: number) => number; pmf: (idx: number, y: number) => Float64Array }
const tabProb = (tab: Float32Array, base: number, c: number) => tab[base + c] - (c ? tab[base + c - 1] : 0);
function tableOfPmf(size: number, idxs: number[], pmf: (idx: number, y: number) => Float64Array): Float32Array {
  const t = new Float32Array(size * 3 * 49);
  for (const idx of idxs) for (let y = 0; y < 3; y++) { const g = pmf(idx, y); let cum = 0; const base = (idx * 3 + y) * 49; for (let c = 0; c < 49; c++) { cum += g[c]; t[base + c] = cum; } t[base + 48] = 1; }
  return t;
}

function fitB(rs: Row[]) {
  const tn = [...new Set(rs.flatMap((r) => [r.h, r.a]))]; const att = new Map<string, number>(), def = new Map<string, number>(); tn.forEach((t) => { att.set(t, 1); def.set(t, 1); });
  let bh = rs.reduce((s, r) => s + r.hg, 0) / rs.length, ba = rs.reduce((s, r) => s + r.ag, 0) / rs.length;
  for (let it = 0; it < 80; it++) {
    for (const t of tn) { let nf = 0, df = 0, na = 0, da = 0;
      for (const r of rs) { if (r.h === t) { nf += r.hg; df += bh * def.get(r.a)!; na += r.ag; da += ba * att.get(r.a)!; } else if (r.a === t) { nf += r.ag; df += ba * def.get(r.h)!; na += r.hg; da += bh * att.get(r.h)!; } }
      att.set(t, nf / df); def.set(t, na / da); }
    bh = rs.reduce((s, r) => s + r.hg, 0) / rs.reduce((s, r) => s + att.get(r.h)! * def.get(r.a)!, 0);
    ba = rs.reduce((s, r) => s + r.ag, 0) / rs.reduce((s, r) => s + att.get(r.a)! * def.get(r.h)!, 0);
  }
  return { att, def, bh, ba };
}
/** B2 : forces offensives et defensives distinctes a domicile et a l'exterieur (4 parametres par equipe). */
function fitB2(rs: Row[]) {
  const tn = [...new Set(rs.flatMap((r) => [r.h, r.a]))]; const aH = new Map<string, number>(), dH = new Map<string, number>(), aA = new Map<string, number>(), dA = new Map<string, number>();
  tn.forEach((t) => { aH.set(t, 1); dH.set(t, 1); aA.set(t, 1); dA.set(t, 1); });
  let bh = rs.reduce((s, r) => s + r.hg, 0) / rs.length, ba = rs.reduce((s, r) => s + r.ag, 0) / rs.length;
  for (let it = 0; it < 60; it++) {
    for (const t of tn) { let n1 = 0, d1 = 0, n2 = 0, d2 = 0, n3 = 0, d3 = 0, n4 = 0, d4 = 0;
      for (const r of rs) { if (r.h === t) { n1 += r.hg; d1 += bh * dA.get(r.a)!; n2 += r.ag; d2 += ba * aA.get(r.a)!; } else if (r.a === t) { n3 += r.ag; d3 += ba * dH.get(r.h)!; n4 += r.hg; d4 += bh * aH.get(r.h)!; } }
      aH.set(t, n1 / d1); dH.set(t, n2 / d2); aA.set(t, n3 / d3); dA.set(t, n4 / d4); }
  }
  return { aH, dH, aA, dA, bh, ba };
}
const corr = (a: number[], b: number[]) => { const ma = a.reduce((x, y) => x + y, 0) / a.length, mb = b.reduce((x, y) => x + y, 0) / b.length; let s = 0, sa = 0, sb = 0; for (let i = 0; i < a.length; i++) { s += (a[i] - ma) * (b[i] - mb); sa += (a[i] - ma) ** 2; sb += (b[i] - mb) ** 2; } return s / Math.sqrt(sa * sb); };

async function main() {
  const t0 = Date.now(); const N_E = Number(process.env.STUDY_SIMS || 3000), N_OLD = Number(process.env.STUDY_SIMS_OLD || 1000);
  const { matches, seasons } = await loadRaw();
  const ctx = buildCtx(matches, seasons, 0, 7);
  const rows = ctx.rows.filter((r) => r.p);
  CAP = Math.max(...rows.map((r) => r.tot)); const size = Math.max(...rows.map((r) => r.idx)) + 1; const idxs = rows.map((r) => r.idx);
  const byIdx = new Map(rows.map((r) => [r.idx, r])); const seg0 = rows.filter((r) => r.seg === 0), seg1 = rows.filter((r) => r.seg === 1), seg2 = rows.filter((r) => r.seg === 2);
  const resOf = (r: Row) => (r.hg > r.ag ? 0 : r.hg === r.ag ? 1 : 2);
  console.log(`matchs ${rows.length} (apprentissage ${seg0.length}, validation ${seg1.length}, confirmation ${seg2.length}), plafond ${CAP}`);
  const log = (m: string) => console.log(`[${((Date.now() - t0) / 1000).toFixed(0)} s] ${m}`);

  // ---- sources de forces (apprentissage seulement, ou passe seulement)
  const fb = fitB(seg0); const lamHB = new Float64Array(size), lamAB = new Float64Array(size);
  for (const r of rows) { lamHB[r.idx] = fb.bh * fb.att.get(r.h)! * fb.def.get(r.a)!; lamAB[r.idx] = fb.ba * fb.att.get(r.a)! * fb.def.get(r.h)!; }
  const f2 = fitB2(seg0); const lamH2 = new Float64Array(size), lamA2 = new Float64Array(size);
  for (const r of rows) { lamH2[r.idx] = f2.bh * f2.aH.get(r.h)! * f2.dA.get(r.a)!; lamA2[r.idx] = f2.ba * f2.aA.get(r.a)! * f2.dH.get(r.h)!; }
  const lamHC = new Float64Array(size), lamAC = new Float64Array(size);
  { const wf = new Map<string, number>(), wa = new Map<string, number>(), ww = new Map<string, number>(); let sumG = 0, nG = 0, sumH = 0, sumA = 0; const rho = 0.98, k = 8;
    let i = 0; while (i < rows.length) { let j = i; while (j < rows.length && rows[j].s === rows[i].s && rows[j].r === rows[i].r) j++;
      const mu = nG ? sumG / nG : 1.4, H = sumA > 0 ? Math.min(1.8, Math.max(0.8, sumH / sumA)) : 1.15;
      for (let q = i; q < j; q++) { const r = rows[q]; const f = (t: string) => { const w = ww.get(t) ?? 0; return [((wf.get(t) ?? 0) + k * mu) / (w + k), ((wa.get(t) ?? 0) + k * mu) / (w + k)]; };
        const [ah, ch] = f(r.h), [aa, ca] = f(r.a); const base = (mu * 2) / (1 + H); lamHC[r.idx] = Math.max(0.15, H * base * (ah / mu) * (ca / mu)); lamAC[r.idx] = Math.max(0.15, base * (aa / mu) * (ch / mu)); }
      for (let q = i; q < j; q++) { const r = rows[q]; for (const [t, gF, gA] of [[r.h, r.hg, r.ag], [r.a, r.ag, r.hg]] as const) { wf.set(t, (wf.get(t) ?? 0) * rho + gF); wa.set(t, (wa.get(t) ?? 0) * rho + gA); ww.set(t, (ww.get(t) ?? 0) * rho + 1); } sumG += r.hg + r.ag; nG += 2; sumH += r.hg; sumA += r.ag; }
      i = j; } }
  const sources = [{ name: "B", H: lamHB, A: lamAB }, { name: "B2", H: lamH2, A: lamA2 }, { name: "C", H: lamHC, A: lamAC }];
  log("forces des équipes estimées");

  // ---- cellules empiriques : parent = (resultat, niveau du favori), bornes de favori calculees sur l'apprentissage
  const dAbs = (r: Row) => Math.abs((r.p as number[])[0] - (r.p as number[])[2]); const dS = seg0.map(dAbs).sort((a, b) => a - b); const fe1 = dS[Math.floor(dS.length / 3)], fe2 = dS[Math.floor((2 * dS.length) / 3)];
  const favE = new Uint8Array(size); for (const r of rows) { const d = dAbs(r); favE[r.idx] = d < fe1 ? 0 : d < fe2 ? 1 : 2; }
  const pc: Float64Array[] = Array.from({ length: 9 }, () => new Float64Array(49)); for (const r of seg0) pc[resOf(r) * 3 + favE[r.idx]][r.hg * 7 + r.ag]++;
  const parent: Float64Array[] = pc.map((arr, k) => { const y = Math.floor(k / 3); let nv = 0; for (let c = 0; c < 49; c++) if (validOf(y, c)) nv++; const s = arr.reduce((a, b) => a + b, 0) + 0.5 * nv; return Float64Array.from(arr, (v, c) => (validOf(y, c) ? (v + 0.5) / s : 0)); });
  const ALPHA = 20; const qtl = (vals: number[], K: number) => { const s = [...vals].sort((a, b) => a - b); return Array.from({ length: K - 1 }, (_, i) => s[Math.floor(((i + 1) * s.length) / K)]); };
  const binOf = (v: number, edges: number[]) => { let b = 0; while (b < edges.length && v > edges[b]) b++; return b; };
  const cands: Cand[] = [];
  const SCHEMES: [number, number][] = [[1, 1], [3, 1], [5, 1], [8, 1], [3, 3], [5, 3], [5, 5], [8, 5]];
  for (const src of sources) {
    const tot = (i: number) => src.H[i] + src.A[i], shr = (i: number) => src.H[i] / (src.H[i] + src.A[i]);
    for (const [K, J] of SCHEMES) {
      const eT = qtl(seg0.map((r) => tot(r.idx)), K), eS = qtl(seg0.map((r) => shr(r.idx)), J);
      const cell = (idx: number, y: number) => ((y * 3 + favE[idx]) * K + binOf(tot(idx), eT)) * J + binOf(shr(idx), eS);
      const cnt = new Map<number, { n: number; a: Float64Array }>(); for (const r of seg0) { const k = cell(r.idx, resOf(r)); let o = cnt.get(k); if (!o) { o = { n: 0, a: new Float64Array(49) }; cnt.set(k, o); } o.n++; o.a[r.hg * 7 + r.ag]++; }
      const pmf = (idx: number, y: number) => { const o = cnt.get(cell(idx, y)); const p = parent[y * 3 + favE[idx]]; const out = new Float64Array(49); for (let c = 0; c < 49; c++) out[c] = ((o ? o.a[c] : 0) + ALPHA * p[c]) / ((o ? o.n : 0) + ALPHA); return out; };
      const prob = (idx: number, y: number, c: number) => { const o = cnt.get(cell(idx, y)); return ((o ? o.a[c] : 0) + ALPHA * parent[y * 3 + favE[idx]][c]) / ((o ? o.n : 0) + ALPHA); };
      cands.push({ name: `${src.name} · ${K}×${J} classes`, family: src.name + ":cl", prob, pmf });
    }
    // noyau continu en (total attendu, part domicile), standardise sur l'apprentissage
    const m1 = seg0.reduce((s, r) => s + tot(r.idx), 0) / seg0.length, m2 = seg0.reduce((s, r) => s + shr(r.idx), 0) / seg0.length;
    const s1 = Math.sqrt(seg0.reduce((s, r) => s + (tot(r.idx) - m1) ** 2, 0) / seg0.length), s2 = Math.sqrt(seg0.reduce((s, r) => s + (shr(r.idx) - m2) ** 2, 0) / seg0.length);
    const ref: { x: number; z: number; c: number }[][] = [[], [], []]; for (const r of seg0) ref[resOf(r)].push({ x: (tot(r.idx) - m1) / s1, z: (shr(r.idx) - m2) / s2, c: r.hg * 7 + r.ag });
    for (const h of [0.25, 0.5, 1.0]) {
      const wts = (idx: number, y: number, w: Float64Array) => { const x = (tot(idx) - m1) / s1, z = (shr(idx) - m2) / s2; let sw = 0; for (const q of ref[y]) { const d = ((x - q.x) ** 2 + (z - q.z) ** 2) / (h * h); if (d < 18) { const wt = Math.exp(-0.5 * d); w[q.c] += wt; sw += wt; } } return sw; };
      const pmf = (idx: number, y: number) => { const w = new Float64Array(49); const sw = wts(idx, y, w); const p = parent[y * 3 + favE[idx]]; return Float64Array.from(w, (v, c) => (v + ALPHA * p[c]) / (sw + ALPHA)); };
      const prob = (idx: number, y: number, c: number) => pmf(idx, y)[c];
      cands.push({ name: `${src.name} · noyau continu h=${h}`, family: src.name + ":ker", prob, pmf });
    }
  }
  const llOf = (rs: Row[], pr: (idx: number, y: number, c: number) => number) => rs.reduce((s, r) => s + Math.log(Math.max(1e-12, pr(r.idx, resOf(r), r.hg * 7 + r.ag))), 0) / rs.length;
  const sel = cands.map((c) => ({ c, ll1: llOf(seg1, c.prob) })).sort((a, b) => b.ll1 - a.ll1);
  const E1 = sel[0].c; const E2 = (sel.find((s) => s.c.family !== E1.family) ?? sel[1]).c;
  log(`sélection faite : E = ${E1.name}, E2 = ${E2.name}`);
  const baseA = sel.find((s) => s.c.name.endsWith("1×1 classes"))!;

  // ---- tables de tirage
  const tabB = condTable(size, (i) => [lamHB[i], lamAB[i]], idxs);
  const tabC = condTable(size, (i) => [lamHC[i], lamAC[i]], idxs);
  const look: { lh: number; la: number; pw: number; pd: number }[] = []; for (let a = 1; a <= 45; a++) for (let b = 1; b <= 45; b++) { const lh = a * 0.1, la = b * 0.1, g = grid(lh, la); let pw = 0, pd = 0; for (let c = 0; c < 49; c++) { const y = resOfCell(c); if (y === 0) pw += g[c]; else if (y === 1) pd += g[c]; } look.push({ lh, la, pw, pd }); }
  const cacheD1 = new Map<number, Float64Array>();
  const gD1 = (idx: number) => { let g = cacheD1.get(idx); if (!g) { const [pw, pd] = byIdx.get(idx)!.p as number[]; let best = look[0], bd = 9; for (const l of look) { const d = (l.pw - pw) ** 2 + (l.pd - pd) ** 2; if (d < bd) { bd = d; best = l; } } g = grid(best.lh, best.la); cacheD1.set(idx, g); } return g; };
  const wTot = new Array(CAP + 1).fill(1); { const mod = new Array(CAP + 1).fill(0), obs = new Array(CAP + 1).fill(0); for (const r of seg0) { obs[r.tot]++; const g = gD1(r.idx); for (let c = 0; c < 49; c++) { const t = ((c / 7) | 0) + (c % 7); if (t <= CAP) mod[t] += g[c]; } }
    for (let t = 0; t <= CAP; t++) wTot[t] = mod[t] > 0 && obs[t] > 0 ? Math.min(5, Math.max(0.2, obs[t] / mod[t])) : 1; }
  const gD2 = (idx: number) => { const g = Float64Array.from(gD1(idx)); let s = 0; for (let c = 0; c < 49; c++) { g[c] *= wTot[((c / 7) | 0) + (c % 7)] ?? 1; s += g[c]; } for (let c = 0; c < 49; c++) g[c] /= s; return g; };
  const tabD1 = freeTable(size, gD1, idxs), tabD2 = freeTable(size, gD2, idxs);
  const tabE1 = tableOfPmf(size, idxs, E1.pmf), tabE2 = tableOfPmf(size, idxs, E2.pmf);
  log("tables de tirage prêtes");
  // log-vraisemblance conditionnelle (score observe sachant le resultat observe), validation et confirmation
  const condFree = (tab: Float32Array) => (idx: number, y: number, c: number) => { let s = 0; for (let k = 0; k < 49; k++) if (resOfCell(k) === y) s += tabProb(tab, idx * 49, k); return tabProb(tab, idx * 49, c) / s; };
  const llTable: [string, (i: number, y: number, c: number) => number][] = [["A (cellules résultat × favori)", baseA.c.prob], ["B (Poisson, équipes)", (i, y, c) => tabProb(tabB, (i * 3 + y) * 49, c)], ["C (Poisson, passé seul)", (i, y, c) => tabProb(tabC, (i * 3 + y) * 49, c)],
    ["D1 (grille cotes)", condFree(tabD1)], ["D2 (grille cotes recalée)", condFree(tabD2)], [`E (${E1.name})`, E1.prob], [`E2 (${E2.name})`, E2.prob]];
  const llRes = llTable.map(([n, p]) => ({ n, v: llOf(seg1, p), c: llOf(seg2, p) }));

  // ---- stabilite des forces d'equipe
  const fb1 = fitB(seg1), fb2 = fitB(seg2); const tn = [...fb.att.keys()];
  const stabP = { attC01: corr(tn.map((t) => fb.att.get(t)!), tn.map((t) => fb1.att.get(t)!)), attC02: corr(tn.map((t) => fb.att.get(t)!), tn.map((t) => fb2.att.get(t)!)), defC01: corr(tn.map((t) => fb.def.get(t)!), tn.map((t) => fb1.def.get(t)!)), defC02: corr(tn.map((t) => fb.def.get(t)!), tn.map((t) => fb2.def.get(t)!)),
    attSpread: Math.max(...tn.map((t) => fb.att.get(t)!)) / Math.min(...tn.map((t) => fb.att.get(t)!)), defSpread: Math.max(...tn.map((t) => fb.def.get(t)!)) / Math.min(...tn.map((t) => fb.def.get(t)!)) };

  const D1 = prepare(rows, "toutes les données");
  const rg = (s: number) => { let lo = D1.n, hi = 0; for (let i = 0; i < D1.n; i++) if (D1.seg[i] === s) { lo = Math.min(lo, i); hi = Math.max(hi, i + 1); } return { lo, hi }; };
  const ranges = [{ name: "all", lo: 0, hi: D1.n }, { name: "seg1", ...rg(1) }, { name: "seg2", ...rg(2) }];
  const models: [string, Sampler, number][] = [["A", samplerA, N_E], ["E", samplerCond(tabE1), N_E], ["E2", samplerCond(tabE2), N_E], ["B", samplerCond(tabB), N_OLD], ["C", samplerCond(tabC), N_OLD], ["D1", samplerFree(tabD1), N_OLD], ["D2", samplerFree(tabD2), N_OLD]];
  const runs: RunE[] = [];
  for (const [name, smp, n] of models) { runs.push(runModelE(D1, name, smp, n, 500 + runs.length, ranges, { power: name === "A" || name === "E" ? { deltas: [0.02, 0.04], M: 150, key: "mi_prevTot" } : undefined })); log(`modèle ${name} : ${n} simulations faites`); }
  // ---- stabilite des tests entre blocs de saisons
  const sIds = [...new Set(rows.map((r) => r.s))]; const blocks = [0, 1, 2, 3].map((b) => new Set(sIds.slice(Math.floor((b * sIds.length) / 4), Math.floor(((b + 1) * sIds.length) / 4))));
  const stab: { block: number; model: string; n: number; tests: TestRes[] }[] = [];
  for (let b = 0; b < 4; b++) { const Db = prepare(rows.filter((r) => blocks[b].has(r.s)), "bloc"); for (const [name, smp] of models.filter((m) => m[0] === "A" || m[0] === "E" || m[0] === "E2")) stab.push({ block: b + 1, model: name, n: Db.n, tests: runModelE(Db, name, smp, 800, 900 + b, [], { keys: ["mi_prevTot", "mi_prev2", "round_var", "season_scores"], noQual: true }).tests }); }
  log("stabilité par blocs faite");
  // ---- predictif (cotes + etats), nul = modele E
  const cov: Cov = { lamH: lamHC, lamA: lamAC }; const realCode = Uint8Array.from(rows.map((r) => r.hg * 7 + r.ag));
  const mk = markov2(rows, D1, D1.yReal, realCode, cov); const best = mk.reduce((a, b) => (b.seg1 > a.seg1 ? b : a));
  const rngN = makeRng(555); const nullZ: number[] = []; for (let s = 0; s < 40; s++) { const { y, code } = models[1][1](D1, rngN); const r = markov2(rows, D1, y, code, cov); const bb = r.reduce((a, c) => (c.seg1 > a.seg1 ? c : a)); nullZ.push(bb.seg2 / (bb.se2 || 1)); }
  const zBest = best.seg2 / best.se2, nExceed = nullZ.filter((z) => z >= zBest).length;

  // ======================= rapport =======================
  const f = (x: number, d = 4) => x.toFixed(d); const pmin = (n: number) => 1 / (n + 1);
  const pf = (p: number, n: number) => (p <= pmin(n) + 1e-12 ? `≤ ${f(pmin(n), 4)}` : f(p, 4));
  const teamNames: string[] = []; { const m = new Map<string, number>(); for (const r of rows) for (const t of [r.h, r.a]) if (!m.has(t)) { m.set(t, m.size); teamNames.push(t); } }
  const adequate = (r: RunE, rn: string) => r.qual[rn].every((q) => q.p >= 0.005);
  const okAll = runs.map((r) => adequate(r, "all")), okConf = runs.map((r) => adequate(r, "seg2"));
  const okFull = runs.map((_, i) => okAll[i] && okConf[i]);
  const L: string[] = [];
  L.push("# Robustesse du générateur de référence — modèle E", "", `Généré le ${new Date().toISOString().slice(0, 10)} par \`scripts/study-generator-e.ts\` (lecture seule ; aucune table Neon, page, fonctionnalité ni ancien module d'étude modifié). ${rows.length} matchs avec cotes, ${D1.rounds.length} journées, ${D1.nSeasons} saisons.`, "",
    `Découpage chronologique : apprentissage ${seg0.length} matchs (60 %), validation ${seg1.length} (20 %), confirmation ${seg2.length} (20 %). Simulations : ${N_E} pour A, E et E2, ${N_OLD} pour B, C, D1 et D2.`, "");
  L.push("## 1. Principe du modèle E", "", "Le résultat de chaque match est tiré d'après les cotes sans marge (comme A). Le score est ensuite tiré **parmi les scores réellement observés** (donc pas de loi de Poisson), mais dans un groupe de matchs comparables : même résultat, même niveau de favori, et même profil de buts attendus. Le profil est le total de buts attendu et la part du domicile, calculés à partir des forces offensives et défensives des deux équipes. Les fréquences de la cellule sont mélangées à celles de la cellule parente (résultat × favori) avec un poids de 20 matchs, pour éviter les cellules trop petites. Le plafond de " + CAP + " buts est respecté : seuls les scores possibles sont tirés.", "",
    "Trois sources de forces ont été comparées. **B** : une force offensive et défensive par équipe, ajustée sur l'apprentissage. **B2** : forces distinctes à domicile et à l'extérieur (4 paramètres par équipe). **C** : forces estimées avec le passé seulement, mises à jour à la fin de chaque journée, ce qui prend en compte l'évolution dans le temps. Pour chacune, 8 découpages en classes (de 1×1 à 8×5, sans imposer 3 niveaux) et 3 variantes à noyau continu (approche continue, pas de classes) ont été testés. Le choix se fait uniquement sur la validation.", "");
  L.push("### Sélection sur la validation (log-vraisemblance moyenne du score observé, par match ; plus haut = mieux)", "", "| Rang | Candidat | Validation | Confirmation (lecture seule) |", "|---|---|---|---|");
  sel.slice(0, 12).forEach((s, i) => L.push(`| ${i + 1} | ${s.c.name} | ${f(s.ll1, 5)} | ${f(llOf(seg2, s.c.prob), 5)} |`));
  L.push("", `Candidat 1×1 (équivalent du modèle A estimé sur l'apprentissage) : validation ${f(baseA.ll1, 5)}. Retenu : **E = ${E1.name}** ; variante de sensibilité : **E2 = ${E2.name}**. ${sel.length} candidats évalués : le choix du meilleur sur ${seg1.length} matchs comporte un risque de surajustement à la validation, d'où le contrôle sur la confirmation ci-dessus et plus bas.`, "");
  L.push("### Log-vraisemblance du score sachant le résultat, tous modèles", "", "| Modèle | Validation | Confirmation |", "|---|---|---|", ...llRes.map((x) => `| ${x.n} | ${f(x.v, 5)} | ${f(x.c, 5)} |`), "");
  L.push("### Stabilité des paramètres d'équipe (modèle B ajusté séparément sur chaque période)", "", `- Corrélation entre équipes de la force offensive : apprentissage↔validation ${f(stabP.attC01, 3)}, apprentissage↔confirmation ${f(stabP.attC02, 3)}.`, `- Force défensive : ${f(stabP.defC01, 3)} et ${f(stabP.defC02, 3)}.`, `- Écart entre la meilleure et la moins bonne équipe : attaque ×${f(stabP.attSpread, 2)}, défense ×${f(stabP.defSpread, 2)}.`, "- Une corrélation proche de 0 signifierait que les forces d'équipe ne se conservent pas dans le temps, donc que l'effet « équipe » est faible ou instable.", "");
  L.push("## 2. Qualité : 11 critères, plus effet mesuré", "", "Pour chaque critère : valeur p de l'écart cumulé (très petite = le modèle ne reproduit pas ce critère) et plus grand écart d'une composante en écarts-types (zmax). Un critère est jugé raté si p < 0,005. Ce seuil n'est pas le seul juge : zmax donne la taille de l'écart, et la section 3 montre les distributions.", "");
  for (const rn of ["all", "seg2"]) {
    L.push(`### ${rn === "all" ? "Toutes les données" : "Confirmation seule (20 % les plus récents, jamais utilisés pour ajuster E)"}`, "", "| Critère | " + runs.map((r) => r.name).join(" | ") + " |", "|---|" + runs.map(() => "---").join("|") + "|");
    QBLOCKS.forEach(([k, label], qi) => L.push(`| ${label} | ${runs.map((r) => { const q = r.qual[rn][qi]; return `${pf(q.p, r.nSims)}${q.p < 0.005 ? " ✗" : ""} (z ${f(q.zmax, 1)})`; }).join(" | ")} |`));
    L.push("", ...runs.map((r) => `- ${r.name} : ${adequate(r, rn) ? "aucun critère raté" : "ratés : " + r.qual[rn].filter((q) => q.p < 0.005).map((q) => q.label).join(", ")}`), "");
  }
  L.push("### Distance entre distribution de scores observée et simulée (variation totale, 0 = identique)", "", "| Modèle | Toutes données | Seuil 95 % du hasard | Confirmation | Seuil 95 % du hasard |", "|---|---|---|---|---|", ...runs.map((r) => { const a = r.qual.all.find((q) => q.key === "q_scores")!, c = r.qual.seg2.find((q) => q.key === "q_scores")!; return `| ${r.name} | ${f(a.tv!, 4)} | ${f(a.tv95!, 4)} | ${f(c.tv!, 4)} | ${f(c.tv95!, 4)} |`; }), "");
  L.push("## 3. Diagnostics détaillés du modèle E", "");
  const catLabel: string[] = Array.from({ length: D1.nCat }, () => ""); { const per: number[][] = Array.from({ length: D1.nCat }, () => []); for (let c = 0; c < 49; c++) per[D1.catMap[c]].push(c); per.forEach((cs, k) => { catLabel[k] = cs.length === 1 ? `${(cs[0] / 7) | 0}-${cs[0] % 7}` : "autres"; }); }
  for (const rn of ["all", "seg2"]) {
    const d = runs[1].detail[rn].q_scores; const tot = d.obs.reduce((a, b) => a + b, 0), tm = d.mean.reduce((a, b) => a + b, 0);
    L.push(`### Scores exacts, modèle E, ${rn === "all" ? "toutes données" : "confirmation"} (fréquence observée, moyenne simulée, intervalle 95 % des simulations, écart en σ)`, "", "| Score | Observé | Simulé | Intervalle 95 % | z | Écart |", "|---|---|---|---|---|---|");
    d.obs.map((o, k) => ({ k, o })).sort((a, b) => d.mean[b.k] - d.mean[a.k]).forEach(({ k, o }) => { const z = (o - d.mean[k]) / d.sd[k]; L.push(`| ${catLabel[k]} | ${f((100 * o) / tot, 2)} % | ${f((100 * d.mean[k]) / tm, 2)} % | ${f((100 * d.lo[k]) / tm, 2)}–${f((100 * d.hi[k]) / tm, 2)} % | ${f(z, 1)} | ${z >= 0 ? "+" : "−"}${"█".repeat(Math.min(12, Math.round(Math.abs(z) * 2)))} |`); });
    L.push("");
  }
  const zs = (dt: Detail) => dt.obs.map((o, k) => (o - dt.mean[k]) / dt.sd[k]);
  const cnt3 = (z: number[]) => z.filter((v) => Math.abs(v) > 3).length;
  L.push("### Par équipe et par saison (|z| > 3 attendu pour moins de 0,3 % des composantes)", "", "| Critère | " + runs.map((r) => r.name).join(" | ") + " |", "|---|" + runs.map(() => "---").join("|") + "|");
  for (const [k, label] of [["q_teamFor", "Buts marqués par équipe"], ["q_teamAgainst", "Buts encaissés par équipe"], ["q_teamHome", "Buts à domicile par équipe"], ["q_teamAway", "Buts à l'extérieur par équipe"], ["q_seasonTot", "Total de buts par saison"]] as const)
    L.push(`| ${label} (composantes avec |z|>3 / total, max |z|) | ${runs.map((r) => { const z = zs(r.detail.all[k]); return `${cnt3(z)}/${z.length}, ${f(Math.max(...z.map(Math.abs)), 1)}`; }).join(" | ")} |`);
  L.push("", "Équipes les plus éloignées pour E (toutes données) :");
  { const out: string[] = []; for (const k of ["q_teamFor", "q_teamAgainst", "q_teamHome", "q_teamAway"]) zs(runs[1].detail.all[k]).forEach((z, i) => out.push(`${String(Math.abs(z).toFixed(3)).padStart(8, "0")}|${k.replace("q_", "")} ${teamNames[i]} z=${z.toFixed(1)}`)); out.sort().reverse().slice(0, 6).forEach((x) => L.push(`- ${x.split("|")[1]}`)); }
  { const dz = zs(runs[1].detail.all.q_seasonTot); const worst = dz.map((z, i) => ({ z, i })).sort((a, b) => Math.abs(b.z) - Math.abs(a.z)).slice(0, 3); L.push("", "Saisons les plus éloignées pour E : " + worst.map((w) => `n°${w.i + 1} (z=${w.z.toFixed(1)})`).join(", ") + "."); }
  L.push("", "## 4. Verdict de calibration", "", "| Modèle | Toutes données | Confirmation | Utilisable pour conclure |", "|---|---|---|---|", ...runs.map((r, i) => `| ${r.name} | ${okAll[i] ? "calibré" : "raté (" + r.qual.all.filter((q) => q.p < 0.005).length + " critères)"} | ${okConf[i] ? "calibré" : "raté (" + r.qual.seg2.filter((q) => q.p < 0.005).length + " critères)"} | ${okFull[i] ? "oui" : "non"} |`), "");
  const usable = runs.filter((_, i) => okFull[i]);
  L.push(usable.length ? `Modèles utilisables : ${usable.map((r) => r.name).join(", ")}.` : "**Aucun modèle n'est suffisamment calibré : aucune conclusion statistique fiable ne peut être tirée des comparaisons ci-dessous.** Elles sont montrées pour mémoire.", "");
  L.push("## 5. Tests refaits avec chaque modèle", "", "Valeur p Monte-Carlo (rang corrigé (1+c)/(1+N)) avec intervalle de Wilson 95 % sur la part de simulations dépassant la donnée réelle (incertitude due au nombre de simulations) et p corrigée par Holm sur les " + KEYS.length + " tests. Une cellule marquée ⚠ vient d'un modèle non utilisable.", "",
    "| Test | " + runs.map((r) => r.name).join(" | ") + " |", "|---|" + runs.map(() => "---").join("|") + "|");
  const holmBy = runs.map((r) => holm(r.tests.map((t) => t.p)));
  KEYS.forEach((k, ki) => L.push(`| ${KEY_LABEL[k]} | ${runs.map((r, mi2) => { const t = r.tests[ki]; return `${pf(t.p, r.nSims)} [${f(t.lo, 3)}–${f(t.hi, 3)}] H ${pf(holmBy[mi2][ki], r.nSims)}${okFull[mi2] ? "" : " ⚠"}`; }).join(" | ")} |`));
  const ik = KEYS.indexOf("mi_prevTot");
  L.push("", `Information mutuelle total précédent → résultat : observée ${runs[0].tests[ik].obs[0].toPrecision(4)} ; moyennes simulées ${runs.map((r) => `${r.name} ${r.tests[ik].simMean[0].toPrecision(4)}`).join(", ")}.`, "");
  L.push("## 6. Puissance des tests", "", "Effet injecté : la probabilité de victoire à domicile augmente de δ quand l'équipe à domicile a fait au moins 4 buts au match précédent. Puissance = part de 150 jeux modifiés où le test d'information mutuelle passe sous 0,05.", "", "| Modèle | +2 points | +4 points |", "|---|---|---|", ...runs.filter((r) => r.power.length).map((r) => `| ${r.name} | ${f(r.power[0].power * 100, 0)} % | ${f(r.power[1].power * 100, 0)} % |`), "");
  L.push("## 7. Stabilité des tests entre 4 blocs de saisons", "", "| Bloc (matchs) | Modèle | Info. mutuelle total précédent | Entropie ordre 2 | Dépendances journée | Scores par saison |", "|---|---|---|---|---|---|", ...stab.map((s) => `| ${s.block} (${s.n}) | ${s.model} | ${s.tests.map((t) => pf(t.p, 800)).join(" | ")} |`), "");
  L.push("## 8. Information prédictive par rapport aux cotes", "", "Même protocole qu'avant : facteur appris sur l'apprentissage selon un état, sélection du meilleur état sur la validation, lecture sur la confirmation. Gain = perte logarithmique des cotes moins celle du modèle (positif = mieux que les cotes).", "", "| État | Validation | Confirmation | IC 95 % |", "|---|---|---|---|", ...mk.map((m) => `| ${m.name} | ${f(m.seg1, 5)} | ${f(m.seg2, 5)} | ${f(m.lo, 5)} à ${f(m.hi, 5)} |`), "",
    `État retenu : **${best.name}**, gain de confirmation ${f(best.seg2, 5)} (z = ${f(zBest, 2)}) ; avec le modèle E sans structure, ${nExceed}/40 jeux simulés font aussi bien ou mieux (z moyen simulé ${f(nullZ.reduce((a, b) => a + b, 0) / nullZ.length, 2)}).`, "");
  L.push("## 9. Réponses", "");
  const eIdx = 1, nFail = runs[eIdx].qual.all.filter((q) => q.p < 0.005).length, nFailC = runs[eIdx].qual.seg2.filter((q) => q.p < 0.005).length;
  L.push(`1. **Le modèle E reproduit-il correctement les données ?** ${okFull[eIdx] ? "Oui : aucun critère raté ni sur toutes les données ni sur la confirmation." : `Pas entièrement : ${nFail} critère(s) raté(s) sur toutes les données, ${nFailC} sur la confirmation.`} Distance de scores : ${f(runs[eIdx].qual.all.find((q) => q.key === "q_scores")!.tv!, 4)} (seuil du hasard ${f(runs[eIdx].qual.all.find((q) => q.key === "q_scores")!.tv95!, 4)}).`);
  L.push(`2. **Critères réussis et ratés par E :** réussis : ${runs[eIdx].qual.all.filter((q) => q.p >= 0.005).map((q) => q.label).join(", ") || "aucun"}. Ratés : ${runs[eIdx].qual.all.filter((q) => q.p < 0.005).map((q) => q.label).join(", ") || "aucun"}.`);
  const tE = runs[1].tests[ik], tE2 = runs[2].tests[ik], tA = runs[0].tests[ik];
  L.push(`3. **Le signal d'information mutuelle persiste-t-il ?** Valeur p : A ${pf(tA.p, runs[0].nSims)}, E ${pf(tE.p, runs[1].nSims)}, E2 ${pf(tE2.p, runs[2].nSims)}. ${usable.length ? (usable.every((r) => r.tests[ik].p < 0.05) ? "Il persiste avec les modèles utilisables." : "Il ne persiste pas avec au moins un modèle utilisable.") : "Aucun modèle utilisable : on ne peut ni l'affirmer ni l'écarter."} Holm : ${runs.slice(0, 3).map((r, i) => pf(holmBy[i][ik], r.nSims)).join(", ")}.`);
  const changes = KEYS.filter((_, i) => new Set(runs.map((r) => r.tests[i].p < 0.05)).size > 1).map((k) => KEY_LABEL[k]);
  L.push(`4. **Les dépendances précédentes sont-elles réelles ou liées aux modèles ?** ${changes.length ? "Les tests suivants changent de côté de 0,05 selon le modèle : " + changes.join(", ") + ". " : "Aucun test ne change de côté. "}${usable.length ? "" : "Aucun modèle n'étant utilisable, on ne peut pas dire laquelle des deux explications est la bonne. "}Les écarts très forts obtenus avec des modèles qui ratent la distribution des scores sont la piste d'un artefact.`);
  const surv = KEYS.filter((_, ki) => usable.length > 0 && usable.every((r) => holmBy[runs.indexOf(r)][ki] < 0.05));
  L.push(`5. **Anomalie confirmée ?** ${usable.length ? (surv.length ? "À examiner : " + surv.map((k) => KEY_LABEL[k]).join(", ") + "." : "Non : aucun test ne passe Holm avec tous les modèles utilisables.") : "Non. Aucun modèle n'est suffisamment calibré : aucune anomalie ne peut être présentée comme confirmée."}`);
  L.push(`6. **Amélioration prédictive hors échantillon ?** ${best.lo > 0 && nExceed <= 2 ? "Possible, à confirmer sur de nouvelles données." : "Non : gain de confirmation de " + f(best.seg2, 5) + ", intervalle " + f(best.lo, 5) + " à " + f(best.hi, 5) + "."}`);
  L.push("", "## 10. Trois catégories", "", "- **Anomalie statistique** : " + (usable.length && surv.length ? "voir question 5." : "aucune confirmée."), "- **Signal prédictif** : " + (best.lo > 0 && nExceed <= 2 ? "à confirmer." : "aucun."), "- **Rentabilité économique** : aucune ; aucune stratégie de pari n'est testée ni recommandée.", "",
    "## 11. Limites", "", "- Les forces d'équipe de B et B2 sont estimées sur l'apprentissage seulement ; si elles évoluent, seul C en tient compte (lissage et décroissance choisis, non optimisés).", `- Le choix de E parmi ${sel.length} candidats se fait sur ${seg1.length} matchs ; la confirmation sert de contrôle, pas d'ajustement.`, "- Les tests d'anomalie portent sur toute la période et les 20 % de confirmation ont déjà été vus par les études précédentes ; une vraie confirmation indépendante demande de nouvelles données.", "- Le simulateur E ne reproduit pas la dépendance éventuelle d'un score avec l'historique récent de l'équipe (c'est précisément ce que les tests recherchent).", "- La disponibilité des cotes avant le match reste invérifiable.");
  writeFileSync("docs/RAPPORT-ROBUSTESSE-GENERATEUR-E.md", L.join("\n") + "\n");
  console.log(L.join("\n")); console.log(`\nDurée ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
main().catch((e) => { console.error(e); process.exit(1); });
