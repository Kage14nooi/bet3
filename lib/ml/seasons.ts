// Les effets "equipe" durent-ils ? Dans la saison, et d'une saison a l'autre.
//
// Idee : une equipe peut sur-performer pendant une saison (buts, resultats vs cotes)
// puis rentrer dans le rang a la suivante. On mesure :
//  - la FIABILITE DANS LA SAISON : l'effet de la 1re moitie predit-il celui de la 2e ?
//  - la PERSISTANCE ENTRE SAISONS : l'effet de la saison s predit-il celui de s+1 ?
// (correlation entre equipes). Proche de 0 = pur hasard, a ne pas exploiter ;
// nettement positif = trait durable. Puis on liste les equipes "chaudes" de la saison
// en cours : valables jusqu'a la fin de la saison, a re-mesurer a la suivante.
import type { PlayedMatch } from "./core";
import { buildStandings, type StandingRow } from "./standings";

export interface HotTeam {
  team: string;
  metric: string;
  value: number; // ecart moyen par match
  z: number;
  n: number;
}

export interface MetricReliability {
  metric: string;
  corr: number | null;
  n: number; // nb d'equipes (ou de paires)
}

export interface SeasonReport {
  seasons: { id: string; matches: number; rounds: number }[];
  withinSeason: MetricReliability[]; // 1re moitie vs 2e moitie
  acrossSeasons: MetricReliability[]; // saison s vs s+1
  noiseBound: number; // |corr| sous ce seuil = indiscernable du hasard
  activeSeason: string | null;
  hotTeams: HotTeam[];
  /** Equipes dont les matchs font le plus souvent 5 buts ou plus dans la saison en cours. */
  highScoring: { team: string; n: number; high: number; ratePct: number; leagueRatePct: number }[];
  /** Classement de la saison en cours (3 pts victoire, 1 nul), avec forme et evolution. */
  standings: StandingRow[];
  interpretation: string;
}

const METRICS = [
  { key: "results", label: "Résultats vs cotes" },
  { key: "scored", label: "Buts marqués" },
  { key: "conceded", label: "Buts encaissés" },
  { key: "high", label: "Matchs à 5 buts ou plus" },
] as const;
type MetricKey = (typeof METRICS)[number]["key"];

const mean = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const sd = (a: number[]) => {
  const m = mean(a);
  return Math.sqrt(mean(a.map((v) => (v - m) ** 2)));
};

function pearson(x: number[], y: number[]): number | null {
  if (x.length < 8) return null;
  const mx = mean(x), my = mean(y);
  let c = 0, vx = 0, vy = 0;
  for (let i = 0; i < x.length; i++) {
    c += (x[i] - mx) * (y[i] - my);
    vx += (x[i] - mx) ** 2;
    vy += (y[i] - my) ** 2;
  }
  return vx > 0 && vy > 0 ? c / Math.sqrt(vx * vy) : null;
}

interface Obs {
  round: number;
  results: number | null; // pts reels - pts attendus (cotes), null si pas de cotes
  scored: number;
  conceded: number;
  high: number; // 1 si le match a fait 5 buts ou plus au total
}

function observations(matches: PlayedMatch[]) {
  // saison -> equipe -> observations
  const bySeason = new Map<string, Map<string, Obs[]>>();
  const leagueMean = new Map<string, { scored: number[]; high: number[] }>();
  for (const m of matches) {
    const season = m.season ?? "s0";
    const teams = bySeason.get(season) ?? new Map<string, Obs[]>();
    bySeason.set(season, teams);
    let ph: number | null = null, pd = 0, pa: number | null = null;
    if (m.odds) {
      const q = m.odds.map((o) => 1 / o);
      const s = q[0] + q[1] + q[2];
      ph = q[0] / s; pd = q[1] / s; pa = q[2] / s;
    }
    const res = m.hg > m.ag ? 0 : m.hg === m.ag ? 1 : 2;
    const ptsHome = res === 0 ? 3 : res === 1 ? 1 : 0;
    const ptsAway = res === 2 ? 3 : res === 1 ? 1 : 0;
    (teams.get(m.home) ?? teams.set(m.home, []).get(m.home)!).push({
      round: m.round,
      results: ph === null ? null : ptsHome - (3 * ph + pd),
      scored: m.hg,
      conceded: m.ag,
      high: m.hg + m.ag >= 5 ? 1 : 0,
    });
    (teams.get(m.away) ?? teams.set(m.away, []).get(m.away)!).push({
      round: m.round,
      results: pa === null ? null : ptsAway - (3 * pa + pd),
      scored: m.ag,
      conceded: m.hg,
      high: m.hg + m.ag >= 5 ? 1 : 0,
    });
    const lm = leagueMean.get(season) ?? { scored: [], high: [] };
    lm.scored.push(m.hg, m.ag);
    lm.high.push(m.hg + m.ag >= 5 ? 1 : 0);
    leagueMean.set(season, lm);
  }
  return { bySeason, leagueMean };
}

function metricValues(obs: Obs[], key: MetricKey): number[] {
  return obs.map((o) => o[key]).filter((v): v is number => v !== null);
}

export function analyzeSeasons(matches: PlayedMatch[]): SeasonReport | null {
  if (matches.length < 100) return null;
  const { bySeason, leagueMean } = observations(matches);
  // Moyenne de la ligue pour une mesure (les ecarts d equipe sont calcules par rapport a elle).
  const lgOf = (season: string, key: MetricKey): number => {
    const lm = leagueMean.get(season)!;
    return key === "results" ? 0 : key === "high" ? mean(lm.high) : mean(lm.scored);
  };

  const ordered = [...bySeason.keys()].sort((a, b) => {
    const ta = Math.min(...matches.filter((m) => (m.season ?? "s0") === a).map((m) => m.t));
    const tb = Math.min(...matches.filter((m) => (m.season ?? "s0") === b).map((m) => m.t));
    return ta - tb;
  });

  const seasons = ordered.map((id) => {
    const ms = matches.filter((m) => (m.season ?? "s0") === id);
    return { id, matches: ms.length, rounds: new Set(ms.map((m) => m.round)).size };
  });

  // --- Fiabilite dans la saison : 1re moitie vs 2e moitie ---
  const withinSeason: MetricReliability[] = METRICS.map(({ key, label }) => {
    const xs: number[] = [], ys: number[] = [];
    for (const s of seasons.filter((s) => s.rounds >= 20)) {
      const teams = bySeason.get(s.id)!;
      const rounds = [...new Set([...teams.values()].flatMap((o) => o.map((x) => x.round)))].sort((a, b) => a - b);
      const mid = rounds[Math.floor(rounds.length / 2)];
      for (const obs of teams.values()) {
        const first = metricValues(obs.filter((o) => o.round <= mid), key);
        const second = metricValues(obs.filter((o) => o.round > mid), key);
        if (first.length < 6 || second.length < 6) continue;
        const adj = lgOf(s.id, key);
        xs.push(mean(first) - adj);
        ys.push(mean(second) - adj);
      }
    }
    return { metric: label, corr: pearson(xs, ys), n: xs.length };
  });

  // --- Persistance entre saisons : s vs s+1 ---
  const acrossSeasons: MetricReliability[] = METRICS.map(({ key, label }) => {
    const xs: number[] = [], ys: number[] = [];
    for (let i = 0; i + 1 < seasons.length; i++) {
      const a = seasons[i], b = seasons[i + 1];
      if (a.rounds < 15 || b.rounds < 15) continue;
      const ta = bySeason.get(a.id)!, tb = bySeason.get(b.id)!;
      for (const [team, obsA] of ta) {
        const obsB = tb.get(team);
        if (!obsB) continue;
        const va = metricValues(obsA, key), vb = metricValues(obsB, key);
        if (va.length < 10 || vb.length < 10) continue;
        xs.push(mean(va) - lgOf(a.id, key));
        ys.push(mean(vb) - lgOf(b.id, key));
      }
    }
    return { metric: label, corr: pearson(xs, ys), n: xs.length };
  });

  // --- Equipes "chaudes" de la saison en cours ---
  const active = ordered.at(-1) ?? null;
  const hotTeams: HotTeam[] = [];
  if (active) {
    for (const [team, obs] of bySeason.get(active)!) {
      for (const { key, label } of METRICS) {
        const v = metricValues(obs, key);
        if (v.length < 12) continue;
        const dev = mean(v) - lgOf(active, key);
        const s = sd(v);
        if (s <= 0) continue;
        const z = dev / (s / Math.sqrt(v.length));
        if (Math.abs(z) >= 2) hotTeams.push({ team, metric: label, value: dev, z, n: v.length });
      }
    }
    hotTeams.sort((a, b) => Math.abs(b.z) - Math.abs(a.z));
  }

  const highScoring: SeasonReport["highScoring"] = [];
  if (active) {
    const leagueRate = 100 * lgOf(active, "high");
    for (const [team, obs] of bySeason.get(active)!) {
      const n = obs.length;
      if (n < 10) continue;
      const high = obs.filter((o) => o.high === 1).length;
      highScoring.push({ team, n, high, ratePct: (100 * high) / n, leagueRatePct: leagueRate });
    }
    highScoring.sort((a, b) => b.ratePct - a.ratePct);
  }

  const nTeams = Math.max(...withinSeason.map((w) => w.n), ...acrossSeasons.map((a) => a.n), 10);
  const noiseBound = 2 / Math.sqrt(nTeams);

  const avg = (xs: MetricReliability[]) => {
    const v = xs.map((x) => x.corr).filter((c): c is number => c !== null);
    return v.length ? mean(v) : null;
  };
  const w = avg(withinSeason);
  const a = avg(acrossSeasons);
  const parts: string[] = [];
  if (w === null) parts.push("Pas assez de matchs dans une saison pour savoir si les effets d'équipe y durent.");
  else if (w > noiseBound)
    parts.push(`Dans une saison, les effets d'équipe se maintiennent (corrélation ${w.toFixed(2)} > bruit ${noiseBound.toFixed(2)}) : repérables et exploitables jusqu'à la fin de la saison.`);
  else
    parts.push(`Dans une saison, les effets d'équipe ne se maintiennent pas encore de façon mesurable (corrélation ${w.toFixed(2)}, bruit ±${noiseBound.toFixed(2)}).`);
  if (a === null) parts.push("Il faut au moins deux saisons avancées pour savoir si un effet passe d'une saison à l'autre.");
  else if (a > noiseBound)
    parts.push(`D'une saison à l'autre, une partie des effets persiste (${a.toFixed(2)}).`);
  else
    parts.push(`D'une saison à l'autre, les effets ne persistent pas (${a.toFixed(2)}) : à re-détecter à chaque nouvelle saison.`);

  return {
    seasons,
    withinSeason,
    acrossSeasons,
    noiseBound,
    activeSeason: active,
    hotTeams: hotTeams.slice(0, 8),
    highScoring: highScoring.slice(0, 5),
    standings: active ? buildStandings(matches, active) : [],
    interpretation: parts.join(" "),
  };
}
