// Suivi "reel" hors echantillon : pour chaque round deja joue, on reconstitue ce que
// "Predire" (90 % cotes d'ouverture + 10 % Elo/Poisson) aurait annonce AVANT le match,
// en n'utilisant que les matchs precedents, puis on le compare au vrai score.
// Les cotes d'ouverture sont archivees avant chaque match : aucune information du futur.
// Se met a jour tout seul a chaque entrainement (toutes les 2 h).
import { buildStats, simulateFixture } from "../engine";
import type { PlayedMatch } from "./core";

type Sel = "home" | "draw" | "away";
const KEYS: Sel[] = ["home", "draw", "away"];
const MARKET_WEIGHT = 0.9; // meme melange que le bouton "Predire" (lib/predict1X2.ts)
const MIN_TRAIN = 200;

export interface TrackPick {
  home: string;
  away: string;
  pick: Sel;
  prob: number;
  odds: number;
  win: boolean;
}

export interface TrackReport {
  rounds: number;
  matches: number;
  predire: { hit: number; n: number };
  market: { hit: number; n: number };
  /** Pick sur : probabilite >= 60 % et avis concordants (cotes + Elo/Poisson). */
  sure60: { n: number; hit: number; roiPct: number | null };
  sure65: { n: number; hit: number; roiPct: number | null };
  /** Le pick le plus probable de chaque round (parmi les picks sur >= 60 %). */
  topPick: { rounds: number; hit: number; roiPct: number | null; avgOdds: number | null };
  bySeason: { season: string; matches: number; predireHit: number; sureN: number; sureHit: number }[];
  recent: { season: string; round: number; picks: TrackPick[] }[];
}

export function buildTrack(matches: PlayedMatch[]): TrackReport | null {
  const sorted = [...matches].sort((a, b) => a.t - b.t || a.home.localeCompare(b.home));
  if (sorted.length < MIN_TRAIN + 50) return null;

  const history: { day: number; home: string; away: string; home_goals: number; away_goals: number }[] = [];
  const seasons = new Map<string, { matches: number; predireHit: number; sureN: number; sureHit: number }>();
  const recent: TrackReport["recent"] = [];
  const topPicks: TrackPick[] = [];
  let rounds = 0, nMatches = 0, hitP = 0, hitM = 0;
  const s60 = { n: 0, hit: 0, roi: 0 }, s65 = { n: 0, hit: 0, roi: 0 };

  let i = 0;
  while (i < sorted.length) {
    const t = sorted[i].t;
    const group: PlayedMatch[] = [];
    while (i < sorted.length && sorted[i].t === t) group.push(sorted[i++]);

    if (history.length >= MIN_TRAIN) {
      const stats = buildStats(history);
      const surePicks: TrackPick[] = [];
      let counted = false;
      for (const m of group) {
        if (!m.odds) continue;
        let r;
        try {
          r = simulateFixture({ home: m.home, away: m.away }, stats);
        } catch {
          continue;
        }
        const q = m.odds.map((o) => 1 / o);
        const s = q[0] + q[1] + q[2];
        const pm = q.map((v) => v / s);
        const eng = [r.home_win_prob / 100, r.draw_prob / 100, r.away_win_prob / 100];
        const p = pm.map((v, k) => MARKET_WEIGHT * v + (1 - MARKET_WEIGHT) * eng[k]);
        const pick = p.indexOf(Math.max(...p));
        const mkt = pm.indexOf(Math.max(...pm));
        const act = m.hg > m.ag ? 0 : m.hg === m.ag ? 1 : 2;
        const win = pick === act;
        const odds = m.odds[pick];
        const season = m.season ?? "s0";
        const sv = seasons.get(season) ?? { matches: 0, predireHit: 0, sureN: 0, sureHit: 0 };

        nMatches++;
        sv.matches++;
        counted = true;
        if (win) { hitP++; sv.predireHit++; }
        if (mkt === act) hitM++;

        const agree = pick === mkt;
        const prob = p[pick];
        if (agree && prob >= 0.6) {
          s60.n++; sv.sureN++;
          if (win) { s60.hit++; sv.sureHit++; s60.roi += odds - 1; } else s60.roi -= 1;
          surePicks.push({ home: m.home, away: m.away, pick: KEYS[pick], prob, odds, win });
          if (prob >= 0.65) {
            s65.n++;
            if (win) { s65.hit++; s65.roi += odds - 1; } else s65.roi -= 1;
          }
        }
        seasons.set(season, sv);
      }
      if (counted) rounds++;
      if (surePicks.length) {
        surePicks.sort((a, b) => b.prob - a.prob);
        topPicks.push(surePicks[0]);
        recent.push({ season: group[0].season ?? "s0", round: group[0].round, picks: surePicks });
        if (recent.length > 8) recent.shift();
      }
    }
    for (const m of group) history.push({ day: m.t, home: m.home, away: m.away, home_goals: m.hg, away_goals: m.ag });
  }
  if (!nMatches) return null;

  const roi = (x: { n: number; roi: number }) => (x.n ? (100 * x.roi) / x.n : null);
  const topRoi = topPicks.reduce((a, p) => a + (p.win ? p.odds - 1 : -1), 0);
  return {
    rounds,
    matches: nMatches,
    predire: { hit: hitP, n: nMatches },
    market: { hit: hitM, n: nMatches },
    sure60: { n: s60.n, hit: s60.hit, roiPct: roi(s60) },
    sure65: { n: s65.n, hit: s65.hit, roiPct: roi(s65) },
    topPick: {
      rounds: topPicks.length,
      hit: topPicks.filter((p) => p.win).length,
      roiPct: topPicks.length ? (100 * topRoi) / topPicks.length : null,
      avgOdds: topPicks.length ? topPicks.reduce((a, p) => a + p.odds, 0) / topPicks.length : null,
    },
    bySeason: [...seasons.entries()].map(([season, v]) => ({ season, ...v })),
    recent: recent.reverse(),
  };
}
