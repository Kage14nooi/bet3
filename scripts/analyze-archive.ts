// Analyse de data/archive.json : le jeu suit-il ses cotes ? y a-t-il des "phases" ?
// Usage: npx tsx scripts/analyze-archive.ts
import fs from "node:fs";
import path from "node:path";

type Rec = { round: number; start: string; home: string; away: string; firstOdds: number[]; lastOdds: number[]; hg: number; ag: number };
const all: Rec[] = (Object.values(JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "archive.json"), "utf8"))) as any[])
  .filter((r) => r.hg !== undefined && r.firstOdds)
  .sort((a, b) => a.start.localeCompare(b.start));
const pct = (n: number, d: number) => (d ? `${((100 * n) / d).toFixed(1)}% (${n}/${d})` : "--");
console.log(`${all.length} matchs avec cotes + score\n`);
if (all.length < 30) { console.log("Trop peu de donnees, laisser tourner le logger."); process.exit(0); }

const out = (r: Rec) => (r.hg > r.ag ? 0 : r.hg === r.ag ? 1 : 2);
const prob = (r: Rec) => { const q = r.firstOdds.map((o) => 1 / o), s = q[0] + q[1] + q[2]; return q.map((x) => x / s); };

// 1) Le jeu suit-il ses cotes ? calibration par tranche de probabilite implicite
console.log("== Calibration (proba implicite normalisee vs frequence reelle) ==");
const buckets: Record<string, { n: number; hit: number; p: number; roi: number }> = {};
for (const r of all) prob(r).forEach((p, k) => {
  const b = `${(Math.floor(p * 10) / 10).toFixed(1)}-${(Math.floor(p * 10) / 10 + 0.1).toFixed(1)}`;
  const x = (buckets[b] ??= { n: 0, hit: 0, p: 0, roi: 0 });
  x.n++; x.p += p; if (out(r) === k) { x.hit++; x.roi += r.firstOdds[k] - 1; } else x.roi -= 1;
});
for (const [b, x] of Object.entries(buckets).sort()) console.log(`${b}: attendu ${(100 * x.p / x.n).toFixed(1)}%  reel ${pct(x.hit, x.n)}  ROI mise plate ${(100 * x.roi / x.n).toFixed(1)}%`);

// 2) Favori
const fav = all.filter((r) => true).map((r) => { const p = prob(r); return { r, k: p.indexOf(Math.max(...p)) }; });
console.log(`\nFavori du marche gagne : ${pct(fav.filter((f) => out(f.r) === f.k).length, fav.length)}`);
console.log(`ROI en misant sur le favori : ${(100 * fav.reduce((s, f) => s + (out(f.r) === f.k ? f.r.firstOdds[f.k] - 1 : -1), 0) / fav.length).toFixed(1)}%`);

// 3) Marge moyenne
console.log(`Marge moyenne des cotes : ${(100 * (all.reduce((s, r) => s + r.firstOdds.reduce((a, o) => a + 1 / o, 0), 0) / all.length - 1)).toFixed(1)}%`);

// 4) "Phases" : par round, % de favoris qui gagnent, et correlation entre rounds consecutifs
const byRound = new Map<string, { n: number; fav: number }>();
for (const f of fav) { const x = byRound.get(f.r.start) ?? { n: 0, fav: 0 }; x.n++; if (out(f.r) === f.k) x.fav++; byRound.set(f.r.start, x); }
const rates = [...byRound.values()].map((x) => x.fav / x.n);
const m = rates.reduce((a, b) => a + b, 0) / rates.length;
let c = 0, v = 0; for (let i = 1; i < rates.length; i++) c += (rates[i] - m) * (rates[i - 1] - m); rates.forEach((x) => (v += (x - m) ** 2));
console.log(`\n== Phases == ${rates.length} rounds, favoris gagnants/round moyen ${(m * 10).toFixed(2)}/10`);
console.log(`Autocorrelation lag-1 (rounds consecutifs): ${(c / v).toFixed(3)}  (bruit attendu: +-${(2 / Math.sqrt(rates.length)).toFixed(2)})`);
console.log("Si |autocorr| depasse le bruit => il y a des phases exploitables; sinon c'est du hasard.");

// 5) Scores les plus frequents
const sc: Record<string, number> = {}; all.forEach((r) => (sc[`${r.hg}-${r.ag}`] = (sc[`${r.hg}-${r.ag}`] ?? 0) + 1));
console.log("\nScores:", Object.entries(sc).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([s, n]) => `${s}:${n}`).join("  "));
