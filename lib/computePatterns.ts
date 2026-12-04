// // ─── computePatterns.ts ───────────────────────────────────────────────────────
// // Précalcule les patterns 1/X/0 + points CÔTÉ CLIENT avant l'envoi à l'IA.
// // Types utilisés : Match { day, home, away, home_goals, away_goals }
// //                  Fixture { home, away, ... }

// import type { Match, Fixture } from "@/types";

// // ─── Types exports ────────────────────────────────────────────────────────────

// export interface TeamPattern {
//   pattern: string; // "1-X-0-1-1 (10 pts)"
//   raw: Array<"1" | "X" | "0">; // ["1","X","0","1","1"]
//   pts: number; // 10
// }

// export interface FixturePattern {
//   home: string;
//   away: string;
//   home_pattern: string; // string prêt pour le prompt
//   away_pattern: string;
// }

// // ─── Helpers privés ───────────────────────────────────────────────────────────

// function norm(name: string): string {
//   return name.trim().toLowerCase();
// }

// function getResult(match: Match, teamName: string): "1" | "X" | "0" | null {
//   const home = norm(match.home);
//   const away = norm(match.away);
//   const team = norm(teamName);
//   const h = match.home_goals;
//   const a = match.away_goals;

//   if (home === team) {
//     return h > a ? "1" : h === a ? "X" : "0";
//   }
//   if (away === team) {
//     return a > h ? "1" : a === h ? "X" : "0";
//   }
//   return null; // équipe absente de ce match
// }

// // ─── API publique ─────────────────────────────────────────────────────────────

// /**
//  * Calcule le pattern des `count` derniers matchs d'une équipe.
//  * `matches` doit être trié du plus ancien au plus récent.
//  */
// export function computeTeamPattern(
//   matches: Match[],
//   teamName: string,
//   count = 5,
// ): TeamPattern {
//   const teamMatches = matches.filter((m) => {
//     const t = norm(teamName);
//     return norm(m.home) === t || norm(m.away) === t;
//   });

//   const last = teamMatches.slice(-count);

//   if (last.length === 0) {
//     return { pattern: "? (0 pts)", raw: [], pts: 0 };
//   }

//   const raw = last.map((m) => getResult(m, teamName) ?? "0") as Array<
//     "1" | "X" | "0"
//   >;

//   const pts = raw.reduce(
//     (acc, c) => acc + (c === "1" ? 3 : c === "X" ? 1 : 0),
//     0,
//   );

//   return {
//     pattern: `${raw.join("-")} (${pts} pts)`,
//     raw,
//     pts,
//   };
// }

// /**
//  * Retourne les patterns précalculés pour tous les matchs à prédire.
//  * À appeler dans buildFullPrompt avant de construire le JSON.
//  *
//  * @param matches   Historique complet (Match[]) trié chronologiquement
//  * @param fixtures  Matchs à prédire (Fixture[]) depuis OcrFixturesPayload
//  */
// export function computeAllPatterns(
//   matches: Match[],
//   fixtures: Fixture[],
// ): FixturePattern[] {
//   return fixtures.map((fx) => ({
//     home: fx.home,
//     away: fx.away,
//     home_pattern: computeTeamPattern(matches, fx.home).pattern,
//     away_pattern: computeTeamPattern(matches, fx.away).pattern,
//   }));
// }
// ─── computePatterns.ts ───────────────────────────────────────────────────────
// Précalcule les patterns 1/X/0 (5 derniers matchs) + points TOTAUX SAISON
// Types utilisés : Match { day, home, away, home_goals, away_goals }
//                  Fixture { home, away, ... }

import type { Match, Fixture } from "@/types";

// ─── Types exports ────────────────────────────────────────────────────────────

export interface TeamPattern {
  pattern: string; // "1-X-0-1-1 (47 pts)"  ← pts = total saison
  raw: Array<"1" | "X" | "0">; // 5 derniers résultats
  pts: number; // points totaux saison
  ptsForm: number; // points sur les 5 derniers (usage interne)
}

export interface FixturePattern {
  home: string;
  away: string;
  home_pattern: string;
  away_pattern: string;
}

// ─── Helpers privés ───────────────────────────────────────────────────────────

function norm(name: string): string {
  return name.trim().toLowerCase();
}

function getResult(match: Match, teamName: string): "1" | "X" | "0" | null {
  const home = norm(match.home);
  const away = norm(match.away);
  const team = norm(teamName);
  const h = match.home_goals;
  const a = match.away_goals;

  if (home === team) return h > a ? "1" : h === a ? "X" : "0";
  if (away === team) return a > h ? "1" : a === h ? "X" : "0";
  return null;
}

function resultToPoints(r: "1" | "X" | "0"): number {
  return r === "1" ? 3 : r === "X" ? 1 : 0;
}

// ─── API publique ─────────────────────────────────────────────────────────────

/**
 * Calcule :
 *  - raw     : les `formCount` (défaut 5) derniers résultats pour la forme visuelle
 *  - pts     : points TOTAUX sur TOUTE la saison
 *  - ptsForm : points sur les `formCount` derniers matchs (usage interne)
 *
 * `matches` doit être trié du plus ancien au plus récent.
 */
export function computeTeamPattern(
  matches: Match[],
  teamName: string,
  formCount = 5,
): TeamPattern {
  const teamMatches = matches.filter((m) => {
    const t = norm(teamName);
    return norm(m.home) === t || norm(m.away) === t;
  });

  if (teamMatches.length === 0) {
    return { pattern: "? (0 pts)", raw: [], pts: 0, ptsForm: 0 };
  }

  // ── Points totaux saison (tous les matchs) ──────────────────────────────
  const allResults = teamMatches.map(
    (m) => getResult(m, teamName) ?? "0",
  ) as Array<"1" | "X" | "0">;

  const pts = allResults.reduce((acc, r) => acc + resultToPoints(r), 0);

  // ── Forme : N derniers matchs ────────────────────────────────────────────
  const lastMatches = teamMatches.slice(-formCount);
  const raw = lastMatches.map((m) => getResult(m, teamName) ?? "0") as Array<
    "1" | "X" | "0"
  >;

  const ptsForm = raw.reduce((acc, r) => acc + resultToPoints(r), 0);

  return {
    pattern: `${raw.join("-")} (${pts} pts)`, // ← pts totaux saison
    raw,
    pts,
    ptsForm,
  };
}

/**
 * Retourne les patterns précalculés pour tous les matchs à prédire.
 */
export function computeAllPatterns(
  matches: Match[],
  fixtures: Fixture[],
): FixturePattern[] {
  return fixtures.map((fx) => ({
    home: fx.home,
    away: fx.away,
    home_pattern: computeTeamPattern(matches, fx.home).pattern,
    away_pattern: computeTeamPattern(matches, fx.away).pattern,
  }));
}
