// Backtest walk-forward sur les vrais resultats VFL (API Bet261/Sporty).
// Usage: npx tsx scripts/backtest.ts
import { buildStats, simulateFixture } from "../lib/engine";

const BASE = "https://hg-event-api-prod.sporty-tech.net/api/instantleagues/8035";
const H = { Referer: "https://bet261.mg/", Origin: "https://bet261.mg", "User-Agent": "Mozilla/5.0" };

async function load() {
  const rounds: any[] = [];
  for (let skip = 0; skip < 960; skip += 80) {
    const r = await fetch(`${BASE}/results?skip=${skip}&take=80`, { headers: H });
    const j: any = await r.json();
    if (!j.rounds?.length) break;
    rounds.push(...j.rounds);
    if (!j.hasMore) break;
  }
  return rounds
    .flatMap((r) =>
      r.matches.map((m: any) => {
        const [a, b] = m.score.split(":").map(Number);
        return { day: r.roundNumber, home: m.homeTeam.name, away: m.awayTeam.name, home_goals: a, away_goals: b };
      }),
    )
    .sort((x, y) => x.day - y.day);
}

const pct = (n: number, d: number) => (d ? `${((100 * n) / d).toFixed(1)}% (${n}/${d})` : "--");

async function main() {
  const matches = await load();
  const days = [...new Set(matches.map((m) => m.day))];
  console.log(`${matches.length} matchs reels, rounds ${days[0]}..${days.at(-1)}`);

  let n = 0, ok1x2 = 0, okScore = 0, okTotal = 0, okO45 = 0;
  let o45Pred = 0, o45PredOk = 0, o45Actual = 0, majority = 0;
  const rows: any[] = [];
  for (const day of days) {
    const train = matches.filter((m) => m.day < day);
    if (train.length < 30) continue;
    const stats = buildStats(train);
    for (const m of matches.filter((x) => x.day === day)) {
      let p;
      try { p = simulateFixture(m, stats); } catch { continue; }
      const act = m.home_goals > m.away_goals ? "home" : m.home_goals < m.away_goals ? "away" : "draw";
      const tot = m.home_goals + m.away_goals;
      const pO45 = p.total_goals_probs.slice(5).reduce((a: number, b: number) => a + b, 0);
      n++;
      if (p.predicted_winner === act) ok1x2++;
      if (p.exact_score_prediction === `${m.home_goals}-${m.away_goals}`) okScore++;
      if (p.predicted_total_goals === tot) okTotal++;
      const predO45 = pO45 >= 0.5;
      if (predO45 === tot >= 5) okO45++;
      if (tot >= 5) o45Actual++;
      if (predO45) { o45Pred++; if (tot >= 5) o45PredOk++; }
      rows.push({ pO45, over: tot >= 5 });
    }
  }
  console.log(`1X2 correct        : ${pct(ok1x2, n)}`);
  console.log(`Score exact        : ${pct(okScore, n)}`);
  console.log(`Total buts exact   : ${pct(okTotal, n)}`);
  console.log(`>=5 buts reels     : ${pct(o45Actual, n)}`);
  console.log(`Over4.5 (seuil .5) : juste ${pct(okO45, n)} | predit ${o45Pred} fois, bon ${pct(o45PredOk, o45Pred)}`);
  console.log(`Toujours "<=4"     : ${pct(n - o45Actual, n)}`);
  for (const t of [0.15, 0.2, 0.25, 0.3, 0.35]) {
    const s = rows.filter((r) => r.pO45 >= t);
    console.log(`  pO45>=${t}: ${s.length} matchs, vraiment >=5 : ${pct(s.filter((r) => r.over).length, s.length)}`);
  }
}
main();
