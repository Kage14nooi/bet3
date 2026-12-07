// Etude cible "evenements rares a cotes 5-10" (tourne dans GitHub Actions).
// Evenements reellement disponibles avec de vraies cotes : Moins de 0,5 / Moins de 1,5 / Plus de 3,5 (lignes +/-), Plus de 4,5 (Multi-Buts "superieur a 4"),
// total exact 5, Plus de 5,5 (total exact 6). Il n'existe PAS de marche Plus de 4,5/5,5/6,5/7,5 en tant que ligne +/- et le jeu plafonne le total a 6.
//   A) distributions (Poisson, binomiale negative, marche) et queues   B) independance : dans le round, serie, runs, Markov
//   C) temps : heure, cycles de rounds, blocs, rupture (CUSUM)           D) equipes (FDR)
//   E) modeles en marche avant (logistique, Poisson par equipe) contre le marche, puis paris de valeur hors echantillon
//   npx tsx scripts/study-ou510.ts   (STUDY_SYNTH=1 pour tester sans reseau)
import { neon } from "@neondatabase/serverless";

interface M { s: string; r: number; t: number; h: string; a: string; o: [number, number, number] | null; hg: number; ag: number; mk: Record<string, Record<string, number>> | null; tot: number }
function synth(): M[] {
  const out: M[] = []; let t = Date.UTC(2026, 0, 1); const teams = Array.from({ length: 20 }, (_, i) => "T" + i);
  const pk = [0.05, 0.13, 0.22, 0.25, 0.2, 0.12, 0.03]; const odds = pk.map((p) => 1 / (p * 1.12));
  for (let se = 0; se < 8; se++) for (let r = 1; r <= 38; r++) { t += 120000; for (let k = 0; k < 10; k++) { let u = Math.random(), tot = 0; while (tot < 6 && u > pk[tot]) { u -= pk[tot]; tot++; } const hg = Math.floor(tot / 2), ag = tot - hg;
    const c = (a: number) => Math.round(a * 100) / 100; const cum = (n: number) => pk.slice(0, n + 1).reduce((a, b) => a + b, 0);
    out.push({ s: "S" + se, r, t, h: teams[(k + r) % 20], a: teams[(k + r + 7) % 20], o: [2.1, 3.3, 3.4], hg, ag, tot: 0,
      mk: { "+/-": { "< 0.5": c(1 / (cum(0) * 1.12)), "< 1.5": c(1 / (cum(1) * 1.12)), "> 3.5": c(1 / ((1 - cum(3)) * 1.12)), "< 2.5": 2.5, "> 2.5": 1.5 },
        "Multi-Buts": { "Le total de buts est supérieur à 4": c(1 / ((pk[5] + pk[6]) * 1.12)) }, "Total de buts": Object.fromEntries(odds.map((o, i) => [String(i), c(o)])) } }); } }
  return out;
}
async function load(): Promise<M[]> {
  if (process.env.STUDY_SYNTH) return synth();
  const sql = neon(process.env.DATABASE_URL!);
  const rows = await sql`SELECT season_id s, round_number r, round_starts_at t, home_team h, away_team a, opening_odds_home o1, opening_odds_draw ox, opening_odds_away o2,
    home_goals hg, away_goals ag, markets m FROM vfl_matches WHERE home_goals IS NOT NULL AND away_goals IS NOT NULL ORDER BY round_starts_at, home_team, away_team`;
  return rows.map((x) => ({ s: String(x.s), r: Number(x.r), t: new Date(x.t as string).getTime(), h: String(x.h), a: String(x.a), o: x.o1 && x.ox && x.o2 ? [Number(x.o1), Number(x.ox), Number(x.o2)] : null, hg: Number(x.hg), ag: Number(x.ag), mk: (x.m as M["mk"]) ?? null, tot: 0 }));
}

// ---------- outils statistiques ----------
const erf = (x: number) => { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); };
const pOne = (z: number) => 0.5 * (1 - erf(z / Math.SQRT2)); const pTwo = (z: number) => Math.min(1, 2 * pOne(Math.abs(z)));
function lgamma(x: number): number { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (const cj of c) s += cj / ++y; return -t + Math.log(2.5066282746310005 * s / x); }
function gammq(a: number, x: number): number { // Q(a,x) = P(chi2 > 2x) avec a = ddl/2
  if (x <= 0) return 1; if (x < a + 1) { let ap = a, sum = 1 / a, del = sum; for (let n = 0; n < 500; n++) { ap++; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * 1e-12) break; } return 1 - sum * Math.exp(-x + a * Math.log(x) - lgamma(a)); }
  let b = x + 1 - a, c = 1e300, d = 1 / b, h = d; for (let i = 1; i < 500; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-12) break; } return Math.exp(-x + a * Math.log(x) - lgamma(a)) * h; }
const chiP = (stat: number, df: number) => (df > 0 ? gammq(df / 2, stat / 2) : 1);
const wilson = (k: number, n: number): [number, number] => { if (!n) return [0, 0]; const z = 1.96, p = k / n, d = 1 + z * z / n, c = p + z * z / (2 * n), w = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)); return [(c - w) / d, (c + w) / d]; };
const pc = (x: number, d = 1) => Number((x * 100).toFixed(d)); const r3 = (x: number) => Number(x.toFixed(3)); const r4 = (x: number) => Number(x.toFixed(4));
function bh(ps: { p: number }[], q = 0.05): number { const s = [...ps].sort((a, b) => a.p - b.p); let k = 0; s.forEach((x, i) => { if (x.p <= ((i + 1) / s.length) * q) k = i + 1; }); return k; }
function acf(x: number[], lag: number): number { const n = x.length; const mu = x.reduce((a, b) => a + b, 0) / n; let num = 0, den = 0; for (let i = 0; i < n; i++) den += (x[i] - mu) ** 2; for (let i = 0; i + lag < n; i++) num += (x[i] - mu) * (x[i + lag] - mu); return den ? num / den : 0; }
function ljung(x: number[], h: number): { q: number; p: number } { const n = x.length; let q = 0; for (let k = 1; k <= h; k++) { const r = acf(x, k); q += (r * r) / (n - k); } q *= n * (n + 2); return { q, p: chiP(q, h) }; }
function runsZ(b: number[]): number { const n1 = b.reduce((a, c) => a + c, 0), n2 = b.length - n1; if (!n1 || !n2) return 0; let runs = 1; for (let i = 1; i < b.length; i++) if (b[i] !== b[i - 1]) runs++; const n = n1 + n2, mu = 2 * n1 * n2 / n + 1, v = (2 * n1 * n2 * (2 * n1 * n2 - n)) / (n * n * (n - 1)); return (runs - mu) / Math.sqrt(v); }
const sig = (x: number) => 1 / (1 + Math.exp(-x)); const logit = (p: number) => Math.log(p / (1 - p)); const clampP = (p: number) => Math.min(0.995, Math.max(0.0005, p));
function solve(A: number[][], b: number[]): number[] { const n = b.length; const Mx = A.map((r, i) => [...r, b[i]]);
  for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(Mx[k][i]) > Math.abs(Mx[p][i])) p = k; [Mx[i], Mx[p]] = [Mx[p], Mx[i]]; const d = Mx[i][i] || 1e-9; for (let k = i + 1; k < n; k++) { const f = Mx[k][i] / d; if (f) for (let j = i; j <= n; j++) Mx[k][j] -= f * Mx[i][j]; } }
  const x = new Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = Mx[i][n]; for (let j = i + 1; j < n; j++) s -= Mx[i][j] * x[j]; x[i] = s / (Mx[i][i] || 1e-9); } return x; }
function fitLogistic(X: number[][], y: number[], lambda: number): number[] {
  const n = X.length, d = X[0].length; const w = new Array(d).fill(0);
  for (let it = 0; it < 25; it++) { const g = new Array(d).fill(0); const H = Array.from({ length: d }, () => new Array(d).fill(0));
    for (let i = 0; i < n; i++) { let z = 0; const xi = X[i]; for (let j = 0; j < d; j++) z += w[j] * xi[j]; const p = sig(z), e = p - y[i], wt = p * (1 - p) + 1e-6;
      for (let j = 0; j < d; j++) { g[j] += e * xi[j]; const xj = xi[j] * wt; for (let k = j; k < d; k++) H[j][k] += xj * xi[k]; } }
    for (let j = 0; j < d; j++) { for (let k = 0; k < j; k++) H[j][k] = H[k][j]; if (j > 0) { g[j] += lambda * w[j]; H[j][j] += lambda; } else H[j][j] += 1e-6; }
    const st = solve(H, g); let mx = 0; for (let j = 0; j < d; j++) { w[j] -= st[j]; mx = Math.max(mx, Math.abs(st[j])); } if (mx < 1e-5) break; }
  return w; }

// ---------- evenements ----------
interface Ev { id: string; label: string; test: (tot: number) => boolean; prob: (q: number[]) => number; odds: (m: M) => number }
const mb4 = (m: M) => { const e = Object.entries(m.mk?.["Multi-Buts"] ?? {}).find(([k]) => /sup.rieur . 4/i.test(k)); return e ? e[1] : NaN; };
const EV: Ev[] = [
  { id: "U05", label: "Moins de 0,5 (0 but)", test: (t) => t === 0, prob: (q) => q[0], odds: (m) => m.mk?.["+/-"]?.["< 0.5"] ?? NaN },
  { id: "U15", label: "Moins de 1,5 (0 ou 1 but)", test: (t) => t <= 1, prob: (q) => q[0] + q[1], odds: (m) => m.mk?.["+/-"]?.["< 1.5"] ?? NaN },
  { id: "O35", label: "Plus de 3,5 (4 buts ou plus)", test: (t) => t >= 4, prob: (q) => q[4] + q[5] + q[6], odds: (m) => m.mk?.["+/-"]?.["> 3.5"] ?? NaN },
  { id: "O45", label: "Plus de 4,5 (5 buts ou plus, Multi-Buts)", test: (t) => t >= 5, prob: (q) => q[5] + q[6], odds: mb4 },
  { id: "T5", label: "Exactement 5 buts", test: (t) => t === 5, prob: (q) => q[5], odds: (m) => m.mk?.["Total de buts"]?.["5"] ?? NaN },
  { id: "O55", label: "Plus de 5,5 (6 buts, maximum du jeu)", test: (t) => t >= 6, prob: (q) => q[6], odds: (m) => m.mk?.["Total de buts"]?.["6"] ?? NaN },
];
const okO = (o: number) => Number.isFinite(o) && o > 1 && o <= 100;

async function main() {
  const t0 = Date.now(); const all = await load();
  const D = all.filter((m) => m.o && m.mk && m.mk["Total de buts"] && [0, 1, 2, 3, 4, 5, 6].every((k) => okO(m.mk!["Total de buts"][String(k)]))); D.forEach((m) => (m.tot = m.hg + m.ag));
  const n = D.length; const c1 = Math.floor(n * 0.6), c2 = Math.floor(n * 0.8);
  const Q = D.map((m) => { const r = [0, 1, 2, 3, 4, 5, 6].map((k) => 1 / m.mk!["Total de buts"][String(k)]); const s = r.reduce((a, b) => a + b, 0); return r.map((x) => x / s); });
  const maxTot = Math.max(...D.map((m) => m.tot));
  const report: Record<string, unknown> = { generatedAt: new Date().toISOString(),
    donnees: { matchs: n, decouverte: c1, validation: c2 - c1, final: n - c2, totalMaxObserve: maxTot, premierMatch: new Date(D[0].t).toISOString(), dernierMatch: new Date(D[n - 1].t).toISOString(),
      jours: new Set(D.map((m) => new Date(m.t).toISOString().slice(0, 10))).size,
      lignesPlusMoinsPresentes: ["0.5", "1.5", "2.5", "3.5"], marchesAbsents: "Plus de 4,5 / 5,5 / 6,5 / 7,5 comme lignes +/- : absents ; Plus de 6,5 et 7,5 impossibles (total plafonne a 6)", coteMinMax: [5, 10] } };

  // ===== A) distributions =====
  {
    const cnt = [0, 1, 2, 3, 4, 5, 6].map((k) => D.filter((m) => m.tot === k).length); const mean = D.reduce((s, m) => s + m.tot, 0) / n; const vr = D.reduce((s, m) => s + (m.tot - mean) ** 2, 0) / (n - 1);
    const pois = (lam: number) => { const p: number[] = []; let c = 0; for (let k = 0; k < 6; k++) { const v = Math.exp(-lam + k * Math.log(lam) - lgamma(k + 1)); p.push(v); c += v; } p.push(1 - c); return p; };
    const nb = (mu: number, v: number) => { const r = (mu * mu) / Math.max(1e-9, v - mu); const p = r / (r + mu); const pm: number[] = []; let c = 0; for (let k = 0; k < 6; k++) { const lg = lgamma(k + r) - lgamma(r) - lgamma(k + 1) + r * Math.log(p) + k * Math.log(1 - p); const val = Math.exp(lg); pm.push(val); c += val; } pm.push(1 - c); return pm; };
    const mkDist = [0, 1, 2, 3, 4, 5, 6].map((k) => Q.reduce((s, q) => s + q[k], 0) / n);
    const gof = (p: number[], params: number) => { let st = 0, df = 0; for (let k = 0; k <= 6; k++) { const e = p[k] * n; if (e >= 5) { st += (cnt[k] - e) ** 2 / e; df++; } } df = df - 1 - params; return { chi2: r3(st), ddl: df, p: r4(chiP(st, df)) }; };
    const pp = pois(mean), nn = nb(mean, vr); const pb = mean / 6; const lc = (k: number) => lgamma(7) - lgamma(k + 1) - lgamma(7 - k); const bi = [0, 1, 2, 3, 4, 5, 6].map((k) => Math.exp(lc(k) + k * Math.log(pb) + (6 - k) * Math.log(1 - pb)));
    report.A_distribution = {
      moyenneButs: r3(mean), variance: r3(vr), dispersionVarSurMoy: r3(vr / mean), note: "Poisson : variance = moyenne (rapport 1) ; en dessous de 1 la distribution est plus serree que le hasard poissonnien (plafond a 6)",
      frequences: [0, 1, 2, 3, 4, 5, 6].map((k) => ({ buts: k, n: cnt[k], observe: pc(cnt[k] / n, 2), ic95: wilson(cnt[k], n).map((x) => pc(x, 2)), poisson: pc(pp[k], 2), binomiale6: pc(bi[k], 2), binomialeNegative: pc(nn[k], 2), impliqueParCotes: pc(mkDist[k], 2), ecartAuxCotes_z: r3((cnt[k] - mkDist[k] * n) / Math.sqrt(n * mkDist[k] * (1 - mkDist[k]))) })),
      testPoisson: gof(pp, 1), testBinomiale6essais: gof(bi, 1), noteBinomialeNegative: vr < mean ? "variance < moyenne (sous-dispersion due au plafond de 6) : la binomiale negative degenere en Poisson, la binomiale a 6 essais est le bon modele de reference" : "surdispersion", testBinomialeNegative: gof(nn, 2), testCotes: gof(mkDist, 0),
    };
  }

  // ===== residus par evenement =====
  const evs = EV.map((e) => {
    const y: number[] = D.map((m) => (e.test(m.tot) ? 1 : 0)); const q = Q.map((qq) => e.prob(qq)); const o = D.map((m) => e.odds(m)); const res = y.map((v, i) => v - q[i]);
    return { e, y, q, o, res };
  });
  const rounds: number[][] = []; { let key = ""; D.forEach((m, i) => { const k = m.s + "|" + m.r; if (k !== key) { rounds.push([]); key = k; } rounds[rounds.length - 1].push(i); }); }

  // ===== B) independance, C) temps, D) equipes =====
  const fam: { p: number; id: string; what: string; z: number }[] = []; const blocB: Record<string, unknown> = {}; const blocC: Record<string, unknown> = {}; const blocD: Record<string, unknown> = {};
  for (const E of evs) {
    const id = E.e.id; const N = n; const sumY = E.y.reduce((a, b) => a + b, 0); const sumQ = E.q.reduce((a, b) => a + b, 0);
    const varM = E.q.reduce((s, x) => s + x * (1 - x), 0);
    const calibZ = (sumY - sumQ) / Math.sqrt(varM);
    // (1) dispersion dans le round : les 10 matchs d'un round partagent-ils un facteur commun ?
    const rs = rounds.map((r) => r.reduce((s, i) => s + E.res[i], 0)); const rv = rounds.map((r) => r.reduce((s, i) => s + E.q[i] * (1 - E.q[i]), 0));
    const ratio = rs.reduce((s, x) => s + x * x, 0) / rv.reduce((a, b) => a + b, 0); let perm = 0; const NP = 400; const flat = E.res.slice();
    for (let p = 0; p < NP; p++) { for (let i = flat.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [flat[i], flat[j]] = [flat[j], flat[i]]; } let s2 = 0; let idx = 0; for (const r of rounds) { let s = 0; for (let k = 0; k < r.length; k++) s += flat[idx++]; s2 += s * s; } if (s2 / rv.reduce((a, b) => a + b, 0) >= ratio) perm++; }
    const pRound = (perm + 1) / (NP + 1); fam.push({ p: pRound, id, what: "round : dispersion des evenements entre matchs d'un meme round", z: ratio });
    // (2) serie : ACF des residus (par match) et du round, runs
    const lj = ljung(E.res, 30); const ljR = ljung(rs, 20); fam.push({ p: lj.p, id, what: "serie : Ljung-Box des residus par match (30 retards)", z: lj.q }); fam.push({ p: ljR.p, id, what: "serie : Ljung-Box des residus par round (20 retards)", z: ljR.q });
    const rz = runsZ(E.y); fam.push({ p: pTwo(rz), id, what: "serie : test des runs", z: rz });
    // (3) Markov : frequence de l'evenement apres un evenement, ecart a l'attendu (cotes) et stabilite par tiers
    const after = (cond: (i: number) => boolean, lo: number, hi: number) => { let o = 0, e = 0, k = 0; for (let i = Math.max(1, lo); i < hi; i++) if (cond(i)) { o += E.y[i]; e += E.q[i]; k++; } return { n: k, observe: k ? o / k : 0, attendu: k ? e / k : 0, z: k ? (o - e) / Math.sqrt(Math.max(1e-9, E.q.slice(Math.max(1, lo), hi).reduce((s, x, j) => (cond(Math.max(1, lo) + j) ? s + x * (1 - x) : s), 0))) : 0 }; };
    const prevRoundHigh = new Array(n).fill(false); const prevRoundLow = new Array(n).fill(false); rounds.forEach((r, ri) => { if (ri === 0) return; const m = rs[ri - 1] / rounds[ri - 1].length; const flagH = m > 0.15 * 0 + 0.0 && rs[ri - 1] >= 1.5, flagL = rs[ri - 1] <= -1.5; for (const i of r) { prevRoundHigh[i] = flagH; prevRoundLow[i] = flagL; } });
    const conds: [string, (i: number) => boolean][] = [["apres un match avec l'evenement", (i) => E.y[i - 1] === 1], ["apres un match sans l'evenement", (i) => E.y[i - 1] === 0],
      ["round precedent riche en evenements (+1,5 ou plus que prevu)", (i) => prevRoundHigh[i]], ["round precedent pauvre (-1,5 ou moins)", (i) => prevRoundLow[i]]];
    const markov = conds.map(([name, f]) => { const g = after(f, 1, n); const parts = [after(f, 1, c1), after(f, c1, c2), after(f, c2, n)]; fam.push({ p: pTwo(g.z), id, what: "Markov : " + name, z: g.z });
      return { condition: name, n: g.n, observe: pc(g.observe, 2), attendu: pc(g.attendu, 2), z: r3(g.z), zParTiers: parts.map((x) => r3(x.z)) }; });
    blocB[id] = { calibrationGlobale: { observes: sumY, attendusParLesCotes: r3(sumQ), z: r3(calibZ) }, dispersionRound: { rapportVarObsSurVarIndep: r3(ratio), pPermutation: r4(pRound), note: ">1 = les matchs d'un round se ressemblent (facteur commun)" },
      ljungBoxMatch: { Q: r3(lj.q), p: r4(lj.p) }, ljungBoxRound: { Q: r3(ljR.q), p: r4(ljR.p) }, runsZ: r3(rz), markov };
    // (4) temps : heure, cycle de round, blocs
    const byHour = new Map<number, { o: number; e: number; v: number; n: number }>(); D.forEach((m, i) => { const h = new Date(m.t).getUTCHours(); const c = byHour.get(h) ?? { o: 0, e: 0, v: 0, n: 0 }; c.o += E.y[i]; c.e += E.q[i]; c.v += E.q[i] * (1 - E.q[i]); c.n++; byHour.set(h, c); });
    const hours = [...byHour.entries()].sort((a, b) => a[0] - b[0]).filter(([, c]) => c.n >= 100).map(([h, c]) => ({ heureUTC: h, n: c.n, observe: pc(c.o / c.n, 2), attendu: pc(c.e / c.n, 2), z: r3((c.o - c.e) / Math.sqrt(c.v)) }));
    const chiH = hours.reduce((s, h) => s + h.z * h.z, 0); fam.push({ p: chiP(chiH, hours.length), id, what: "temps : heure UTC (chi2 des ecarts aux cotes)", z: chiH });
    const cyc: Record<string, number> = {}; for (const kk of [2, 3, 4, 5, 6, 8, 10]) { const g = new Map<number, { o: number; e: number; v: number }>(); rounds.forEach((r, ri) => { const c = g.get(ri % kk) ?? { o: 0, e: 0, v: 0 }; for (const i of r) { c.o += E.y[i]; c.e += E.q[i]; c.v += E.q[i] * (1 - E.q[i]); } g.set(ri % kk, c); }); const chi = [...g.values()].reduce((s, c) => s + (c.o - c.e) ** 2 / c.v, 0); cyc["modulo" + kk] = r4(chiP(chi, kk)); fam.push({ p: chiP(chi, kk), id, what: "temps : cycle de rounds modulo " + kk, z: chi }); }
    const NB = 16; const bl = Array.from({ length: NB }, (_, b) => { const lo = Math.floor((b * n) / NB), hi = Math.floor(((b + 1) * n) / NB); let o = 0, e = 0, v = 0; for (let i = lo; i < hi; i++) { o += E.y[i]; e += E.q[i]; v += E.q[i] * (1 - E.q[i]); } return { z: (o - e) / Math.sqrt(v), obs: o / (hi - lo), att: e / (hi - lo) }; });
    const chiB = bl.reduce((s, b) => s + b.z * b.z, 0); fam.push({ p: chiP(chiB, NB), id, what: "temps : homogeneite par bloc de 1/16 de l'archive", z: chiB });
    // rupture CUSUM sur les residus + permutation
    const cus = (a: number[]) => { let s = 0, mx = 0; const sd = Math.sqrt(varM / n); for (let i = 0; i < a.length; i++) { s += a[i]; mx = Math.max(mx, Math.abs(s) / (sd * Math.sqrt(a.length))); } return mx; };
    const obsC = cus(E.res); let cp = 0; const f2 = E.res.slice(); for (let p = 0; p < 300; p++) { for (let i = f2.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [f2[i], f2[j]] = [f2[j], f2[i]]; } if (cus(f2) >= obsC) cp++; } const pCus = (cp + 1) / 301;
    fam.push({ p: pCus, id, what: "rupture : CUSUM des ecarts aux cotes (permutation)", z: obsC });
    blocC[id] = { heures: hours, cyclesDeRounds_p: cyc, blocs: bl.map((b) => ({ obs: pc(b.obs, 2), att: pc(b.att, 2), z: r3(b.z) })), homogeneiteBlocs: { chi2: r3(chiB), ddl: NB, p: r4(chiP(chiB, NB)) }, cusum: { stat: r3(obsC), pPermutation: r4(pCus) } };
    // (5) equipes
    const tm = new Map<string, { o: number; e: number; v: number; n: number }>(); const addT = (k: string, i: number) => { const c = tm.get(k) ?? { o: 0, e: 0, v: 0, n: 0 }; c.o += E.y[i]; c.e += E.q[i]; c.v += E.q[i] * (1 - E.q[i]); c.n++; tm.set(k, c); };
    D.forEach((m, i) => { addT("dom:" + m.h, i); addT("ext:" + m.a, i); });
    const tz = [...tm.entries()].filter(([, c]) => c.n >= 200).map(([k, c]) => ({ equipe: k, n: c.n, observe: pc(c.o / c.n, 2), attendu: pc(c.e / c.n, 2), z: (c.o - c.e) / Math.sqrt(c.v) })); const tzp = tz.map((t) => ({ p: pTwo(t.z), ...t }));
    const chiT = tz.reduce((s, t) => s + t.z * t.z, 0); fam.push({ p: chiP(chiT, tz.length), id, what: "equipes : chi2 des ecarts aux cotes (dom/ext)", z: chiT });
    blocD[id] = { equipesTestees: tz.length, retenuesFDR5: bh(tzp), chi2: r3(chiT), p: r4(chiP(chiT, tz.length)), plusGrandsEcarts: tz.sort((a, b) => Math.abs(b.z) - Math.abs(a.z)).slice(0, 4).map((t) => ({ ...t, z: r3(t.z) })) };
  }
  report.B_independance = blocB; report.C_temps = blocC; report.D_equipes = blocD;
  const retenus = bh(fam); const sorted = [...fam].sort((a, b) => a.p - b.p);
  report.testsFamille = { nbTests: fam.length, retenusFDR5: retenus, plusPetitsP: sorted.slice(0, 12).map((f) => ({ evenement: f.id, test: f.what, p: r4(f.p), stat: r3(f.z) })) };

  // ===== E) modeles en marche avant =====
  {
    // caracteristiques connues avant le match
    const gH = D.reduce((s, m) => s + m.hg, 0) / n, gA = D.reduce((s, m) => s + m.ag, 0) / n; const KP = 10;
    const st = new Map<string, { hGf: number; hGa: number; hN: number; aGf: number; aGa: number; aN: number; last: number[] }>(); const gt = (t: string) => st.get(t) ?? st.set(t, { hGf: 0, hGa: 0, hN: 0, aGf: 0, aGa: 0, aN: 0, last: [] }).get(t)!;
    const F: number[][] = new Array(n); const POIS: number[][] = new Array(n); // POIS[i] = loi du total selon le modele Poisson par equipe
    let curKey = "", curSum = 0, curN = 0, prevMean = (gH + gA);
    D.forEach((m, i) => { const k = m.s + "|" + m.r; if (k !== curKey) { if (curN) prevMean = curSum / curN; curKey = k; curSum = 0; curN = 0; }
      const h = gt(m.h), a = gt(m.a); const attH = (h.hGf + KP * gH) / (h.hN + KP) / gH, defA = (a.aGa + KP * gH) / (a.aN + KP) / gH, attA = (a.aGf + KP * gA) / (a.aN + KP) / gA, defH = (h.hGa + KP * gA) / (h.hN + KP) / gA;
      const lh = gH * attH * defA, la = gA * attA * defH; const dist = (lam: number) => { const p: number[] = []; for (let x = 0; x <= 6; x++) p.push(Math.exp(-lam + x * Math.log(lam) - lgamma(x + 1))); return p; };
      const ph = dist(lh), pa = dist(la); const tt = new Array(7).fill(0); for (let x = 0; x <= 6; x++) for (let y2 = 0; y2 <= 6; y2++) { const s = x + y2; tt[Math.min(6, s)] += ph[x] * pa[y2]; } const ts = tt.reduce((x, y2) => x + y2, 0); POIS[i] = tt.map((x) => x / ts);
      const expTot = Q[i].reduce((s, q, kk) => s + q * kk, 0); const hl = h.last.slice(-5), al = a.last.slice(-5); const mean5 = (arr: number[]) => (arr.reduce((x, y2) => x + y2, 0) + 3 * (gH + gA)) / (arr.length + 3); const hr = new Date(m.t).getUTCHours();
      F[i] = [expTot, lh + la, mean5(hl), mean5(al), prevMean, Math.sin((2 * Math.PI * hr) / 24), Math.cos((2 * Math.PI * hr) / 24), m.r / 38];
      h.hGf += m.hg; h.hGa += m.ag; h.hN++; a.aGf += m.ag; a.aGa += m.hg; a.aN++; h.last.push(m.tot); a.last.push(m.tot); curSum += m.tot; curN++; });
    const start = Math.floor(n * 0.4), step = Math.floor(n * 0.1); const ROIrows: unknown[] = []; const modelRows: unknown[] = [];
    const THR = [0.1, 0.25, 0.5, 1.0];
    for (const E of evs) {
      const logq = E.q.map((x) => logit(clampP(x))); const pM = new Array(n).fill(NaN), pL = new Array(n).fill(NaN), pP = new Array(n).fill(NaN);
      for (let s = start; s < n; s += step) { const e2 = Math.min(n, s + step); const cols = (i: number) => [1, logq[i], ...F[i]]; const idx = Array.from({ length: s }, (_, i) => i);
        const mu = cols(0).map((_, j) => idx.reduce((a, i) => a + cols(i)[j], 0) / s); const sd = cols(0).map((_, j) => Math.sqrt(idx.reduce((a, i) => a + (cols(i)[j] - mu[j]) ** 2, 0) / s) || 1);
        const norm = (i: number) => cols(i).map((v, j) => (j === 0 ? 1 : (v - mu[j]) / sd[j]));
        const Xs = idx.map(norm); const ys = idx.map((i) => E.y[i]); const wL = fitLogistic(Xs, ys, 50); const wM = fitLogistic(Xs.map((r) => [r[0], r[1]]), ys, 1);
        for (let i = s; i < e2; i++) { const x = norm(i); pL[i] = sig(x.reduce((a, v, j) => a + v * wL[j], 0)); pM[i] = sig(x[0] * wM[0] + x[1] * wM[1]); pP[i] = clampP(EV[evs.indexOf(E)].prob(POIS[i])); } }
      const oos = Array.from({ length: n - start }, (_, k) => start + k); const ll = (p: number[], i: number) => -(E.y[i] ? Math.log(clampP(p[i])) : Math.log(1 - clampP(p[i])));
      const cmp = (name: string, p: number[]) => { const d = oos.map((i) => ll(E.q, i) - ll(p, i)); const mu = d.reduce((a, b) => a + b, 0) / d.length; const v = d.reduce((a, b) => a + (b - mu) ** 2, 0) / (d.length - 1); return { modele: name, logLossMoyen: r4(oos.reduce((a, i) => a + ll(p, i), 0) / oos.length), gainContreCotes: r4(mu), z: r3(mu / Math.sqrt(v / d.length)) }; };
      const base = { modele: "cotes (marge retiree)", logLossMoyen: r4(oos.reduce((a, i) => a + ll(E.q, i), 0) / oos.length), gainContreCotes: 0, z: 0 };
      modelRows.push({ evenement: E.e.id, hautEchantillon: oos.length, evenementsHE: oos.reduce((a, i) => a + E.y[i], 0), resultats: [base, cmp("calibrage des cotes seules (logistique)", pM), cmp("logistique multivariable", pL), cmp("Poisson par equipe", pP)] });
      // paris de valeur hors echantillon, cotes reelles entre 5 et 10 seulement
      const roi = (sel: (i: number) => boolean) => { let nb = 0, w = 0, sp = 0, sp2 = 0; const blocks = [0, 0, 0, 0, 0, 0].map(() => ({ n: 0, sp: 0 })); for (const i of oos) { if (!sel(i)) continue; const o = E.o[i]; const p2 = E.y[i] ? o - 1 : -1; nb++; w += E.y[i]; sp += p2; sp2 += p2 * p2; const b = Math.min(5, Math.floor(((i - start) / (n - start)) * 6)); blocks[b].n++; blocks[b].sp += p2; }
        const mu = nb ? sp / nb : 0; const se = nb > 1 ? Math.sqrt(Math.max(0, sp2 / nb - mu * mu) / nb) : 0; return { paris: nb, gagnes: w, reussite: nb ? pc(w / nb, 1) : null, roi: nb ? pc(mu, 1) : null, ic95: nb ? [pc(mu - 1.96 * se, 1), pc(mu + 1.96 * se, 1)] : null, roiParSixieme: blocks.map((b) => (b.n ? pc(b.sp / b.n, 0) : null)) }; };
      const inBand = (i: number) => E.o[i] >= 5 && E.o[i] <= 10;
      const rows: Record<string, unknown> = { evenement: E.e.id, toutesCotes5a10: roi(inBand) };
      for (const th of THR) { rows["logistique_edge>=" + th] = roi((i) => inBand(i) && pL[i] * E.o[i] - 1 >= th); rows["poisson_edge>=" + th] = roi((i) => inBand(i) && pP[i] * E.o[i] - 1 >= th); rows["accordDesDeux_edge>=" + th] = roi((i) => inBand(i) && pL[i] * E.o[i] - 1 >= th && pP[i] * E.o[i] - 1 >= th); }
      ROIrows.push(rows);
    }
    report.E_modelesMarcheAvant = modelRows; report.E_paris5a10HorsEchantillon = ROIrows;
  }

  // ===== classement automatique (4 categories de la mission) =====
  const classes = evs.map((E) => { const id = E.e.id; const sig = fam.filter((f) => f.id === id && sorted.slice(0, retenus).includes(f)); const mr = (report.E_modelesMarcheAvant as { evenement: string; resultats: { modele: string; z: number; gainContreCotes: number }[] }[]).find((x) => x.evenement === id)!;
    const bestZ = Math.max(...mr.resultats.slice(1).map((x) => x.z)); const rr = (report.E_paris5a10HorsEchantillon as Record<string, unknown>[]).find((x) => x.evenement === id) as Record<string, unknown>;
    let best: { k: string; roi: number; lo: number; n: number } | null = null; for (const [k, v] of Object.entries(rr as Record<string, unknown>)) { const r = v as { paris?: number; ic95?: number[] | null; roi?: number | null }; if (k === "evenement" || !r?.paris || r.paris < 30 || r.roi == null || !r.ic95) continue; if (!best || r.ic95[0] > best.lo) best = { k, roi: r.roi, lo: r.ic95[0], n: r.paris }; }
    const niveau = best && best.lo > 0 ? 4 : bestZ > 3 ? 3 : sig.length > 0 ? 2 : 1;
    return { evenement: id, libelle: E.e.label, niveau, signification: ["", "1 : signal non significatif", "2 : statistiquement interessant mais non predictif", "3 : predictif a confirmer", "4 : valide hors echantillon avec avantage economique potentiel"][niveau],
      anomaliesRetenuesFDR: sig.map((f) => f.what + " (p=" + r4(f.p) + ")"), meilleurGainModele_z: bestZ, meilleureStrategieHE: best };
  });
  report.F_classement = classes; report.secondes = Math.round((Date.now() - t0) / 1000);
  console.log(JSON.stringify(report, null, 1).slice(0, 60000));
  if (process.env.STUDY_SYNTH) return;
  const sql = neon(process.env.DATABASE_URL!);
  await sql`CREATE TABLE IF NOT EXISTS study_reports (id BIGSERIAL PRIMARY KEY, generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), report JSONB NOT NULL)`;
  await sql`INSERT INTO study_reports (report) VALUES (${JSON.stringify({ kind: "ou510", ...report })}::jsonb)`;
  console.log("Rapport ou510 enregistre.");
}
main().then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });
