// Etude dediee : un match va-t-il depasser 4 buts (total >= 5) ?  (tourne dans GitHub Actions)
// - signaux un par un (equipes, duels, scores passes, series, classement, heures, absurdites...) contre
//   le marche calibre, avec decouverte / validation / final + Bonferroni
// - modele logistique multi-variables (marche seul vs marche + signaux) : gain reel hors echantillon
//   npx tsx scripts/study-over4.ts      (STUDY_SYNTH=1 pour tester sans reseau)
import { neon } from "@neondatabase/serverless";

interface M { s: string; r: number; t: number; h: string; a: string; o: [number, number, number] | null; hg: number; ag: number; mk: Record<string, Record<string, number>> | null; sp: number; y: number; tot: number }

function synth(): M[] {
  const teams = Array.from({ length: 20 }, (_, i) => "T" + i); const out: M[] = []; let t = Date.UTC(2026, 0, 1);
  for (let se = 0; se < 8; se++) for (let r = 1; r <= 38; r++) { t += 120000; for (let k = 0; k < 10; k++) {
    const hg = Math.floor(Math.random() * 4), ag = Math.floor(Math.random() * 3);
    out.push({ s: "S" + se, r, t, h: teams[k], a: teams[10 + k], o: [2.1, 3.3, 3.4], hg, ag, sp: 0, y: 0, tot: 0,
      mk: { "+/-": { "< 3.5": 1.5, "> 3.5": 2.5, "< 2.5": 1.9, "> 2.5": 1.8 }, "G/NG": { Non: 1.9, Oui: 1.8 }, "Multi-Buts": { "Le total de buts est supérieur à 4": 5 + Math.random() }, "Score exact": { "3-2": 20, "2-3": 22 }, "Total de buts": { "4": 4.2, "5": 7, "6": 20 } } }); } }
  return out;
}
async function load(): Promise<M[]> {
  if (process.env.STUDY_SYNTH) return synth();
  const sql = neon(process.env.DATABASE_URL!);
  const rows = await sql`SELECT season_id s, round_number r, round_starts_at t, home_team h, away_team a,
    opening_odds_home o1, opening_odds_draw ox, opening_odds_away o2, home_goals hg, away_goals ag, markets m
    FROM vfl_matches WHERE home_goals IS NOT NULL AND away_goals IS NOT NULL ORDER BY round_starts_at, home_team, away_team`;
  return rows.map((x) => ({ s: String(x.s), r: Number(x.r), t: new Date(x.t as string).getTime(), h: String(x.h), a: String(x.a),
    o: x.o1 && x.ox && x.o2 ? [Number(x.o1), Number(x.ox), Number(x.o2)] : null, hg: Number(x.hg), ag: Number(x.ag), mk: (x.m as M["mk"]) ?? null, sp: 0, y: 0, tot: 0 }));
}

// ---- utilitaires stats ----
const erf = (x: number) => { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x);
  return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); };
const pOne = (z: number) => 0.5 * (1 - erf(z / Math.SQRT2));
function zBonf(m: number) { let lo = 0, hi = 10; for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (pOne(mid) > 0.05 / m) lo = mid; else hi = mid; } return hi; }
const sig = (x: number) => 1 / (1 + Math.exp(-x));
const logit = (p: number) => Math.log(p / (1 - p));
const clampP = (p: number) => Math.min(0.995, Math.max(0.005, p));
const pc = (x: number, d = 1) => Number((x * 100).toFixed(d));

function solve(A: number[][], b: number[]): number[] { // Gauss avec pivot
  const n = b.length; const M = A.map((r, i) => [...r, b[i]]);
  for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k; [M[i], M[p]] = [M[p], M[i]];
    const d = M[i][i] || 1e-9; for (let k = i + 1; k < n; k++) { const f = M[k][i] / d; if (f) for (let j = i; j <= n; j++) M[k][j] -= f * M[i][j]; } }
  const x = new Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j]; x[i] = s / (M[i][i] || 1e-9); } return x;
}
function fitLogistic(X: number[][], y: number[], lambda: number): number[] {
  const n = X.length, d = X[0].length; let w = new Array(d).fill(0);
  for (let it = 0; it < 25; it++) {
    const g = new Array(d).fill(0); const H = Array.from({ length: d }, () => new Array(d).fill(0));
    for (let i = 0; i < n; i++) { let z = 0; for (let j = 0; j < d; j++) z += w[j] * X[i][j]; const p = sig(z); const e = p - y[i]; const wt = p * (1 - p) + 1e-6;
      for (let j = 0; j < d; j++) { g[j] += e * X[i][j]; const xj = X[i][j] * wt; for (let k = j; k < d; k++) H[j][k] += xj * X[i][k]; } }
    for (let j = 0; j < d; j++) { for (let k = 0; k < j; k++) H[j][k] = H[k][j]; if (j > 0) { g[j] += lambda * w[j]; H[j][j] += lambda; } else H[j][j] += 1e-6; }
    const step = solve(H, g); let mx = 0; for (let j = 0; j < d; j++) { w[j] -= step[j]; mx = Math.max(mx, Math.abs(step[j])); } if (mx < 1e-6) break;
  }
  return w;
}
const logLoss = (p: number[], y: number[]) => -p.reduce((s, q, i) => s + (y[i] ? Math.log(clampP(q)) : Math.log(1 - clampP(q))), 0) / p.length;
function auc(p: number[], y: number[]) { const idx = p.map((_, i) => i).sort((a, b) => p[a] - p[b]); let rank = 1, sum = 0, np = 0; for (const i of idx) { if (y[i]) { sum += rank; np++; } rank++; } const nn = p.length - np; return np && nn ? (sum - (np * (np + 1)) / 2) / (np * nn) : 0.5; }

// ---- main ----
async function main() {
  const t0 = Date.now();
  const all = await load();
  const data = all.filter((m) => m.o && m.mk && m.mk["Multi-Buts"]);
  const multiKey = (m: M) => Object.keys(m.mk!["Multi-Buts"]).find((k) => /sup[ée]rieur/i.test(k));
  const D: M[] = [];
  for (const m of data) { const k = multiKey(m); if (!k) continue; m.tot = m.hg + m.ag; m.y = m.tot >= 5 ? 1 : 0; D.push(m); }
  const n = D.length, c1 = Math.floor(n * 0.6), c2 = Math.floor(n * 0.8);
  D.forEach((m, i) => (m.sp = i < c1 ? 0 : i < c2 ? 1 : 2));
  const mo = (m: M) => m.mk!["Multi-Buts"][multiKey(m)!];

  // calibration du marche : bandes (quantiles de 1/cote multi>4 sur la decouverte)
  const raw = (m: M) => 1 / mo(m);
  const disc = D.filter((m) => m.sp === 0).map(raw).sort((a, b) => a - b);
  const NB = 20; const cuts = Array.from({ length: NB - 1 }, (_, i) => disc[Math.floor(((i + 1) * disc.length) / NB)]);
  const binOf = (v: number) => { let b = 0; while (b < cuts.length && v > cuts[b]) b++; return b; };
  const binStat = Array.from({ length: NB }, () => ({ n: 0, y: 0 })); for (const m of D) if (m.sp === 0) { const b = binOf(raw(m)); binStat[b].n++; binStat[b].y += m.y; }
  const pm = new Map<M, number>(); for (const m of D) { const b = binStat[binOf(raw(m))]; pm.set(m, clampP((b.y + 1) / (b.n + 20))); }
  const baseRate = [0, 1, 2].map((s) => { const a = D.filter((m) => m.sp === s); return { n: a.length, taux: pc(a.reduce((x, m) => x + m.y, 0) / a.length, 2) }; });
  const calib = binStat.map((b, i) => ({ bande: i, n: b.n, reel: pc(b.y / b.n, 1), coteMoy: Number((D.filter((m) => m.sp === 0 && binOf(raw(m)) === i).reduce((s, m) => s + mo(m), 0) / b.n).toFixed(2)) }));

  // ---- contexte pre-match ----
  interface TS { gf: number[]; ga: number[]; tot: number[]; pts: number; gd: number; played: number }
  const cum = new Map<string, { n: number; hi: number; goals: number }>(); // inter-saisons
  const pairHist = new Map<string, { n: number; hi: number; goals: number }>();
  const feat = new Map<M, Record<string, number>>(); const tags = new Map<M, string[]>();
  const bySeason = new Map<string, M[]>(); for (const m of D) (bySeason.get(m.s) ?? bySeason.set(m.s, []).get(m.s)!).push(m);
  const gAvg = D.reduce((s, m) => s + m.tot, 0) / n, gHi = D.reduce((s, m) => s + m.y, 0) / n;
  const shrink = (sum: number, k: number, prior: number, w = 8) => (sum + prior * w) / (k + w);
  for (const [, ms] of bySeason) {
    const st = new Map<string, TS>(); const get = (t: string) => st.get(t) ?? st.set(t, { gf: [], ga: [], tot: [], pts: 0, gd: 0, played: 0 }).get(t)!;
    const rounds = new Map<number, M[]>(); for (const m of ms) (rounds.get(m.r) ?? rounds.set(m.r, []).get(m.r)!).push(m);
    const rs = [...rounds.keys()].sort((a, b) => a - b); const hist: M[][] = []; let sinceHi = 0; let seasonHi = 0, seasonN = 0, lastRoundHi = 0;
    for (const r of rs) {
      const rm = rounds.get(r)!;
      const rank = [...st.entries()].sort((a, b) => b[1].pts - a[1].pts || b[1].gd - a[1].gd).map(([t]) => t);
      for (const m of rm) {
        const f: Record<string, number> = {}; const tg: string[] = []; const hs = get(m.h), as = get(m.a);
        const avg = (a: number[], k: number) => { const l = a.slice(-k); return l.length ? l.reduce((x, y) => x + y, 0) / l.length : NaN; };
        const sh = (a: number[], k: number, prior: number) => { const l = a.slice(-k); return (l.reduce((x, y) => x + y, 0) + prior * 4) / (l.length + 4); };
        // marche
        const ps = [1 / m.o![0], 1 / m.o![1], 1 / m.o![2]]; const ov = ps[0] + ps[1] + ps[2]; const pn = ps.map((x) => x / ov);
        f.m_lraw = Math.log(raw(m)); f.m_fav = Math.max(pn[0], pn[2]); f.m_draw = pn[1]; f.m_gap = Math.abs(pn[0] - pn[2]); f.m_ovr = ov;
        const ou = (line: number, over: boolean) => { const mk = m.mk!["+/-"] ?? {}; const o1 = mk[`> ${line}`], o2 = mk[`< ${line}`]; if (!o1 || !o2) return NaN; const a = 1 / o1, b = 1 / o2; return over ? a / (a + b) : b / (a + b); };
        f.m_o35 = logit(clampP(ou(3.5, true) || 0.3)); f.m_o25 = logit(clampP(ou(2.5, true) || 0.6)); f.m_o15 = logit(clampP(ou(1.5, true) || 0.85));
        const tt = m.mk!["Total de buts"] ?? {}; f.m_t4 = tt["4"] ? Math.log(1 / tt["4"]) : -1.6; f.m_t5 = tt["5"] ? Math.log(1 / tt["5"]) : -2; f.m_t6 = tt["6"] ? Math.log(1 / tt["6"]) : -3;
        const gng = m.mk!["G/NG"] ?? {}; f.m_btts = gng["Oui"] && gng["Non"] ? logit(clampP((1 / gng["Oui"]) / (1 / gng["Oui"] + 1 / gng["Non"]))) : 0.3;
        let high = 0, minHigh = 100; for (const [k, o] of Object.entries(m.mk!["Score exact"] ?? {})) { const q = k.match(/^(\d+)-(\d+)$/); if (!q || o >= 99.9) continue; if (Number(q[1]) + Number(q[2]) >= 5) { high += 1 / o; minHigh = Math.min(minHigh, o); } }
        f.m_scoreHigh = high; f.m_scoreMinHigh = Math.log(minHigh);
        // forme d'equipes (saison)
        const pr = gAvg / 2;
        f.f_hgf = sh(hs.gf, 38, pr); f.f_hga = sh(hs.ga, 38, pr); f.f_agf = sh(as.gf, 38, pr); f.f_aga = sh(as.ga, 38, pr);
        f.f_exp = (f.f_hgf + f.f_aga) / 2 + (f.f_agf + f.f_hga) / 2;
        f.f_hlast5 = isNaN(avg(hs.tot, 5)) ? gAvg : avg(hs.tot, 5); f.f_alast5 = isNaN(avg(as.tot, 5)) ? gAvg : avg(as.tot, 5);
        f.f_hlast = hs.tot.length ? hs.tot[hs.tot.length - 1] : gAvg; f.f_alast = as.tot.length ? as.tot[as.tot.length - 1] : gAvg;
        f.f_hhi = hs.tot.slice(-6).filter((x) => x >= 4).length; f.f_ahi = as.tot.slice(-6).filter((x) => x >= 4).length;
        const ch = cum.get(m.h), ca = cum.get(m.a);
        f.f_hcumHi = shrink(ch?.hi ?? 0, ch?.n ?? 0, gHi, 60); f.f_acumHi = shrink(ca?.hi ?? 0, ca?.n ?? 0, gHi, 60);
        f.f_hcumG = shrink(ch?.goals ?? 0, ch?.n ?? 0, gAvg, 60); f.f_acumG = shrink(ca?.goals ?? 0, ca?.n ?? 0, gAvg, 60);
        const pk = `${m.h}>${m.a}`; const ph = pairHist.get(pk); f.f_pairG = shrink(ph?.goals ?? 0, ph?.n ?? 0, gAvg, 6); f.f_pairHi = shrink(ph?.hi ?? 0, ph?.n ?? 0, gHi, 6);
        // ligue / round
        const pv = hist[hist.length - 1]; f.l_prevHi = pv ? pv.filter((x) => x.y).length : 0; f.l_prev3tot = hist.length ? hist.slice(-3).flat().reduce((s, x) => s + x.tot, 0) / hist.slice(-3).flat().length : gAvg;
        f.l_prevTot = pv ? pv.reduce((s, x) => s + x.tot, 0) / pv.length : gAvg; f.l_since = Math.min(sinceHi, 12); f.l_seasonRate = shrink(seasonHi, seasonN, gHi, 100);
        f.l_round = m.r; f.l_roundLate = m.r >= 30 ? 1 : 0;
        // classement
        const rh = rank.indexOf(m.h) + 1, ra = rank.indexOf(m.a) + 1; const ok = rank.length >= 10 && hs.played >= 4;
        f.r_rh = ok ? rh : 10; f.r_ra = ok ? ra : 10; f.r_gap = ok ? Math.abs(rh - ra) : 0; f.r_top = ok && rh <= 4 && ra <= 4 ? 1 : 0; f.r_bot = ok && rh >= 17 && ra >= 17 ? 1 : 0;
        f.r_gdH = hs.gd / Math.max(1, hs.played); f.r_gdA = as.gd / Math.max(1, as.played);
        // temps + absurdes
        const d = new Date(m.t); f.t_hour = d.getUTCHours(); f.t_hourOdd = d.getUTCHours() % 2; f.t_dow = d.getUTCDay(); f.t_minute = d.getUTCMinutes();
        f.t_roundOdd = m.r % 2; f.t_lastDigitOdd = Math.round(m.o![0] * 100) % 2; f.t_nameLen = (m.h.length + m.a.length);
        feat.set(m, f);
        const bin = (v: number, cuts: number[]) => { let b = 0; while (b < cuts.length && v > cuts[b]) b++; return b; };
        tg.push(`teamH:${m.h}`, `teamA:${m.a}`, `team:${m.h}`, `team:${m.a}`, `pair:${m.h}>${m.a}`, `hour:${d.getUTCHours()}`, `dow:${d.getUTCDay()}`, `round:${m.r}`, `rbucket:${Math.floor((m.r - 1) / 5)}`,
          `prevHi:${Math.min(f.l_prevHi, 3)}`, `since:${Math.min(sinceHi, 8)}`, `fav:${pn[0] > pn[2] ? "H" : "A"}|gap${bin(f.m_gap, [0.05, 0.15, 0.3, 0.5])}`, `ovr:${bin(ov, [1.05, 1.07, 1.09])}`,
          `exp:${bin(f.f_exp, [2.4, 2.7, 3.0, 3.3])}`, `hlast:${Math.min(f.f_hlast, 7)}`, `alast:${Math.min(f.f_alast, 7)}`, `hhi:${Math.min(f.f_hhi, 3)}`, `ahi:${Math.min(f.f_ahi, 3)}`,
          `rank:${f.r_top ? "toptop" : f.r_bot ? "botbot" : "autre"}`, `rankgap:${bin(f.r_gap, [3, 7, 12])}`, `lastDigit:${Math.round(m.o![0] * 100) % 10}`, `minute:${Math.floor(d.getUTCMinutes() / 10)}`,
          `btts:${bin(f.m_btts, [-0.5, 0, 0.5])}`, `t4:${bin(f.m_t4, [-1.6, -1.4, -1.2])}`);
        tags.set(m, tg);
      }
      // maj apres la manche
      for (const m of rm) {
        const hs = get(m.h), as = get(m.a);
        hs.gf.push(m.hg); hs.ga.push(m.ag); as.gf.push(m.ag); as.ga.push(m.hg); hs.tot.push(m.tot); as.tot.push(m.tot);
        const hp = m.hg > m.ag ? 3 : m.hg === m.ag ? 1 : 0, ap = m.hg < m.ag ? 3 : m.hg === m.ag ? 1 : 0; hs.pts += hp; as.pts += ap; hs.gd += m.hg - m.ag; as.gd += m.ag - m.hg; hs.played++; as.played++;
        for (const t of [m.h, m.a]) { const c = cum.get(t) ?? { n: 0, hi: 0, goals: 0 }; c.n++; c.hi += m.y; c.goals += m.tot; cum.set(t, c); }
        const pk = `${m.h}>${m.a}`; const p = pairHist.get(pk) ?? { n: 0, hi: 0, goals: 0 }; p.n++; p.hi += m.y; p.goals += m.tot; pairHist.set(pk, p);
        seasonHi += m.y; seasonN++;
      }
      hist.push(rm); const c = rm.filter((x) => x.y).length; lastRoundHi = c; sinceHi = c ? 0 : sinceHi + 1;
    }
    void lastRoundHi;
  }

  // ---- 1) signaux un par un (residu contre marche calibre) ----
  interface A { n: number; y: number; e: number; v: number; sp: number; sp2: number }
  const cells = new Map<string, A[]>();
  for (const m of D) {
    const p = pm.get(m)!; const o = mo(m); const profit = m.y ? o - 1 : -1;
    for (const tg of tags.get(m)!) { let c = cells.get(tg); if (!c) { c = [0, 1, 2].map(() => ({ n: 0, y: 0, e: 0, v: 0, sp: 0, sp2: 0 })); cells.set(tg, c); }
      const a = c[m.sp]; a.n++; a.y += m.y; a.e += p; a.v += p * (1 - p); a.sp += profit; a.sp2 += profit * profit; }
  }
  const z = (a: A) => (a.n > 5 && a.v > 0 ? (a.y - a.e) / Math.sqrt(a.v) : 0);
  const roi = (a: A) => (a.n ? a.sp / a.n : 0);
  const sum = (a: A, b: A): A => ({ n: a.n + b.n, y: a.y + b.y, e: a.e + b.e, v: a.v + b.v, sp: a.sp + b.sp, sp2: a.sp2 + b.sp2 });
  const rowsC = [...cells.entries()].filter(([, c]) => c[0].n >= 30).map(([k, c]) => { const dv = sum(c[0], c[1]); return { k, c, zD: z(c[0]), zV: z(c[1]), zF: z(c[2]), zDV: z(dv) }; });
  const m = rowsC.length; const zB = zBonf(m);
  const fmt = (r: typeof rowsC[number]) => ({ signal: r.k, n: r.c.map((a) => a.n), reel: r.c.map((a) => (a.n ? pc(a.y / a.n) : null)), attenduMarche: r.c.map((a) => (a.n ? pc(a.e / a.n) : null)), z: [r.zD, r.zV, r.zF].map((x) => Number(x.toFixed(2))), roiMultiSup4: r.c.map((a) => pc(roi(a))) });
  const stable = rowsC.filter((r) => Math.abs(r.zD) >= 2.5 && Math.sign(r.zD) === Math.sign(r.zV) && Math.abs(r.zV) >= 1.3).sort((a, b) => Math.abs(b.zDV) - Math.abs(a.zDV));
  const confirmed = stable.filter((r) => Math.sign(r.zF) === Math.sign(r.zD) && Math.abs(r.zDV) >= zB * 0.8);
  const bonf = rowsC.filter((r) => Math.abs(r.zDV) >= zB).sort((a, b) => Math.abs(b.zDV) - Math.abs(a.zDV));

  // ---- 2) modele multi-variables ----
  const groups: Record<string, string[]> = {
    M: ["m_lraw", "m_fav", "m_draw", "m_gap", "m_ovr", "m_o35", "m_o25", "m_o15", "m_t4", "m_t5", "m_t6", "m_btts", "m_scoreHigh", "m_scoreMinHigh"],
    F: ["f_hgf", "f_hga", "f_agf", "f_aga", "f_exp", "f_hlast5", "f_alast5", "f_hlast", "f_alast", "f_hhi", "f_ahi", "f_hcumHi", "f_acumHi", "f_hcumG", "f_acumG", "f_pairG", "f_pairHi"],
    L: ["l_prevHi", "l_prev3tot", "l_prevTot", "l_since", "l_seasonRate", "l_round", "l_roundLate"],
    R: ["r_rh", "r_ra", "r_gap", "r_top", "r_bot", "r_gdH", "r_gdA"],
    T: ["t_hour", "t_hourOdd", "t_dow", "t_minute", "t_roundOdd", "t_lastDigitOdd", "t_nameLen"],
  };
  const yv = D.map((x) => x.y); const spv = D.map((x) => x.sp);
  function run(names: string[]) {
    const raw0 = D.map((x) => names.map((k) => { const v = feat.get(x)![k]; return Number.isFinite(v) ? v : 0; }));
    const mu = names.map((_, j) => { let s = 0, c = 0; raw0.forEach((r, i) => { if (spv[i] === 0) { s += r[j]; c++; } }); return s / c; });
    const sd = names.map((_, j) => { let s = 0, c = 0; raw0.forEach((r, i) => { if (spv[i] === 0) { s += (r[j] - mu[j]) ** 2; c++; } }); return Math.sqrt(s / c) || 1; });
    const X = raw0.map((r) => [1, ...r.map((v, j) => (v - mu[j]) / sd[j])]);
    const tr = X.filter((_, i) => spv[i] === 0), ytr = yv.filter((_, i) => spv[i] === 0);
    let best: { l: number; w: number[]; ll: number } | null = null;
    for (const l of [3, 30, 300, 3000]) { const w = fitLogistic(tr, ytr, l); const pv = X.filter((_, i) => spv[i] === 1).map((r) => sig(r.reduce((s, v, j) => s + v * w[j], 0))); const ll = logLoss(pv, yv.filter((_, i) => spv[i] === 1)); if (!best || ll < best.ll) best = { l, w, ll }; }
    const pred = X.map((r) => sig(r.reduce((s, v, j) => s + v * best!.w[j], 0)));
    return { pred, w: best!.w, lambda: best!.l };
  }
  const pick = (s: number, a: number[]) => a.filter((_, i) => spv[i] === s);
  const evalSet = (pred: number[]) => [1, 2].map((s) => ({ periode: s === 1 ? "validation" : "final", logLoss: Number(logLoss(pick(s, pred), pick(s, yv)).toFixed(5)), auc: Number(auc(pick(s, pred), pick(s, yv)).toFixed(4)) }));
  const marketOnly = evalSet(D.map((x) => pm.get(x)!));
  const combos: Record<string, string[]> = { "M (marche)": groups.M, "M+F (equipes)": [...groups.M, ...groups.F], "M+L (ligue/round)": [...groups.M, ...groups.L], "M+R (classement)": [...groups.M, ...groups.R], "M+T (heure/absurde)": [...groups.M, ...groups.T], "TOUT": Object.values(groups).flat() };
  const modelRes: Record<string, unknown> = {}; let fullPred: number[] = [], fullW: number[] = [], fullNames: string[] = [];
  for (const [name, names] of Object.entries(combos)) { const r = run(names); modelRes[name] = { lambda: r.lambda, ...Object.fromEntries(evalSet(r.pred).map((e) => [e.periode, e])) }; if (name === "TOUT") { fullPred = r.pred; fullW = r.w; fullNames = names; } }
  const coef = fullNames.map((k, j) => ({ k, w: Number(fullW[j + 1].toFixed(3)) })).sort((a, b) => Math.abs(b.w) - Math.abs(a.w)).slice(0, 15);
  // precision des meilleurs matchs predits (validation+final)
  function topK(pred: number[], label: string) {
    const out: unknown[] = [];
    for (const s of [1, 2, 12]) {
      const idx = D.map((_, i) => i).filter((i) => (s === 12 ? spv[i] >= 1 : spv[i] === s)); const sorted = idx.sort((a, b) => pred[b] - pred[a]);
      for (const frac of [0.01, 0.02, 0.05, 0.1, 0.2]) { const k = Math.max(5, Math.round(sorted.length * frac)); const sel = sorted.slice(0, k); const hits = sel.filter((i) => yv[i]).length; const avgO = sel.reduce((a, i) => a + mo(D[i]), 0) / k; const roiV = sel.reduce((a, i) => a + (yv[i] ? mo(D[i]) - 1 : -1), 0) / k;
        out.push({ periode: s === 12 ? "val+final" : s === 1 ? "validation" : "final", top: `${frac * 100}%`, n: k, reussite: pc(hits / k), coteMoy: Number(avgO.toFixed(2)), roi: pc(roiV), seuilProba: pc(pred[sel[sel.length - 1]]) }); } }
    return { modele: label, lignes: out };
  }
  const baseVF = pc(D.filter((x) => x.sp >= 1).reduce((a, x) => a + x.y, 0) / D.filter((x) => x.sp >= 1).length, 2);
  // heterogeneite par saison : surdispersion des matchs >=5 buts vs attendu du marche
  const sAgg = [...bySeason.entries()].map(([s, ms]) => ({ s, n: ms.length, y: ms.reduce((a, x) => a + x.y, 0), e: ms.reduce((a, x) => a + pm.get(x)!, 0), v: ms.reduce((a, x) => a + pm.get(x)! * (1 - pm.get(x)!), 0) })).filter((x) => x.n >= 200);
  const chi = sAgg.reduce((a, x) => a + ((x.y - x.e) ** 2) / x.v, 0);

  const report = {
    generatedAt: new Date().toISOString(), secondes: Math.round((Date.now() - t0) / 1000),
    donnees: { matchs: n, decouverte: c1, validation: c2 - c1, final: n - c2, tauxPlusDe4Buts: baseRate, tauxValFinal: baseVF },
    calibrationMarcheMultiSup4: calib,
    signaux: { nbTestes: m, seuilBonferroniZ: Number(zB.toFixed(2)), fauxPositifsAttendus_z2_5: Number((m * 2 * pOne(2.5)).toFixed(1)), stablesSurDecouverteEtValidation: stable.length, confirmesTroisPeriodes: confirmed.slice(0, 30).map(fmt), stablesTop: stable.slice(0, 40).map(fmt), bonferroni: bonf.slice(0, 30).map(fmt) },
    modeleLogistique: { marcheSeulCalibre: marketOnly, parGroupe: modelRes, coefficientsTOUT: coef, topMatchsMarche: topK(D.map((x) => pm.get(x)!), "marche seul"), topMatchsTOUT: topK(fullPred, "modele TOUT") },
    heterogeneiteSaisons: { saisons: sAgg.length, chi2: Number(chi.toFixed(1)), ddl: sAgg.length - 1, ratio: Number((chi / (sAgg.length - 1)).toFixed(2)), parSaison: sAgg.slice(-12).map((x) => ({ s: x.s, n: x.n, reel: pc(x.y / x.n), attendu: pc(x.e / x.n) })) },
  };
  console.log(JSON.stringify(report, null, 1).slice(0, 50000));
  if (process.env.STUDY_SYNTH) return;
  const sql = neon(process.env.DATABASE_URL!);
  await sql`CREATE TABLE IF NOT EXISTS study_reports (id BIGSERIAL PRIMARY KEY, generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), report JSONB NOT NULL)`;
  await sql`INSERT INTO study_reports (report) VALUES (${JSON.stringify({ kind: "over4", ...report })}::jsonb)`;
  console.log("Rapport over4 enregistre.");
}
main().then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });
