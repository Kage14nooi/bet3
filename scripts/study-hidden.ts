// Recherche de structures cachees (methodes NOUVELLES par rapport aux etudes precedentes).
// Deja fait avant (non refait ici) : autocorrelation lineaire, Ljung-Box, runs test, Fourier, repetition a distance (score/1N2/total),
//   transitions chi2 d'equipe, schemas miroir, phases par fenetres, CUSUM, heure, backtests ROI.
// Ici : information mutuelle, entropie conditionnelle (Markov ordre 1-3), motifs/serie rares, repetitions de scores par equipe et par affiche,
//   dependances dans la journee et entre journees, evenements declencheurs, heterogeneite entre saisons, periodicite (max sur beaucoup de periodes),
//   le tout compare a un GENERATEUR DE REFERENCE simule : resultat tire d'apres les cotes sans marge, score tire dans la distribution reelle
//   (meme plafond, meme structure saison/journee/equipes), independance garantie. Valeur p = rang de la donnee reelle parmi N simulations.
//   Puis modele de Markov valide chronologiquement (60/20/20) contre les cotes.
//   npx tsx --env-file=.env.local scripts/study-hidden.ts        (lecture seule)   STUDY_SIMS=1000 (defaut)
import { writeFileSync } from "node:fs";
import { loadRaw } from "../lib/audit/data";
import { buildCtx, fairProbs, type Row } from "../lib/audit/context";
import { holm, benjaminiHochberg, makeRng } from "../lib/audit/stats";

const N_SIMS = Number(process.env.STUDY_SIMS || 1000);
const NP = 60; // periodes testees 2..60

interface D {
  n: number; T: number; hT: Int16Array; aT: Int16Array; pW: Float64Array; pD: Float64Array; pL: Float64Array;
  yReal: Uint8Array; codeReal: Uint8Array; seasonOf: Int16Array; hour: Int8Array; rpos: Int8Array;
  rounds: number[][]; roundSeason: number[]; nSeasons: number; favBin: Uint8Array; seg: Uint8Array;
  catMap: Int8Array; nCat: number; thr: [number, number, number]; mu: number; label: string;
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
    catMap, nCat, thr: [q(wins, 0.88), q(draws, 0.88), q(big, 0.88)], mu, label };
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

const LABELS: Record<string, string> = {
  mi_prev1: "Information mutuelle : résultat précédent de l'équipe → résultat (V/N/D)",
  mi_prev2: "Entropie conditionnelle : 2 derniers résultats de l'équipe (Markov ordre 2)",
  mi_prev3: "Entropie conditionnelle : 3 derniers résultats de l'équipe (Markov ordre 3)",
  mi_prevTot: "Information mutuelle : total de buts précédent de l'équipe → résultat",
  mi_pair: "Dépendance conditionnelle : (résultat précédent domicile × résultat précédent extérieur) → résultat du match",
  mi_lags: "Information mutuelle entre résultats à distance 1 à 20 matchs (non linéaire, max)",
  pat4: "Séquences rares : 81 motifs V/N/D de 4 matchs par équipe (écart max aux fréquences simulées)",
  pat5: "Séquences rares : 243 motifs V/N/D de 5 matchs par équipe (écart max aux fréquences simulées)",
  streaks: "Longueur des séries (V, N, D, invaincu, sans victoire) par équipe",
  rep_team: "Répétition du même score / même total que 1, 2, 3 matchs avant pour une équipe",
  rep_fixture: "Même affiche (dom/ext) rejouée : même score, même total, même résultat que la fois d'avant",
  mod_rows: "Cycles : victoires domicile selon (n° de match modulo m), m = 2 à 60",
  round_var: "Dépendances dans la journée : variance des écarts V / N / total de buts sur les 10 matchs",
  round_distinct: "Diversité des scores dans une journée (nombre moyen de scores différents sur 10)",
  round_dup: "Journées au contenu de scores identique (même multiensemble de 10 scores)",
  interround: "Dépendances entre journées successives (décalage 1 à 3, V / N / total)",
  after_event: "Changement après un événement (journée à beaucoup de V, de N, de totaux ≥ 5) : journée suivante",
  season_het: "Changement entre saisons : hétérogénéité des écarts V / N / total par saison",
  season_scores: "Changement entre saisons : distribution des scores exacts par saison",
  mod_round_W: "Cycles : écart des victoires par journée selon (n° de journée modulo m), m = 2 à 60",
  mod_round_D: "Cycles : écart des nuls par journée selon (n° de journée modulo m)",
  mod_round_T: "Cycles : écart des totaux de buts par journée selon (n° de journée modulo m)",
};

