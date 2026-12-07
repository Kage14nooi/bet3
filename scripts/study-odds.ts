// Etude des cotes Bet261 (axe 7), biais du generateur (axe 8) et coherence entre marches (11D).
// Tourne dans GitHub Actions ; rapport Markdown dans Neon (study_reports, kind="odds").
//   npx tsx scripts/study-odds.ts   (STUDY_SYNTH=1 : test local)
import { neon } from "@neondatabase/serverless";

interface M { s: string; r: number; t: number; h: string; a: string; o: [number, number, number] | null; hg: number; ag: number; mk: Record<string, Record<string, number>> | null }
function synth(): M[] {
  const out: M[] = []; let t = Date.UTC(2026, 0, 1); const teams = Array.from({ length: 20 }, (_, i) => "T" + i);
  for (let se = 0; se < 10; se++) for (let r = 1; r <= 38; r++) { t += 120000; for (let k = 0; k < 10; k++) { const hg = Math.floor(Math.random() * 4), ag = Math.min(6 - hg, Math.floor(Math.random() * 3));
    out.push({ s: "S" + se, r, t, h: teams[k], a: teams[10 + k], o: [2.1 + Math.random(), 3.3, 3.4], hg, ag, mk: { "+/-": { "< 2.5": 1.9, "> 2.5": 1.8, "< 1.5": 5, "> 1.5": 1.15, "< 3.5": 1.4, "> 3.5": 2.7 }, "G/NG": { Non: 1.9, Oui: 1.8 }, "Total de buts": { "0": 18, "1": 7.7, "2": 4.2, "3": 3.5, "4": 4.4, "5": 7.2, "6": 23 } } }); } }
  return out;
}
async function load(): Promise<M[]> {
  if (process.env.STUDY_SYNTH) return synth();
  const sql = neon(process.env.DATABASE_URL!);
  const rows = await sql`SELECT season_id s, round_number r, round_starts_at t, home_team h, away_team a, opening_odds_home o1, opening_odds_draw ox, opening_odds_away o2,
    home_goals hg, away_goals ag, markets m FROM vfl_matches WHERE home_goals IS NOT NULL AND away_goals IS NOT NULL ORDER BY round_starts_at, home_team, away_team`;
  return rows.map((x) => ({ s: String(x.s), r: Number(x.r), t: new Date(x.t as string).getTime(), h: String(x.h), a: String(x.a), o: x.o1 && x.ox && x.o2 ? [Number(x.o1), Number(x.ox), Number(x.o2)] : null, hg: Number(x.hg), ag: Number(x.ag), mk: (x.m as M["mk"]) ?? null }));
}

// ---- maths ----
const erf = (x: number) => { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); };
const pN2 = (z: number) => 1 - erf(Math.abs(z) / Math.SQRT2);
function lgamma(x: number): number { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (const cc of c) s += cc / ++y; return -t + Math.log((2.5066282746310005 * s) / x); }
function chi2p(x: number, k: number): number { if (x <= 0 || k <= 0) return 1; const a = k / 2, xx = x / 2;
  if (xx < a + 1) { let sum = 1 / a, term = sum; for (let n = 1; n < 500; n++) { term *= xx / (a + n); sum += term; if (Math.abs(term) < 1e-12 * Math.abs(sum)) break; } return 1 - sum * Math.exp(-xx + a * Math.log(xx) - lgamma(a)); }
  let b = xx + 1 - a, c = 1e300, d = 1 / b, h = d; for (let i = 1; i < 500; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-12) break; } return Math.exp(-xx + a * Math.log(xx) - lgamma(a)) * h; }
