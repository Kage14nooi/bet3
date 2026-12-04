// Comparaison de variantes de modele, walk-forward, sur les vrais resultats VFL.
// Usage: npx tsx scripts/experiment.ts
const BASE = "https://hg-event-api-prod.sporty-tech.net/api/instantleagues/8035";
const H = { Referer: "https://bet261.mg/", Origin: "https://bet261.mg", "User-Agent": "Mozilla/5.0" };
type M = { day: number; home: string; away: string; hg: number; ag: number };

async function load(): Promise<M[]> {
  const out: M[] = [];
  for (let skip = 0; skip < 960; skip += 80) {
    const j: any = await (await fetch(`${BASE}/results?skip=${skip}&take=80`, { headers: H })).json();
    if (!j.rounds?.length) break;
    for (const r of j.rounds) for (const m of r.matches) {
      const [a, b] = m.score.split(":").map(Number);
      out.push({ day: r.roundNumber, home: m.homeTeam.name, away: m.awayTeam.name, hg: a, ag: b });
    }
    if (!j.hasMore) break;
  }
  return out.sort((x, y) => x.day - y.day);
}

const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
const pois = (l: number, k: number) => (l ** k * Math.exp(-l)) / fact(k);

type P = { shrink: number; homeAdv: number; eloK: number; eloW: number; rho: number; drawBoost: number };

function predict(train: M[], m: M, p: P) {
  const teams: Record<string, { gf: number; ga: number; n: number; elo: number }> = {};
  const T = (n: string) => (teams[n] ??= { gf: 0, ga: 0, n: 0, elo: 1500 });
  let tg = 0;
  for (const x of train) {
    const h = T(x.home), a = T(x.away);
    h.gf += x.hg; h.ga += x.ag; h.n++; a.gf += x.ag; a.ga += x.hg; a.n++;
    tg += x.hg + x.ag;
    const e = 1 / (1 + 10 ** ((a.elo - h.elo - 50) / 400));
    const s = x.hg > x.ag ? 1 : x.hg < x.ag ? 0 : 0.5;
    h.elo += p.eloK * (s - e); a.elo -= p.eloK * (s - e);
  }
  const avg = tg / (train.length * 2);
  const h = T(m.home), a = T(m.away);
  // taux d'attaque/defense regularises vers 1 (shrink = poids du prior, en nb de matchs)
  const att = (t: typeof h) => (t.gf + p.shrink * avg) / (t.n + p.shrink) / avg;
  const def = (t: typeof h) => (t.ga + p.shrink * avg) / (t.n + p.shrink) / avg;
  const ef = 1 + (p.eloW * (h.elo + p.homeAdv - a.elo)) / 800;
  const lh = Math.max(0.3, att(h) * def(a) * avg * ef * 1.05);
  const la = Math.max(0.3, att(a) * def(h) * avg * (2 - ef) * 0.95);
  let hw = 0, d = 0, aw = 0;
  const tot = Array(7).fill(0);
  for (let i = 0; i <= 6; i++) for (let j = 0; i + j <= 6; j++) {
    let q = pois(lh, i) * pois(la, j);
    if (i === 0 && j === 0) q *= 1 - lh * la * p.rho;
    else if (i === 0 && j === 1) q *= 1 + lh * p.rho;
    else if (i === 1 && j === 0) q *= 1 + la * p.rho;
    else if (i === 1 && j === 1) q *= 1 - p.rho;
    if (i > j) hw += q; else if (i === j) d += q * p.drawBoost; else aw += q;
    tot[i + j] += q;
  }
  const s = hw + d + aw;
  return { probs: [hw / s, d / s, aw / s], tot: tot.map((x) => x / s) };
}

function evaluate(ms: M[], p: P) {
  const days = [...new Set(ms.map((m) => m.day))];
  let n = 0, ok = 0, ll = 0, okTot = 0, hc = 0, hcOk = 0;
  for (const day of days) {
    const train = ms.filter((m) => m.day < day);
    if (train.length < 30) continue;
    for (const m of ms.filter((x) => x.day === day)) {
      const r = predict(train, m, p);
      const act = m.hg > m.ag ? 0 : m.hg === m.ag ? 1 : 2;
      const pick = r.probs.indexOf(Math.max(...r.probs));
      n++; if (pick === act) ok++;
      ll -= Math.log(Math.max(1e-6, r.probs[act]));
      if (r.tot.indexOf(Math.max(...r.tot)) === m.hg + m.ag) okTot++;
      if (Math.max(...r.probs) >= 0.55) { hc++; if (pick === act) hcOk++; }
    }
  }
  return { n, acc: ok / n, ll: ll / n, totAcc: okTot / n, hc, hcAcc: hc ? hcOk / hc : 0 };
}

async function main() {
  const ms = await load();
  console.log(`${ms.length} matchs`);
  const base: P = { shrink: 0, homeAdv: 50, eloK: 20, eloW: 1, rho: -0.1, drawBoost: 1 };
  const show = (name: string, p: P) => {
    const r = evaluate(ms, p);
    console.log(`${name.padEnd(34)} acc ${(r.acc * 100).toFixed(1)}%  logloss ${r.ll.toFixed(3)}  total ${(r.totAcc * 100).toFixed(1)}%  fort>=55%: ${r.hcAcc ? (r.hcAcc * 100).toFixed(0) + "% (" + r.hc + ")" : "--"}`);
  };
  show("base", base);
  for (const s of [2, 5, 10, 20]) show(`shrink ${s}`, { ...base, shrink: s });
  for (const k of [10, 30, 40]) show(`eloK ${k} shrink 5`, { ...base, shrink: 5, eloK: k });
  for (const w of [0, 0.5, 2, 3]) show(`eloW ${w} shrink 5`, { ...base, shrink: 5, eloW: w });
  for (const b of [1.15, 1.3]) show(`drawBoost ${b} shrink 5`, { ...base, shrink: 5, drawBoost: b });
  for (const r of [0, -0.05, -0.2]) show(`rho ${r} shrink 5`, { ...base, shrink: 5, rho: r });
  // frequence des classes
  const c = [0, 0, 0]; ms.forEach((m) => c[m.hg > m.ag ? 0 : m.hg === m.ag ? 1 : 2]++);
  console.log("classes 1/X/2:", c.join("/"));
}
main();
