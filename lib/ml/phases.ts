// Phase du jeu : le jeu est-il "stable" (les favoris gagnent comme prevu), "instable" (les favoris
// perdent ou font match nul contre les plus faibles plus souvent que leurs cotes ne l'annoncent) ?
// Les buts sont-ils en "explosion" ou en "restriction" ? Mesure sur les 5 derniers rounds de la
// saison en cours, par rapport a ce qui etait attendu. Indicateur descriptif : l'etude verifie a part
// (famille "Phases" du detecteur) si cette phase annonce quelque chose pour les rounds suivants.
import type { PlayedMatch } from "./core";

export interface PhaseHistoryPoint {
  round: number;
  avgGoals: number;
  failRatePct: number; // part de favoris (>= 50 %) qui n'ont pas gagne
  expectedFailPct: number; // part attendue d'apres les cotes
}

export interface RecentUpset {
  round: number;
  home: string;
  away: string;
  favourite: string;
  favouriteProbPct: number;
  outcome: "défaite" | "nul";
  score: string;
}

export interface PhaseReport {
  season: string | null;
  roundsUsed: number;
  instability: {
    label: "instable" | "normale" | "favoris solides";
    z: number | null;
    failures: number;
    expected: number;
    matches: number;
  };
  goals: {
    label: "explosion" | "restriction" | "normale";
    last5: number;
    seasonAvg: number;
    z: number | null;
  };
  history: PhaseHistoryPoint[];
  recentUpsets: RecentUpset[];
}

const mean = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

export function analyzePhase(matches: PlayedMatch[]): PhaseReport | null {
  if (!matches.length) return null;
  const sorted = [...matches].sort((a, b) => a.t - b.t);
  const season = sorted.at(-1)!.season ?? "s0";
  const ms = sorted.filter((m) => (m.season ?? "s0") === season);

  // Rounds de la saison (par heure de depart)
  const byRound = new Map<number, PlayedMatch[]>();
  for (const m of ms) byRound.set(m.t, [...(byRound.get(m.t) ?? []), m]);
  const rounds = [...byRound.entries()].sort((a, b) => a[0] - b[0]).map(([, g]) => g);
  if (rounds.length < 3) return null;

  const stat = (g: PlayedMatch[]) => {
    let failures = 0, expected = 0, variance = 0, n = 0;
    const upsets: RecentUpset[] = [];
    for (const m of g) {
      if (!m.odds) continue;
      const q = m.odds.map((o) => 1 / o);
      const s = q[0] + q[1] + q[2];
      const p = q.map((v) => v / s);
      const fav = p.indexOf(Math.max(...p));
      if (fav === 1) continue; // favori = nul : on l'ignore
      const pFav = p[fav];
      const res = m.hg > m.ag ? 0 : m.hg === m.ag ? 1 : 2;
      const fail = res !== fav;
      n++;
      expected += 1 - pFav;
      variance += pFav * (1 - pFav);
      if (fail) {
        failures++;
        if (pFav >= 0.6)
          upsets.push({
            round: m.round,
            home: m.home,
            away: m.away,
            favourite: fav === 0 ? m.home : m.away,
            favouriteProbPct: Math.round(pFav * 100),
            outcome: res === 1 ? "nul" : "défaite",
            score: `${m.hg}-${m.ag}`,
          });
      }
    }
    return { failures, expected, variance, n, upsets };
  };

  const last5 = rounds.slice(-5);
  const agg = last5.map(stat);
  const failures = agg.reduce((a, s) => a + s.failures, 0);
  const expected = agg.reduce((a, s) => a + s.expected, 0);
  const variance = agg.reduce((a, s) => a + s.variance, 0);
  const n = agg.reduce((a, s) => a + s.n, 0);
  const zInst = n >= 10 && variance > 0 ? (failures - expected) / Math.sqrt(variance) : null;

  const totals = ms.map((m) => m.hg + m.ag);
  const seasonAvg = mean(totals);
  const sd = Math.sqrt(mean(totals.map((t) => (t - seasonAvg) ** 2)));
  const last5Goals = mean(last5.flat().map((m) => m.hg + m.ag));
  const nLast = last5.flat().length;
  const zGoals = nLast >= 10 && sd > 0 ? (last5Goals - seasonAvg) / (sd / Math.sqrt(nLast)) : null;

  const history: PhaseHistoryPoint[] = rounds.slice(-12).map((g) => {
    const s = stat(g);
    return {
      round: g[0].round,
      avgGoals: mean(g.map((m) => m.hg + m.ag)),
      failRatePct: s.n ? (100 * s.failures) / s.n : 0,
      expectedFailPct: s.n ? (100 * s.expected) / s.n : 0,
    };
  });

  const recentUpsets = rounds
    .slice(-8)
    .flatMap((g) => stat(g).upsets)
    .slice(-6)
    .reverse();

  return {
    season,
    roundsUsed: last5.length,
    instability: {
      label: zInst === null ? "normale" : zInst >= 1.5 ? "instable" : zInst <= -1.5 ? "favoris solides" : "normale",
      z: zInst,
      failures,
      expected,
      matches: n,
    },
    goals: {
      label: zGoals === null ? "normale" : zGoals >= 1.5 ? "explosion" : zGoals <= -1.5 ? "restriction" : "normale",
      last5: last5Goals,
      seasonAvg,
      z: zGoals,
    },
    history,
    recentUpsets,
  };
}