interface TestOut { key: string; label: string; kind: string; obs: number[]; z: number; p: number; detail: string }
function analyze(D: D, nSims: number, seed: number, onProg?: (i: number) => void): TestOut[] {
  const rng = makeRng(seed); const n = D.n;
  // reservoirs de scores par (resultat, favori)
  const pools: number[][] = Array.from({ length: 9 }, () => []);
  for (let i = 0; i < n; i++) pools[D.yReal[i] * 3 + D.favBin[i]].push(D.codeReal[i]);
  const real = compute(D, D.yReal, D.codeReal);
  const keys = Object.keys(real); const sims: Record<string, number[][]> = Object.fromEntries(keys.map((k) => [k, []]));
  for (let s = 0; s < nSims; s++) {
    const y = new Uint8Array(n), code = new Uint8Array(n);
    for (let i = 0; i < n; i++) { const u = rng(); y[i] = u < D.pW[i] ? 0 : u < D.pW[i] + D.pD[i] ? 1 : 2; const pl = pools[y[i] * 3 + D.favBin[i]]; code[i] = pl[Math.floor(rng() * pl.length)]; }
    const st = compute(D, y, code); for (const k of keys) sims[k].push(st[k]);
    if (onProg && s % 100 === 0) onProg(s);
  }
  const out: TestOut[] = [];
  for (const k of keys) {
    const S = sims[k], m = real[k].length;
    const mean = real[k].map((_, j) => S.reduce((a, v) => a + v[j], 0) / nSims);
    const sd = real[k].map((_, j) => Math.sqrt(S.reduce((a, v) => a + (v[j] - mean[j]) ** 2, 0) / (nSims - 1)) || 1e-12);
    const zv = (v: number[]) => v.map((x, j) => (x - mean[j]) / sd[j]);
    const maxZ = (v: number[]) => Math.max(...zv(v).map(Math.abs));
    const sumZ = (v: number[]) => zv(v).reduce((a, x) => a + x * x, 0);
    const pRank = (f: (v: number[]) => number) => { const o = f(real[k]); let c = 0; for (const v of S) if (f(v) >= o) c++; return { o, p: (1 + c) / (1 + nSims) }; };
    const a = pRank(maxZ);
    out.push({ key: k, label: LABELS[k], kind: m === 1 ? "valeur" : "max |z|", obs: real[k], z: a.o, p: a.p, detail: m === 1 ? `observé ${real[k][0].toPrecision(5)} · simulé ${mean[0].toPrecision(5)} ± ${sd[0].toPrecision(3)}` : `${m} composantes, plus grand écart ${a.o.toFixed(2)} σ à la composante ${zv(real[k]).map(Math.abs).indexOf(a.o) + 1}` });
    if (m > 1) { const b = pRank(sumZ); out.push({ key: k + "#chi", label: LABELS[k] + " — écart cumulé", kind: "Σ z²", obs: real[k], z: b.o, p: b.p, detail: `Σ z² = ${b.o.toFixed(1)} pour ${m} composantes (attendu ≈ ${m})` }); }
  }
  return out;
}

// ---------- modele de Markov valide chronologiquement ----------
function markov(rows: Row[], D: D, y: Uint8Array): { name: string; seg1: number; seg2: number; se2: number; n2: number }[] {
  const n = D.n; const hist = new Map<string, number[]>(); const tot = new Map<string, number>();
  const st: Record<string, Int16Array> = { prev1: new Int16Array(n), prev2: new Int16Array(n), prevTot: new Int16Array(n), hour: new Int16Array(n), roundPos: new Int16Array(n) };
  const cls = (v: number[] | undefined, k: number) => (v && v.length >= k ? v.slice(-k).reduce((a, x) => a * 3 + x, 0) : (k === 1 ? 3 : 9));
  const tb = (t: number | undefined) => (t === undefined ? 6 : Math.min(Math.max(t - 1, 0), 5));
  rows.forEach((r, i) => {
    st.prev1[i] = cls(hist.get(r.h), 1) * 4 + cls(hist.get(r.a), 1);
    st.prev2[i] = cls(hist.get(r.h), 2) * 10 + cls(hist.get(r.a), 2);
    st.prevTot[i] = tb(tot.get(r.h)) * 7 + tb(tot.get(r.a)); st.hour[i] = D.hour[i]; st.roundPos[i] = D.rpos[i];
    const hr = y[i], ar = 2 - y[i];
    for (const [t, rr] of [[r.h, hr], [r.a, ar]] as const) { const v = hist.get(t) || []; v.push(rr); if (v.length > 3) v.shift(); hist.set(t, v); tot.set(t, r.tot); }
  });
  const ps = [D.pW, D.pD, D.pL]; const res: { name: string; seg1: number; seg2: number; se2: number; n2: number }[] = [];
  for (const name of Object.keys(st)) {
    const S = st[name], K = 1 + Math.max(...S); const O = new Float64Array(K * 3), E = new Float64Array(K * 3);
    for (let i = 0; i < n; i++) if (D.seg[i] === 0) for (let k = 0; k < 3; k++) { O[S[i] * 3 + k] += y[i] === k ? 1 : 0; E[S[i] * 3 + k] += ps[k][i]; }
    const lam = 30;
    const gain = (i: number) => { const w = [0, 1, 2].map((k) => ps[k][i] * ((O[S[i] * 3 + k] + lam) / (E[S[i] * 3 + k] + lam))); const z = w[0] + w[1] + w[2]; return Math.log(ps[y[i]][i]) * -1 - -Math.log(w[y[i]] / z); };
    // gain = logloss(cotes) - logloss(modele), positif = le modele fait mieux
    const g = (i: number) => { const w = [0, 1, 2].map((k) => ps[k][i] * ((O[S[i] * 3 + k] + lam) / (E[S[i] * 3 + k] + lam))); const z = w[0] + w[1] + w[2]; return -Math.log(ps[y[i]][i]) + Math.log(w[y[i]] / z); };
    void gain;
    const a1: number[] = [], a2: number[] = []; for (let i = 0; i < n; i++) { if (D.seg[i] === 1) a1.push(g(i)); else if (D.seg[i] === 2) a2.push(g(i)); }
    const m = (a: number[]) => a.reduce((s, x) => s + x, 0) / (a.length || 1); const m2 = m(a2);
    res.push({ name, seg1: m(a1), seg2: m2, se2: Math.sqrt(a2.reduce((s, x) => s + (x - m2) ** 2, 0) / Math.max(1, a2.length - 1) / (a2.length || 1)), n2: a2.length });
  }
  return res;
}

async function main() {
  const t0 = Date.now();
  const { matches, seasons } = await loadRaw();
  const ctx = buildCtx(matches, seasons, 0, 7);
  const rows = ctx.rows.filter((r) => r.p);
  const complete = new Set(ctx.seasons.filter((s) => s.rounds >= 38 && s.matches >= 380).map((s) => s.id));
  console.log(`matchs étudiés: ${rows.length}, saisons complètes: ${complete.size}`);
  const D1 = prepare(rows, "toutes les données");
  const t1 = analyze(D1, N_SIMS, 11, (i) => process.stdout.write(`\rsimulations ${i}/${N_SIMS}`));
  console.log("");
  const rows2 = rows.filter((r) => complete.has(r.s)); const D2 = prepare(rows2, "saisons complètes seules");
  const t2 = analyze(D2, Math.max(300, Math.floor(N_SIMS / 2)), 23, (i) => process.stdout.write(`\rrobustesse ${i}`));
  console.log("");
  // correction multiple (sur l'analyse principale)
  const pv = t1.map((t) => t.p); const hp = holm(pv), bh = benjaminiHochberg(pv);
  const pmin = 1 / (N_SIMS + 1);
  // modele de Markov
  const mk = markov(rows, D1, D1.yReal);
  // nul du modele : meme procedure sur 40 jeux simules
  const rng = makeRng(99); const pools: number[][] = Array.from({ length: 9 }, () => []); for (let i = 0; i < D1.n; i++) pools[D1.yReal[i] * 3 + D1.favBin[i]].push(D1.codeReal[i]);
  const nullBest: number[] = [];
  for (let s = 0; s < 40; s++) { const y = new Uint8Array(D1.n); for (let i = 0; i < D1.n; i++) { const u = rng(); y[i] = u < D1.pW[i] ? 0 : u < D1.pW[i] + D1.pD[i] ? 1 : 2; } const r = markov(rows, D1, y); const best = r.reduce((a, b) => (b.seg1 > a.seg1 ? b : a)); nullBest.push(best.seg2 / (best.se2 || 1)); }
  const best = mk.reduce((a, b) => (b.seg1 > a.seg1 ? b : a));

  const L: string[] = [];
  const f = (x: number, d = 4) => x.toFixed(d);
  const pf = (p: number) => (p <= pmin + 1e-12 ? `< ${f(pmin, 4)}` : f(p, 4));
  L.push("# Recherche de structures cachées dans le générateur", "", `Généré le ${new Date().toISOString().slice(0, 10)} par \`scripts/study-hidden.ts\` (lecture seule). ${rows.length} matchs avec cotes, ${D1.rounds.length} journées, ${D1.nSeasons} saisons, ${N_SIMS} simulations de référence.`, "");
  L.push("## Méthode", "", "- **Générateur de référence** : pour chaque match réel, le résultat est tiré au hasard d'après les cotes sans marge ; le score est tiré dans la distribution réelle des scores du même résultat et du même niveau de favori (donc plafond de 6 buts et fréquences de scores respectés). Les équipes, journées et saisons restent identiques. Indépendance garantie par construction.");
  L.push("- **Test** : on calcule la même statistique sur les vraies données et sur chaque simulation. La valeur p est le rang de la donnée réelle parmi les simulations. Pour les statistiques à plusieurs composantes, on retient le plus grand écart (en σ) : cela corrige déjà les composantes entre elles. La résolution minimale est 1/" + (N_SIMS + 1) + ".");
  L.push(`- **Corrections** : Holm et Benjamini-Hochberg sur les ${t1.length} tests ci-dessous.`);
  L.push("- **Pourquoi ces méthodes** : l'information mutuelle et l'entropie conditionnelle voient des dépendances non linéaires que l'autocorrélation ne voit pas. Le Markov ordre 1-3 est limité à 3 matchs car au-delà les états deviennent trop rares (27 états × 3 issues déjà). Les motifs rares et les séries sont comparés à la simulation, pas à une loi théorique, car les cotes changent d'un match à l'autre. Les cycles sont testés sur beaucoup de périodes en prenant le maximum, pour ne pas fabriquer de faux positifs.", "");
  L.push("## Résultats (toutes données)", "", "| Hypothèse | Détail | p | p Holm | p BH |", "|---|---|---|---|---|");
  t1.forEach((t, i) => L.push(`| ${t.label} | ${t.detail} | ${pf(t.p)} | ${pf(hp[i])} | ${pf(bh[i])} |`));
  const flagged = t1.filter((_, i) => hp[i] < 0.05);
  L.push("", `Tests sous 0,05 avant correction : ${t1.filter((t) => t.p < 0.05).length} sur ${t1.length} (hasard attendu : environ ${(t1.length * 0.05).toFixed(1)}). Après Holm : ${flagged.length}.`, "");
  L.push("## Robustesse : saisons complètes seulement", "", "| Hypothèse | p (toutes) | p (saisons complètes) |", "|---|---|---|");
  t1.forEach((t) => { const o = t2.find((x) => x.key === t.key); L.push(`| ${t.label} | ${pf(t.p)} | ${o ? f(o.p, 4) : "—"} |`); });
  L.push("", "## Modèle de Markov prédictif, validé dans l'ordre du temps", "", "Les cotes sans marge sont corrigées par un facteur appris sur les 60 % les plus anciens (état = séquence récente des équipes, heure ou numéro de journée), avec lissage. Le choix du meilleur modèle se fait sur les 20 % suivants, et le résultat est lu sur les 20 % les plus récents, jamais utilisés. Gain = perte logarithmique des cotes moins celle du modèle, par match (positif = le modèle fait mieux que les cotes).", "", "| Modèle | Gain validation | Gain confirmation | Intervalle 95 % (confirmation) |", "|---|---|---|---|");
  mk.forEach((m) => L.push(`| ${m.name} | ${f(m.seg1, 5)} | ${f(m.seg2, 5)} | ${f(m.seg2 - 1.96 * m.se2, 5)} à ${f(m.seg2 + 1.96 * m.se2, 5)} |`));
  const zBest = best.seg2 / (best.se2 || 1); const nb = nullBest.filter((x) => x >= zBest).length;
  L.push("", `Modèle retenu sur la validation : **${best.name}**. Gain sur la confirmation : ${f(best.seg2, 5)} par match (z = ${f(zBest, 2)}). La même procédure sur 40 jeux simulés sans structure donne un z moyen de ${f(nullBest.reduce((a, b) => a + b, 0) / nullBest.length, 2)} ; ${nb}/40 jeux simulés ont un z au moins égal à celui des vraies données.`, "");
  L.push("## Classement", "");
  if (!flagged.length) {
    L.push("- **A. Anomalie statistique** : aucune ne résiste à la correction des tests multiples.");
  } else {
    L.push("- **A. Anomalie statistique (à confirmer)** :", ...flagged.map((t) => `  - ${t.label} (p Holm ${pf(hp[t1.indexOf(t)])})`));
  }
  L.push(`- **B. Signal prédictif hors échantillon** : ${best.seg2 - 1.96 * best.se2 > 0 && nb <= 2 ? "à examiner : l'intervalle est positif" : "aucun (l'intervalle du gain contient 0 ou le résultat est dans la variabilité du hasard)"}.`, "- **C. Signal exploitable économiquement** : aucun (il faudrait d'abord un signal B).", "");
  const nTop = [...t1].sort((a, b) => a.p - b.p).slice(0, 5);
  L.push("## Les 5 plus petits écarts, pour mémoire", "", ...nTop.map((t) => `- ${t.label} : p = ${pf(t.p)}, Holm ${pf(hp[t1.indexOf(t)])}`));
  writeFileSync("docs/RAPPORT-STRUCTURES-CACHEES.md", L.join("\n") + "\n");
  console.log(L.join("\n"));
  console.log(`\nDurée ${(Date.now() - t0) / 1000}s`);
}
main().catch((e) => { console.error(e); process.exit(1); });
