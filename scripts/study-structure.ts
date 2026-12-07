// Etude des structures : cycles/repetitions, transitions (Markov), modeles de scores, marches de paris.
// Tourne dans GitHub Actions ; produit un rapport Markdown stocke dans Neon (study_reports, kind="structure").
//   npx tsx scripts/study-structure.ts   (STUDY_SYNTH=1 : test local sans reseau)
import { neon } from "@neondatabase/serverless";

interface M { s: string; r: number; t: number; h: string; a: string; o: [number, number, number] | null; hg: number; ag: number; mk: Record<string, Record<string, number>> | null }
function synth(): M[] {
  const out: M[] = []; let t = Date.UTC(2026, 0, 1); const teams = Array.from({ length: 20 }, (_, i) => "T" + i);
  for (let se = 0; se < 10; se++) for (let r = 1; r <= 38; r++) { t += 120000; for (let k = 0; k < 10; k++) { const hg = Math.min(6, Math.floor(Math.random() * 4)), ag = Math.min(6 - hg, Math.floor(Math.random() * 3));
    out.push({ s: "S" + se, r, t, h: teams[k], a: teams[10 + k], o: [2.1, 3.3, 3.4], hg, ag, mk: { "+/-": { "< 2.5": 1.9, "> 2.5": 1.8, "< 1.5": 5, "> 1.5": 1.15, "< 3.5": 1.4, "> 3.5": 2.7, "> 0.5": 1.02, "< 0.5": 15 }, "G/NG": { Non: 1.9, Oui: 1.8 }, "Multi-Buts": { "Le total de buts est de 1, 2 ou 3": 1.5 }, "Score exact": { "1-0": 10, "1-1": 9.8 }, "Total de buts": { "0": 18, "1": 7.7, "2": 4.2, "3": 3.5, "4": 4.4, "5": 7.2, "6": 23 } } }); } }
  return out;
}
async function load(): Promise<M[]> {
  if (process.env.STUDY_SYNTH) return synth();
  const sql = neon(process.env.DATABASE_URL!);
  const rows = await sql`SELECT season_id s, round_number r, round_starts_at t, home_team h, away_team a, opening_odds_home o1, opening_odds_draw ox, opening_odds_away o2,
    home_goals hg, away_goals ag, markets m FROM vfl_matches WHERE home_goals IS NOT NULL AND away_goals IS NOT NULL ORDER BY round_starts_at, home_team, away_team`;
  return rows.map((x) => ({ s: String(x.s), r: Number(x.r), t: new Date(x.t as string).getTime(), h: String(x.h), a: String(x.a), o: x.o1 && x.ox && x.o2 ? [Number(x.o1), Number(x.ox), Number(x.o2)] : null, hg: Number(x.hg), ag: Number(x.ag), mk: (x.m as M["mk"]) ?? null }));
}

// ---------- maths ----------
const erf = (x: number) => { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); };
const pNorm2 = (z: number) => 1 - erf(Math.abs(z) / Math.SQRT2); // bilateral
function lgamma(x: number): number { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (const cc of c) s += cc / ++y; return -t + Math.log((2.5066282746310005 * s) / x); }
function chi2p(x: number, k: number): number { // P(X >= x), X ~ chi2(k) : Q(k/2, x/2)
  if (x <= 0 || k <= 0) return 1; const a = k / 2, xx = x / 2;
  if (xx < a + 1) { let sum = 1 / a, term = sum; for (let n = 1; n < 500; n++) { term *= xx / (a + n); sum += term; if (Math.abs(term) < 1e-12 * Math.abs(sum)) break; } return 1 - sum * Math.exp(-xx + a * Math.log(xx) - lgamma(a)); }
  let b = xx + 1 - a, c = 1e300, d = 1 / b, h = d; for (let i = 1; i < 500; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-12) break; }
  return Math.exp(-xx + a * Math.log(xx) - lgamma(a)) * h;
}
const pct = (x: number, d = 1) => (x * 100).toFixed(d) + " %"; const f = (x: number, d = 2) => Number(x).toFixed(d);
const pv = (p: number) => (p < 0.0001 ? "<0,0001" : p.toFixed(4));
const out: string[] = []; const P = (s = "") => out.push(s);
const md = (head: string[], rows: (string | number)[][]) => [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.join(" | ")} |`)].join("\n");
function acf(x: number[], maxLag: number): number[] { const n = x.length, mu = x.reduce((a, b) => a + b, 0) / n; const c0 = x.reduce((a, b) => a + (b - mu) ** 2, 0) / n; const r: number[] = []; for (let k = 1; k <= maxLag; k++) { let s = 0; for (let i = k; i < n; i++) s += (x[i] - mu) * (x[i - k] - mu); r.push(s / n / c0); } return r; }
function fft(re: number[], im: number[]) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) { const ang = (-2 * Math.PI) / len; const wr = Math.cos(ang), wi = Math.sin(ang); for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const ur = re[i + k], ui = im[i + k]; const vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci, vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr; re[i + k] = ur + vr; im[i + k] = ui + vi; re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi; const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr; } } } }
function periodogram(x: number[]) { const n = x.length, mu = x.reduce((a, b) => a + b, 0) / n; const N = 1 << Math.ceil(Math.log2(n)); const re = new Array(N).fill(0), im = new Array(N).fill(0); for (let i = 0; i < n; i++) re[i] = x[i] - mu; fft(re, im);
  const v = x.reduce((a, b) => a + (b - mu) ** 2, 0) / n; const peaks: { period: number; p: number }[] = []; const I: number[] = []; for (let k = 1; k < N / 2; k++) I.push((re[k] ** 2 + im[k] ** 2) / n);
  const m = I.length; const sum = I.reduce((a, b) => a + b, 0); const idx = I.map((_, i) => i).sort((a, b) => I[b] - I[a]).slice(0, 3);
  for (const i of idx) { const g = I[i] / sum; const pr = Math.min(1, m * Math.pow(1 - g, m - 1)); peaks.push({ period: N / (i + 1), p: pr }); } void v; return peaks; }
function ljungBox(r: number[], n: number, h: number) { let q = 0; for (let k = 1; k <= h; k++) q += (r[k - 1] ** 2) / (n - k); q *= n * (n + 2); return { q, p: chi2p(q, h) }; }
const shuffle = (a: number[]) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
function mutualInfo(x: number[], y: number[], K: number) { const n = x.length; const c = Array.from({ length: K }, () => new Array(K).fill(0)); const px = new Array(K).fill(0), py = new Array(K).fill(0); for (let i = 0; i < n; i++) { c[x[i]][y[i]]++; px[x[i]]++; py[y[i]]++; } let mi = 0; for (let a = 0; a < K; a++) for (let b = 0; b < K; b++) if (c[a][b]) mi += (c[a][b] / n) * Math.log((c[a][b] * n) / (px[a] * py[b])); return mi; }
function runsZ(b: number[]) { const n = b.length; const n1 = b.reduce((a, v) => a + v, 0), n0 = n - n1; let runs = 1; for (let i = 1; i < n; i++) if (b[i] !== b[i - 1]) runs++; const mu = (2 * n1 * n0) / n + 1; const v = (2 * n1 * n0 * (2 * n1 * n0 - n)) / (n * n * (n - 1)); return { runs, z: (runs - mu) / Math.sqrt(v), expected: mu }; }

// ---------- main ----------
async function main() {
  const t0 = Date.now(); const all = await load();
  const D = all.filter((m) => m.o); const N = D.length;
  // attentes par match (marche) ------------------------------------------------
  interface X { m: M; res: number; p: [number, number, number]; tot: number; eTot: number; pO25: number; pBT: number; pCat: [number, number, number]; o25: number; bt: number; sc: string }
  const g25 = D.filter((m) => m.hg + m.ag > 2.5).length / N, gBT = D.filter((m) => m.hg && m.ag).length / N, gTot = D.reduce((s, m) => s + m.hg + m.ag, 0) / N;
  const xs: X[] = D.map((m) => {
    const ps = m.o!.map((o) => 1 / o); const ov = ps[0] + ps[1] + ps[2]; const p = ps.map((v) => v / ov) as [number, number, number];
    const tt = m.mk?.["Total de buts"]; let eTot = gTot, pCat: [number, number, number] = [0.166, 0.47, 0.364];
    if (tt && Object.keys(tt).length >= 6) { const q = [0, 1, 2, 3, 4, 5, 6].map((k) => (tt[String(k)] ? 1 / tt[String(k)] : 0)); const s = q.reduce((a, b) => a + b, 0); if (s > 0) { const qq = q.map((v) => v / s); eTot = qq.reduce((a, v, k) => a + k * v, 0); pCat = [qq[0] + qq[1], qq[2] + qq[3], qq[4] + qq[5] + qq[6]]; } }
    const ou = m.mk?.["+/-"]; const pO25 = ou?.["> 2.5"] && ou?.["< 2.5"] ? 1 / ou["> 2.5"] / (1 / ou["> 2.5"] + 1 / ou["< 2.5"]) : g25;
    const gn = m.mk?.["G/NG"]; const pBT = gn?.Oui && gn?.Non ? 1 / gn.Oui / (1 / gn.Oui + 1 / gn.Non) : gBT;
    return { m, res: m.hg > m.ag ? 0 : m.hg === m.ag ? 1 : 2, p, tot: m.hg + m.ag, eTot, pO25, pBT, pCat, o25: m.hg + m.ag > 2.5 ? 1 : 0, bt: m.hg && m.ag ? 1 : 0, sc: `${m.hg}-${m.ag}` };
  });
  P("# Etude des structures : cycles, transitions, scores, marches"); P();
  P(`Source : ${N.toLocaleString("fr-FR")} matchs avec cotes (archive Neon). Genere par \`scripts/study-structure.ts\` dans GitHub Actions. Principe : chaque effet est compare a ce que le **hasard** (et les cotes, qui integrent la force des equipes) produirait ; une valeur de p proche de 0 = signal, sinon bruit. Avec plusieurs centaines de tests, il faut p < 0,0001 environ pour croire a un signal (correction de Bonferroni).`); P();

  // ===== 2. cycles et repetitions =====
  P("## 2. Cycles et repetitions (suite chronologique de tous les matchs)"); P();
  const series: Record<string, number[]> = { "Victoire domicile": xs.map((x) => (x.res === 0 ? 1 : 0) - x.p[0]), "Nul": xs.map((x) => (x.res === 1 ? 1 : 0) - x.p[1]), "Victoire exterieur": xs.map((x) => (x.res === 2 ? 1 : 0) - x.p[2]),
    "Total de buts": xs.map((x) => x.tot - x.eTot), "Plus de 2,5 buts": xs.map((x) => x.o25 - x.pO25), "Les 2 marquent": xs.map((x) => x.bt - x.pBT) };
  P("Les series sont des **ecarts a ce que les cotes predisaient** (resultat reel - probabilite des cotes), pour retirer l'effet de la force des equipes. Une dependance entre matchs successifs s'y verrait comme une autocorrelation.");
  P();
  const rows2: (string | number)[][] = []; const bound = 1.96 / Math.sqrt(N); let totalSig = 0, totalTests = 0; const lbAll: number[] = [];
  for (const [name, s] of Object.entries(series)) {
    const r = acf(s, 100); const sig = r.filter((v) => Math.abs(v) > bound).length; totalSig += sig; totalTests += 100; const best = r.reduce((b, v, i) => (Math.abs(v) > Math.abs(b.v) ? { v, k: i + 1 } : b), { v: 0, k: 1 });
    const lb = [10, 20, 50, 100].map((h) => ljungBox(r, N, h)); lb.forEach((x) => lbAll.push(x.p)); const pg = periodogram(s);
    rows2.push([name, `${sig}/100 (attendu ~5)`, `${f(best.v, 3)} (decalage ${best.k})`, lb.map((x) => pv(x.p)).join(" / "), pg.map((x) => `${f(x.period, 1)} matchs (p=${pv(x.p)})`).join(" ; ")]);
  }
  P(md(["Serie", "Decalages significatifs (ACF 1-100)", "Plus forte autocorrelation", "Ljung-Box p (10/20/50/100 decalages)", "3 pics du periodogramme (Fourier) : periode et p"], rows2)); P();
  P(`Bilan : ${totalSig} decalages sur ${totalTests} sortent de la zone de hasard a 95 % (on en attend environ ${Math.round(totalTests * 0.05)} par pur hasard). Ljung-Box : ${lbAll.filter((p) => p < 0.0001).length} tests sur ${lbAll.length} sous 0,0001.`); P();
  // PACF (Durbin-Levinson) pour deux series
  for (const name of ["Victoire domicile", "Total de buts"]) { const r = acf(series[name], 10); const phi: number[][] = [[], [r[0]]]; const pacf = [r[0]];
    for (let k = 2; k <= 10; k++) { let num = r[k - 1], den = 1; for (let j = 1; j < k; j++) { num -= phi[k - 1][j - 1] * r[k - j - 1]; den -= phi[k - 1][j - 1] * r[j - 1]; } const pk = num / den; phi[k] = []; for (let j = 1; j < k; j++) phi[k][j - 1] = phi[k - 1][j - 1] - pk * phi[k - 1][k - j - 1]; phi[k][k - 1] = pk; pacf.push(pk); }
    P(`PACF "${name}" (decalages 1 a 10) : ${pacf.map((v) => f(v, 3)).join(", ")} (zone de hasard +/- ${f(bound, 3)}).`); }
  P();
  // test des series (runs) sur indicateurs binaires d'ecart
  P("**Test des series (Runs test)** : alternance anormale de resultats par rapport au hasard (z entre -2 et 2 = normal).");
  P();
  P(md(["Suite binaire", "Series observees", "Attendues", "z", "p"], [["Victoire domicile (oui/non)", ...((r) => [r.runs, f(r.expected, 0), f(r.z, 2), pv(pNorm2(r.z))])(runsZ(xs.map((x) => (x.res === 0 ? 1 : 0))))],
    ["Plus de 2,5 buts", ...((r) => [r.runs, f(r.expected, 0), f(r.z, 2), pv(pNorm2(r.z))])(runsZ(xs.map((x) => x.o25)))],
    ["Les 2 marquent", ...((r) => [r.runs, f(r.expected, 0), f(r.z, 2), pv(pNorm2(r.z))])(runsZ(xs.map((x) => x.bt)))],
    ["Ecart victoire domicile >0 (surprise)", ...((r) => [r.runs, f(r.expected, 0), f(r.z, 2), pv(pNorm2(r.z))])(runsZ(series["Victoire domicile"].map((v) => (v > 0 ? 1 : 0))))]])); P();
  // repetitions a decalage k (score, 1N2, total) vs hasard
  const rep = (key: (x: X) => string | number, lags: number[]) => { const freq = new Map<string | number, number>(); for (const x of xs) freq.set(key(x), (freq.get(key(x)) ?? 0) + 1); let e = 0; for (const c of freq.values()) e += (c / N) ** 2;
    return lags.map((k) => { let same = 0; for (let i = k; i < N; i++) if (key(xs[i]) === key(xs[i - k])) same++; const n = N - k; const z = (same / n - e) / Math.sqrt((e * (1 - e)) / n); return { k, obs: same / n, exp: e, z }; }); };
  P("**Repetitions a distance** : probabilite que le match i ait le meme score / meme resultat 1N2 / meme total que le match i-k, comparee a ce qu'un tirage independant donnerait (somme des frequences au carre).");
  P();
  const LAGS = [1, 2, 3, 5, 10, 20, 50]; let maxZ = 0, maxLab = "";
  for (const [lab, key] of [["Score exact", (x: X) => x.sc], ["Resultat 1N2", (x: X) => x.res], ["Total de buts", (x: X) => x.tot]] as const) {
    const all2 = rep(key, Array.from({ length: 50 }, (_, i) => i + 1)); for (const r of all2) if (Math.abs(r.z) > Math.abs(maxZ)) { maxZ = r.z; maxLab = `${lab}, decalage ${r.k}`; }
    const rr = all2.filter((r) => LAGS.includes(r.k)); P(`*${lab}* (attendu au hasard : ${pct(rr[0].exp, 2)})`); P(); P(md(["Decalage", ...rr.map((r) => String(r.k))], [["Observe", ...rr.map((r) => pct(r.obs, 2))], ["z", ...rr.map((r) => f(r.z, 1))]])); P(); }
  P(`Plus grand ecart sur les 150 mesures (score/1N2/total x decalages 1 a 50) : z = ${f(maxZ, 2)} (${maxLab}). Seuil de Bonferroni a 150 tests : |z| > 3,4.`); P();
  // bigrammes de scores : combinaisons successives
  { const cnt = new Map<string, number>(), c1 = new Map<string, number>(), c2 = new Map<string, number>(); let nb = 0; for (let i = 1; i < N; i++) { const a = xs[i - 1].sc, b = xs[i].sc; cnt.set(a + "|" + b, (cnt.get(a + "|" + b) ?? 0) + 1); c1.set(a, (c1.get(a) ?? 0) + 1); c2.set(b, (c2.get(b) ?? 0) + 1); nb++; }
    let chi = 0, df = 0, small = 0, smallE = 0, smallO = 0; for (const [a, na] of c1) for (const [b, nb2] of c2) { const e = (na * nb2) / nb; const o = cnt.get(a + "|" + b) ?? 0; if (e >= 5) { chi += (o - e) ** 2 / e; df++; } else { small++; smallE += e; smallO += o; } } if (smallE >= 5) { chi += (smallO - smallE) ** 2 / smallE; df++; } df = Math.max(1, df - (c1.size + c2.size - 1));
    P(`**Combinaisons de scores successifs** (score du match i puis du match i+1) : chi2 = ${f(chi, 0)}, ${df} degres de liberte, p = ${pv(chi2p(chi, df))} (${small} combinaisons trop rares regroupees).`); P(); }
  // sequences de 5, 10, 20, 50 : dispersion par fenetres
  P("**Sequences de 5, 10, 20, 50 matchs** : on decoupe la suite en blocs ; si les resultats arrivaient en \"vagues\" (series de victoires, periodes riches en buts), la variance des blocs depasserait celle du hasard. Indice = chi2 / degres de liberte (1 = hasard).");
  P();
  const winRows: (string | number)[][] = [];
  for (const [name, key, ex] of [["Victoires domicile", (x: X) => (x.res === 0 ? 1 : 0), (x: X) => x.p[0]], ["Nuls", (x: X) => (x.res === 1 ? 1 : 0), (x: X) => x.p[1]], ["Plus de 2,5 buts", (x: X) => x.o25, (x: X) => x.pO25], ["Les 2 marquent", (x: X) => x.bt, (x: X) => x.pBT]] as const) {
    const cells: string[] = []; for (const w of [5, 10, 20, 50]) { let chi = 0, k = 0; for (let i = 0; i + w <= N; i += w) { let o = 0, e = 0, v = 0; for (let j = i; j < i + w; j++) { o += key(xs[j]); const p = ex(xs[j]); e += p; v += p * (1 - p); } chi += (o - e) ** 2 / v; k++; } cells.push(`${f(chi / k, 3)} (p=${pv(chi2p(chi, k))})`); }
    winRows.push([name, ...cells]); }
  P(md(["Evenement", "Blocs de 5", "Blocs de 10", "Blocs de 20", "Blocs de 50"], winRows)); P();
  // information mutuelle + permutation
  { const K = 3; const res = xs.map((x) => x.res); const rows: (string | number)[][] = []; for (const k of [1, 2, 3, 5, 10]) { const a = res.slice(0, N - k), b = res.slice(k); const mi = mutualInfo(a, b, K); let ge = 0; const B = 300; for (let i = 0; i < B; i++) { const sh = shuffle(res); if (mutualInfo(sh.slice(0, N - k), sh.slice(k), K) >= mi) ge++; } rows.push([k, mi.toFixed(5), pv((ge + 1) / (B + 1))]); }
    P("**Information mutuelle** entre le resultat 1N2 du match i et du match i+k (0 = independants), avec test de permutation (300 melanges) :"); P(); P(md(["Decalage", "Information mutuelle (nats)", "p (permutation)"], rows)); P();
    P("Attention : sur la suite brute, la force des equipes (donc les memes equipes qui reviennent) peut creer de petites dependances ; le test sur les ecarts aux cotes ci-dessus est plus strict."); P(); }
  // cycles horaires
  { const byHour = Array.from({ length: 24 }, () => ({ n: 0, r: 0, t: 0, o: 0 })); const bySlot = Array.from({ length: 30 }, () => ({ n: 0, r: 0, t: 0, o: 0 }));
    xs.forEach((x, i) => { const d = new Date(x.m.t); const h = byHour[d.getUTCHours()], sl = bySlot[Math.floor(d.getUTCMinutes() / 2)]; for (const a of [h, sl]) { a.n++; a.r += series["Victoire domicile"][i]; a.t += series["Total de buts"][i]; a.o += series["Plus de 2,5 buts"][i]; } });
    const sdR = Math.sqrt(series["Victoire domicile"].reduce((s, v) => s + v * v, 0) / N), sdT = Math.sqrt(series["Total de buts"].reduce((s, v) => s + v * v, 0) / N), sdO = Math.sqrt(series["Plus de 2,5 buts"].reduce((s, v) => s + v * v, 0) / N);
    const chi = (arr: typeof byHour, key: "r" | "t" | "o", sd: number) => { let c = 0, k = 0; for (const a of arr) if (a.n >= 30) { c += (a.r * 0 + a[key]) ** 2 / (a.n * sd * sd); k++; } return { c, k, p: chi2p(c, k) }; };
    const span = (Math.max(...xs.map((x) => x.m.t)) - Math.min(...xs.map((x) => x.m.t))) / 86400000;
    P("**Cycles journaliers et hebdomadaires**"); P();
    P(`Les donnees couvrent ${f(span, 1)} jours : un cycle **hebdomadaire est impossible a tester** (pas assez de jours) ; le cycle journalier est testable.`); P();
    P(md(["Decoupage", "Serie", "chi2", "ddl", "p"], [["Heure du jour (UTC)", "Victoire domicile", ...((c) => [f(c.c, 1), c.k, pv(c.p)])(chi(byHour, "r", sdR))], ["Heure du jour (UTC)", "Total de buts", ...((c) => [f(c.c, 1), c.k, pv(c.p)])(chi(byHour, "t", sdT))], ["Heure du jour (UTC)", "Plus de 2,5", ...((c) => [f(c.c, 1), c.k, pv(c.p)])(chi(byHour, "o", sdO))],
      ["Minute dans l'heure (30 creneaux de 2 min)", "Victoire domicile", ...((c) => [f(c.c, 1), c.k, pv(c.p)])(chi(bySlot, "r", sdR))], ["Minute dans l'heure (30 creneaux de 2 min)", "Total de buts", ...((c) => [f(c.c, 1), c.k, pv(c.p)])(chi(bySlot, "t", sdT))]])); P(); }

  // ===== 3. transitions / Markov =====
  P("## 3. Sequences et transitions (par equipe, dans l'ordre chronologique)"); P();
  interface Ev { cat: number; pr: [number, number, number]; sc: string; w: number; pw: [number, number, number]; o25: number; po: number; bt: number; pb: number; tc: number; pc: [number, number, number]; gf: number }
  const hist = new Map<string, Ev[]>(); const get = (t: string) => hist.get(t) ?? hist.set(t, []).get(t)!;
  // contexte (resultats precedents) par match, pour le test predictif
  const ctx = new Map<X, { h: Ev[]; a: Ev[] }>();
  for (const x of xs) {
    const m = x.m; ctx.set(x, { h: get(m.h).slice(-3), a: get(m.a).slice(-3) });
    const mk = (home: boolean): Ev => { const gf = home ? m.hg : m.ag, ga = home ? m.ag : m.hg; const w = gf > ga ? 0 : gf === ga ? 1 : 2; const pw: [number, number, number] = home ? [x.p[0], x.p[1], x.p[2]] : [x.p[2], x.p[1], x.p[0]];
      return { cat: w, pr: pw, sc: `${gf}-${ga}`, w, pw, o25: x.o25, po: x.pO25, bt: x.bt, pb: x.pBT, tc: x.tot <= 1 ? 0 : x.tot <= 3 ? 1 : 2, pc: x.pCat, gf }; };
    get(m.h).push(mk(true)); get(m.a).push(mk(false));
  }
  const trans = (K: number, catOf: (e: Ev) => number, pOf: (e: Ev) => number[], names: string[]) => {
    const o = Array.from({ length: K }, () => new Array(K).fill(0)), ex = Array.from({ length: K }, () => new Array(K).fill(0)), vr = Array.from({ length: K }, () => new Array(K).fill(0)), nn = new Array(K).fill(0);
    for (const seq of hist.values()) for (let i = 1; i < seq.length; i++) { const a = catOf(seq[i - 1]), b = catOf(seq[i]); const p = pOf(seq[i]); nn[a]++; o[a][b]++; for (let c = 0; c < K; c++) { ex[a][c] += p[c]; vr[a][c] += p[c] * (1 - p[c]); } void b; }
    let chi = 0; const rows = names.map((na, a) => [`Apres ${na}`, ...names.map((_, b) => { const z = (o[a][b] - ex[a][b]) / Math.sqrt(vr[a][b]); chi += z * z; return `${pct(o[a][b] / nn[a])} (cotes ${pct(ex[a][b] / nn[a])}, z=${f(z, 1)})`; }), nn[a]]);
    return { rows, chi, p: chi2p(chi, K * (K - 1)) };
  };
  const T1 = trans(3, (e) => e.w, (e) => e.pw, ["victoire", "nul", "defaite"]);
  P("**Transitions du resultat d'une equipe** (ligne = resultat precedent, colonne = resultat suivant). Chaque case : frequence observee, frequence que les cotes predisaient, ecart z. Si la \"forme\" influençait le jeu, les cases s'ecarteraient des cotes.");
  P(); P(md(["", "Victoire", "Nul", "Defaite", "Matchs"], T1.rows)); P(); P(`Test d'ensemble : chi2 = ${f(T1.chi, 1)} (ddl 6), p = ${pv(T1.p)}.`); P();
  const T2 = trans(2, (e) => e.o25, (e) => [1 - e.po, e.po], ["Under 2,5", "Over 2,5"]); P("**Over/Under 2,5** (equipe, match precedent -> suivant)"); P(); P(md(["", "Under 2,5", "Over 2,5", "Matchs"], T2.rows)); P(); P(`p = ${pv(T2.p)}.`); P();
  const T3 = trans(2, (e) => e.bt, (e) => [1 - e.pb, e.pb], ["BTTS Non", "BTTS Oui"]); P("**BTTS**"); P(); P(md(["", "BTTS Non", "BTTS Oui", "Matchs"], T3.rows)); P(); P(`p = ${pv(T3.p)}.`); P();
  const T4 = trans(3, (e) => e.tc, (e) => e.pc, ["0-1 but", "2-3 buts", "4 buts et plus"]); P("**Categories de buts (total du match)**"); P(); P(md(["", "0-1 but", "2-3 buts", "4+ buts", "Matchs"], T4.rows)); P(); P(`p = ${pv(T4.p)}.`); P();
  // repetition du meme score pour une equipe
  { let same = 0, nn = 0, e = 0; for (const seq of hist.values()) { const fr = new Map<string, number>(); for (const ev of seq) fr.set(ev.sc, (fr.get(ev.sc) ?? 0) + 1); const L = seq.length; let ee = 0; for (const c of fr.values()) ee += (c / L) ** 2; for (let i = 1; i < L; i++) { nn++; e += ee; if (seq[i].sc === seq[i - 1].sc) same++; } }
    const pe = e / nn; P(`**Repetition du meme score pour une equipe** (match suivant = meme score que le precedent, du point de vue de l'equipe) : ${pct(same / nn, 2)} observe contre ${pct(pe, 2)} attendu (z = ${f((same / nn - pe) / Math.sqrt((pe * (1 - pe)) / nn), 2)}).`); P(); }
  // apres un score particulier
  { const rows: (string | number)[][] = []; for (const sc of ["0-0", "1-0", "0-1", "1-1", "2-0", "0-2", "2-1", "1-2", "3-0", "0-3", "3-1", "4-0"]) { const o = [0, 0, 0], e = [0, 0, 0], v = [0, 0, 0]; let n = 0; for (const seq of hist.values()) for (let i = 1; i < seq.length; i++) if (seq[i - 1].sc === sc) { n++; o[seq[i].w]++; for (let c = 0; c < 3; c++) { e[c] += seq[i].pw[c]; v[c] += seq[i].pw[c] * (1 - seq[i].pw[c]); } } if (n < 100) continue;
      rows.push([sc, n, ...[0, 1, 2].map((c) => `${pct(o[c] / n)} (cotes ${pct(e[c] / n)}, z=${f((o[c] - e[c]) / Math.sqrt(v[c]), 1)})`)]); }
    P("**Resultat du match suivant apres un score particulier** (score du point de vue de l'equipe : buts pour - buts contre) :"); P(); P(md(["Score precedent", "Cas", "Victoire", "Nul", "Defaite"], rows)); P(); }
  // chaines d'ordre 2 et 3 : cases extremes
  for (const order of [2, 3]) { const names = ["V", "N", "D"]; const o = new Map<string, number[]>(), ex = new Map<string, number[]>(), vr = new Map<string, number[]>(), nn = new Map<string, number>();
    for (const seq of hist.values()) for (let i = order; i < seq.length; i++) { const c = seq.slice(i - order, i).map((e) => names[e.w]).join(""); if (!o.has(c)) { o.set(c, [0, 0, 0]); ex.set(c, [0, 0, 0]); vr.set(c, [0, 0, 0]); nn.set(c, 0); } nn.set(c, nn.get(c)! + 1); o.get(c)![seq[i].w]++; for (let k = 0; k < 3; k++) { ex.get(c)![k] += seq[i].pw[k]; vr.get(c)![k] += seq[i].pw[k] * (1 - seq[i].pw[k]); } }
    const cells: { c: string; k: number; z: number; n: number; obs: number; exp: number }[] = []; for (const [c, oo] of o) for (let k = 0; k < 3; k++) cells.push({ c, k, z: (oo[k] - ex.get(c)![k]) / Math.sqrt(vr.get(c)![k]), n: nn.get(c)!, obs: oo[k] / nn.get(c)!, exp: ex.get(c)![k] / nn.get(c)! });
    const chi = cells.reduce((s, x) => s + x.z * x.z, 0); const df = o.size * 2; cells.sort((a, b) => Math.abs(b.z) - Math.abs(a.z)); const th = Math.sqrt(2 * Math.log(cells.length / 0.05 * 2));
    P(`**Chaine de Markov d'ordre ${order}** (${o.size} contextes de ${order} resultats precedents) : chi2 = ${f(chi, 1)} pour ${df} ddl, p = ${pv(chi2p(chi, df))} ; ${cells.filter((x) => Math.abs(x.z) > 3).length} cases a |z|>3 sur ${cells.length} (attendu ~${f(cells.length * 0.0027, 1)}). Les 5 plus fortes : ` + cells.slice(0, 5).map((x) => `apres ${x.c} -> ${["victoire", "nul", "defaite"][x.k]} ${pct(x.obs)} vs cotes ${pct(x.exp)} (z=${f(x.z, 1)}, n=${x.n})`).join(" ; ") + `. Seuil Bonferroni |z|>${f(th, 1)}.`); P(); }
  // comparaison predictive Markov vs modele independant (cotes)
  { const cut = Math.floor(N * 0.7); const K0 = 30; const resLL: (string | number)[][] = []; const base = (x: X) => x.p;
    const wOf = (e: Ev) => e.w;
    const ll = (arr: number[][]) => arr.reduce((s, p, i) => s - Math.log(Math.max(1e-9, p[xs[cut + i].res])), 0) / arr.length;
    const baseLL = ll(xs.slice(cut).map((x) => [...base(x)]));
    resLL.push(["Independant (cotes seules)", f(baseLL, 5), "-", "-"]);
    for (const k of [1, 2, 3]) {
      const key = (es: Ev[]) => es.slice(-k).map((e) => wOf(e)).join(""); const adjO = new Map<string, number[]>(), adjE = new Map<string, number[]>();
      for (const [i, x] of xs.slice(0, cut).entries()) { void i; const c = ctx.get(x)!; const side = [{ es: c.h, home: true }, { es: c.a, home: false }]; for (const s of side) { if (s.es.length < k) continue; const kk = key(s.es); if (!adjO.has(kk)) { adjO.set(kk, [0, 0, 0]); adjE.set(kk, [0, 0, 0]); } const w = s.home ? x.res === 0 ? 0 : x.res === 1 ? 1 : 2 : x.res === 2 ? 0 : x.res === 1 ? 1 : 2; adjO.get(kk)![w]++; const pw = s.home ? [x.p[0], x.p[1], x.p[2]] : [x.p[2], x.p[1], x.p[0]]; for (let q = 0; q < 3; q++) adjE.get(kk)![q] += pw[q]; } }
      const adj = (es: Ev[]) => { if (es.length < k) return [1, 1, 1]; const kk = key(es); const o = adjO.get(kk), e = adjE.get(kk); return o && e ? [0, 1, 2].map((q) => (o[q] + K0) / (e[q] + K0)) : [1, 1, 1]; };
      const preds = xs.slice(cut).map((x) => { const c = ctx.get(x)!; const ah = adj(c.h), aa = adj(c.a); const p = [x.p[0] * ah[0] * aa[2], x.p[1] * ah[1] * aa[1], x.p[2] * ah[2] * aa[0]]; const s = p[0] + p[1] + p[2]; return p.map((v) => v / s); });
      const l = ll(preds); const diffs = preds.map((p, i) => Math.log(Math.max(1e-9, p[xs[cut + i].res])) - Math.log(Math.max(1e-9, xs[cut + i].p[xs[cut + i].res]))); const mu = diffs.reduce((a, b) => a + b, 0) / diffs.length; const sd = Math.sqrt(diffs.reduce((a, b) => a + (b - mu) ** 2, 0) / diffs.length);
      resLL.push([`Markov ordre ${k} (cotes corrigees par l'historique de chaque equipe)`, f(l, 5), f(baseLL - l, 5), f(mu / (sd / Math.sqrt(diffs.length)), 2)]); }
    P(`**Les chaines de Markov battent-elles le modele independant ?** Apprentissage sur les ${cut} premiers matchs, test sur les ${N - cut} derniers (jamais vus). Mesure : log-loss 1N2 (plus bas = mieux).`); P(); P(md(["Modele", "Log-loss test", "Gain vs cotes", "z du gain"], resLL)); P(); P("Un gain positif avec z>2 serait un signal ; un gain nul ou negatif signifie que le passe d'une equipe n'apporte rien de plus que les cotes."); P(); }

  // ===== 4. scores =====
  P("## 4. Analyse avancee des scores"); P();
  const NM = N; const cnt = (fn: (m: M) => boolean) => D.filter(fn).length / NM;
  P(md(["Probabilite empirique", "Valeur"], [
    ["Domicile marque au moins 1 but", pct(cnt((m) => m.hg >= 1))], ["Domicile ne marque pas", pct(cnt((m) => m.hg === 0))], ["Exterieur marque au moins 1 but", pct(cnt((m) => m.ag >= 1))], ["Exterieur ne marque pas", pct(cnt((m) => m.ag === 0))],
    ["Domicile marque 2 buts ou plus", pct(cnt((m) => m.hg >= 2))], ["Exterieur marque 2 buts ou plus", pct(cnt((m) => m.ag >= 2))], ["Domicile concede 2 buts ou plus", pct(cnt((m) => m.ag >= 2))], ["Exterieur concede 2 buts ou plus", pct(cnt((m) => m.hg >= 2))],
    ["Victoire domicile sans encaisser", pct(cnt((m) => m.hg > m.ag && m.ag === 0))], ["Victoire exterieur sans encaisser", pct(cnt((m) => m.ag > m.hg && m.hg === 0))], ["Victoire domicile avec BTTS", pct(cnt((m) => m.hg > m.ag && m.ag > 0))], ["Victoire exterieur avec BTTS", pct(cnt((m) => m.ag > m.hg && m.hg > 0))],
    ["Nul 0-0", pct(cnt((m) => m.hg === 0 && m.ag === 0))], ["Nul avec 1 but par equipe (1-1)", pct(cnt((m) => m.hg === 1 && m.ag === 1))], ["Nul avec 2 buts ou plus par equipe", pct(cnt((m) => m.hg === m.ag && m.hg >= 2))],
  ])); P();
  // distribution conjointe + independance
  { const mat = Array.from({ length: 7 }, () => new Array(7).fill(0)); for (const m of D) mat[m.hg][m.ag]++; const rowS = mat.map((r) => r.reduce((a, b) => a + b, 0)), colS = [0, 1, 2, 3, 4, 5, 6].map((c) => mat.reduce((s, r) => s + r[c], 0));
    P("**Distribution conjointe des buts** (ligne = buts domicile, colonne = buts exterieur, en % des matchs) :"); P(); P(md(["Dom \\ Ext", "0", "1", "2", "3", "4", "5", "6"], mat.map((r, i) => [i, ...r.map((v) => (v ? pct(v / NM, 2) : "-"))]))); P();
    let chi = 0, df = 0; for (let a = 0; a < 7; a++) for (let b = 0; b < 7 - a; b++) { const e = (rowS[a] * colS[b]) / NM; if (e >= 5) { chi += (mat[a][b] - e) ** 2 / e; df++; } }
    const mh = D.reduce((s, m) => s + m.hg, 0) / NM, ma = D.reduce((s, m) => s + m.ag, 0) / NM; const cov = D.reduce((s, m) => s + (m.hg - mh) * (m.ag - ma), 0) / NM; const sh = Math.sqrt(D.reduce((s, m) => s + (m.hg - mh) ** 2, 0) / NM), sa = Math.sqrt(D.reduce((s, m) => s + (m.ag - ma) ** 2, 0) / NM);
    P(`Correlation brute entre buts domicile et exterieur : **${f(cov / (sh * sa), 3)}**. Test d'independance (buts domicile x buts exterieur) : chi2 = ${f(chi, 0)}, ${df} cases, p = ${pv(chi2p(chi, df - 12))} (la tronque a 6 buts au total impose une dependance negative aux gros scores).`); P(); }
  // modeles de scores
  {
    const cutA = Math.floor(N * 0.6), cutB = Math.floor(N * 0.8);
    const teams = [...new Set(D.flatMap((m) => [m.h, m.a]))]; const fit = (k: number, upto: number) => {
      const att = new Map(teams.map((t) => [t, 1])), def = new Map(teams.map((t) => [t, 1])); let gam = 1.35, base = 1.25; const tr = D.slice(0, upto);
      for (let it = 0; it < 60; it++) { const G = new Map<string, number>(), X = new Map<string, number>(), C = new Map<string, number>(), Y = new Map<string, number>(); let sH = 0, eH = 0, sA = 0, eA = 0;
        for (const m of tr) { const ex = base * gam * att.get(m.h)! * def.get(m.a)!, ey = base * att.get(m.a)! * def.get(m.h)!; sH += m.hg; eH += ex / gam; sA += m.ag; eA += ey;
          G.set(m.h, (G.get(m.h) ?? 0) + m.hg); X.set(m.h, (X.get(m.h) ?? 0) + base * gam * def.get(m.a)!); G.set(m.a, (G.get(m.a) ?? 0) + m.ag); X.set(m.a, (X.get(m.a) ?? 0) + base * def.get(m.h)!);
          C.set(m.h, (C.get(m.h) ?? 0) + m.ag); Y.set(m.h, (Y.get(m.h) ?? 0) + base * att.get(m.a)!); C.set(m.a, (C.get(m.a) ?? 0) + m.hg); Y.set(m.a, (Y.get(m.a) ?? 0) + base * gam * att.get(m.h)!); }
        for (const t of teams) { att.set(t, ((G.get(t) ?? 0) + k) / ((X.get(t) ?? 0) + k)); def.set(t, ((C.get(t) ?? 0) + k) / ((Y.get(t) ?? 0) + k)); }
        void eH; void eA; void sH; void sA; let n1 = 0, d1 = 0, n2 = 0, d2 = 0; for (const m of tr) { n1 += m.hg; d1 += att.get(m.h)! * def.get(m.a)!; n2 += m.ag; d2 += att.get(m.a)! * def.get(m.h)!; } gam = n1 / d1 / (n2 / d2); base = n2 / d2; }
      return { att, def, gam, base }; };
    const fk = (k: number) => { const mdl = fit(k, cutA); const mu = (m: M) => [mdl.base * mdl.gam * mdl.att.get(m.h)! * mdl.def.get(m.a)!, mdl.base * mdl.att.get(m.a)! * mdl.def.get(m.h)!]; return { mdl, mu }; };
    const lf = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { let s = 0; for (let j = 2; j <= i; j++) s += Math.log(j); return s; });
    const pois = (k: number, mu: number) => Math.exp(-mu + k * Math.log(mu) - lf[k]);
    const nb = (k: number, mu: number, r: number) => Math.exp(lgamma(k + r) - lgamma(r) - lf[k] + r * Math.log(r / (r + mu)) + k * Math.log(mu / (r + mu)));
    const zip = (k: number, mu: number, pi: number) => (k === 0 ? pi + (1 - pi) * pois(0, mu / (1 - pi)) : (1 - pi) * pois(k, mu / (1 - pi)));
    type Par = { rho: number; theta: number; pi: number; r: number };
    const grid = (kind: string, mu: number[], par: Par) => { const g: number[][] = Array.from({ length: 7 }, () => new Array(7).fill(0)); let s = 0; const [mh, ma] = mu;
      for (let x = 0; x <= 6; x++) for (let y = 0; y <= 6 - x; y++) { let p: number;
        if (kind === "poisson" || kind === "trunc") p = pois(x, mh) * pois(y, ma);
        else if (kind === "dc") { p = pois(x, mh) * pois(y, ma); const tau = x === 0 && y === 0 ? 1 - mh * ma * par.rho : x === 0 && y === 1 ? 1 + mh * par.rho : x === 1 && y === 0 ? 1 + ma * par.rho : x === 1 && y === 1 ? 1 - par.rho : 1; p *= Math.max(tau, 1e-6); }
        else if (kind === "bivar") { const l3 = par.theta * Math.min(mh, ma), l1 = mh - l3, l2 = ma - l3; let sm = 0; for (let k = 0; k <= Math.min(x, y); k++) { let c = 1; for (let j = 0; j < k; j++) c *= ((x - j) * (y - j)) / ((j + 1)); sm += c / lf.length * 0 + Math.exp(Math.log(c) - 0) * Math.pow(l3 / Math.max(l1 * l2, 1e-9), k) / 1; } p = Math.exp(-(l1 + l2 + l3)) * Math.pow(l1, x) * Math.pow(l2, y) / Math.exp(lf[x] + lf[y]) * (sm > 0 ? sm : 1); }
        else if (kind === "zip") p = zip(x, mh, par.pi) * zip(y, ma, par.pi);
        else p = nb(x, mh, par.r) * nb(y, ma, par.r);
        g[x][y] = p; s += p; }
      if (kind === "poisson") { let s2 = 0; for (let x = 0; x <= 6; x++) for (let y = 0; y <= 6 - x; y++) s2 += g[x][y]; void s2; }
      for (let x = 0; x <= 6; x++) for (let y = 0; y <= 6 - x; y++) g[x][y] /= s; return g; };
    // note : tous les modeles sont renormalises sur la grille "total <= 6" (le jeu tronque a 6) ; "poisson" ci-dessous = Poisson pur renormalise
    const score = (kind: string, mdl: ReturnType<typeof fk>, range: [number, number], par: Par) => { let s = 0, n = 0; for (const m of D.slice(range[0], range[1])) { const g = grid(kind, mdl.mu(m), par); s += Math.log(Math.max(1e-12, g[m.hg][m.ag])); n++; } return s / n; };
    const kinds: { kind: string; label: string; pars: Par[] }[] = [
      { kind: "poisson", label: "Poisson independant (tronque a 6 buts)", pars: [{ rho: 0, theta: 0, pi: 0, r: 1e6 }] },
      { kind: "dc", label: "Dixon-Coles", pars: [-0.15, -0.1, -0.05, 0, 0.05, 0.1, 0.15].map((rho) => ({ rho, theta: 0, pi: 0, r: 1e6 })) },
      { kind: "bivar", label: "Poisson bivarie", pars: [0, 0.05, 0.1, 0.2, 0.3].map((theta) => ({ rho: 0, theta, pi: 0, r: 1e6 })) },
      { kind: "zip", label: "Poisson a zeros gonfles (ZIP)", pars: [0, 0.01, 0.03, 0.05, 0.1].map((pi) => ({ rho: 0, theta: 0, pi, r: 1e6 })) },
      { kind: "nb", label: "Binomiale negative", pars: [3, 6, 12, 25, 60, 1e6].map((r) => ({ rho: 0, theta: 0, pi: 0, r })) },
    ];
    P("**Modeles de scores** : on estime la force offensive/defensive de chaque equipe (modele de Maher) sur le premier 60 % des matchs, on regle le niveau de \"shrinkage\" (modele hierarchique : les equipes sont tirees vers la moyenne) et les parametres de chaque famille sur les 20 % suivants, puis on juge sur les 20 % derniers. Mesure : log-vraisemblance moyenne du score exact reel (plus haut = mieux)."); P();
    let bestK = 0, bestV = -1e9; for (const k of [0, 5, 20, 60, 150, 400]) { const mdl = fk(k); const v = score("poisson", mdl, [cutA, cutB], kinds[0].pars[0]); if (v > bestV) { bestV = v; bestK = k; } }
    const mdl = fk(bestK); const rows: (string | number)[][] = []; const detail: Record<string, Par> = {};
    for (const kd of kinds) { let bp = kd.pars[0], bv = -1e9; for (const p of kd.pars) { const v = score(kd.kind, mdl, [cutA, cutB], p); if (v > bv) { bv = v; bp = p; } } detail[kd.kind] = bp; const t = score(kd.kind, mdl, [cutB, N], bp); rows.push([kd.label, kd.kind === "dc" ? `rho=${bp.rho}` : kd.kind === "bivar" ? `theta=${bp.theta}` : kd.kind === "zip" ? `pi=${bp.pi}` : kd.kind === "nb" ? `r=${bp.r >= 1e5 ? "infini" : bp.r}` : "-", f(bv, 4), f(t, 4)]); }
    P(md(["Modele", "Parametre choisi (validation)", "Log-vraisemblance validation", "Log-vraisemblance TEST"], rows)); P(`Niveau de shrinkage retenu (equipes tirees vers la moyenne) : ${bestK}.`); P();
    // comparaison 1X2 et over 2.5 avec le marche, sur la periode test
    const pl: { ll12: number; llO: number }[] = []; void pl; let l12 = 0, l12m = 0, lO = 0, lOm = 0, nT = 0; const rs: number[] = [], rs2: number[] = [];
    for (const [i, m] of D.slice(cutB).entries()) { const x = xs[cutB + i]; const [mh, ma] = mdl.mu(m); const g = grid("dc", [mh, ma], detail["dc"]); let h = 0, d = 0, a = 0, o = 0; for (let u = 0; u <= 6; u++) for (let v = 0; v <= 6 - u; v++) { if (u > v) h += g[u][v]; else if (u === v) d += g[u][v]; else a += g[u][v]; if (u + v > 2.5) o += g[u][v]; }
      const pm = [h, d, a]; l12 -= Math.log(pm[x.res]); l12m -= Math.log(x.p[x.res]); lO -= Math.log(x.o25 ? o : 1 - o); lOm -= Math.log(x.o25 ? x.pO25 : 1 - x.pO25); nT++; rs.push(m.hg - mh); rs2.push(m.ag - ma); }
    P(md(["Sur la periode test", "Log-loss 1N2", "Log-loss Plus de 2,5"], [["Modele (Dixon-Coles + forces d'equipes)", f(l12 / nT, 4), f(lO / nT, 4)], ["Marche (cotes sans marge)", f(l12m / nT, 4), f(lOm / nT, 4)]])); P();
    const mR = rs.reduce((a, b) => a + b, 0) / rs.length, mR2 = rs2.reduce((a, b) => a + b, 0) / rs2.length; let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < rs.length; i++) { sxy += (rs[i] - mR) * (rs2[i] - mR2); sxx += (rs[i] - mR) ** 2; syy += (rs2[i] - mR2) ** 2; }
    P(`Correlation des buts des deux equipes **apres retrait de la force des equipes** : ${f(sxy / Math.sqrt(sxx * syy), 3)}.`); P();
  }

  // ===== 5. marches =====
  P("## 5. Analyse des marches de paris"); P();
  P("Marches disponibles dans l'archive : 1X2, Plus/Moins (lignes 0,5 a 3,5), BTTS (G/NG), Total de buts exact, Multi-Buts, Score exact. **Non disponibles** : Over/Under 4,5, buts par equipe, mi-temps, Double chance et Draw No Bet cotes (traites plus bas avec cotes theoriques).");
  P();
  const { selList } = (() => {
    interface S { id: string; o: number; hit: boolean; p: number }
    const selList = new Map<string, { id: string; rows: { sp: number; o: number; hit: boolean; p: number }[] }>();
    const M6 = (a: M) => a.hg + a.ag;
    D.forEach((m, i) => { const sp = Math.min(5, Math.floor((i * 6) / N)); const add = (id: string, o: number, hit: boolean, p: number) => { if (!(o > 1.0 && o < 99.9)) return; let e = selList.get(id); if (!e) { e = { id, rows: [] }; selList.set(id, e); } e.rows.push({ sp, o, hit, p }); };
      const x = xs[i]; add("1X2 | Domicile", m.o![0], x.res === 0, x.p[0]); add("1X2 | Nul", m.o![1], x.res === 1, x.p[1]); add("1X2 | Exterieur", m.o![2], x.res === 2, x.p[2]);
      const tot = M6(m); const ou = m.mk?.["+/-"] ?? {}; for (const L of [0.5, 1.5, 2.5, 3.5]) { const a = ou[`> ${L}`], b = ou[`< ${L}`]; if (a && b) { const pa = 1 / a / (1 / a + 1 / b); add(`Plus de ${L} buts`, a, tot > L, pa); add(`Moins de ${L} buts`, b, tot < L, 1 - pa); } }
      const gn = m.mk?.["G/NG"]; if (gn?.Oui && gn?.Non) { const py = 1 / gn.Oui / (1 / gn.Oui + 1 / gn.Non); add("BTTS Oui", gn.Oui, x.bt === 1, py); add("BTTS Non", gn.Non, x.bt === 0, 1 - py); }
      const tt = m.mk?.["Total de buts"]; if (tt) for (const k of Object.keys(tt)) add(`Total exact = ${k}`, tt[k], Number(k) === 6 ? tot >= 6 : tot === Number(k), NaN);
      for (const [k, o] of Object.entries(m.mk?.["Multi-Buts"] ?? {})) { const sup = k.match(/sup[ée]rieur [àa] (\d+)/i); const nums = (k.match(/\d+/g) ?? []).map(Number); add(`Multi-Buts ${sup ? "> " + sup[1] : nums.join("-")}`, o, sup ? tot > Number(sup[1]) : nums.includes(tot), NaN); }
      const se = m.mk?.["Score exact"] ?? {}; for (const [k, o] of Object.entries(se)) { const q = k.match(/^(\d+)-(\d+)$/); if (q) add(`Score exact ${k}`, o, Number(q[1]) === m.hg && Number(q[2]) === m.ag, NaN); }
    }); void ({} as S); return { selList }; })();
  const mrows: (string | number)[][] = [];
  for (const [id, e] of selList) { const rs = e.rows; if (rs.length < 300) continue; const n = rs.length; const hits = rs.filter((r) => r.hit).length; const so = rs.reduce((a, r) => a + r.o, 0) / n; const roi = rs.reduce((a, r) => a + (r.hit ? r.o - 1 : -1), 0) / n; const ps = rs.filter((r) => Number.isFinite(r.p)); const imp = ps.length ? ps.reduce((a, r) => a + r.p, 0) / ps.length : rs.reduce((a, r) => a + 1 / r.o, 0) / n;
    const byP = Array.from({ length: 6 }, (_, i) => { const a = rs.filter((r) => r.sp === i); return a.length ? a.reduce((s, r) => s + (r.hit ? r.o - 1 : -1), 0) / a.length : NaN; }); const oSorted = rs.map((r) => r.o).sort((a, b) => a - b); const q = (v: number) => oSorted[Math.floor(v * (n - 1))];
    let calZ = 0; if (ps.length > 300) { const bins = 5; const sorted = ps.slice().sort((a, b) => a.p - b.p); for (let b = 0; b < bins; b++) { const seg = sorted.slice(Math.floor((b * sorted.length) / bins), Math.floor(((b + 1) * sorted.length) / bins)); const ee = seg.reduce((a, r) => a + r.p, 0), oo = seg.filter((r) => r.hit).length, v = seg.reduce((a, r) => a + r.p * (1 - r.p), 0); calZ = Math.max(calZ, Math.abs((oo - ee) / Math.sqrt(v))); } }
    const last = rs.filter((r) => r.sp >= 4); const roiOut = last.reduce((a, r) => a + (r.hit ? r.o - 1 : -1), 0) / Math.max(1, last.length);
    mrows.push([id, n, pct(hits / n), pct(imp), f(so), `${f(q(0.1))}/${f(q(0.5))}/${f(q(0.9))}`, calZ ? f(calZ, 1) : "-", pct(roi), `${pct(Math.min(...byP.filter(Number.isFinite)), 0)} a ${pct(Math.max(...byP.filter(Number.isFinite)), 0)}`, pct(roiOut)]); }
  P(md(["Pari", "Matchs", "Frequence reelle", "Probabilite des cotes", "Cote moyenne", "Cotes 10/50/90 %", "Calibration (max |z| sur 5 tranches)", "Rentabilite (ROI)", "ROI par periode (min a max, 6 periodes)", "ROI sur les 2 dernieres periodes"], mrows)); P();
  P("Lecture : \"Frequence reelle\" proche de \"Probabilite des cotes\" et ROI proche de moins la marge = marche bien calibre. Le ROI par periode montre sa stabilite (les ecarts entre periodes sont du bruit pour les cotes elevees).");
  P();
  // conditionnelles entre marches
  { const cond = (lab: string, fn: (x: X) => boolean) => { const a = xs.filter(fn); return [lab, a.length, pct(a.filter((x) => x.res === 0).length / a.length), pct(a.filter((x) => x.res === 1).length / a.length), pct(a.filter((x) => x.res === 2).length / a.length), pct(a.filter((x) => x.o25).length / a.length), pct(a.filter((x) => x.bt).length / a.length), f(a.reduce((s, x) => s + x.tot, 0) / a.length)]; };
    P("**Probabilites conditionnelles entre marches** (colonnes : resultat, plus de 2,5 buts, BTTS, buts moyens, dans chaque sous-ensemble) :"); P();
    P(md(["Sous-ensemble", "Matchs", "Domicile", "Nul", "Exterieur", "Plus 2,5", "BTTS", "Buts moy."], [cond("Tous les matchs", () => true), cond("Resultat = domicile", (x) => x.res === 0), cond("Resultat = nul", (x) => x.res === 1), cond("Resultat = exterieur", (x) => x.res === 2), cond("Plus de 2,5 buts", (x) => !!x.o25), cond("Moins de 2,5 buts", (x) => !x.o25), cond("BTTS Oui", (x) => !!x.bt), cond("BTTS Non", (x) => !x.bt),
      cond("Favori domicile > 60 %", (x) => x.p[0] > 0.6), cond("Favori exterieur > 50 %", (x) => x.p[2] > 0.5), cond("Match serre (ecart < 6 pts)", (x) => Math.abs(x.p[0] - x.p[2]) < 0.06)])); P(); }
  // double chance et DNB theoriques
  { const rows: (string | number)[][] = []; for (const [lab, fn, pf] of [["Double chance 1X", (x: X) => x.res !== 2, (x: X) => x.p[0] + x.p[1]], ["Double chance X2", (x: X) => x.res !== 0, (x: X) => x.p[1] + x.p[2]], ["Double chance 12", (x: X) => x.res !== 1, (x: X) => x.p[0] + x.p[2]]] as const) { const n = xs.length; const hit = xs.filter(fn).length / n; const imp = xs.reduce((s, x) => s + pf(x), 0) / n; const roi = xs.reduce((s, x) => s + (fn(x) ? 0.94 / pf(x) - 1 : -1), 0) / n; rows.push([lab, pct(hit), pct(imp), pct(roi)]); }
    const nd = xs.filter((x) => x.res !== 1); rows.push(["Draw No Bet domicile (matchs non nuls)", pct(nd.filter((x) => x.res === 0).length / nd.length), pct(nd.reduce((s, x) => s + x.p[0] / (x.p[0] + x.p[2]), 0) / nd.length), "-"]);
    P("**Double chance et Draw No Bet** (cotes theoriques : proba des cotes avec 6 % de marge, car ces cotes ne sont pas archivees) :"); P(); P(md(["Pari", "Frequence reelle", "Probabilite des cotes", "ROI theorique"], rows)); P(); }
  P("## Conclusion generale"); P();
  P("Voir les valeurs de p : sans p < 0,0001 (apres correction pour le nombre de tests), aucune structure n'est consideree comme reelle. Ce rapport est genere automatiquement ; il peut etre relance quand l'archive aura grossi.");
  P();
  const md2 = out.join("\n") + "\n"; console.log(md2.slice(0, 6000)); console.log(`... ${md2.length} caracteres, ${Math.round((Date.now() - t0) / 1000)} s`);
  if (process.env.STUDY_SYNTH) return;
  const sql = neon(process.env.DATABASE_URL!);
  await sql`CREATE TABLE IF NOT EXISTS study_reports (id BIGSERIAL PRIMARY KEY, generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), report JSONB NOT NULL)`;
  await sql`INSERT INTO study_reports (report) VALUES (${JSON.stringify({ kind: "structure", md: md2 })}::jsonb)`;
  console.log("Rapport structure enregistre.");
}
main().then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });
