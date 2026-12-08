// Calculs statistiques de l'audit (fonctions pures, sans dependance).

export const mean = (a: number[]) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);
export const variance = (a: number[]) => {
  if (a.length < 2) return 0;
  const m = mean(a);
  return a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1);
};
export const sd = (a: number[]) => Math.sqrt(variance(a));
export const sum = (a: number[]) => a.reduce((s, x) => s + x, 0);

/** Generateur pseudo-aleatoire reproductible (mulberry32). */
export function makeRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle<T>(arr: T[], rng: () => number): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** erfc a erreur relative < 1,2e-7 sur tout le domaine (bonne precision dans les queues). */
function erfc(x: number): number {
  const z = Math.abs(x);
  const t = 1 / (1 + 0.5 * z);
  const r =
    t *
    Math.exp(
      -z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))
    );
  return x >= 0 ? r : 2 - r;
}
export const normCdf = (z: number) => 1 - 0.5 * erfc(z / Math.SQRT2);
export const pTwoSided = (z: number) => Math.min(1, erfc(Math.abs(z) / Math.SQRT2));
export const pOneSidedUpper = (z: number) => 0.5 * erfc(z / Math.SQRT2);

function lgamma(x: number): number {
  const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
  let y = x;
  let tmp = x + 5.5;
  tmp -= (x + 0.5) * Math.log(tmp);
  let ser = 1.000000000190015;
  for (const cj of c) ser += cj / ++y;
  return -tmp + Math.log((2.5066282746310005 * ser) / x);
}
/** Q(a, x) = loi du chi-deux : P(X > 2x) avec a = df / 2. */
function gammaQ(a: number, x: number): number {
  if (x <= 0) return 1;
  if (x < a + 1) {
    let ap = a, del = 1 / a, s = del;
    for (let n = 0; n < 500; n++) {
      ap += 1;
      del *= x / ap;
      s += del;
      if (Math.abs(del) < Math.abs(s) * 1e-12) break;
    }
    return Math.max(0, 1 - s * Math.exp(-x + a * Math.log(x) - lgamma(a)));
  }
  let b = x + 1 - a, c = 1 / 1e-300, d = 1 / b, h = d;
  for (let i = 1; i < 500; i++) {
    const an = -i * (i - a);
    b += 2;
    d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300;
    c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < 1e-12) break;
  }
  return Math.min(1, Math.exp(-x + a * Math.log(x) - lgamma(a)) * h);
}
export const chi2Sf = (stat: number, df: number) => (df <= 0 ? 1 : gammaQ(df / 2, stat / 2));

export function wilson(k: number, n: number, z = 1.96): [number, number] {
  if (!n) return [0, 1];
  const p = k / n, d = 1 + (z * z) / n;
  const c = (p + (z * z) / (2 * n)) / d, h = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
  return [Math.max(0, c - h), Math.min(1, c + h)];
}

export function autocorr(x: number[], lag: number): number {
  const n = x.length;
  if (n <= lag + 1) return 0;
  const m = mean(x);
  let num = 0, den = 0;
  for (let i = 0; i < n; i++) den += (x[i] - m) ** 2;
  for (let i = lag; i < n; i++) num += (x[i] - m) * (x[i - lag] - m);
  return den > 0 ? num / den : 0;
}
/** Ljung-Box : Q = n(n+2) sum r_k^2 / (n-k), loi du chi-deux a h degres de liberte sous l'independance. */
export function ljungBox(x: number[], h: number): { q: number; df: number; p: number } {
  const n = x.length;
  const hh = Math.min(h, Math.max(1, n - 2));
  let q = 0;
  for (let k = 1; k <= hh; k++) q += autocorr(x, k) ** 2 / (n - k);
  q *= n * (n + 2);
  return { q, df: hh, p: chi2Sf(q, hh) };
}
/** Test des series (Wald-Wolfowitz) sur une suite binaire. */
export function runsTest(bits: boolean[]): { z: number; p: number; runs: number; n1: number; n2: number } | null {
  const n = bits.length;
  const n1 = bits.filter(Boolean).length, n2 = n - n1;
  if (n1 < 10 || n2 < 10) return null;
  let runs = 1;
  for (let i = 1; i < n; i++) if (bits[i] !== bits[i - 1]) runs++;
  const mu = (2 * n1 * n2) / n + 1;
  const v = ((mu - 1) * (mu - 2)) / (n - 1);
  const z = (runs - mu) / Math.sqrt(v);
  return { z, p: pTwoSided(z), runs, n1, n2 };
}

export function entropy(counts: number[]): number {
  const t = sum(counts);
  if (!t) return 0;
  return -counts.reduce((s, c) => (c > 0 ? s + (c / t) * Math.log2(c / t) : s), 0);
}
/** Divergence de Jensen-Shannon (bits), entre deux histogrammes. */
export function jsDivergence(a: number[], b: number[]): number {
  const ta = sum(a), tb = sum(b);
  if (!ta || !tb) return 0;
  let d = 0;
  for (let i = 0; i < a.length; i++) {
    const p = a[i] / ta, q = b[i] / tb, m = (p + q) / 2;
    if (p > 0) d += 0.5 * p * Math.log2(p / m);
    if (q > 0) d += 0.5 * q * Math.log2(q / m);
  }
  return d;
}

/** Chi-deux d'homogeneite (lignes = groupes, colonnes = categories ; les colonnes rares sont regroupees). */
export function chi2Homogeneity(table: number[][], minExpected = 5): { stat: number; df: number; p: number; cols: number; rows: number } | null {
  let t = table.filter((r) => sum(r) > 0).map((r) => [...r]);
  if (t.length < 2) return null;
  const rowTot = () => t.map(sum);
  // regroupe les colonnes dont l'effectif attendu minimal est trop faible
  const expMin = (col: number) => {
    const ct = t.reduce((s, r) => s + r[col], 0);
    const tot = sum(rowTot());
    return Math.min(...rowTot().map((rt) => (rt * ct) / tot));
  };
  let guard = 0;
  while (t[0].length > 2 && guard++ < 50) {
    let worst = -1, wv = Infinity;
    for (let c = 0; c < t[0].length; c++) { const e = expMin(c); if (e < wv) { wv = e; worst = c; } }
    if (wv >= minExpected) break;
    const into = worst === t[0].length - 1 ? worst - 1 : worst + 1;
    t = t.map((r) => { const nr = [...r]; nr[into] += nr[worst]; nr.splice(worst, 1); return nr; });
  }
  const nc = t[0].length;
  if (nc < 2) return null;
  const colTot = Array.from({ length: nc }, (_, c) => t.reduce((s, r) => s + r[c], 0));
  const tot = sum(colTot), rt = rowTot();
  let stat = 0;
  for (let r = 0; r < t.length; r++) for (let c = 0; c < nc; c++) { const e = (rt[r] * colTot[c]) / tot; if (e > 0) stat += (t[r][c] - e) ** 2 / e; }
  const df = (t.length - 1) * (nc - 1);
  return { stat, df, p: chi2Sf(stat, df), cols: nc, rows: t.length };
}

/** CUSUM normalise : max |S_k| / sqrt(n) ; loi asymptotique de Kolmogorov pour une suite independante. */
export function cusum(z: number[]): { max: number; arg: number; path: number[] } {
  const n = z.length, m = mean(z), s = sd(z) || 1;
  let c = 0, max = 0, arg = 0;
  const path: number[] = [];
  for (let i = 0; i < n; i++) {
    c += (z[i] - m) / s;
    const v = c / Math.sqrt(n);
    path.push(v);
    if (Math.abs(v) > max) { max = Math.abs(v); arg = i; }
  }
  return { max, arg, path };
}
export function kolmogorovSf(x: number): number {
  if (x <= 0) return 1;
  let s = 0;
  for (let j = 1; j <= 100; j++) s += 2 * (j % 2 ? 1 : -1) * Math.exp(-2 * j * j * x * x);
  return Math.min(1, Math.max(0, s));
}
/** Meilleur point de rupture unique sur la moyenne (statistique t de Welch standardisee maximale). */
export function bestChange(z: number[], minSeg = 30): { stat: number; k: number; m1: number; m2: number } {
  const n = z.length, s = sd(z) || 1;
  const pre = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) pre[i + 1] = pre[i] + z[i];
  let best = 0, bk = minSeg, bm1 = 0, bm2 = 0;
  for (let k = minSeg; k <= n - minSeg; k++) {
    const m1 = pre[k] / k, m2 = (pre[n] - pre[k]) / (n - k);
    const t = Math.abs(m1 - m2) / (s * Math.sqrt(1 / k + 1 / (n - k)));
    if (t > best) { best = t; bk = k; bm1 = m1; bm2 = m2; }
  }
  return { stat: best, k: bk, m1: bm1, m2: bm2 };
}

export function pearson(a: number[], b: number[]): number {
  const ma = mean(a), mb = mean(b);
  let sab = 0, saa = 0, sbb = 0;
  for (let i = 0; i < a.length; i++) { sab += (a[i] - ma) * (b[i] - mb); saa += (a[i] - ma) ** 2; sbb += (b[i] - mb) ** 2; }
  return saa > 0 && sbb > 0 ? sab / Math.sqrt(saa * sbb) : 0;
}

/** Correction de Holm (famille entiere, controle du risque d'au moins un faux positif). */
export function holm(ps: number[]): number[] {
  const idx = ps.map((p, i) => [p, i] as const).sort((a, b) => a[0] - b[0]);
  const m = ps.length, out = new Array<number>(m);
  let run = 0;
  idx.forEach(([p, i], k) => { run = Math.max(run, Math.min(1, (m - k) * p)); out[i] = run; });
  return out;
}
/** Benjamini-Hochberg (controle du taux de fausses decouvertes). */
export function benjaminiHochberg(ps: number[]): number[] {
  const idx = ps.map((p, i) => [p, i] as const).sort((a, b) => b[0] - a[0]);
  const m = ps.length, out = new Array<number>(m);
  let run = 1;
  idx.forEach(([p, i], k) => { run = Math.min(run, Math.min(1, (p * m) / (m - k))); out[i] = run; });
  return out;
}
/** p-value de permutation (unilaterale : statistique grande = extreme), avec le +1 qui evite p = 0. */
export const permP = (obs: number, nulls: number[]) => (1 + nulls.filter((x) => x >= obs).length) / (nulls.length + 1);
