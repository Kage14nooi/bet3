// Etude "paris rentables" (tourne dans GitHub Actions). Angles :
//  A) arbitrage / incoherences entre marches d'un meme match (total de buts : exact, +/-, multi-buts)
//  B) valeur "consensus" : cote d'un instrument vs probabilite deduite des autres marches
//  C) paris de valeur par modele (regression logistique par pari) : seuil choisi en validation, juge en final
//  D) cotes exactes par marche (table de cotes mal calibree ?) et E) equipes x tous les paris
//   npx tsx scripts/study-value.ts   (STUDY_SYNTH=1 pour tester sans reseau)
import { neon } from "@neondatabase/serverless";

interface M { s: string; r: number; t: number; h: string; a: string; o: [number, number, number] | null; hg: number; ag: number; mk: Record<string, Record<string, number>> | null; sp: number; tot: number }
function synth(): M[] {
  const out: M[] = []; let t = Date.UTC(2026, 0, 1); const teams = Array.from({ length: 20 }, (_, i) => "T" + i);
  for (let se = 0; se < 6; se++) for (let r = 1; r <= 38; r++) { t += 120000; for (let k = 0; k < 10; k++) { const hg = Math.floor(Math.random() * 4), ag = Math.floor(Math.random() * 3);
    out.push({ s: "S" + se, r, t, h: teams[k], a: teams[10 + k], o: [2.1, 3.3, 3.4], hg, ag, sp: 0, tot: 0,
      mk: { "+/-": { "< 1.5": 5.7, "> 1.5": 1.13, "< 2.5": 2.5, "> 2.5": 1.5, "< 3.5": 1.49, "> 3.5": 2.57 }, "G/NG": { Non: 1.96, Oui: 1.82 },
        "Multi-Buts": { "Le total de buts est de 0, 1 ou 2": 2.4, "Le total de buts est de 1, 2 ou 3": 1.56, "Le total de buts est de 2, 3 ou 4": 1.35, "Le total de buts est supérieur à 4": 5.5 },
        "Score exact": { "1-0": 10.9, "1-1": 9.8 }, "Total de buts": { "0": 18, "1": 7.7, "2": 4.2, "3": 3.5, "4": 4.4, "5": 7.2, "6": 23 } } }); } }
  return out;
}
async function load(): Promise<M[]> {
  if (process.env.STUDY_SYNTH) return synth();
  const sql = neon(process.env.DATABASE_URL!);
  const rows = await sql`SELECT season_id s, round_number r, round_starts_at t, home_team h, away_team a, opening_odds_home o1, opening_odds_draw ox, opening_odds_away o2,
    home_goals hg, away_goals ag, markets m FROM vfl_matches WHERE home_goals IS NOT NULL AND away_goals IS NOT NULL ORDER BY round_starts_at, home_team, away_team`;
  return rows.map((x) => ({ s: String(x.s), r: Number(x.r), t: new Date(x.t as string).getTime(), h: String(x.h), a: String(x.a), o: x.o1 && x.ox && x.o2 ? [Number(x.o1), Number(x.ox), Number(x.o2)] : null, hg: Number(x.hg), ag: Number(x.ag), mk: (x.m as M["mk"]) ?? null, sp: 0, tot: 0 }));
}