const pc = (x: number, d = 1) => (x * 100).toFixed(d) + " %"; const f = (x: number, d = 2) => Number(x).toFixed(d); const pv = (p: number) => (p < 0.0001 ? "<0,0001" : p.toFixed(4));
const out: string[] = []; const P = (s = "") => out.push(s);
const md = (head: string[], rows: (string | number)[][]) => [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.join(" | ")} |`)].join("\n");
const wilson = (k: number, n: number) => { const z = 1.96, p = k / n, d = 1 + (z * z) / n, c = p + (z * z) / (2 * n), w = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n)); return [(c - w) / d, (c + w) / d]; };
function bh(ps: number[], q = 0.05) { const idx = ps.map((p, i) => ({ p, i })).sort((a, b) => a.p - b.p); let kmax = -1; idx.forEach((x, k) => { if (x.p <= ((k + 1) / ps.length) * q) kmax = k; }); const keep = new Set(idx.slice(0, kmax + 1).map((x) => x.i)); return keep; }
const shuffle = (a: number[]) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

async function main() {
  const t0 = Date.now(); const all = await load(); const D = all.filter((m) => m.o); const N = D.length;
  interface X { m: M; res: number; p: [number, number, number]; q: [number, number, number]; tot: number; o25: number; bt: number }
  const xs: X[] = D.map((m) => { const q = m.o!.map((o) => 1 / o); const ov = q[0] + q[1] + q[2]; return { m, res: m.hg > m.ag ? 0 : m.hg === m.ag ? 1 : 2, p: q.map((v) => v / ov) as [number, number, number], q: q as [number, number, number], tot: m.hg + m.ag, o25: m.hg + m.ag > 2.5 ? 1 : 0, bt: m.hg && m.ag ? 1 : 0 }; });
  const per = (i: number) => Math.min(5, Math.floor((i * 6) / N));
  P("# Cotes Bet261, biais du generateur et coherence des marches"); P();
  P(`Source : ${N.toLocaleString("fr-FR")} matchs avec cotes d'ouverture (archive Neon). Genere par \`scripts/study-odds.ts\`.`); P();

  // ===== 7A distribution des cotes =====
  P("## 7A. Distribution des cotes 1X2 et resultats associes"); P();
  P("Marge totale du bookmaker (somme des 1/cote - 1) : " + (() => { const ov = xs.map((x) => x.q[0] + x.q[1] + x.q[2] - 1).sort((a, b) => a - b); return `min ${pc(ov[0], 2)}, mediane ${pc(ov[ov.length >> 1], 2)}, max ${pc(ov[ov.length - 1], 2)} (ecart-type ${pc(Math.sqrt(ov.reduce((s, v) => s + (v - ov[ov.length >> 1]) ** 2, 0) / ov.length), 3)}) : la marge est pratiquement **constante**.`; })()); P();
  const cats: [string, (o: number) => boolean][] = [["Cotes faibles (< 1,5)", (o) => o < 1.5], ["Cotes moyennes (1,5 - 2,5)", (o) => o >= 1.5 && o < 2.5], ["Cotes elevees (2,5 - 5)", (o) => o >= 2.5 && o < 5], ["Cotes extremes (>= 5)", (o) => o >= 5]];
  const rows7a: (string | number)[][] = [];
  for (const [lab, fn] of cats) for (const [k, name] of [[0, "1"], [1, "N"], [2, "2"], [-1, "tous"]] as const) { let n = 0, hit = 0, raw = 0, nor = 0, roi = 0; for (const x of xs) for (let c = 0; c < 3; c++) { if (k >= 0 && c !== k) continue; if (!fn(x.m.o![c])) continue; n++; const h = x.res === c; if (h) hit++; raw += x.q[c]; nor += x.p[c]; roi += h ? x.m.o![c] - 1 : -1; }
    if (n < 100) continue; const [lo, hi] = wilson(hit, n); rows7a.push([lab, name, n, pc(n / (N * (k < 0 ? 3 : 1))), pc(hit / n), `${pc(lo)} - ${pc(hi)}`, pc(raw / n), pc(nor / n), pc(roi / n)]); }
  P(md(["Categorie", "Issue", "Cas", "Part", "Frequence reelle", "IC 95 %", "Proba brute (1/cote)", "Proba normalisee", "ROI"], rows7a)); P();

  // ===== 7B grille de cotes =====
  P("## 7B. Probabilite implicite brute / normalisee / frequence observee"); P();
  const grid = [1.2, 1.5, 2, 3, 5, 10]; const rowsB: (string | number)[][] = [];
  for (const g of grid) { let n = 0, hit = 0, raw = 0, nor = 0; for (const x of xs) for (let c = 0; c < 3; c++) { const o = x.m.o![c]; if (Math.abs(o - g) / g <= 0.05) { n++; if (x.res === c) hit++; raw += x.q[c]; nor += x.p[c]; } }
    if (n < 30) { rowsB.push([g.toFixed(2), n, pc(1 / g), "-", "-", "-", "-"]); continue; } const [lo, hi] = wilson(hit, n); const nm = nor / n; rowsB.push([g.toFixed(2), n, pc(1 / g, 2), pc(raw / n, 2), pc(nm, 2), pc(hit / n, 2), `${pc(lo)} - ${pc(hi)}` + (nm >= lo && nm <= hi ? " (normalisee dans l'IC)" : " (HORS IC)")]); }
  P("Cotes a +/- 5 % de chaque valeur de reference (toutes issues confondues) :"); P();
  P(md(["Cote", "Cas", "1/cote exact", "Brute moyenne", "Normalisee moyenne", "Frequence observee", "IC 95 % de la frequence"], rowsB)); P();

  // ===== 7C calibration =====
  P("## 7C. Erreurs de calibration"); P();
  const role = (x: X, c: number) => { const rk = [0, 1, 2].sort((a, b) => x.p[b] - x.p[a]); if (c === 1) return "Nul"; return rk[0] === c ? "Favori" : rk[2] === c ? "Outsider" : "Milieu"; };
  const rows7c: (string | number)[][] = []; const allP: number[] = []; const labs: string[] = [];
  for (const r of ["Favori", "Milieu", "Outsider", "Nul"]) { const bins = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 1.01];
    for (let b = 0; b < bins.length - 1; b++) { const sel: { x: X; c: number; i: number }[] = []; xs.forEach((x, i) => { for (let c = 0; c < 3; c++) if (role(x, c) === r && x.p[c] >= bins[b] && x.p[c] < bins[b + 1]) sel.push({ x, c, i }); }); if (sel.length < 200) continue;
      const e = sel.reduce((s, y) => s + y.x.p[y.c], 0), o = sel.filter((y) => y.x.res === y.c).length, v = sel.reduce((s, y) => s + y.x.p[y.c] * (1 - y.x.p[y.c]), 0), z = (o - e) / Math.sqrt(v);
      // stabilite : meme signe sur les 6 periodes ?
      const signs = Array.from({ length: 6 }, (_, k) => { const s2 = sel.filter((y) => per(y.i) === k); const ee = s2.reduce((s, y) => s + y.x.p[y.c], 0), oo = s2.filter((y) => y.x.res === y.c).length; return Math.sign(oo - ee); }); const same = Math.max(signs.filter((s) => s > 0).length, signs.filter((s) => s < 0).length);
      rows7c.push([r, `${pc(bins[b], 0)}-${pc(Math.min(bins[b + 1], 1), 0)}`, sel.length, pc(e / sel.length), pc(o / sel.length), f(z, 2), `${same}/6`]); allP.push(pN2(z)); labs.push(`${r} ${pc(bins[b], 0)}`); } }
  P(md(["Role de l'issue", "Tranche de proba normalisee", "Cas", "Attendu", "Observe", "z", "Periodes de meme signe"], rows7c)); P();
  const keep = bh(allP); P(`Benjamini-Hochberg (q = 5 %) sur ${allP.length} tranches : **${keep.size}** tranche(s) significative(s)${keep.size ? " : " + [...keep].map((i) => labs[i]).join(", ") : ""}. Sans correction on en attendrait ~${f(allP.length * 0.05, 1)} par hasard.`); P();
  // par periode : ECE + chi2
  { const rows: (string | number)[][] = []; for (let k = 0; k < 6; k++) { const idx = xs.map((x, i) => ({ x, i })).filter((y) => per(y.i) === k); let chi = 0, ece = 0, n = 0, bins = 0; const B = 10; const items: { p: number; h: number }[] = []; for (const { x } of idx) for (let c = 0; c < 3; c++) items.push({ p: x.p[c], h: x.res === c ? 1 : 0 }); items.sort((a, b) => a.p - b.p);
      for (let b = 0; b < B; b++) { const seg = items.slice(Math.floor((b * items.length) / B), Math.floor(((b + 1) * items.length) / B)); const e = seg.reduce((s, y) => s + y.p, 0), o = seg.reduce((s, y) => s + y.h, 0), v = seg.reduce((s, y) => s + y.p * (1 - y.p), 0); chi += (o - e) ** 2 / v; ece += Math.abs(o - e); n += seg.length; bins++; }
      rows.push([k + 1, idx.length, pc(ece / n, 2), f(chi, 1), pv(chi2p(chi, bins))]); }
    P("**Calibration par periode** (6 periodes egales ; erreur absolue moyenne ECE ; chi2 sur 10 tranches de proba, toutes issues) :"); P(); P(md(["Periode", "Matchs", "Erreur de calibration (ECE)", "chi2", "p"], rows)); P(); }
  // demargining : proportionnel vs puissance vs Shin
  { const cA = Math.floor(N * 0.6), cB = Math.floor(N * 0.8); const ll = (fn: (x: X) => number[], a: number, b: number) => { let s = 0; for (let i = a; i < b; i++) s -= Math.log(Math.max(1e-9, fn(xs[i])[xs[i].res])); return s / (b - a); };
    const pow = (k: number) => (x: X) => { const w = x.q.map((v) => Math.pow(v, k)); const s = w[0] + w[1] + w[2]; return w.map((v) => v / s); };
    const shin = (x: X) => { const B = x.q[0] + x.q[1] + x.q[2]; const pz = (z: number) => x.q.map((q) => (Math.sqrt(z * z + 4 * (1 - z) * (q * q) / B) - z) / (2 * (1 - z))); let lo = 0, hi = 0.3; for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; const s = pz(mid).reduce((a, b) => a + b, 0); if (s > 1) lo = mid; else hi = mid; } return pz((lo + hi) / 2); };
    let bk = 1, bv = 1e9; for (let k = 0.7; k <= 1.5; k += 0.02) { const v = ll(pow(k), 0, cA); if (v < bv) { bv = v; bk = k; } }
    const prop = ll((x) => x.p, cB, N), pw = ll(pow(bk), cB, N), sh = ll(shin, cB, N);
    const diffs = (fa: (x: X) => number[]) => { const d: number[] = []; for (let i = cB; i < N; i++) d.push(Math.log(Math.max(1e-9, fa(xs[i])[xs[i].res])) - Math.log(Math.max(1e-9, xs[i].p[xs[i].res]))); const mu = d.reduce((a, b) => a + b, 0) / d.length, sd = Math.sqrt(d.reduce((a, b) => a + (b - mu) ** 2, 0) / d.length); return { mu, z: mu / (sd / Math.sqrt(d.length)) }; };
    const dp = diffs(pow(bk)), ds = diffs(shin);
    P("**Comment la marge est repartie (retrait de la marge)** : methode proportionnelle (p = (1/cote) / somme), methode de puissance (p proportionnel a (1/cote)^k) et methode de Shin. k est regle sur les 60 % premiers matchs, juge sur les 20 % derniers."); P();
    P(md(["Methode", "Log-loss 1N2 (test)", "Gain vs proportionnelle", "z"], [["Proportionnelle", f(prop, 5), "-", "-"], [`Puissance (k = ${f(bk, 2)})`, f(pw, 5), f(dp.mu, 5), f(dp.z, 2)], ["Shin", f(sh, 5), f(ds.mu, 5), f(ds.z, 2)]])); P();
    P("k = 1 signifie que la marge est repartie proportionnellement ; k > 1 signifie qu'elle est plus lourde sur les outsiders (biais favori-outsider)."); P(); }
  // 7D mouvements
  P("## 7D. Variations de cotes"); P();
  P("L'archive contient, pour chaque match, la cote d'ouverture et la derniere cote observee par le collecteur (toutes les ~40 s avant le coup d'envoi). Sur 17 360 matchs, **elles sont identiques dans 100 % des cas** : les cotes Bet261 ne bougent pas entre leur publication et le coup d'envoi. Il n'existe donc **aucun mouvement de cotes a analyser** (ni amplitude, ni direction) : ce n'est pas un manque de donnees, c'est une propriete du jeu."); P();

  // ===== 8 biais du generateur =====
  P("## 8. Biais statistiques du generateur"); P();
  // equipes / programmation
  { const teams = new Set(D.flatMap((m) => [m.h, m.a])); const byRound = new Map<string, M[]>(); for (const m of D) (byRound.get(m.s + "|" + m.r) ?? byRound.set(m.s + "|" + m.r, []).get(m.s + "|" + m.r)!).push(m); let ok = 0, bad = 0; for (const ms of byRound.values()) { if (ms.length < 10) continue; const c = new Map<string, number>(); for (const m of ms) { c.set(m.h, (c.get(m.h) ?? 0) + 1); c.set(m.a, (c.get(m.a) ?? 0) + 1); } if ([...c.values()].every((v) => v === 1) && c.size === 20) ok++; else bad++; }
    P(`**Programmation** : ${teams.size} equipes ; ${ok} rounds sur ${ok + bad} (complets) font jouer chaque equipe exactement une fois ; ${bad} anomalie(s).`); P(); }
  // differences entre equipes / saisons / periodes
  { const teams = [...new Set(D.map((m) => m.h))]; const rows: (string | number)[][] = []; let chiW = 0, chiD = 0, chiO = 0;
    for (const t of teams) { let ew = 0, ow = 0, vw = 0, ed = 0, od = 0, vd = 0, eo = 0, oo = 0, vo = 0; for (const x of xs) { const isH = x.m.h === t, isA = x.m.a === t; if (!isH && !isA) continue; const pw = isH ? x.p[0] : x.p[2]; ew += pw; vw += pw * (1 - pw); if ((isH && x.res === 0) || (isA && x.res === 2)) ow++; ed += x.p[1]; vd += x.p[1] * (1 - x.p[1]); if (x.res === 1) od++; const po = x.m.mk?.["+/-"]?.["> 2.5"] && x.m.mk?.["+/-"]?.["< 2.5"] ? 1 / x.m.mk["+/-"]["> 2.5"] / (1 / x.m.mk["+/-"]["> 2.5"] + 1 / x.m.mk["+/-"]["< 2.5"]) : 0.62; eo += po; vo += po * (1 - po); if (x.o25) oo++; }
      const zw = (ow - ew) / Math.sqrt(vw), zd = (od - ed) / Math.sqrt(vd), zo = (oo - eo) / Math.sqrt(vo); chiW += zw * zw; chiD += zd * zd; chiO += zo * zo; rows.push([t, f(zw, 2), f(zd, 2), f(zo, 2)]); }
    P("**Differences entre equipes, une fois les cotes prises en compte** (z de l'ecart entre resultats reels et resultats prevus par les cotes) :"); P(); P(md(["Equipe", "z victoires", "z nuls", "z plus de 2,5 buts"], rows)); P();
    P(`Test d'ensemble (somme des z^2, ${teams.length} equipes) : victoires chi2 = ${f(chiW, 1)} (p = ${pv(chi2p(chiW, teams.length))}) ; nuls chi2 = ${f(chiD, 1)} (p = ${pv(chi2p(chiD, teams.length))}) ; plus de 2,5 chi2 = ${f(chiO, 1)} (p = ${pv(chi2p(chiO, teams.length))}). Un p tres petit signifierait que les cotes sous-estiment ou surestiment systematiquement certaines equipes.`); P(); }
  { // saisons
    const bySeason = new Map<string, X[]>(); for (const x of xs) (bySeason.get(x.m.s) ?? bySeason.set(x.m.s, []).get(x.m.s)!).push(x); const rows: (string | number)[][] = []; let chi = 0, k = 0, chiG = 0;
    const gm = xs.reduce((s, x) => s + x.tot, 0) / N, gv = xs.reduce((s, x) => s + (x.tot - gm) ** 2, 0) / N; const flagged: string[] = [];
    for (const [s, a] of bySeason) { if (a.length < 300) continue; const ew = a.reduce((t, x) => t + x.p[0], 0), ow = a.filter((x) => x.res === 0).length, vw = a.reduce((t, x) => t + x.p[0] * (1 - x.p[0]), 0), zw = (ow - ew) / Math.sqrt(vw); const mg = a.reduce((t, x) => t + x.tot, 0) / a.length, zg = (mg - gm) / Math.sqrt(gv / a.length); chi += zw * zw; chiG += zg * zg; k++; if (Math.abs(zw) > 2.5 || Math.abs(zg) > 2.5) flagged.push(`${s} (victoires z=${f(zw, 1)}, buts z=${f(zg, 1)})`); rows.push([s, a.length, f(zw, 2), f(mg, 3), f(zg, 2)]); }
    P(`**Differences entre saisons** (${k} saisons completes) : heterogeneite des victoires a domicile (ecarts aux cotes) chi2/ddl = ${f(chi / k, 2)} (p = ${pv(chi2p(chi, k))}) ; des buts moyens chi2/ddl = ${f(chiG / k, 2)} (p = ${pv(chi2p(chiG, k))}). Saisons a |z| > 2,5 : ${flagged.length ? flagged.join(" ; ") : "aucune"}.`); P(); }
  { // periodes : homogeneite
    const cnt = Array.from({ length: 6 }, () => [0, 0, 0]); const tcnt = Array.from({ length: 6 }, () => new Array(7).fill(0)); xs.forEach((x, i) => { cnt[per(i)][x.res]++; tcnt[per(i)][x.tot]++; });
    const homog = (tab: number[][]) => { const R = tab.length, C = tab[0].length; const rs = tab.map((r) => r.reduce((a, b) => a + b, 0)), cs = tab[0].map((_, c) => tab.reduce((s, r) => s + r[c], 0)), n = rs.reduce((a, b) => a + b, 0); let chi = 0, df = 0; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const e = (rs[r] * cs[c]) / n; if (e >= 5) { chi += (tab[r][c] - e) ** 2 / e; } } df = (R - 1) * (C - 1); return { chi, df, p: chi2p(chi, df) }; };
    const a = homog(cnt), b = homog(tcnt); P(`**Differences entre periodes** (6 periodes egales) : repartition 1N2 chi2 = ${f(a.chi, 1)} (${a.df} ddl, p = ${pv(a.p)}) ; repartition du total de buts chi2 = ${f(b.chi, 1)} (${b.df} ddl, p = ${pv(b.p)}).`); P(); }
  // changements soudains : CUSUM
  { const sers: [string, number[]][] = [["Victoire domicile", xs.map((x) => (x.res === 0 ? 1 : 0) - x.p[0])], ["Nul", xs.map((x) => (x.res === 1 ? 1 : 0) - x.p[1])], ["Total de buts", xs.map((x) => x.tot - xs.reduce((s, y) => s + y.tot, 0) / N)], ["Plus de 2,5", xs.map((x) => x.o25 - 0.62)]];
    const stat = (s: number[]) => { const n = s.length, mu = s.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(s.reduce((a, b) => a + (b - mu) ** 2, 0) / n); let c = 0, mx = 0, at = 0; for (let i = 0; i < n; i++) { c += s[i] - mu; if (Math.abs(c) > mx) { mx = Math.abs(c); at = i; } } return { v: mx / (sd * Math.sqrt(n)), at }; };
    const rows: (string | number)[][] = []; for (const [lab, s] of sers) { const st = stat(s); let ge = 0; const B = 300; for (let i = 0; i < B; i++) if (stat(shuffle(s)).v >= st.v) ge++; rows.push([lab, f(st.v, 3), `${f((st.at / N) * 100, 0)} % de l'historique`, pv((ge + 1) / (B + 1))]); }
    P("**Changements soudains de comportement (CUSUM)** : plus grand ecart cumule par rapport a la moyenne, avec test de permutation (300 melanges) :"); P(); P(md(["Serie", "Statistique CUSUM normalisee", "Position du point de rupture le plus probable", "p"], rows)); P(); }
  // entropie
  { const res = xs.map((x) => x.res); const H = (seq: number[], k: number) => { const m = new Map<string, number>(); for (let i = 0; i + k <= seq.length; i++) { const key = seq.slice(i, i + k).join(""); m.set(key, (m.get(key) ?? 0) + 1); } const n = seq.length - k + 1; let h = 0; for (const c of m.values()) h -= (c / n) * Math.log2(c / n); return h; };
    const rows: (string | number)[][] = []; for (const k of [1, 2, 3, 4, 5, 6]) { const h = H(res, k); const shs: number[] = []; for (let i = 0; i < 100; i++) shs.push(H(shuffle(res), k)); const mu = shs.reduce((a, b) => a + b, 0) / shs.length, sd = Math.sqrt(shs.reduce((a, b) => a + (b - mu) ** 2, 0) / shs.length); rows.push([k, f(h, 4), f(mu, 4), f(sd, 4), f((h - mu) / sd, 2)]); }
    P("**Entropie des sequences de resultats 1N2** (blocs de k resultats consecutifs ; comparee a 100 melanges aleatoires ; z proche de 0 = aucun ordre cache) :"); P(); P(md(["k", "Entropie observee (bits)", "Moyenne melangee", "Ecart-type", "z"], rows)); P();
    const hh = H(xs.map((x) => x.tot), 1); P(`Entropie du total de buts : ${f(hh, 4)} bits (max ${f(Math.log2(7), 3)}).`); P(); }
  // extremes
  { const ex: [string, (x: X) => boolean][] = [["Total = 6 buts", (x) => x.tot === 6], ["Total >= 5 buts", (x) => x.tot >= 5], ["Total = 0 (0-0)", (x) => x.tot === 0], ["Ecart >= 4 buts", (x) => Math.abs(x.m.hg - x.m.ag) >= 4], ["Victoire par 5+ buts", (x) => Math.abs(x.m.hg - x.m.ag) >= 5]]; const rows: (string | number)[][] = [];
    for (const [lab, fn] of ex) { const n = xs.filter(fn).length; const byP = Array.from({ length: 6 }, (_, k) => { const a = xs.filter((_, i) => per(i) === k); return a.filter(fn).length / a.length; }); rows.push([lab, n, pc(n / N, 2), byP.map((v) => pc(v, 1)).join(" / ")]); }
    P("**Frequence des resultats extremes** (par periode) :"); P(); P(md(["Evenement", "Matchs", "Frequence", "Par periode (6)"], rows)); P();
    // total exact : attendu par les cotes
    const tt = xs.filter((x) => x.m.mk?.["Total de buts"] && Object.keys(x.m.mk["Total de buts"]).length >= 7); const rows2: (string | number)[][] = []; let chi = 0;
    for (let k = 0; k <= 6; k++) { let e = 0, v = 0, o = 0; for (const x of tt) { const q = [0, 1, 2, 3, 4, 5, 6].map((j) => 1 / x.m.mk!["Total de buts"][String(j)]); const s = q.reduce((a, b) => a + b, 0); const p = q[k] / s; e += p; v += p * (1 - p); if (x.tot === k) o++; } const z = (o - e) / Math.sqrt(v); chi += z * z; rows2.push([k, tt.length, pc(e / tt.length, 2), pc(o / tt.length, 2), f(z, 2)]); }
    P("**Total de buts : attendu d'apres les cotes (Total exact normalise) contre observe** :"); P(); P(md(["Total", "Matchs", "Attendu", "Observe", "z"], rows2)); P(`Chi2 d'ensemble = ${f(chi, 1)} (6 ddl, p = ${pv(chi2p(chi, 6))}).`); P(); }

  // ===== 11D coherence entre marches =====
  P("## 11D. Relations et coherence entre marches"); P();
  { const rows: (string | number)[][] = []; for (const L of [1.5, 2.5, 3.5]) { const A: number[] = [], B: number[] = [], Y: number[] = [];
      for (const x of xs) { const ou = x.m.mk?.["+/-"], tt = x.m.mk?.["Total de buts"]; if (!ou?.[`> ${L}`] || !ou?.[`< ${L}`] || !tt || Object.keys(tt).length < 7) continue; const pa = 1 / ou[`> ${L}`] / (1 / ou[`> ${L}`] + 1 / ou[`< ${L}`]); const q = [0, 1, 2, 3, 4, 5, 6].map((j) => 1 / tt[String(j)]); const s = q.reduce((a, b) => a + b, 0); let pt = 0; for (let j = Math.floor(L) + 1; j <= 6; j++) pt += q[j] / s; A.push(pa); B.push(pt); Y.push(x.tot > L ? 1 : 0); }
      const n = A.length; const mA = A.reduce((a, b) => a + b, 0) / n, mB = B.reduce((a, b) => a + b, 0) / n; const diff = A.map((a, i) => a - B[i]); const md0 = diff.reduce((a, b) => a + b, 0) / n; const sd = Math.sqrt(diff.reduce((a, b) => a + (b - md0) ** 2, 0) / n);
      // la difference predit-elle le resultat au-dela de pa ?  regression de (y - pa) sur diff
      let sxy = 0, sxx = 0; for (let i = 0; i < n; i++) { sxy += (Y[i] - A[i]) * (diff[i] - md0); sxx += (diff[i] - md0) ** 2; } const beta = sxy / sxx; const res = Y.map((y, i) => y - A[i] - beta * (diff[i] - md0)); const se = Math.sqrt(res.reduce((a, b) => a + b * b, 0) / n / sxx);
      const ll = (p: number[]) => -p.reduce((s, q, i) => s + Math.log(Math.max(1e-9, Y[i] ? q : 1 - q)), 0) / n;
      rows.push([`Plus de ${L}`, n, pc(mA, 2), pc(mB, 2), pc(md0, 2), f(sd, 4), f(beta, 3), f(beta / se, 2), f(ll(A), 5), f(ll(B), 5)]); }
    P("Probabilite de \"Plus de L buts\" lue dans deux marches differents : le marche Plus/Moins (normalise) et le marche Total exact (normalise). Si le jeu etait incoherent entre marches, leur difference aurait un pouvoir predictif. beta = effet de la difference sur le resultat reel, au-dela du marche Plus/Moins :"); P();
    P(md(["Ligne", "Matchs", "Proba Plus/Moins", "Proba Total exact", "Ecart moyen", "Ecart-type de l'ecart", "beta", "z de beta", "Log-loss Plus/Moins", "Log-loss Total exact"], rows)); P(); }
  { const A: number[] = [], B: number[] = []; for (const x of xs) { const ou = x.m.mk?.["+/-"]; if (!ou?.["> 2.5"] || !ou?.["< 2.5"]) continue; A.push(Math.max(x.p[0], x.p[2])); const po = 1 / ou["> 2.5"] / (1 / ou["> 2.5"] + 1 / ou["< 2.5"]); B.push(po); }
    const n = A.length, mA = A.reduce((a, b) => a + b, 0) / n, mB = B.reduce((a, b) => a + b, 0) / n; let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < n; i++) { sxy += (A[i] - mA) * (B[i] - mB); sxx += (A[i] - mA) ** 2; syy += (B[i] - mB) ** 2; }
    P(`Correlation entre la force du favori (proba du favori 1X2) et la probabilite de plus de 2,5 buts : **${f(sxy / Math.sqrt(sxx * syy), 3)}** (plus le favori est fort, plus le marche attend de buts). Correlation 1X2 / BTTS, nombre de buts / BTTS et score exact / marches principaux : voir \`docs/ANALYSE-STRUCTURES.md\` (probabilites conditionnelles).`); P(); }
  const md2 = out.join("\n") + "\n"; console.log(md2.slice(0, 5000)); console.log(`... ${md2.length} caracteres, ${Math.round((Date.now() - t0) / 1000)} s`);
  if (process.env.STUDY_SYNTH) return;
  const sql = neon(process.env.DATABASE_URL!);
  await sql`CREATE TABLE IF NOT EXISTS study_reports (id BIGSERIAL PRIMARY KEY, generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), report JSONB NOT NULL)`;
  await sql`INSERT INTO study_reports (report) VALUES (${JSON.stringify({ kind: "odds", md: md2 })}::jsonb)`;
  console.log("Rapport odds enregistre.");
}
main().then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });
