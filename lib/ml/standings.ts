// Classement d'une saison (comme un championnat) reconstitue a partir des scores :
// 3 pts victoire, 1 nul, 0 defaite ; departage par difference de buts puis buts marques.
import type { PlayedMatch } from "./core";

export interface StandingRow {
  rank: number;
  team: string;
  played: number;
  w: number;
  d: number;
  l: number;
  gf: number;
  ga: number;
  pts: number;
  /** 5 derniers resultats, du plus ancien au plus recent (W/D/L). */
  form: string;
  /** Places gagnees (+) ou perdues (-) par rapport a 5 rounds plus tot. */
  rankChange: number | null;
}

export interface Acc {
  played: number;
  w: number;
  d: number;
  l: number;
  gf: number;
  ga: number;
  pts: number;
  form: string;
}

const empty = (): Acc => ({ played: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0, form: "" });

export function rankTeams(table: Map<string, Acc>): string[] {
  return [...table.entries()]
    .sort(
      (a, b) =>
        b[1].pts - a[1].pts ||
        b[1].gf - b[1].ga - (a[1].gf - a[1].ga) ||
        b[1].gf - a[1].gf ||
        a[0].localeCompare(b[0]),
    )
    .map(([team]) => team);
}

export function addResult(table: Map<string, Acc>, team: string, scored: number, conceded: number) {
  const a = table.get(team) ?? empty();
  a.played++;
  a.gf += scored;
  a.ga += conceded;
  if (scored > conceded) {
    a.w++;
    a.pts += 3;
    a.form += "W";
  } else if (scored === conceded) {
    a.d++;
    a.pts += 1;
    a.form += "D";
  } else {
    a.l++;
    a.form += "L";
  }
  a.form = a.form.slice(-5);
  table.set(team, a);
}

export function buildStandings(matches: PlayedMatch[], season: string): StandingRow[] {
  const ms = matches
    .filter((m) => (m.season ?? "s0") === season)
    .sort((a, b) => a.round - b.round || a.t - b.t);
  if (!ms.length) return [];

  const rounds = [...new Set(ms.map((m) => m.round))].sort((a, b) => a - b);
  const earlier = rounds.length > 5 ? rounds[rounds.length - 6] : null; // etat 5 rounds avant le dernier

  const table = new Map<string, Acc>();
  let earlierRank: Map<string, number> | null = null;
  for (const round of rounds) {
    for (const m of ms.filter((x) => x.round === round)) {
      addResult(table, m.home, m.hg, m.ag);
      addResult(table, m.away, m.ag, m.hg);
    }
    if (round === earlier) {
      earlierRank = new Map(rankTeams(table).map((team, i) => [team, i + 1]));
    }
  }

  return rankTeams(table).map((team, i) => {
    const a = table.get(team)!;
    return {
      rank: i + 1,
      team,
      played: a.played,
      w: a.w,
      d: a.d,
      l: a.l,
      gf: a.gf,
      ga: a.ga,
      pts: a.pts,
      form: a.form,
      rankChange: earlierRank?.has(team) ? earlierRank.get(team)! - (i + 1) : null,
    };
  });
}