// ---- stats ----
const erf = (x: number) => { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); };
const pOne = (z: number) => 0.5 * (1 - erf(z / Math.SQRT2));
function zBonf(m: number) { let lo = 0, hi = 10; for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (pOne(mid) > 0.05 / m) lo = mid; else hi = mid; } return hi; }
const sig = (x: number) => 1 / (1 + Math.exp(-x)); const logit = (p: number) => Math.log(p / (1 - p)); const clampP = (p: number) => Math.min(0.995, Math.max(0.005, p));
const pc = (x: number, d = 1) => Number((x * 100).toFixed(d));
interface Acc { n: number; h: number; sp: number; sp2: number; so: number }
const nA = (): Acc => ({ n: 0, h: 0, sp: 0, sp2: 0, so: 0 });
const addA = (a: Acc, o: number, hit: boolean) => { const p = hit ? o - 1 : -1; a.n++; if (hit) a.h++; a.sp += p; a.sp2 += p * p; a.so += o; };
const roi = (a: Acc) => (a.n ? a.sp / a.n : 0);
const tst = (a: Acc) => { if (a.n < 2) return 0; const mu = a.sp / a.n, v = a.sp2 / a.n - mu * mu; return v > 0 ? mu / Math.sqrt(v / a.n) : 0; };
const mrg = (a: Acc, b: Acc): Acc => ({ n: a.n + b.n, h: a.h + b.h, sp: a.sp + b.sp, sp2: a.sp2 + b.sp2, so: a.so + b.so });
const fa = (a: Acc) => ({ n: a.n, hit: a.n ? pc(a.h / a.n) : null, cote: a.n ? Number((a.so / a.n).toFixed(2)) : null, roi: a.n ? pc(roi(a)) : null, t: Number(tst(a).toFixed(2)) });
function solve(A: number[][], b: number[]): number[] { const n = b.length; const Mx = A.map((r, i) => [...r, b[i]]);
  for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(Mx[k][i]) > Math.abs(Mx[p][i])) p = k; [Mx[i], Mx[p]] = [Mx[p], Mx[i]]; const d = Mx[i][i] || 1e-9; for (let k = i + 1; k < n; k++) { const f = Mx[k][i] / d; if (f) for (let j = i; j <= n; j++) Mx[k][j] -= f * Mx[i][j]; } }
  const x = new Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = Mx[i][n]; for (let j = i + 1; j < n; j++) s -= Mx[i][j] * x[j]; x[i] = s / (Mx[i][i] || 1e-9); } return x; }
function fitLogistic(X: number[][], y: number[], lambda: number): number[] {
  const n = X.length, d = X[0].length; const w = new Array(d).fill(0);
  for (let it = 0; it < 20; it++) { const g = new Array(d).fill(0); const H = Array.from({ length: d }, () => new Array(d).fill(0));
    for (let i = 0; i < n; i++) { let z = 0; const xi = X[i]; for (let j = 0; j < d; j++) z += w[j] * xi[j]; const p = sig(z), e = p - y[i], wt = p * (1 - p) + 1e-6;
      for (let j = 0; j < d; j++) { g[j] += e * xi[j]; const xj = xi[j] * wt; for (let k = j; k < d; k++) H[j][k] += xj * xi[k]; } }
    for (let j = 0; j < d; j++) { for (let k = 0; k < j; k++) H[j][k] = H[k][j]; if (j > 0) { g[j] += lambda * w[j]; H[j][j] += lambda; } else H[j][j] += 1e-6; }
    const st = solve(H, g); let mx = 0; for (let j = 0; j < d; j++) { w[j] -= st[j]; mx = Math.max(mx, Math.abs(st[j])); } if (mx < 1e-5) break; }
  return w; }
const logLoss = (p: number[], y: number[]) => -p.reduce((s, q, i) => s + (y[i] ? Math.log(clampP(q)) : Math.log(1 - clampP(q))), 0) / p.length;

// ---- instruments (selections) ----
interface Sel { id: string; o: number; hit: boolean; lo: number; hi: number; fam: string }
function sels(m: M): Sel[] {
  const out: Sel[] = []; const tot = m.tot; const mk = m.mk ?? {}; const ok = (o: number) => Number.isFinite(o) && o > 1.0 && o < 99.9;
  if (m.o) { if (ok(m.o[0])) out.push({ id: "1X2|1", o: m.o[0], hit: m.hg > m.ag, lo: -1, hi: -1, fam: "1X2" }); if (ok(m.o[1])) out.push({ id: "1X2|X", o: m.o[1], hit: m.hg === m.ag, lo: -1, hi: -1, fam: "1X2" }); if (ok(m.o[2])) out.push({ id: "1X2|2", o: m.o[2], hit: m.hg < m.ag, lo: -1, hi: -1, fam: "1X2" }); }
  for (const [k, o] of Object.entries(mk["Total de buts"] ?? {})) { const v = Number(k); if (ok(o)) out.push({ id: `TOT|${k}`, o, hit: v >= 6 ? tot >= 6 : tot === v, lo: v, hi: v, fam: "TOT" }); }
  for (const [k, o] of Object.entries(mk["G/NG"] ?? {})) { const y = /oui/i.test(k); if (ok(o)) out.push({ id: `GNG|${y ? "Oui" : "Non"}`, o, hit: y ? m.hg > 0 && m.ag > 0 : !(m.hg > 0 && m.ag > 0), lo: -1, hi: -1, fam: "GNG" }); }
  for (const [k, o] of Object.entries(mk["+/-"] ?? {})) { const q = k.match(/([<>])\s*(\d+(?:\.\d+)?)/); if (!q || !ok(o)) continue; const L = Number(q[2]), ov = q[1] === ">"; out.push({ id: `OU${L}|${ov ? "Plus" : "Moins"}`, o, hit: ov ? tot > L : tot < L, lo: ov ? Math.floor(L) + 1 : 0, hi: ov ? 6 : Math.floor(L), fam: "OU" }); }
  for (const [k, o] of Object.entries(mk["Multi-Buts"] ?? {})) { if (!ok(o)) continue; const sup = k.match(/sup[ée]rieur [àa] (\d+)/i); let lo: number, hi: number, hit: boolean; if (sup) { lo = Number(sup[1]) + 1; hi = 6; hit = tot > Number(sup[1]); } else { const nums = (k.match(/\d+/g) ?? []).map(Number); if (!nums.length) continue; lo = Math.min(...nums); hi = Math.max(...nums); hit = nums.includes(tot); } out.push({ id: `MULTI|${sup ? ">" + sup[1] : lo + "-" + hi}`, o, hit, lo, hi, fam: "MULTI" }); }
  for (const [k, o] of Object.entries(mk["Score exact"] ?? {})) { const q = k.match(/^(\d+)-(\d+)$/); if (q && ok(o)) out.push({ id: `SCORE|${k}`, o, hit: Number(q[1]) === m.hg && Number(q[2]) === m.ag, lo: -1, hi: -1, fam: "SCORE" }); }
  return out;
}

async function main() {
  const t0 = Date.now(); const all = await load();
  const D = all.filter((m) => m.o && m.mk); D.forEach((m) => (m.tot = m.hg + m.ag));
  const n = D.length, c1 = Math.floor(n * 0.6), c2 = Math.floor(n * 0.8); D.forEach((m, i) => (m.sp = i < c1 ? 0 : i < c2 ? 1 : 2));
  const maxTot = Math.max(...D.map((m) => m.tot));
  const report: Record<string, unknown> = { generatedAt: new Date().toISOString(), donnees: { matchs: n, decouverte: c1, validation: c2 - c1, final: n - c2, totalMaxObserve: maxTot } };
  const S = new Map<M, Sel[]>(); for (const m of D) S.set(m, sels(m));

  // ===== A) arbitrage sur le total de buts =====
  {
    let counted = 0, arb = 0, near = 0, best = 0; const minCosts: number[] = []; const examples: unknown[] = [];
    for (const m of D) {
      const ins = S.get(m)!.filter((x) => x.lo >= 0 && x.hi >= x.lo && x.fam !== "1X2");
      const cost = new Array(8).fill(Infinity); cost[0] = 0;
      for (let j = 0; j <= 6; j++) { for (let i = 0; i <= j; i++) { if (!Number.isFinite(cost[i])) continue; for (const x of ins) if (x.lo === i && Math.min(x.hi, 6) === j) cost[j + 1] = Math.min(cost[j + 1], cost[i] + 1 / x.o); } }
      const c = cost[7]; if (!Number.isFinite(c)) continue; counted++; minCosts.push(c);
      if (c < 1) { arb++; best = Math.max(best, 1 / c - 1); if (examples.length < 3) examples.push({ saison: m.s, round: m.r, duel: `${m.h}-${m.a}`, cout: Number(c.toFixed(4)) }); } else if (c < 1.03) near++;
    }
    minCosts.sort((a, b) => a - b);
    report.A_arbitrage = { matchsEvalues: counted, arbitragesGaranties: arb, presqueCoutInf103: near, gainMaxGaranti: pc(best, 2), coutMin: minCosts[0], coutMedian: minCosts[Math.floor(minCosts.length / 2)], coutP10: minCosts[Math.floor(minCosts.length * 0.1)], exemples: examples,
      note: "cout = somme des 1/cote de la combinaison de paris couvrant tous les totaux de buts ; <1 = gain garanti" };
  }

  // ===== B) valeur consensus (probabilite deduite du marche Total exact normalise) =====
  {
    const buckets = [-1, -0.2, -0.1, -0.05, 0, 0.05, 0.1, 0.2, 10]; const name = (e: number) => { let b = 0; while (b < buckets.length - 2 && e >= buckets[b + 1]) b++; return `${buckets[b]}..${buckets[b + 1]}`; };
    const cells = new Map<string, Acc[]>();
    for (const m of D) {
      const ins = S.get(m)!; const tot = ins.filter((x) => x.fam === "TOT"); if (tot.length < 6) continue;
      const q = new Array(7).fill(0); let sum = 0; for (const x of tot) { const k = Number(x.id.split("|")[1]); q[Math.min(k, 6)] += 1 / x.o; sum += 1 / x.o; } if (sum <= 0) continue; for (let k = 0; k <= 6; k++) q[k] /= sum;
      for (const x of ins) { if (x.lo < 0 || x.fam === "TOT") continue; let pI = 0; for (let k = x.lo; k <= Math.min(x.hi, 6); k++) pI += q[k]; const e = x.o * pI - 1; const key = `${x.fam}|${name(e)}`; let c = cells.get(key); if (!c) { c = [nA(), nA(), nA()]; cells.set(key, c); } addA(c[m.sp], x.o, x.hit); }
    }
    report.B_consensus = [...cells.entries()].sort().map(([k, c]) => ({ cellule: k, decouverte: fa(c[0]), validation: fa(c[1]), final: fa(c[2]) })).filter((r) => r.decouverte.n >= 50);
  }

  // ===== contexte pre-match pour les modeles =====
  interface TS { gf: number[]; ga: number[]; tot: number[]; pts: number; gd: number; played: number }
  const cum = new Map<string, { n: number; hw: number; aw: number; dr: number; bt: number; g: number; nh: number; na: number }>();
  const feat = new Map<M, number[]>(); const FN: string[] = [];
  const gAvg = D.reduce((s, m) => s + m.tot, 0) / n;
  const bySeason = new Map<string, M[]>(); for (const m of D) (bySeason.get(m.s) ?? bySeason.set(m.s, []).get(m.s)!).push(m);
  const sh = (sum: number, k: number, pr: number, w: number) => (sum + pr * w) / (k + w);
  const gHW = D.filter((m) => m.hg > m.ag).length / n, gAW = D.filter((m) => m.hg < m.ag).length / n, gDR = D.filter((m) => m.hg === m.ag).length / n, gBT = D.filter((m) => m.hg && m.ag).length / n;
  for (const [, ms] of bySeason) {
    const st = new Map<string, TS>(); const get = (t: string) => st.get(t) ?? st.set(t, { gf: [], ga: [], tot: [], pts: 0, gd: 0, played: 0 }).get(t)!;
    const rounds = new Map<number, M[]>(); for (const m of ms) (rounds.get(m.r) ?? rounds.set(m.r, []).get(m.r)!).push(m);
    const rs = [...rounds.keys()].sort((a, b) => a - b); let prevTot = gAvg;
    for (const r of rs) {
      const rm = rounds.get(r)!; const rank = [...st.entries()].sort((a, b) => b[1].pts - a[1].pts || b[1].gd - a[1].gd).map(([t]) => t);
      for (const m of rm) {
        const hs = get(m.h), as = get(m.a); const f: number[] = []; const names: string[] = []; const push = (k: string, v: number) => { names.push(k); f.push(Number.isFinite(v) ? v : 0); };
        const ps = m.o!.map((o) => 1 / o); const ov = ps[0] + ps[1] + ps[2]; push("p1", ps[0] / ov); push("pX", ps[1] / ov); push("p2", ps[2] / ov); push("ovr", ov);
        const mk = m.mk!; const ou = (L: number) => { const a = mk["+/-"]?.[`> ${L}`], b = mk["+/-"]?.[`< ${L}`]; return a && b ? logit(clampP((1 / a) / (1 / a + 1 / b))) : 0; };
        push("ou15", ou(1.5)); push("ou25", ou(2.5)); push("ou35", ou(3.5));
        const g = mk["G/NG"]; push("btts", g?.Oui && g?.Non ? logit(clampP((1 / g.Oui) / (1 / g.Oui + 1 / g.Non))) : 0);
        for (let k = 0; k <= 6; k++) push(`t${k}`, mk["Total de buts"]?.[String(k)] ? Math.log(1 / mk["Total de buts"][String(k)]) : -4.6);
        const mu = Object.entries(mk["Multi-Buts"] ?? {}); const mv = (re: RegExp) => { const e = mu.find(([k]) => re.test(k)); return e ? Math.log(1 / e[1]) : -2; };
        push("mu012", mv(/0, 1 ou 2/)); push("mu123", mv(/1, 2 ou 3/)); push("mu234", mv(/2, 3 ou 4/)); push("mu4", mv(/sup/i));
        const pr = gAvg / 2; const s4 = (a: number[], p: number) => (a.reduce((x, y) => x + y, 0) + p * 4) / (a.length + 4);
        push("hgf", s4(hs.gf, pr)); push("hga", s4(hs.ga, pr)); push("agf", s4(as.gf, pr)); push("aga", s4(as.ga, pr));
        push("hl5", s4(hs.tot.slice(-5), gAvg)); push("al5", s4(as.tot.slice(-5), gAvg));
        const ch = cum.get(m.h), ca = cum.get(m.a);
        push("hHW", sh(ch?.hw ?? 0, ch?.nh ?? 0, gHW, 80)); push("aAW", sh(ca?.aw ?? 0, ca?.na ?? 0, gAW, 80)); push("hDR", sh(ch?.dr ?? 0, ch?.n ?? 0, gDR, 80)); push("aDR", sh(ca?.dr ?? 0, ca?.n ?? 0, gDR, 80));
        push("hBT", sh(ch?.bt ?? 0, ch?.n ?? 0, gBT, 80)); push("aBT", sh(ca?.bt ?? 0, ca?.n ?? 0, gBT, 80)); push("hG", sh(ch?.g ?? 0, ch?.n ?? 0, gAvg, 80)); push("aG", sh(ca?.g ?? 0, ca?.n ?? 0, gAvg, 80));
        const okr = rank.length >= 10 && hs.played >= 4; push("rh", okr ? rank.indexOf(m.h) + 1 : 10); push("ra", okr ? rank.indexOf(m.a) + 1 : 10);
        push("gdH", hs.gd / Math.max(1, hs.played)); push("gdA", as.gd / Math.max(1, as.played)); push("prevTot", prevTot); push("round", m.r); push("hour", new Date(m.t).getUTCHours());
        if (!FN.length) FN.push(...names); feat.set(m, f);
      }
      for (const m of rm) {
        const hs = get(m.h), as = get(m.a); hs.gf.push(m.hg); hs.ga.push(m.ag); as.gf.push(m.ag); as.ga.push(m.hg); hs.tot.push(m.tot); as.tot.push(m.tot);
        hs.pts += m.hg > m.ag ? 3 : m.hg === m.ag ? 1 : 0; as.pts += m.hg < m.ag ? 3 : m.hg === m.ag ? 1 : 0; hs.gd += m.hg - m.ag; as.gd += m.ag - m.hg; hs.played++; as.played++;
        const up = (t: string, home: boolean) => { const c = cum.get(t) ?? { n: 0, hw: 0, aw: 0, dr: 0, bt: 0, g: 0, nh: 0, na: 0 }; c.n++; c.dr += m.hg === m.ag ? 1 : 0; c.bt += m.hg && m.ag ? 1 : 0; c.g += m.tot; if (home) { c.nh++; c.hw += m.hg > m.ag ? 1 : 0; } else { c.na++; c.aw += m.hg < m.ag ? 1 : 0; } cum.set(t, c); };
        up(m.h, true); up(m.a, false);
      }
      prevTot = rm.reduce((s, x) => s + x.tot, 0) / rm.length;
    }
  }

  // ===== C) paris de valeur par modele =====
  {
    const ids = new Map<string, number>(); for (const m of D) for (const s of S.get(m)!) if (["1X2", "GNG", "MULTI"].includes(s.fam) || /^OU(1\.5|2\.5|3\.5)\|/.test(s.id) || /^TOT\|[0-6]$/.test(s.id)) ids.set(s.id, (ids.get(s.id) ?? 0) + 1);
    const targets = [...ids.entries()].filter(([, c]) => c >= n * 0.5).map(([id]) => id);
    const TH = [0, 0.03, 0.06, 0.1, 0.15, 0.25];
    const model = TH.map(() => [nA(), nA(), nA()]); const control = TH.map(() => [nA(), nA(), nA()]); // modele complet vs marche seul (controle)
    const perTarget: unknown[] = []; const mkIdx = FN.map((k, i) => (/^(p1|pX|p2|ovr|ou|btts|t\d|mu)/.test(k) ? i : -1)).filter((i) => i >= 0);
    const fitTarget = (id: string, cols: number[], store: Acc[][], pick: (s: number) => void) => void pick;
    void fitTarget;
    for (const id of targets) {
      const rows: { m: M; s: Sel }[] = []; for (const m of D) { const s = S.get(m)!.find((x) => x.id === id); if (s) rows.push({ m, s }); }
      if (rows.length < 3000) continue;
      for (const [store, cols, tag] of [[model, FN.map((_, i) => i), "modele"], [control, mkIdx, "marche"]] as const) {
        const raw = rows.map((r) => cols.map((c) => feat.get(r.m)![c]));
        const mu = cols.map((_, j) => { let s = 0, c = 0; raw.forEach((r, i) => { if (rows[i].m.sp === 0) { s += r[j]; c++; } }); return s / c; });
        const sd = cols.map((_, j) => { let s = 0, c = 0; raw.forEach((r, i) => { if (rows[i].m.sp === 0) { s += (r[j] - mu[j]) ** 2; c++; } }); return Math.sqrt(s / c) || 1; });
        const X = raw.map((r) => [1, ...r.map((v, j) => (v - mu[j]) / sd[j])]); const y = rows.map((r) => (r.s.hit ? 1 : 0));
        const trI = rows.map((_, i) => i).filter((i) => rows[i].m.sp === 0), vaI = rows.map((_, i) => i).filter((i) => rows[i].m.sp === 1);
        let best: { w: number[]; ll: number } | null = null;
        for (const l of [100, 2000]) { const w = fitLogistic(trI.map((i) => X[i]), trI.map((i) => y[i]), l); const pv = vaI.map((i) => sig(X[i].reduce((s, v, j) => s + v * w[j], 0))); const ll = logLoss(pv, vaI.map((i) => y[i])); if (!best || ll < best.ll) best = { w, ll }; }
        rows.forEach((r, i) => { const p = sig(X[i].reduce((s, v, j) => s + v * best!.w[j], 0)); const edge = p * r.s.o - 1; TH.forEach((th, k) => { if (edge >= th) addA(store[k][r.m.sp], r.s.o, r.s.hit); }); });
        if (tag === "modele") { const acc = [nA(), nA(), nA()]; rows.forEach((r, i) => { const p = sig(X[i].reduce((s, v, j) => s + v * best!.w[j], 0)); if (p * r.s.o - 1 >= 0.06) addA(acc[r.m.sp], r.s.o, r.s.hit); }); if (acc[1].n + acc[2].n >= 20) perTarget.push({ pari: id, val: fa(acc[1]), final: fa(acc[2]), dec: fa(acc[0]) }); }
      }
    }
    report.C_modeleValeur = {
      paris: targets.length,
      parSeuilEdge: TH.map((th, k) => ({ seuilEdge: th, modele: { decouverte: fa(model[k][0]), validation: fa(model[k][1]), final: fa(model[k][2]) }, marcheSeulControle: { decouverte: fa(control[k][0]), validation: fa(control[k][1]), final: fa(control[k][2]) } })),
      parPariEdge6: perTarget.sort((a: any, b: any) => (b.val.roi ?? -99) - (a.val.roi ?? -99)).slice(0, 25),
    };
  }

  // ===== D) cotes exactes par marche + E) equipes x tous les paris =====
  {
    const cells = new Map<string, { fam: string; a: Acc[] }>(); const put = (fam: string, key: string, sp: number, s: Sel) => { let c = cells.get(key); if (!c) { c = { fam, a: [nA(), nA(), nA()] }; cells.set(key, c); } addA(c.a[sp], s.o, s.hit); };
    for (const m of D) for (const s of S.get(m)!) { put("CoteExacte", `odd|${s.id}|${s.o}`, m.sp, s); if (s.fam !== "SCORE") { put("EquipeDom", `teamH:${m.h}|${s.id}`, m.sp, s); put("EquipeExt", `teamA:${m.a}|${s.id}`, m.sp, s); put("EquipeTous", `team:${m.h}|${s.id}`, m.sp, s); put("EquipeTous", `team:${m.a}|${s.id}`, m.sp, s); } else if (s.o < 40) { put("EquipeScore", `team:${m.h}|${s.id}`, m.sp, s); } }
    const H = [...cells.entries()].filter(([, c]) => c.a[0].n >= 40).map(([k, c]) => { const dv = mrg(c.a[0], c.a[1]); const al = mrg(dv, c.a[2]); return { k, fam: c.fam, c: c.a, tD: tst(c.a[0]), tV: tst(c.a[1]), tF: tst(c.a[2]), tDV: tst(dv), tAll: tst(al) }; });
    const mH = H.length, zB = zBonf(mH);
    const fm = (h: typeof H[number]) => ({ fam: h.fam, hyp: h.k, dec: fa(h.c[0]), val: fa(h.c[1]), fin: fa(h.c[2]), tDV: Number(h.tDV.toFixed(2)), tAll: Number(h.tAll.toFixed(2)) });
    const prom = H.filter((h) => h.tD >= 2.5 && roi(h.c[1]) > 0 && h.tV >= 1 && h.c[1].n >= 15).sort((a, b) => b.tDV - a.tDV);
    const conf = prom.filter((h) => roi(h.c[2]) > 0 && h.c[2].n >= 15 && h.tAll >= zB);
    const famCount: Record<string, number> = {}; for (const h of H) famCount[h.fam] = (famCount[h.fam] ?? 0) + 1;
    report.DE_cotesEtEquipes = { hypotheses: mH, seuilBonferroniZ: Number(zB.toFixed(2)), fauxPositifsAttendus_t25: Number((mH * pOne(2.5)).toFixed(1)), parFamille: famCount, prometteurs: prom.length, confirmes: conf.slice(0, 30).map(fm), meilleursPrometteurs: prom.slice(0, 40).map(fm),
      meilleurROIvalidationSurTousLesPromett: null };
  }
  report.secondes = Math.round((Date.now() - t0) / 1000);
  console.log(JSON.stringify(report, null, 1).slice(0, 40000));
  if (process.env.STUDY_SYNTH) return;
  const sql = neon(process.env.DATABASE_URL!);
  await sql`CREATE TABLE IF NOT EXISTS study_reports (id BIGSERIAL PRIMARY KEY, generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), report JSONB NOT NULL)`;
  await sql`INSERT INTO study_reports (report) VALUES (${JSON.stringify({ kind: "value", ...report })}::jsonb)`;
  console.log("Rapport value enregistre.");
}
main().then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });
