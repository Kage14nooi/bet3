// Axes 6, 9 et 10 : relations cachees entre variables, comparaison de familles de modeles (hors echantillon),
// backtesting chronologique avec indicateurs de risque. Tourne dans GitHub Actions ; rapport Markdown dans Neon (kind="ml").
//   npx tsx scripts/study-ml.ts   (STUDY_SYNTH=1 : test local)
import { neon } from "@neondatabase/serverless";

interface M { s: string; r: number; t: number; h: string; a: string; o: [number, number, number] | null; hg: number; ag: number; mk: Record<string, Record<string, number>> | null; i: number }
function synth(): M[] {
  const out: M[] = []; let t = Date.UTC(2026, 0, 1); const teams = Array.from({ length: 20 }, (_, i) => "T" + i);
  for (let se = 0; se < 8; se++) for (let r = 1; r <= 38; r++) { t += 120000; for (let k = 0; k < 10; k++) { const hg = Math.floor(Math.random() * 4), ag = Math.min(6 - hg, Math.floor(Math.random() * 3));
    out.push({ s: "S" + se, r, t, h: teams[k], a: teams[10 + k], o: [2.1 + Math.random(), 3.3, 3.4], hg, ag, i: 0, mk: { "+/-": { "< 2.5": 1.9, "> 2.5": 1.8, "< 1.5": 5, "> 1.5": 1.15 }, "G/NG": { Non: 1.9, Oui: 1.8 }, "Total de buts": { "0": 18, "1": 7.7, "2": 4.2, "3": 3.5, "4": 4.4, "5": 7.2, "6": 23 } } }); } }
  return out;
}
async function load(): Promise<M[]> {
  if (process.env.STUDY_SYNTH) return synth();
  const sql = neon(process.env.DATABASE_URL!);
  const rows = await sql`SELECT season_id s, round_number r, round_starts_at t, home_team h, away_team a, opening_odds_home o1, opening_odds_draw ox, opening_odds_away o2,
    home_goals hg, away_goals ag, markets m FROM vfl_matches WHERE home_goals IS NOT NULL AND away_goals IS NOT NULL ORDER BY round_starts_at, home_team, away_team`;
  return rows.map((x) => ({ s: String(x.s), r: Number(x.r), t: new Date(x.t as string).getTime(), h: String(x.h), a: String(x.a), o: x.o1 && x.ox && x.o2 ? [Number(x.o1), Number(x.ox), Number(x.o2)] : null, hg: Number(x.hg), ag: Number(x.ag), mk: (x.m as M["mk"]) ?? null, i: 0 }));
}

// ---- maths ----
const erf = (x: number) => { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); };
const pN2 = (z: number) => 1 - erf(Math.abs(z) / Math.SQRT2);
const sig = (x: number) => 1 / (1 + Math.exp(-x)); const logit = (p: number) => Math.log(p / (1 - p)); const cl = (p: number) => Math.min(0.995, Math.max(0.005, p));
const pc = (x: number, d = 1) => (x * 100).toFixed(d) + " %"; const f = (x: number, d = 2) => Number(x).toFixed(d); const pv = (p: number) => (p < 0.0001 ? "<0,0001" : p.toFixed(4));
const out: string[] = []; const P = (s = "") => out.push(s);
const md = (head: string[], rows: (string | number)[][]) => [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.join(" | ")} |`)].join("\n");
const shuffle = (a: number[]) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
function bh(ps: number[], q = 0.05) { const idx = ps.map((p, i) => ({ p, i })).sort((a, b) => a.p - b.p); let kmax = -1; idx.forEach((x, k) => { if (x.p <= ((k + 1) / ps.length) * q) kmax = k; }); return new Set(idx.slice(0, kmax + 1).map((x) => x.i)); }
function solve(A: number[][], b: number[]): number[] { const n = b.length; const Mx = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(Mx[k][i]) > Math.abs(Mx[p][i])) p = k; [Mx[i], Mx[p]] = [Mx[p], Mx[i]]; const d = Mx[i][i] || 1e-9; for (let k = i + 1; k < n; k++) { const fk = Mx[k][i] / d; if (fk) for (let j = i; j <= n; j++) Mx[k][j] -= fk * Mx[i][j]; } } const x = new Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = Mx[i][n]; for (let j = i + 1; j < n; j++) s -= Mx[i][j] * x[j]; x[i] = s / (Mx[i][i] || 1e-9); } return x; }
function fitLogistic(X: number[][], y: number[], lambda: number): number[] { const n = X.length, d = X[0].length; const w = new Array(d).fill(0);
  for (let it = 0; it < 20; it++) { const g = new Array(d).fill(0); const H = Array.from({ length: d }, () => new Array(d).fill(0));
    for (let i = 0; i < n; i++) { let z = 0; const xi = X[i]; for (let j = 0; j < d; j++) z += w[j] * xi[j]; const p = sig(z), e = p - y[i], wt = p * (1 - p) + 1e-6; for (let j = 0; j < d; j++) { g[j] += e * xi[j]; const xj = xi[j] * wt; for (let k = j; k < d; k++) H[j][k] += xj * xi[k]; } }
    for (let j = 0; j < d; j++) { for (let k = 0; k < j; k++) H[j][k] = H[k][j]; if (j > 0) { g[j] += lambda * w[j]; H[j][j] += lambda; } else H[j][j] += 1e-6; }
    const st = solve(H, g); let mx = 0; for (let j = 0; j < d; j++) { w[j] -= st[j]; mx = Math.max(mx, Math.abs(st[j])); } if (mx < 1e-5) break; } return w; }
const ll = (p: number[], y: number[]) => -p.reduce((s, q, i) => s + (y[i] ? Math.log(cl(q)) : Math.log(1 - cl(q))), 0) / p.length;
const brier = (p: number[], y: number[]) => p.reduce((s, q, i) => s + (q - y[i]) ** 2, 0) / p.length;
function auc(p: number[], y: number[]) { const idx = p.map((_, i) => i).sort((a, b) => p[a] - p[b]); let rank = 1, sum = 0, np = 0; for (const i of idx) { if (y[i]) { sum += rank; np++; } rank++; } const nn = p.length - np; return np && nn ? (sum - (np * (np + 1)) / 2) / (np * nn) : 0.5; }

// ---- arbres (histogrammes) ----
interface Node { f: number; thr: number; l?: Node; r?: Node; v: number }
const NB = 24;
function growTree(rows: number[], Xb: Uint8Array, d: number, g: Float64Array, h: Float64Array, depth: number, minLeaf: number, lam: number, colFrac: number): Node {
  const G = rows.reduce((s, i) => s + g[i], 0), H = rows.reduce((s, i) => s + h[i], 0); const leaf: Node = { f: -1, thr: 0, v: G / (H + lam) };
  if (depth === 0 || rows.length < 2 * minLeaf) return leaf;
  let best = { gain: 1e-9, f: -1, thr: 0 }; const base = (G * G) / (H + lam);
  for (let fi = 0; fi < d; fi++) { if (colFrac < 1 && Math.random() > colFrac) continue; const hg = new Float64Array(NB), hh = new Float64Array(NB), hc = new Int32Array(NB); for (const i of rows) { const b = Xb[i * d + fi]; hg[b] += g[i]; hh[b] += h[i]; hc[b]++; }
    let gl = 0, hl = 0, cl2 = 0; for (let b = 0; b < NB - 1; b++) { gl += hg[b]; hl += hh[b]; cl2 += hc[b]; const cr = rows.length - cl2; if (cl2 < minLeaf || cr < minLeaf) continue; const gr = G - gl, hr = H - hl; const gain = (gl * gl) / (hl + lam) + (gr * gr) / (hr + lam) - base; if (gain > best.gain) best = { gain, f: fi, thr: b }; } }
  if (best.f < 0) return leaf; const L: number[] = [], R: number[] = []; for (const i of rows) (Xb[i * d + best.f] <= best.thr ? L : R).push(i);
  return { f: best.f, thr: best.thr, v: leaf.v, l: growTree(L, Xb, d, g, h, depth - 1, minLeaf, lam, colFrac), r: growTree(R, Xb, d, g, h, depth - 1, minLeaf, lam, colFrac) };
}
const predTree = (n: Node, Xb: Uint8Array, i: number, d: number): number => { while (n.f >= 0) n = Xb[i * d + n.f] <= n.thr ? n.l! : n.r!; return n.v; };

async function main() {
  const t0 = Date.now(); const all = await load(); const D = all.filter((m) => m.o && m.mk && m.mk["+/-"] && m.mk["G/NG"]); const N = D.length; D.forEach((m, i) => (m.i = i));
  const c1 = Math.floor(N * 0.6), c2 = Math.floor(N * 0.8); const sp = (i: number) => (i < c1 ? 0 : i < c2 ? 1 : 2);
  // ----- variables pre-match -----
  interface TS { gf: number[]; ga: number[]; tot: number[]; pw: number[]; over: number[]; res: number[]; t: number[]; pts: number; gd: number; played: number }
  const FN: string[] = []; const FX: number[][] = []; const mkt = D.map((m) => { const q = m.o!.map((o) => 1 / o); const ov = q[0] + q[1] + q[2]; const ou = m.mk!["+/-"]; const po = ou["> 2.5"] && ou["< 2.5"] ? 1 / ou["> 2.5"] / (1 / ou["> 2.5"] + 1 / ou["< 2.5"]) : 0.62; return { p: q.map((v) => v / ov), po, ov }; });
  const y1 = D.map((m) => (m.hg > m.ag ? [1, 0, 0] : m.hg === m.ag ? [0, 1, 0] : [0, 0, 1])); const yO = D.map((m) => (m.hg + m.ag > 2.5 ? 1 : 0));
  const bySeason = new Map<string, M[]>(); for (const m of D) (bySeason.get(m.s) ?? bySeason.set(m.s, []).get(m.s)!).push(m);
  const gAvg = D.reduce((s, m) => s + m.hg + m.ag, 0) / N; const cum = new Map<string, { n: number; w: number; d: number; g: number; o: number }>();
  const feats = new Array<number[]>(N);
  for (const [, ms] of bySeason) { const st = new Map<string, TS>(); const get = (t: string) => st.get(t) ?? st.set(t, { gf: [], ga: [], tot: [], pw: [], over: [], res: [], t: [], pts: 0, gd: 0, played: 0 }).get(t)!;
    const rounds = new Map<number, M[]>(); for (const m of ms) (rounds.get(m.r) ?? rounds.set(m.r, []).get(m.r)!).push(m); const rs = [...rounds.keys()].sort((a, b) => a - b); let prevTot = gAvg;
    for (const r of rs) { const rm = rounds.get(r)!; const rank = [...st.entries()].sort((a, b) => b[1].pts - a[1].pts || b[1].gd - a[1].gd).map(([t]) => t);
      for (const m of rm) { const k = mkt[m.i]; const hs = get(m.h), as = get(m.a); const v: number[] = []; const nm: string[] = []; const put = (n: string, x: number) => { nm.push(n); v.push(Number.isFinite(x) ? x : 0); };
        put("mkt_pH", k.p[0]); put("mkt_pX", k.p[1]); put("mkt_pA", k.p[2]); put("mkt_ovr", k.ov); put("mkt_pO25", k.po);
        const tt = m.mk!["Total de buts"]; let et = gAvg; if (tt && Object.keys(tt).length >= 6) { const q = [0, 1, 2, 3, 4, 5, 6].map((j) => (tt[String(j)] ? 1 / tt[String(j)] : 0)); const s = q.reduce((a, b) => a + b, 0); if (s) et = q.reduce((a, b, j) => a + (j * b) / s, 0); } put("mkt_eTot", et);
        const gn = m.mk!["G/NG"]; put("mkt_pBTTS", gn?.Oui && gn?.Non ? 1 / gn.Oui / (1 / gn.Oui + 1 / gn.Non) : 0.57);
        for (const [pre, ts] of [["H", hs], ["A", as]] as const) { const L = ts.gf.length; put(`${pre}_prevGF`, L ? ts.gf[L - 1] : 1.5); put(`${pre}_prevGA`, L ? ts.ga[L - 1] : 1.5); put(`${pre}_prevDiff`, L ? ts.gf[L - 1] - ts.ga[L - 1] : 0); put(`${pre}_prevTot`, L ? ts.tot[L - 1] : gAvg); put(`${pre}_prevOver`, L ? ts.over[L - 1] : 0.6);
          put(`${pre}_prevSurprise`, L ? (ts.res[L - 1] === 0 ? 1 : 0) - ts.pw[L - 1] : 0); put(`${pre}_prevPW`, L ? ts.pw[L - 1] : 0.4); let sw = 0, sl = 0; for (let i = L - 1; i >= 0 && ts.res[i] === 0; i--) sw++; for (let i = L - 1; i >= 0 && ts.res[i] === 2; i--) sl++; put(`${pre}_streakW`, Math.min(sw, 6)); put(`${pre}_streakL`, Math.min(sl, 6));
          put(`${pre}_form5W`, ts.res.slice(-5).filter((x) => x === 0).length); put(`${pre}_form5Tot`, ts.tot.slice(-5).length ? ts.tot.slice(-5).reduce((a, b) => a + b, 0) / ts.tot.slice(-5).length : gAvg); put(`${pre}_rest`, L ? Math.min(60, (m.t - ts.t[L - 1]) / 60000) : 60);
          put(`${pre}_gfAvg`, L ? ts.gf.reduce((a, b) => a + b, 0) / L : 1.5); put(`${pre}_gaAvg`, L ? ts.ga.reduce((a, b) => a + b, 0) / L : 1.5); }
        const ch = cum.get(m.h), ca = cum.get(m.a); put("H_cumW", ((ch?.w ?? 0) + 40) / ((ch?.n ?? 0) + 100)); put("A_cumW", ((ca?.w ?? 0) + 40) / ((ca?.n ?? 0) + 100)); put("H_cumD", ((ch?.d ?? 0) + 22) / ((ch?.n ?? 0) + 100)); put("A_cumD", ((ca?.d ?? 0) + 22) / ((ca?.n ?? 0) + 100));
        put("H_cumG", ((ch?.g ?? 0) + gAvg * 30) / ((ch?.n ?? 0) + 30)); put("A_cumG", ((ca?.g ?? 0) + gAvg * 30) / ((ca?.n ?? 0) + 30)); put("H_cumO", ((ch?.o ?? 0) + 18) / ((ch?.n ?? 0) + 30)); put("A_cumO", ((ca?.o ?? 0) + 18) / ((ca?.n ?? 0) + 30));
        const okr = rank.length >= 10 && hs.played >= 4; put("rankH", okr ? rank.indexOf(m.h) + 1 : 10); put("rankA", okr ? rank.indexOf(m.a) + 1 : 10); put("prevRoundTot", prevTot); put("round", m.r); const d0 = new Date(m.t); put("hour", d0.getUTCHours()); put("minute", d0.getUTCMinutes());
        if (!FN.length) FN.push(...nm); feats[m.i] = v; }
      for (const m of rm) { const hs = get(m.h), as = get(m.a); const o25 = m.hg + m.ag > 2.5 ? 1 : 0; const k = mkt[m.i]; const rh = m.hg > m.ag ? 0 : m.hg === m.ag ? 1 : 2, ra = m.hg < m.ag ? 0 : m.hg === m.ag ? 1 : 2;
        hs.gf.push(m.hg); hs.ga.push(m.ag); hs.tot.push(m.hg + m.ag); hs.pw.push(k.p[0]); hs.over.push(o25); hs.res.push(rh); hs.t.push(m.t); as.gf.push(m.ag); as.ga.push(m.hg); as.tot.push(m.hg + m.ag); as.pw.push(k.p[2]); as.over.push(o25); as.res.push(ra); as.t.push(m.t);
        hs.pts += rh === 0 ? 3 : rh === 1 ? 1 : 0; as.pts += ra === 0 ? 3 : ra === 1 ? 1 : 0; hs.gd += m.hg - m.ag; as.gd += m.ag - m.hg; hs.played++; as.played++;
        for (const [t, res] of [[m.h, rh], [m.a, ra]] as const) { const c = cum.get(t) ?? { n: 0, w: 0, d: 0, g: 0, o: 0 }; c.n++; c.w += res === 0 ? 1 : 0; c.d += res === 1 ? 1 : 0; c.g += m.hg + m.ag; c.o += o25; cum.set(t, c); } }
      prevTot = rm.reduce((s, x) => s + x.hg + x.ag, 0) / rm.length; } }
  for (let i = 0; i < N; i++) FX.push(feats[i]); const d = FN.length;
  P("# Relations cachees, modeles et backtesting (axes 6, 9, 10)"); P();
  P(`Source : ${N.toLocaleString("fr-FR")} matchs (cotes + marches). Decoupage chronologique : decouverte ${c1} / validation ${c2 - c1} / test final ${N - c2}. ${d} variables connues AVANT le match (cotes, forme, serie, ecart precedent, cote precedente, temps de repos, classement, heure...). Genere par \`scripts/study-ml.ts\`.`); P();

  // ===== 6. relations : information mutuelle =====
  P("## 6. Relations entre variables et resultat"); P();
  P("**Information mutuelle (dependance lineaire OU non lineaire)** entre chaque variable (decoupee en 8 tranches) et le resultat, **une fois le niveau des cotes fixe** (10 strates de probabilite du marche ; les melanges de permutation se font a l'interieur de chaque strate), avec 120 permutations et correction de Benjamini-Hochberg sur l'ensemble des variables et cibles."); P();
  const resid: Record<string, number[]> = { "Victoire domicile": D.map((_, i) => y1[i][0] - mkt[i].p[0]), "Nul": D.map((_, i) => y1[i][1] - mkt[i].p[1]), "Victoire exterieur": D.map((_, i) => y1[i][2] - mkt[i].p[2]), "Plus de 2,5 buts": D.map((_, i) => yO[i] - mkt[i].po) };
  const miRows: { feat: string; tgt: string; mi: number; p: number; corr: number }[] = [];
  const qb = FN.map((_, j) => { const col = FX.slice(0, c1).map((r) => r[j]).sort((a, b) => a - b); return Array.from({ length: 7 }, (_, q) => col[Math.floor(((q + 1) * col.length) / 8)]); });
  const binF = FX.map((r) => r.map((v, j) => { let b = 0; while (b < 7 && v > qb[j][b]) b++; return b; }));
  // information mutuelle CONDITIONNELLE : dependance entre la variable et le resultat une fois le niveau des cotes fixe (10 strates de proba du marche)
  const tgtDefs: [string, number[], number[]][] = [["Victoire domicile", y1.map((r) => r[0]), mkt.map((k) => k.p[0])], ["Nul", y1.map((r) => r[1]), mkt.map((k) => k.p[1])], ["Victoire exterieur", y1.map((r) => r[2]), mkt.map((k) => k.p[2])], ["Plus de 2,5 buts", yO, mkt.map((k) => k.po)]];
  for (const [tgt, yv, pmv] of tgtDefs) { const order = Array.from({ length: N }, (_, i) => i).sort((a, b) => pmv[a] - pmv[b]); const strata: number[][] = Array.from({ length: 10 }, () => []); order.forEach((i, rnk) => strata[Math.min(9, Math.floor((rnk * 10) / N))].push(i));
    const miCond = (bins: number[], yy: number[]) => { let tot = 0; for (const st of strata) { const c = Array.from({ length: 8 }, () => [0, 0]); for (const i of st) c[bins[i]][yy[i]]++; const n = st.length; const pb = c.map((r) => r[0] + r[1]), py = [c.reduce((q, r) => q + r[0], 0), c.reduce((q, r) => q + r[1], 0)]; let mi = 0; for (let bb = 0; bb < 8; bb++) for (let yk = 0; yk < 2; yk++) if (c[bb][yk]) mi += (c[bb][yk] / n) * Math.log((c[bb][yk] * n) / (pb[bb] * py[yk])); tot += (n / N) * mi; } return tot; };
    const shufStrata = () => { const yy = yv.slice(); for (const st of strata) { const vals = shuffle(st.map((i) => yv[i])); st.forEach((i, q) => (yy[i] = vals[q])); } return yy; };
    const r = yv.map((v, i) => v - pmv[i]);
    for (let j = 0; j < d; j++) { if (FN[j].startsWith("mkt_")) continue; const bins = binF.map((bb) => bb[j]); const mi = miCond(bins, yv); let ge = 0; for (let k = 0; k < 120; k++) if (miCond(bins, shufStrata()) >= mi) ge++; const xs = FX.map((q) => q[j]); const mx = xs.reduce((q, w) => q + w, 0) / N, my = r.reduce((q, w) => q + w, 0) / N; let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < N; i++) { sxy += (xs[i] - mx) * (r[i] - my); sxx += (xs[i] - mx) ** 2; syy += (r[i] - my) ** 2; } miRows.push({ feat: FN[j], tgt, mi, p: (ge + 1) / 121, corr: sxy / Math.sqrt(sxx * syy) }); } }
  const keep = bh(miRows.map((x) => x.p)); const top = miRows.map((x, i) => ({ ...x, kept: keep.has(i) })).sort((a, b) => a.p - b.p || b.mi - a.mi).slice(0, 15);
  P(md(["Variable", "Resultat etudie", "Info. mutuelle conditionnelle (nats)", "Correlation lineaire avec la surprise", "p (permutation)", "Retenue apres Benjamini-Hochberg"], top.map((x) => [x.feat, x.tgt, x.mi.toFixed(5), f(x.corr, 4), pv(x.p), x.kept ? "OUI" : "non"]))); P();
  P(`${keep.size} dependance(s) retenue(s) sur ${miRows.length} tests (au hasard, a q = 5 %, on en attend 0 si aucun effet reel). Les 15 plus fortes sont listees ci-dessus.`); P();
  // exemples cites par l'utilisateur
  { const ex: [string, number[], string][] = [["Score precedent (buts marques par l'equipe a domicile)", FX.map((r) => r[FN.indexOf("H_prevGF")]), "Victoire domicile"], ["Nombre de buts precedent", FX.map((r) => r[FN.indexOf("H_prevTot")]), "Plus de 2,5 buts"], ["Ecart de buts precedent (domicile)", FX.map((r) => r[FN.indexOf("H_prevDiff")]), "Victoire domicile"], ["Serie de victoires (domicile)", FX.map((r) => r[FN.indexOf("H_streakW")]), "Victoire domicile"], ["Serie de defaites (domicile)", FX.map((r) => r[FN.indexOf("H_streakL")]), "Victoire domicile"], ["Cote precedente de l'equipe (proba de victoire)", FX.map((r) => r[FN.indexOf("H_prevPW")]), "Victoire domicile"], ["Match precedent en Over 2,5 (domicile)", FX.map((r) => r[FN.indexOf("H_prevOver")]), "Plus de 2,5 buts"], ["Victoires sur les 5 derniers matchs (domicile)", FX.map((r) => r[FN.indexOf("H_form5W")]), "Victoire domicile"], ["Temps ecoule depuis le dernier match (domicile)", FX.map((r) => r[FN.indexOf("H_rest")]), "Victoire domicile"], ["Surprise du match precedent (domicile)", FX.map((r) => r[FN.indexOf("H_prevSurprise")]), "Victoire domicile"]];
    const rows: (string | number)[][] = []; for (const [lab, x, tgt] of ex) { const r = resid[tgt]; const mx = x.reduce((a, b) => a + b, 0) / N, my = r.reduce((a, b) => a + b, 0) / N; let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < N; i++) { sxy += (x[i] - mx) * (r[i] - my); sxx += (x[i] - mx) ** 2; syy += (r[i] - my) ** 2; } const c = sxy / Math.sqrt(sxx * syy); const z = c * Math.sqrt(N); rows.push([lab, tgt, f(c, 4), f(z, 2), pv(pN2(z))]); }
    P("**Les relations que vous citez, une par une** (correlation entre la variable et la surprise du resultat ; 0 = aucune relation) :"); P(); P(md(["Variable", "Cible", "Correlation", "z", "p"], rows)); P(); }

  // ===== 9. modeles =====
  P("## 9. Comparaison de familles de modeles (hors echantillon)"); P();
  P("Tous les modeles partent des **cotes du bookmaker** et cherchent a les corriger. Metrique : log-loss sur le **test final** jamais vu (plus bas = mieux). Le \"gain\" est compare aux cotes seules, avec un z apparie (>2 = amelioration reelle). *XGBoost, LightGBM et CatBoost ne sont pas utilisables ici : le boosting de gradient d'arbres est implemente directement (meme famille d'algorithmes). SHAP exact n'est pas calcule ; on fournit l'importance par permutation.*"); P();
  // binning + matrices
  const Xb = new Uint8Array(N * d); { const cuts = FN.map((_, j) => { const col = FX.slice(0, c1).map((r) => r[j]).sort((a, b) => a - b); return Array.from({ length: NB - 1 }, (_, q) => col[Math.floor(((q + 1) * col.length) / NB)]); }); for (let i = 0; i < N; i++) for (let j = 0; j < d; j++) { let b = 0; while (b < NB - 1 && FX[i][j] > cuts[j][b]) b++; Xb[i * d + j] = b; } }
  const mu = FN.map((_, j) => FX.slice(0, c1).reduce((s, r) => s + r[j], 0) / c1), sdv = FN.map((_, j) => Math.sqrt(FX.slice(0, c1).reduce((s, r) => s + (r[j] - mu[j]) ** 2, 0) / c1) || 1);
  const Z = FX.map((r) => r.map((v, j) => (v - mu[j]) / sdv[j]));
  const idx = (a: number, b: number) => Array.from({ length: b - a }, (_, i) => a + i);
  const trI = idx(0, c1), vaI = idx(c1, c2), teI = idx(c2, N);
  const results: Record<string, Record<string, number[]>> = {}; // modele -> cible -> probabilites (toutes les lignes)
  const targets: [string, number[], number[]][] = [["H", y1.map((r) => r[0]), mkt.map((k) => k.p[0])], ["X", y1.map((r) => r[1]), mkt.map((k) => k.p[1])], ["A", y1.map((r) => r[2]), mkt.map((k) => k.p[2])], ["O25", yO, mkt.map((k) => k.po)]];
  const put = (model: string, tgt: string, p: number[]) => { (results[model] ??= {})[tgt] = p; };
  const gbmCache: Record<string, { trees: Node[][]; lr: number; best: number }> = {};
  for (const [tn, y, pm] of targets) {
    const off = pm.map((p) => logit(cl(p))); put("Cotes seules", tn, pm);
    // Platt
    { const X = trI.map((i) => [1, off[i]]); const w = fitLogistic(X, trI.map((i) => y[i]), 1e-3); put("Platt (a*logit+b)", tn, off.map((o) => sig(w[0] + w[1] * o))); }
    // isotonique (PAV sur les cotes, apprentissage sur la decouverte)
    { const pts = trI.map((i) => ({ x: pm[i], y: y[i] })).sort((a, b) => a.x - b.x); const blocks: { s: number; n: number; x: number }[] = []; for (const p of pts) { blocks.push({ s: p.y, n: 1, x: p.x }); while (blocks.length > 1 && blocks[blocks.length - 2].s / blocks[blocks.length - 2].n >= blocks[blocks.length - 1].s / blocks[blocks.length - 1].n) { const b = blocks.pop()!, a = blocks.pop()!; blocks.push({ s: a.s + b.s, n: a.n + b.n, x: (a.x * a.n + b.x * b.n) / (a.n + b.n) }); } }
      const xsB = blocks.map((b) => b.x), ysB = blocks.map((b) => b.s / b.n); put("Calibration isotonique", tn, pm.map((p) => { let lo = 0, hi = xsB.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (xsB[m] < p) lo = m + 1; else hi = m; } return cl(ysB[Math.max(0, Math.min(xsB.length - 1, lo))]); })); }
    // logistique avec variables
    { const X = Z.map((r, i) => [1, off[i], ...r.filter((_, j) => !FN[j].startsWith("mkt_"))]); let best: { w: number[]; v: number } | null = null; for (const l of [30, 300, 3000]) { const w = fitLogistic(trI.map((i) => X[i]), trI.map((i) => y[i]), l); const v = ll(vaI.map((i) => sig(X[i].reduce((s, a, j) => s + a * w[j], 0))), vaI.map((i) => y[i])); if (!best || v < best.v) best = { w, v }; } put("Regression logistique (cotes + variables)", tn, X.map((r) => sig(r.reduce((s, a, j) => s + a * best!.w[j], 0)))); }
    // boosting (offset = logit cote)
    for (const [name, depth] of [["Boosting d'arbres, profondeur 1 (sans interactions)", 1], ["Boosting d'arbres, profondeur 3 (avec interactions)", 3]] as const) {
      const g = new Float64Array(N), h = new Float64Array(N); const F = off.slice(); const trees: Node[][] = []; const lr = 0.05; let bestV = 1e9, bestK = 0;
      for (let k = 0; k < 200; k++) { for (const i of trI) { const p = sig(F[i]); g[i] = y[i] - p; h[i] = p * (1 - p); } const rows = trI.filter(() => Math.random() < 0.7); const tr = growTree(rows, Xb, d, g, h, depth, 150, 20, 0.8); trees.push([tr]); for (let i = 0; i < N; i++) F[i] += lr * predTree(tr, Xb, i, d);
        if (k % 5 === 4) { const v = ll(vaI.map((i) => sig(F[i])), vaI.map((i) => y[i])); if (v < bestV) { bestV = v; bestK = k + 1; } } }
      const F2 = off.slice(); for (let k = 0; k < bestK; k++) for (let i = 0; i < N; i++) F2[i] += lr * predTree(trees[k][0], Xb, i, d); put(name, tn, F2.map((x) => sig(x))); if (depth === 3) gbmCache[tn] = { trees: trees.slice(0, bestK), lr, best: bestK }; }
    // foret aleatoire sur le residu
    { const resd = new Float64Array(N), hh = new Float64Array(N).fill(1); for (const i of trI) resd[i] = y[i] - pm[i]; const forest: Node[] = []; for (let k = 0; k < 80; k++) { const rows = trI.filter(() => Math.random() < 0.6); forest.push(growTree(rows, Xb, d, resd, hh, 5, 120, 30, 0.5)); }
      const raw = Float64Array.from({ length: N }, (_, i) => forest.reduce((s, t) => s + predTree(t, Xb, i, d), 0) / forest.length); let bs = 0, bv = 1e9; for (const s of [0, 0.25, 0.5, 1, 2]) { const v = ll(vaI.map((i) => cl(pm[i] + s * raw[i])), vaI.map((i) => y[i])); if (v < bv) { bv = v; bs = s; } } put("Foret aleatoire (sur l'ecart aux cotes)", tn, Array.from(raw, (r, i) => cl(pm[i] + bs * r))); }
    // reseau de neurones : logit = logit(cote) + reseau(variables)
    { const H = 12, dd = d + 0; const W1 = Array.from({ length: H }, () => Array.from({ length: dd }, () => (Math.random() - 0.5) * 0.1)), b1 = new Array(H).fill(0), W2 = new Array(H).fill(0).map(() => (Math.random() - 0.5) * 0.1); let b2 = 0; let bestV = 1e9; let bestP: number[] = pm.slice();
      const fwd = (i: number) => { const hid = new Array(H); let o = off[i] + b2; for (let a = 0; a < H; a++) { let s = b1[a]; for (let j = 0; j < dd; j++) s += W1[a][j] * Z[i][j]; hid[a] = Math.tanh(s); o += W2[a] * hid[a]; } return { hid, o }; };
      for (let ep = 0; ep < 40; ep++) { const order = shuffle(trI); const lr = 0.01; for (const i of order) { const { hid, o } = fwd(i); const e = sig(o) - y[i]; b2 -= lr * e; for (let a = 0; a < H; a++) { const gh = e * W2[a] * (1 - hid[a] * hid[a]); W2[a] -= lr * (e * hid[a] + 1e-3 * W2[a]); b1[a] -= lr * gh; for (let j = 0; j < dd; j++) W1[a][j] -= lr * (gh * Z[i][j] + 1e-3 * W1[a][j]); } }
        const pAll = Array.from({ length: N }, (_, i) => sig(fwd(i).o)); const v = ll(vaI.map((i) => pAll[i]), vaI.map((i) => y[i])); if (v < bestV) { bestV = v; bestP = pAll; } }
      put("Reseau de neurones (12 neurones)", tn, bestP); }
    // ensemble + empilement
    { const names = ["Regression logistique (cotes + variables)", "Boosting d'arbres, profondeur 3 (avec interactions)", "Foret aleatoire (sur l'ecart aux cotes)", "Reseau de neurones (12 neurones)"]; put("Ensemble (moyenne des 4 modeles)", tn, Array.from({ length: N }, (_, i) => sig(names.reduce((s, n) => s + logit(cl(results[n][tn][i])), 0) / names.length)));
      const SX = Array.from({ length: N }, (_, i) => [1, off[i], ...names.map((n) => logit(cl(results[n][tn][i])))]); const w = fitLogistic(vaI.map((i) => SX[i]), vaI.map((i) => y[i]), 30); put("Empilement (regression sur la validation)", tn, SX.map((r) => sig(r.reduce((s, a, j) => s + a * w[j], 0)))); }
  }
  // evaluation 1X2 (normalisation des 3 cibles) + O25
  const models = Object.keys(results); const rows9: (string | number)[][] = []; const base12 = teI.map((i) => -Math.log(Math.max(1e-9, mkt[i].p[y1[i].indexOf(1)]))); const baseO = teI.map((i) => (yO[i] ? -Math.log(cl(mkt[i].po)) : -Math.log(1 - cl(mkt[i].po))));
  const zpair = (a: number[], b: number[]) => { const dlt = a.map((x, i) => b[i] - x); const m = dlt.reduce((s, v) => s + v, 0) / dlt.length, s = Math.sqrt(dlt.reduce((q, v) => q + (v - m) ** 2, 0) / dlt.length); return { m, z: m / (s / Math.sqrt(dlt.length)) }; };
  for (const mn of models) { const l12 = teI.map((i) => { const ps = ["H", "X", "A"].map((t) => results[mn][t][i]); const s = ps[0] + ps[1] + ps[2]; return -Math.log(Math.max(1e-9, ps[y1[i].indexOf(1)] / s)); }); const lO = teI.map((i) => (yO[i] ? -Math.log(cl(results[mn]["O25"][i])) : -Math.log(1 - cl(results[mn]["O25"][i])))); const a = zpair(l12, base12), b = zpair(lO, baseO);
    const isB = mn === "Cotes seules"; rows9.push([mn, f(l12.reduce((s, v) => s + v, 0) / l12.length, 5), isB ? "-" : f(a.m, 5), isB ? "-" : f(a.z, 2), f(lO.reduce((s, v) => s + v, 0) / lO.length, 5), isB ? "-" : f(b.m, 5), isB ? "-" : f(b.z, 2)]); }
  P(md(["Modele", "Log-loss 1N2 (test)", "Gain vs cotes", "z", "Log-loss Plus de 2,5 (test)", "Gain vs cotes", "z"], rows9)); P();
  P("Lecture : un gain **positif avec z > 2** serait une amelioration reelle ; un gain negatif signifie que le modele fait PIRE que le bookmaker. Le plus complexe n'est pas automatiquement le meilleur."); P();
  // importance par permutation (boosting profondeur 3, cible H)
  { const gc = gbmCache["H"]; const predictF = (Xbuf: Uint8Array, rowsI: number[]) => rowsI.map((i) => { let F = logit(cl(mkt[i].p[0])); for (let k = 0; k < gc.best; k++) F += gc.lr * predTree(gc.trees[k][0], Xbuf, i, d); return sig(F); });
    const yT = teI.map((i) => y1[i][0]); const baseL = ll(predictF(Xb, teI), yT); const imp: { f: string; d: number }[] = [];
    for (let j = 0; j < d; j++) { let acc = 0; for (let rep = 0; rep < 3; rep++) { const copy = Uint8Array.from(Xb); const col = shuffle(teI.map((i) => Xb[i * d + j])); teI.forEach((i, q) => (copy[i * d + j] = col[q])); acc += ll(predictF(copy, teI), yT) - baseL; } imp.push({ f: FN[j], d: acc / 3 }); }
    imp.sort((a, b) => b.d - a.d); P("**Importance par permutation** (boosting profondeur 3, cible \"victoire domicile\" ; hausse du log-loss quand on melange la variable ; variables mkt_ = les cotes elles-memes) :"); P(); P(md(["Variable", "Hausse du log-loss si melangee"], imp.slice(0, 12).map((x) => [x.f, f(x.d, 5)]))); P(); }
  // clustering
  { const cols = ["mkt_pH", "mkt_pX", "mkt_pA", "mkt_eTot", "mkt_pBTTS"].map((n) => FN.indexOf(n)); const pts = D.map((_, i) => cols.map((c) => Z[i][c])); const K = 6; let cent = Array.from({ length: K }, (_, k) => pts[Math.floor((k * N) / K)].slice()); let asg = new Array(N).fill(0);
    for (let it = 0; it < 30; it++) { for (let i = 0; i < N; i++) { let b = 0, bd = 1e9; for (let k = 0; k < K; k++) { let dd = 0; for (let j = 0; j < cols.length; j++) dd += (pts[i][j] - cent[k][j]) ** 2; if (dd < bd) { bd = dd; b = k; } } asg[i] = b; } cent = cent.map((_, k) => { const m = pts.filter((_, i) => asg[i] === k); return m.length ? cols.map((_, j) => m.reduce((s, r) => s + r[j], 0) / m.length) : cent[k]; }); }
    const rows: (string | number)[][] = []; let chi = 0; for (let k = 0; k < K; k++) { const ids = idx(0, N).filter((i) => asg[i] === k); const n = ids.length; if (!n) continue; const stats = ["H", "X", "A"].map((_, c) => { const e = ids.reduce((s, i) => s + mkt[i].p[c], 0), o = ids.reduce((s, i) => s + y1[i][c], 0), v = ids.reduce((s, i) => s + mkt[i].p[c] * (1 - mkt[i].p[c]), 0); const z = (o - e) / Math.sqrt(v); chi += z * z; return `${pc(o / n)} (cotes ${pc(e / n)}, z=${f(z, 1)})`; }); const eo = ids.reduce((s, i) => s + mkt[i].po, 0), oo = ids.reduce((s, i) => s + yO[i], 0), vo = ids.reduce((s, i) => s + mkt[i].po * (1 - mkt[i].po), 0); chi += ((oo - eo) / Math.sqrt(vo)) ** 2;
      rows.push([k + 1, n, ...cols.map((c, j) => f(cent[k][j] * sdv[c] + mu[c], 2)), ...stats, `${pc(oo / n)} (cotes ${pc(eo / n)})`]); }
    P("**Clustering des matchs (k-means, 6 groupes)** sur les probabilites 1X2, les buts attendus et le BTTS. Pour chaque groupe : taille, profil moyen, et resultats reels compares aux cotes."); P(); P(md(["Groupe", "Matchs", "P(dom)", "P(nul)", "P(ext)", "Buts attendus", "P(BTTS)", "Victoire dom.", "Nul", "Victoire ext.", "Plus de 2,5"], rows)); P(`Chi2 d'ensemble des ecarts aux cotes : ${f(chi, 1)} pour ${K * 4} cases (au hasard ~${K * 4 - 6}) : ${chi > (K * 4) * 2 ? "ecarts anormaux" : "les groupes se comportent comme les cotes le prevoient"}.`); P(); }

  // ===== 10. backtesting =====
  P("## 10. Backtesting chronologique des strategies"); P();
  P(`Periode evaluee : validation + test final (${N - c1} matchs les plus recents), mise fixe de 1 unite, sans aucune information du futur ; les modeles sont appris uniquement sur la decouverte (${c1} premiers matchs). Couts : aucun frais supplementaire (la marge est dans les cotes) ; limites de mise du site non modelisees (virtuel) ; cotes = cotes d'ouverture archivees (identiques aux cotes finales dans 100 % des cas).`); P();
  interface Bet { i: number; o: number; hit: boolean; p: number } const strat: Record<string, Bet[]> = {};
  const addB = (name: string, i: number, o: number, hit: boolean, p: number) => (strat[name] ??= []).push({ i, o, hit, p });
  const ens = results["Ensemble (moyenne des 4 modeles)"], lg = results["Regression logistique (cotes + variables)"], gb = results["Boosting d'arbres, profondeur 3 (avec interactions)"];
  for (let i = c1; i < N; i++) { const m = D[i]; const k = mkt[i]; const res = y1[i].indexOf(1); const fav = k.p[0] >= k.p[2] ? 0 : 2; const o3 = m.o!;
    addB("Toujours domicile", i, o3[0], res === 0, k.p[0]); addB("Toujours exterieur", i, o3[2], res === 2, k.p[2]); addB("Toujours nul", i, o3[1], res === 1, k.p[1]); addB("Toujours le favori", i, o3[fav], res === fav, k.p[fav]);
    if (k.p[fav] >= 0.6) addB("Favori si proba >= 60 %", i, o3[fav], res === fav, k.p[fav]); if (k.p[fav] >= 0.7) addB("Favori si proba >= 70 %", i, o3[fav], res === fav, k.p[fav]); if (Math.abs(k.p[0] - k.p[2]) < 0.06) addB("Nul si match serre (< 6 pts)", i, o3[1], res === 1, k.p[1]);
    const ou = m.mk!["+/-"], gn = m.mk!["G/NG"]; const tot = m.hg + m.ag;
    if (ou["> 1.5"]) addB("Plus de 1,5 buts", i, ou["> 1.5"], tot > 1.5, 0.83); if (ou["> 2.5"]) { addB("Plus de 2,5 buts", i, ou["> 2.5"], tot > 2.5, k.po); addB("Moins de 2,5 buts", i, ou["< 2.5"], tot < 2.5, 1 - k.po); } if (gn?.Oui) { addB("BTTS Oui", i, gn.Oui, m.hg > 0 && m.ag > 0, 0.57); addB("BTTS Non", i, gn.Non, !(m.hg > 0 && m.ag > 0), 0.43); }
    for (const [nm, R] of [["Value betting : regression logistique (edge >= 3 %)", lg], ["Value betting : boosting (edge >= 3 %)", gb], ["Value betting : ensemble (edge >= 3 %)", ens]] as const) { for (let c = 0; c < 3; c++) { const p = R[["H", "X", "A"][c]][i]; const s = R["H"][i] + R["X"][i] + R["A"][i]; if ((p / s) * o3[c] - 1 >= 0.03) addB(nm, i, o3[c], res === c, p / s); } const po = R["O25"][i]; if (ou["> 2.5"] && po * ou["> 2.5"] - 1 >= 0.03) addB(nm, i, ou["> 2.5"], tot > 2.5, po); if (ou["< 2.5"] && (1 - po) * ou["< 2.5"] - 1 >= 0.03) addB(nm, i, ou["< 2.5"], tot < 2.5, 1 - po); }
    const rr = Math.floor(Math.random() * 3); addB("Hasard (1 issue 1X2 au hasard)", i, o3[rr], res === rr, k.p[rr]); }
  const roundKey = (i: number) => D[i].s + "|" + D[i].r; const bootCI = (bets: Bet[]) => { const byR = new Map<string, number[]>(); for (const b of bets) (byR.get(roundKey(b.i)) ?? byR.set(roundKey(b.i), []).get(roundKey(b.i))!).push(b.hit ? b.o - 1 : -1); const R = [...byR.values()]; const stats: number[] = []; for (let s = 0; s < 300; s++) { let sum = 0, n = 0; for (let k = 0; k < R.length; k++) { const r = R[Math.floor(Math.random() * R.length)]; for (const v of r) { sum += v; n++; } } stats.push(sum / Math.max(1, n)); } stats.sort((a, b) => a - b); return [stats[7], stats[292]]; };
  const rows10: (string | number)[][] = []; const sorted = Object.entries(strat).filter(([, b]) => b.length >= 50);
  for (const [name, bets] of sorted) { bets.sort((a, b) => a.i - b.i); const n = bets.length, hits = bets.filter((b) => b.hit).length, avgO = bets.reduce((s, b) => s + b.o, 0) / n; const pl = bets.map((b) => (b.hit ? b.o - 1 : -1)); const roi = pl.reduce((a, b) => a + b, 0) / n; const ev = bets.reduce((s, b) => s + (Number.isFinite(b.p) ? b.p * b.o - 1 : 0), 0) / n;
    let bank = 0, peak = 0, dd = 0, ls = 0, mls = 0; for (const v of pl) { bank += v; peak = Math.max(peak, bank); dd = Math.max(dd, peak - bank); if (v < 0) { ls++; mls = Math.max(mls, ls); } else ls = 0; }
    const gain = pl.filter((v) => v > 0).reduce((a, b) => a + b, 0), loss = -pl.filter((v) => v < 0).reduce((a, b) => a + b, 0); const byR = new Map<string, number>(); bets.forEach((b, q) => byR.set(roundKey(b.i), (byR.get(roundKey(b.i)) ?? 0) + pl[q])); const rv = [...byR.values()]; const rm = rv.reduce((a, b) => a + b, 0) / rv.length, rsd = Math.sqrt(rv.reduce((a, b) => a + (b - rm) ** 2, 0) / rv.length); const [lo, hi] = bootCI(bets);
    rows10.push([name, n, pc(hits / n), f(avgO), pc(roi, 1), `${pc(lo, 1)} a ${pc(hi, 1)}`, pc(ev, 1), f(dd, 1), f(gain / Math.max(1e-9, loss), 3), f(rsd ? rm / rsd : 0, 3), mls]); }
  rows10.sort((a, b) => parseFloat(String(b[4])) - parseFloat(String(a[4])));
  P(md(["Strategie", "Paris", "Taux de reussite", "Cote moy.", "ROI", "IC 95 % du ROI (bootstrap par round)", "EV theorique (proba des cotes)", "Perte max (unites)", "Facteur de profit", "Sharpe (par round)", "Plus longue serie de pertes"], rows10)); P();
  P("Lecture : ROI > 0 avec un intervalle de confiance entierement positif serait necessaire pour parler d'avantage ; ici, observer l'IC : tout ce qui contient la perte de marge est du bruit. Facteur de profit < 1 = perdant."); P();
  // robustesse : Kelly et ruine (virtuels)
  { const sim = (bets: Bet[], kelly: number) => { const byR = new Map<string, Bet[]>(); for (const b of bets) (byR.get(roundKey(b.i)) ?? byR.set(roundKey(b.i), []).get(roundKey(b.i))!).push(b); const R = [...byR.values()]; const finals: number[] = []; let ruin = 0; const S = 600; for (let s = 0; s < S; s++) { let bank = 100, dead = false; for (let r = 0; r < 300 && !dead; r++) { const rr = R[Math.floor(Math.random() * R.length)]; for (const b of rr) { const stake = kelly === 0 ? 1 : Math.max(0, kelly * bank * (b.p * b.o - 1) / (b.o - 1)); bank += b.hit ? stake * (b.o - 1) : -stake; if (bank <= 1) { dead = true; break; } } } if (dead) ruin++; finals.push(bank); } finals.sort((a, b) => a - b); return { ruin: ruin / S, med: finals[S >> 1], p5: finals[Math.floor(S * 0.05)], p95: finals[Math.floor(S * 0.95)] }; };
    const rows: (string | number)[][] = []; for (const nm of ["Favori si proba >= 70 %", "Plus de 1,5 buts", "Value betting : ensemble (edge >= 3 %)"]) { const b = strat[nm]; if (!b || b.length < 50) continue; for (const [lab, k] of [["mise fixe 1 unite", 0], ["Kelly fractionnaire x 0,25", 0.25]] as const) { const r = sim(b, k); rows.push([nm, lab, pc(r.ruin, 1), f(r.med, 1), f(r.p5, 1), f(r.p95, 1)]); } }
    P("**Simulation de robustesse (virtuelle)** : capital de depart 100 unites, 300 rounds tires au hasard (bootstrap) dans la periode de test, 600 trajectoires. \"Ruine\" = capital sous 1 unite."); P(); P(md(["Strategie", "Gestion de la mise", "Risque de ruine", "Capital median final", "5e centile", "95e centile"], rows)); P();
    P("Kelly ne mise que lorsque la probabilite estimee depasse celle des cotes : sans avantage reel, il ne mise presque jamais, ce qui illustre l'absence de valeur."); P(); }
  const md2 = out.join("\n") + "\n"; console.log(md2.slice(0, 4000)); console.log(`... ${md2.length} caracteres, ${Math.round((Date.now() - t0) / 1000)} s`);
  if (process.env.STUDY_SYNTH) return;
  const sql = neon(process.env.DATABASE_URL!);
  await sql`CREATE TABLE IF NOT EXISTS study_reports (id BIGSERIAL PRIMARY KEY, generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), report JSONB NOT NULL)`;
  await sql`INSERT INTO study_reports (report) VALUES (${JSON.stringify({ kind: "ml", md: md2 })}::jsonb)`;
  console.log("Rapport ml enregistre.");
}
main().then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });
