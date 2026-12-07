// lib/sportyApi.ts
import type { Fixture, UpcomingFixture } from "@/types";

// ─── Types API réels ──────────────────────────────────────────────────────────
export interface SportyTeam {
  name: string;
  points: number;
  position: number;
  won: number;
  lost: number;
  draw: number;
}

export interface SportyGoal {
  minute: number;
  homeScore: number;
  awayScore: number;
  team: "Home" | "Away";
}

export interface SportyMatch {
  id: number;
  entryPointId: number;
  name: string;
  round?: string;
  expectedStart: string;
  homeTeam: SportyTeam;
  awayTeam: SportyTeam;
  goals?: SportyGoal[];
  score?: string; // ex: "1:2"
  halfTimeScore?: string; // ex: "1:2"
  eventBetTypes?: SportyEventBetType[];
}

export interface SportyEventBetType {
  name: string;
  eventBetTypeItems: {
    shortName: string;
    odds: number;
    active: boolean;
    bettingAllowed: boolean;
  }[];
}

export interface SportyRound {
  id: number;
  eventCategoryId: number;
  roundNumber: number;
  expectedStart: string;
  expectedEnd: string;
  matches: SportyMatch[];
}

export interface SportyResultsResponse {
  hasMore: boolean;
  rounds: SportyRound[];
}

interface SportyMatchesResponse {
  rounds: Pick<
    SportyRound,
    "eventCategoryId" | "roundNumber" | "expectedStart" | "matches"
  >[];
}

// ─── Types parsés ─────────────────────────────────────────────────────────────
export interface ParsedMatchResult {
  matchId: number;
  matchName: string;
  homeName: string;
  awayName: string;
  homeScore: number;
  awayScore: number;
  halfTimeHome: number;
  halfTimeAway: number;
  totalGoals: number;
  hadBTTS: boolean;
  over25: boolean;
  over35: boolean;
  over45: boolean;
  goalsTimeline: {
    minute: number;
    homeScore: number;
    awayScore: number;
    team: string;
  }[];
}

export interface RoundHistory {
  roundId: number;
  roundNumber: number;
  expectedStart: string;
  matches: ParsedMatchResult[];
  summary: {
    avgGoals: number;
    bttsRate: number;
    over25Rate: number;
    over35Rate: number;
    over45Rate: number;
    homeWinRate: number;
    awayWinRate: number;
    drawRate: number;
    totalMatches: number;
  };
}

export interface SeasonHistory {
  eventCategoryId: string;
  parentEventCategoryId: string;
  totalRounds: number;
  completedRounds: number;
  rounds: RoundHistory[];
  seasonSummary: {
    avgGoalsPerRound: number;
    avgGoalsPerMatch: number;
    bttsRate: number;
    over25Rate: number;
    over35Rate: number;
    over45Rate: number;
    homeWinRate: number;
    awayWinRate: number;
    drawRate: number;
    explosionRounds: number;
    restrictionRounds: number;
  };
}

const SPORTY_BASE_URL =
  "https://hg-event-api-prod.sporty-tech.net/api/instantleagues";

const SPORTY_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
  Accept: "application/json",
  Referer: "https://bet261.mg/",
  Origin: "https://bet261.mg",
};

const PAGE_SIZE = 80;
const MAX_PAGES = 12;

// ─── Fetch une page ───────────────────────────────────────────────────────────
async function fetchResultsPage(
  parentEventCategoryId: string,
  skip: number,
  take: number,
): Promise<SportyResultsResponse | null> {
  const url = `${SPORTY_BASE_URL}/${parentEventCategoryId}/results?skip=${skip}&take=${take}`;

  try {
    const res = await fetch(url, {
      headers: SPORTY_HEADERS,
      cache: "no-store",
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

// ─── Fetch tous les rounds (pagination hasMore) ───────────────────────────────
export async function fetchAllRounds(
  parentEventCategoryId = "8035",
): Promise<SportyRound[]> {
  const allRounds: SportyRound[] = [];

  for (let page = 0; page < MAX_PAGES; page++) {
    const skip = page * PAGE_SIZE;
    const resp = await fetchResultsPage(parentEventCategoryId, skip, PAGE_SIZE);

    if (!resp?.rounds?.length) break;

    allRounds.push(...resp.rounds);

    if (!resp.hasMore) break;
  }

  return allRounds;
}

export async function fetchUpcomingFixtures(
  parentEventCategoryId = "8035",
): Promise<UpcomingFixture[]> {
  const url = `${SPORTY_BASE_URL}/${parentEventCategoryId}/matches`;
  const res = await fetch(url, {
    headers: SPORTY_HEADERS,
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Impossible de charger les prochains matchs (HTTP ${res.status}).`);
  }

  const data = (await res.json()) as SportyMatchesResponse;

  return (data.rounds ?? []).flatMap((round) =>
    (round.matches ?? []).map((match) => {
      const market = match.eventBetTypes?.find(
        (betType) => betType.name.trim().toUpperCase() === "1X2",
      );
      const getOdds = (selection: string) => {
        const item = market?.eventBetTypeItems.find(
          (betTypeItem) =>
            betTypeItem.shortName.toUpperCase() === selection &&
            betTypeItem.active &&
            betTypeItem.bettingAllowed,
        );
        return item?.odds ?? null;
      };

      return {
        matchId: match.id,
        seasonId: String(round.eventCategoryId ?? parentEventCategoryId),
        round: round.roundNumber,
        scheduledAt: round.expectedStart,
        home: match.homeTeam.name,
        away: match.awayTeam.name,
        odds: {
          home: getOdds("1"),
          draw: getOdds("X"),
          away: getOdds("2"),
        },
      };
    }),
  );
}

// ─── Parse le score "1:2" → { home, away } ───────────────────────────────────
function parseScore(score: string): { home: number; away: number } {
  const parts = score?.split(":").map(Number);
  if (parts?.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
    return { home: parts[0], away: parts[1] };
  }
  return { home: 0, away: 0 };
}

// ─── Parse un match ───────────────────────────────────────────────────────────
export function parseMatch(match: SportyMatch): ParsedMatchResult {
  // Priorité : score final > dernier goal > 0
  const finalScore = match.score
    ? parseScore(match.score)
    : match.goals?.length
      ? {
          home: match.goals[match.goals.length - 1].homeScore,
          away: match.goals[match.goals.length - 1].awayScore,
        }
      : { home: 0, away: 0 };

  const htScore = match.halfTimeScore
    ? parseScore(match.halfTimeScore)
    : { home: 0, away: 0 };

  const homeScore = finalScore.home;
  const awayScore = finalScore.away;
  const totalGoals = homeScore + awayScore;

  return {
    matchId: match.id,
    matchName: match.name,
    homeName: match.homeTeam?.name ?? "Home",
    awayName: match.awayTeam?.name ?? "Away",
    homeScore,
    awayScore,
    halfTimeHome: htScore.home,
    halfTimeAway: htScore.away,
    totalGoals,
    hadBTTS: homeScore >= 1 && awayScore >= 1,
    over25: totalGoals > 2,
    over35: totalGoals > 3,
    over45: totalGoals > 4,
    goalsTimeline: (match.goals ?? []).map((g) => ({
      minute: g.minute,
      homeScore: g.homeScore,
      awayScore: g.awayScore,
      team: g.team,
    })),
  };
}

// ─── Parse un round ───────────────────────────────────────────────────────────
function parseRound(round: SportyRound): RoundHistory {
  const matches = (round.matches ?? []).map(parseMatch);
  const total = matches.length || 1;
  const r = (n: number) => Math.round((n / total) * 100) / 100;

  const homeWins = matches.filter((m) => m.homeScore > m.awayScore).length;
  const awayWins = matches.filter((m) => m.awayScore > m.homeScore).length;
  const draws = matches.filter((m) => m.homeScore === m.awayScore).length;
  const btts = matches.filter((m) => m.hadBTTS).length;
  const over25 = matches.filter((m) => m.over25).length;
  const over35 = matches.filter((m) => m.over35).length;
  const over45 = matches.filter((m) => m.over45).length;
  const totalGoals = matches.reduce((s, m) => s + m.totalGoals, 0);

  return {
    roundId: round.id,
    roundNumber: round.roundNumber,
    expectedStart: round.expectedStart,
    matches,
    summary: {
      avgGoals: Math.round((totalGoals / total) * 100) / 100,
      bttsRate: r(btts),
      over25Rate: r(over25),
      over35Rate: r(over35),
      over45Rate: r(over45),
      homeWinRate: r(homeWins),
      awayWinRate: r(awayWins),
      drawRate: r(draws),
      totalMatches: total,
    },
  };
}

// ─── FETCH TOUTE LA SAISON ────────────────────────────────────────────────────
export async function fetchFullSeason(
  eventCategoryId: string,
  parentEventCategoryId = "8035",
): Promise<SeasonHistory> {
  console.log(
    `🏆 Fetch saison — parentEventCategoryId: ${parentEventCategoryId}`,
  );

  const rawRounds = await fetchAllRounds(parentEventCategoryId);
  console.log(`📦 ${rawRounds.length} rounds bruts récupérés`);

  // Tri par roundNumber croissant
  const sortedRounds = [...rawRounds].sort(
    (a, b) => a.roundNumber - b.roundNumber,
  );
  const completedRounds = sortedRounds.map(parseRound);

  // ─── LOG COMPLET CONSOLE ──────────────────────────────────────────────────
  console.log(`\n${"═".repeat(75)}`);
  console.log("  RÉSULTATS COMPLETS — TOUS LES ROUNDS");
  console.log(`${"═".repeat(75)}`);

  completedRounds.forEach((round) => {
    console.log(
      `\n  ┌─ ROUND ${String(round.roundNumber).padStart(2)} ` +
        `│ ${round.matches.length} matchs ` +
        `│ avg ${round.summary.avgGoals.toFixed(2)} buts ` +
        `│ O3.5: ${Math.round(round.summary.over35Rate * 100)}% ` +
        `│ BTTS: ${Math.round(round.summary.bttsRate * 100)}% ` +
        `│ ${new Date(round.expectedStart).toLocaleString("fr-FR")}`,
    );

    round.matches.forEach((m) => {
      const icon = m.over35 ? "🔥" : m.over25 ? "⚽" : "🔒";
      const home = m.homeName.padEnd(22);
      const away = m.awayName.padEnd(22);
      const ht = `(MT:${m.halfTimeHome}-${m.halfTimeAway})`;
      console.log(
        `  │  ${icon}  ${home} ${m.homeScore}-${m.awayScore}  ${ht}  ${away}` +
          `  BTTS:${m.hadBTTS ? "✓" : "✗"}` +
          `  O2.5:${m.over25 ? "✓" : "✗"}` +
          `  O3.5:${m.over35 ? "✓" : "✗"}` +
          `  O4.5:${m.over45 ? "✓" : "✗"}` +
          `  [${m.totalGoals}G]`,
      );
    });

    console.log(
      `  └── Résumé: ` +
        `Dom.${Math.round(round.summary.homeWinRate * 100)}% ` +
        `Nul:${Math.round(round.summary.drawRate * 100)}% ` +
        `Ext:${Math.round(round.summary.awayWinRate * 100)}%`,
    );
  });

  // ─── RÉCAP GLOBAL ─────────────────────────────────────────────────────────
  const allMatches = completedRounds.flatMap((r) => r.matches);
  const total = allMatches.length || 1;
  const totalGoalsAll = allMatches.reduce((s, m) => s + m.totalGoals, 0);

  console.log(`\n${"═".repeat(75)}`);
  console.log(
    `  RÉCAP SAISON — ${total} matchs sur ${completedRounds.length} rounds`,
  );
  console.log(`${"═".repeat(75)}`);
  console.log(`  Avg buts/match  : ${(totalGoalsAll / total).toFixed(2)}`);
  console.log(
    `  BTTS            : ${allMatches.filter((m) => m.hadBTTS).length}/${total} = ${Math.round((allMatches.filter((m) => m.hadBTTS).length / total) * 100)}%`,
  );
  console.log(
    `  Over 2.5        : ${allMatches.filter((m) => m.over25).length}/${total} = ${Math.round((allMatches.filter((m) => m.over25).length / total) * 100)}%`,
  );
  console.log(
    `  Over 3.5        : ${allMatches.filter((m) => m.over35).length}/${total} = ${Math.round((allMatches.filter((m) => m.over35).length / total) * 100)}%`,
  );
  console.log(
    `  Over 4.5        : ${allMatches.filter((m) => m.over45).length}/${total} = ${Math.round((allMatches.filter((m) => m.over45).length / total) * 100)}%`,
  );
  console.log(
    `  Victoire dom.   : ${allMatches.filter((m) => m.homeScore > m.awayScore).length}/${total} = ${Math.round((allMatches.filter((m) => m.homeScore > m.awayScore).length / total) * 100)}%`,
  );
  console.log(
    `  Match nul       : ${allMatches.filter((m) => m.homeScore === m.awayScore).length}/${total} = ${Math.round((allMatches.filter((m) => m.homeScore === m.awayScore).length / total) * 100)}%`,
  );
  console.log(
    `  Victoire ext.   : ${allMatches.filter((m) => m.awayScore > m.homeScore).length}/${total} = ${Math.round((allMatches.filter((m) => m.awayScore > m.homeScore).length / total) * 100)}%`,
  );
  console.log(`${"═".repeat(75)}`);

  const r = (fn: (m: ParsedMatchResult) => boolean) =>
    Math.round((allMatches.filter(fn).length / total) * 100) / 100;

  const avgGoalsPerRound =
    completedRounds.reduce((s, r) => s + r.summary.avgGoals, 0) /
    (completedRounds.length || 1);

  return {
    eventCategoryId,
    parentEventCategoryId,
    totalRounds: completedRounds.length,
    completedRounds: completedRounds.length,
    rounds: completedRounds,
    seasonSummary: {
      avgGoalsPerRound: Math.round(avgGoalsPerRound * 100) / 100,
      avgGoalsPerMatch: Math.round((totalGoalsAll / total) * 100) / 100,
      bttsRate: r((m) => m.hadBTTS),
      over25Rate: r((m) => m.over25),
      over35Rate: r((m) => m.over35),
      over45Rate: r((m) => m.over45),
      homeWinRate: r((m) => m.homeScore > m.awayScore),
      awayWinRate: r((m) => m.awayScore > m.homeScore),
      drawRate: r((m) => m.homeScore === m.awayScore),
      explosionRounds: completedRounds.filter((r) => r.summary.avgGoals > 3.5)
        .length,
      restrictionRounds: completedRounds.filter((r) => r.summary.avgGoals < 2.0)
        .length,
    },
  };
}

// ─── Détecte la phase ─────────────────────────────────────────────────────────
export function detectNextPhase(
  season: SeasonHistory,
  lookback = 5,
): "EXPLOSION" | "RESTRICTION" | "STABLE" {
  const recent = season.rounds.slice(-lookback);
  if (!recent.length) return "STABLE";

  const avgGoals =
    recent.reduce((s, r) => s + r.summary.avgGoals, 0) / recent.length;
  const over35Rate =
    recent.reduce((s, r) => s + r.summary.over35Rate, 0) / recent.length;

  if (avgGoals > 3.2 || over35Rate > 0.5) return "EXPLOSION";
  if (avgGoals < 2.2 || over35Rate < 0.2) return "RESTRICTION";
  return "STABLE";
}

// ─── Convertit en Fixture[] ───────────────────────────────────────────────────
export function seasonToFixtures(season: SeasonHistory): Fixture[] {
  return season.rounds.flatMap((round) =>
    round.matches.map(
      (match, idx): Fixture => ({
        home: match.homeName,
        away: match.awayName,
        home_goals: match.homeScore,
        away_goals: match.awayScore,
        total_goals: match.totalGoals,
        btts: match.hadBTTS,
        over_25: match.over25,
        over_35: match.over35,
        over_45: match.over45,
        round: round.roundNumber,
        match_index: idx,
      }),
    ),
  );
}

// ─── Classement en direct (meme source que le site Bet261) ─────────────────────
export interface RankingTeam {
  name: string;
  points: number;
  position: number;
  /** 5 derniers resultats, le plus RECENT en premier. */
  history: ("Won" | "Draw" | "Lost")[];
  won: number;
  lost: number;
  draw: number;
}

export async function fetchRanking(parentEventCategoryId = "8035"): Promise<RankingTeam[]> {
  const res = await fetch(`${SPORTY_BASE_URL}/${parentEventCategoryId}/ranking`, {
    headers: SPORTY_HEADERS,
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Impossible de charger le classement (HTTP ${res.status}).`);
  const data = (await res.json()) as { teams?: RankingTeam[] };
  return [...(data.teams ?? [])].sort((a, b) => a.position - b.position);
}

// ─── Résultats par journée (scores, mi-temps, minutes des buts), comme sur Bet261 ──
export interface ResultMatch {
  home: string;
  away: string;
  homeScore: number;
  awayScore: number;
  /** Score a la mi-temps, null si inconnu. */
  halfTime: [number, number] | null;
  /** Minutes des buts de chaque equipe. */
  homeGoals: number[];
  awayGoals: number[];
}

export interface ResultRound {
  roundNumber: number;
  expectedStart: string;
  matches: ResultMatch[];
}

function parsePair(value: unknown): [number, number] | null {
  const m = /^(\d+):(\d+)$/.exec(String(value ?? ""));
  return m ? [Number(m[1]), Number(m[2])] : null;
}

export async function fetchResultRounds(take = 4, parentEventCategoryId = "8035"): Promise<ResultRound[]> {
  const res = await fetch(`${SPORTY_BASE_URL}/${parentEventCategoryId}/results?skip=0&take=${take}`, {
    headers: SPORTY_HEADERS,
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Impossible de charger les resultats (HTTP ${res.status}).`);
  const data = (await res.json()) as {
    rounds?: {
      roundNumber: number;
      expectedStart: string;
      matches?: {
        homeTeam?: { name: string };
        awayTeam?: { name: string };
        score?: string;
        halfTimeScore?: string;
        goals?: { minute: number; team: string }[];
      }[];
    }[];
  };
  return (data.rounds ?? []).map((r) => ({
    roundNumber: r.roundNumber,
    expectedStart: r.expectedStart,
    matches: (r.matches ?? []).map((m) => {
      const score = parsePair(m.score) ?? [0, 0];
      const goals = m.goals ?? [];
      return {
        home: m.homeTeam?.name ?? "—",
        away: m.awayTeam?.name ?? "—",
        homeScore: score[0],
        awayScore: score[1],
        halfTime: parsePair(m.halfTimeScore),
        homeGoals: goals.filter((g) => g.team === "Home").map((g) => g.minute).sort((a, b) => a - b),
        awayGoals: goals.filter((g) => g.team === "Away").map((g) => g.minute).sort((a, b) => a - b),
      };
    }),
  }));
}

// ─── Matchs a venir avec les marches utiles a la page "3 paris" ──────────────
export interface UpcomingBetMarkets {
  matchId: number;
  seasonId: string;
  round: number;
  scheduledAt: string;
  home: string;
  away: string;
  odds: { home: number | null; draw: number | null; away: number | null };
  doubleChance: Partial<Record<"1X" | "X2" | "12", number>>;
  over15: number | null;
  under15: number | null;
  bttsYes: number | null;
  bttsNo: number | null;
  /** Cotes "Score exact" (ex. { "3-1": 15.2 }), score ecrit domicile-exterieur. */
  scoreExact: Record<string, number>;
}

export async function fetchUpcomingBetMarkets(parentEventCategoryId = "8035"): Promise<UpcomingBetMarkets[]> {
  const res = await fetch(`${SPORTY_BASE_URL}/${parentEventCategoryId}/matches`, { headers: SPORTY_HEADERS, cache: "no-store" });
  if (!res.ok) throw new Error(`Impossible de charger les prochains matchs (HTTP ${res.status}).`);
  const data = (await res.json()) as SportyMatchesResponse;
  const usable = (i: { odds: number; active: boolean; bettingAllowed: boolean }) => i.active && i.bettingAllowed && Number.isFinite(i.odds) && i.odds > 1;
  return (data.rounds ?? []).flatMap((round) =>
    (round.matches ?? []).map((match) => {
      const types = match.eventBetTypes ?? [];
      const byName = (name: string) => types.filter((t) => t.name.trim().toUpperCase() === name.toUpperCase());
      const pick = (name: string, short: string) => {
        for (const t of byName(name)) {
          const item = t.eventBetTypeItems.find((i) => i.shortName.trim().toUpperCase() === short.toUpperCase() && usable(i));
          if (item) return item.odds;
        }
        return null;
      };
      // Plusieurs marches portent le nom "+/-" (une ligne chacun) : on cherche la ligne 1,5.
      const over15 = pick("+/-", "> 1.5");
      const under15 = pick("+/-", "< 1.5");
      const dc: UpcomingBetMarkets["doubleChance"] = {};
      for (const k of ["1X", "X2", "12"] as const) {
        const o = pick("Double Chance", k);
        if (o) dc[k] = o;
      }
      return {
        matchId: match.id,
        seasonId: String(round.eventCategoryId ?? parentEventCategoryId),
        round: round.roundNumber,
        scheduledAt: round.expectedStart,
        home: match.homeTeam.name,
        away: match.awayTeam.name,
        odds: { home: pick("1X2", "1"), draw: pick("1X2", "X"), away: pick("1X2", "2") },
        doubleChance: dc,
        over15,
        under15,
        bttsYes: pick("G/NG", "Oui"),
        bttsNo: pick("G/NG", "Non"),
        scoreExact: (() => {
          const out: Record<string, number> = {};
          for (const t of byName("Score exact"))
            for (const i of t.eventBetTypeItems) {
              const k = i.shortName.trim();
              if (/^\d+-\d+$/.test(k) && usable(i)) out[k] = i.odds;
            }
          return out;
        })(),
      };
    }),
  );
}
