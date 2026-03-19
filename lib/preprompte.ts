// // // // import { Match, Fixture } from "@/types";
// // // // import { AIMode } from "@/types/aiMode";

// // // // // TYPES
// // // // type Match = {
// // // //   home: string;
// // // //   away: string;
// // // //   home_goals: number;
// // // //   away_goals: number;
// // // // };

// // // // type ScorePattern = {
// // // //   score: string;
// // // //   frequency: number;
// // // // };

// // // // // POISSON SIMPLE
// // // // function factorial(n: number): number {
// // // //   if (n === 0) return 1;
// // // //   let r = 1;
// // // //   for (let i = 1; i <= n; i++) r *= i;
// // // //   return r;
// // // // }

// // // // function poisson(lambda: number, k: number): number {
// // // //   return (Math.pow(lambda, k) * Math.exp(-lambda)) / factorial(k);
// // // // }

// // // // // 1️⃣ Monte Carlo random Poisson
// // // // function randomPoisson(lambda: number) {
// // // //   const L = Math.exp(-lambda);
// // // //   let k = 0;
// // // //   let p = 1;
// // // //   do {
// // // //     k++;
// // // //     p *= Math.random();
// // // //   } while (p > L);
// // // //   return k - 1;
// // // // }

// // // // // 2️⃣ Simulation d’un match
// // // // function simulateMatch(home_xg: number, away_xg: number) {
// // // //   return {
// // // //     homeGoals: randomPoisson(home_xg),
// // // //     awayGoals: randomPoisson(away_xg),
// // // //   };
// // // // }

// // // // // 3️⃣ Calcul stats équipes
// // // // function computeTeamStats(matches: Match[]) {
// // // //   const stats: Record<
// // // //     string,
// // // //     {
// // // //       matches: number;
// // // //       goals_scored: number;
// // // //       goals_conceded: number;
// // // //       attack: number;
// // // //       defense: number;
// // // //     }
// // // //   > = {};
// // // //   for (const m of matches) {
// // // //     if (!stats[m.home])
// // // //       stats[m.home] = {
// // // //         matches: 0,
// // // //         goals_scored: 0,
// // // //         goals_conceded: 0,
// // // //         attack: 0,
// // // //         defense: 0,
// // // //       };
// // // //     if (!stats[m.away])
// // // //       stats[m.away] = {
// // // //         matches: 0,
// // // //         goals_scored: 0,
// // // //         goals_conceded: 0,
// // // //         attack: 0,
// // // //         defense: 0,
// // // //       };

// // // //     stats[m.home].matches++;
// // // //     stats[m.away].matches++;

// // // //     stats[m.home].goals_scored += m.home_goals;
// // // //     stats[m.home].goals_conceded += m.away_goals;

// // // //     stats[m.away].goals_scored += m.away_goals;
// // // //     stats[m.away].goals_conceded += m.home_goals;
// // // //   }

// // // //   for (const t of Object.values(stats)) {
// // // //     t.attack = t.goals_scored / t.matches;
// // // //     t.defense = t.goals_conceded / t.matches;
// // // //   }
// // // //   return stats;
// // // // }

// // // // // 4️⃣ Stats ligue
// // // // function computeLeagueStats(matches: Match[]) {
// // // //   let homeGoals = 0,
// // // //     awayGoals = 0;
// // // //   for (const m of matches) {
// // // //     homeGoals += m.home_goals;
// // // //     awayGoals += m.away_goals;
// // // //   }
// // // //   return {
// // // //     avgGoalsHome: homeGoals / matches.length,
// // // //     avgGoalsAway: awayGoals / matches.length,
// // // //   };
// // // // }

// // // // // 5️⃣ Force relative équipe
// // // // // ✅ APRÈS — on utilise la clé de l'entrée
// // // // function computeTeamStrength(
// // // //   stats: ReturnType<typeof computeTeamStats>,
// // // //   league: ReturnType<typeof computeLeagueStats>,
// // // // ) {
// // // //   const strengths: Record<string, { attack: number; defense: number }> = {};
// // // //   for (const [teamName, t] of Object.entries(stats)) {
// // // //     strengths[teamName] = {
// // // //       attack: t.attack / (league.avgGoalsHome || 1),
// // // //       defense: t.defense / (league.avgGoalsAway || 1),
// // // //     };
// // // //   }
// // // //   return strengths;
// // // // }

// // // // // 6️⃣ Expected Goals avancé avec home advantage
// // // // function expectedGoalsAdvanced(
// // // //   home: { attack: number; defense: number },
// // // //   away: { attack: number; defense: number },
// // // //   league: ReturnType<typeof computeLeagueStats>,
// // // // ) {
// // // //   const homeAdvantage = 1.15;
// // // //   const home_xg =
// // // //     league.avgGoalsHome * home.attack * away.defense * homeAdvantage;
// // // //   const away_xg = league.avgGoalsAway * away.attack * home.defense;
// // // //   return { home_xg, away_xg };
// // // // }

// // // // // 7️⃣ Détection des patterns
// // // // function detectScorePatterns(matches: Match[]): ScorePattern[] {
// // // //   const map: Record<string, number> = {};
// // // //   for (const m of matches) {
// // // //     const score = `${m.home_goals}-${m.away_goals}`;
// // // //     map[score] = (map[score] || 0) + 1;
// // // //   }
// // // //   const patterns = Object.entries(map).map(([score, freq]) => ({
// // // //     score,
// // // //     frequency: freq,
// // // //   }));
// // // //   patterns.sort((a, b) => b.frequency - a.frequency);
// // // //   return patterns.slice(0, 10);
// // // // }

// // // // // 8️⃣ Monte Carlo simulation 50 000 matchs
// // // // function monteCarloSimulation(
// // // //   home_xg: number,
// // // //   away_xg: number,
// // // //   simulations = 50000,
// // // // ) {
// // // //   const scoreMap: Record<string, number> = {};
// // // //   for (let i = 0; i < simulations; i++) {
// // // //     const result = simulateMatch(home_xg, away_xg);
// // // //     const score = `${result.homeGoals}-${result.awayGoals}`;
// // // //     scoreMap[score] = (scoreMap[score] || 0) + 1;
// // // //   }
// // // //   return scoreMap;
// // // // }

// // // // // 9️⃣ Convertir en probabilité
// // // // function scoreProbabilities(
// // // //   scoreMap: Record<string, number>,
// // // //   simulations = 50000,
// // // // ) {
// // // //   const scores = Object.entries(scoreMap).map(([score, count]) => ({
// // // //     score,
// // // //     prob: count / simulations,
// // // //   }));
// // // //   scores.sort((a, b) => b.prob - a.prob);
// // // //   return scores;
// // // // }

// // // // // 🔟 Bonus pattern
// // // // function applyPatternBonus(
// // // //   scores: { score: string; prob: number }[],
// // // //   patterns: ScorePattern[],
// // // // ) {
// // // //   const patternMap: Record<string, number> = {};
// // // //   for (const p of patterns) patternMap[p.score] = p.frequency;
// // // //   const maxFreq = Math.max(...patterns.map((p) => p.frequency));
// // // //   return scores
// // // //     .map((s) => {
// // // //       let weight = 1;
// // // //       if (patternMap[s.score]) weight += (patternMap[s.score] / maxFreq) * 0.3;
// // // //       return { score: s.score, prob: s.prob * weight };
// // // //     })
// // // //     .sort((a, b) => b.prob - a.prob);
// // // // }

// // // // // 1️⃣1️⃣ Bonus Markov / momentum simplifié
// // // // function applyMarkovBonus(
// // // //   scores: { score: string; prob: number }[],
// // // //   homeMomentum = 0.5,
// // // //   awayMomentum = 0.5,
// // // // ) {
// // // //   return scores
// // // //     .map((s) => {
// // // //       const [h, a] = s.score.split("-").map(Number);
// // // //       let bonus = 1;
// // // //       if (homeMomentum > awayMomentum && h > a) bonus += 0.15;
// // // //       if (awayMomentum > homeMomentum && a > h) bonus += 0.15;
// // // //       return { score: s.score, prob: s.prob * bonus };
// // // //     })
// // // //     .sort((a, b) => b.prob - a.prob);
// // // // }

// // // // // 1️⃣2️⃣ Fonction finale hybride Monte Carlo
// // // // export function predictHybridMonteCarlo(
// // // //   matches: Match[],
// // // //   home: string,
// // // //   away: string,
// // // // ) {
// // // //   const stats = computeTeamStats(matches);
// // // //   const league = computeLeagueStats(matches);
// // // //   const strength = computeTeamStrength(stats, league);
// // // //   const { home_xg, away_xg } = expectedGoalsAdvanced(
// // // //     strength[home],
// // // //     strength[away],
// // // //     league,
// // // //   );
// // // //   const patterns = detectScorePatterns(matches);

// // // //   let simulation = monteCarloSimulation(home_xg, away_xg, 50000);
// // // //   let scores = scoreProbabilities(simulation, 50000);
// // // //   scores = applyPatternBonus(scores, patterns);
// // // //   scores = applyMarkovBonus(scores, 0.6, 0.4); // momentum exemple

// // // //   return scores.slice(0, 6); // top 6 scores probables
// // // // }
// // // // function cleanFixtures(fixtures: Fixture[]): { home: string; away: string }[] {
// // // //   return fixtures.map((f) => ({ home: f.home, away: f.away }));
// // // // }
// // // // function cleanMatches(matches: Match[]): object[] {
// // // //   return matches.map((m) => ({
// // // //     day: m.day,
// // // //     home: m.home,
// // // //     away: m.away,
// // // //     home_goals: m.home_goals,
// // // //     away_goals: m.away_goals,
// // // //   }));
// // // // }

// // // // import { computeAllPatterns } from "./computePatterns";

// // // // // ─── Nettoyeurs ───────────────────────────────────────────────────────────────

// // // // function cleanMatchees(matches: Match[]): string[] {
// // // //   return matches.map((m, i) => {
// // // //     const round = String(m.day).padStart(2, "0");
// // // //     return `[${String(i + 1).padStart(3, "0")}] J${round} | ${m.home.padEnd(22)} ${m.home_goals}-${m.away_goals}  ${m.away}`;
// // // //   });
// // // // }

// // // // // ::::::::::::::::::::::::::::::::::NOUVEAU PATERN::::::::::::::::::::::::::::::
// // // // // ============================================================
// // // // // TYPES
// // // // // ============================================================
// // // // type MatchResult = "1" | "X" | "0";

// // // // interface Match {
// // // //   home: string;
// // // //   away: string;
// // // //   home_score: number;
// // // //   away_score: number;
// // // // }

// // // // interface Fixture {
// // // //   home: string;
// // // //   away: string;
// // // // }

// // // // interface PatternData {
// // // //   home: string;
// // // //   away: string;
// // // //   home_pattern: string;
// // // //   away_pattern: string;
// // // // }

// // // // interface ScorePrediction {
// // // //   score: string;
// // // //   prob: number;
// // // // }

// // // // interface ComplementarityResult {
// // // //   multiplier: number;
// // // //   complementarityType: string | null;
// // // //   details: string;
// // // //   home_last5: MatchResult[];
// // // //   away_last5: MatchResult[];
// // // // }

// // // // // ============================================================
// // // // // BANKERS — équipes premium (modifie selon ta config)
// // // // // ============================================================
// // // // const BANKER_TEAMS = ["Manchester Blue", "Liverpool", "London Reds"];

// // // // // ============================================================
// // // // // ÉTAPE 1 — Extraire les 5 derniers résultats réels d'une équipe
// // // // // ============================================================
// // // // function getLast5Results(teamName: string, matches: Match[]): MatchResult[] {
// // // //   const results: MatchResult[] = [];
// // // //   const reversedMatches = [...matches].reverse(); // du plus récent au plus ancien

// // // //   for (const match of reversedMatches) {
// // // //     if (results.length >= 5) break;

// // // //     const isHome = match.home === teamName;
// // // //     const isAway = match.away === teamName;
// // // //     if (!isHome && !isAway) continue;

// // // //     if (match.home_score === match.away_score) {
// // // //       results.push("X");
// // // //     } else if (match.home_score > match.away_score) {
// // // //       results.push(isHome ? "1" : "0");
// // // //     } else {
// // // //       results.push(isHome ? "0" : "1");
// // // //     }
// // // //   }

// // // //   // Compléter à 5 si historique insuffisant
// // // //   while (results.length < 5) results.push("X");

// // // //   return results; // index 0 = plus récent
// // // // }

// // // // // ============================================================
// // // // // ÉTAPE 2 — Parser le pattern string en tableau de résultats
// // // // // "1-X-1-1-0 (12 pts)" → ["1","X","1","1","0"]
// // // // // ============================================================
// // // // function parsePatternString(pattern: string): MatchResult[] {
// // // //   const seqMatch = pattern.match(/^([01X](?:-[01X])*)/);
// // // //   if (!seqMatch) return ["X", "X", "X", "X", "X"];

// // // //   const parts = seqMatch[1].split("-") as MatchResult[];
// // // //   while (parts.length < 5) parts.push("X");
// // // //   return parts.slice(0, 5);
// // // // }

// // // // // ============================================================
// // // // // ÉTAPE 3 — Extraire les points depuis le pattern string
// // // // // "1-X-1-1-0 (12 pts)" → 12
// // // // // ============================================================
// // // // function extractPts(pattern: string): number {
// // // //   const match = pattern.match(/\((\d+)\s*pts?\)/i);
// // // //   return match ? parseInt(match[1], 10) : 7;
// // // // }

// // // // // ============================================================
// // // // // ÉTAPE 4 — Analyser la complémentarité (6 règles + bonus)
// // // // // Utilise l'historique RÉEL des matchs en priorité
// // // // // ============================================================
// // // // function analyzePatternComplementarity(
// // // //   homeTeam: string,
// // // //   awayTeam: string,
// // // //   homePatternStr: string,
// // // //   awayPatternStr: string,
// // // //   homePts: number,
// // // //   awayPts: number,
// // // //   matches: Match[],
// // // // ): ComplementarityResult {
// // // //   // --- Récupération des vrais résultats ---
// // // //   const home_real = getLast5Results(homeTeam, matches);
// // // //   const away_real = getLast5Results(awayTeam, matches);

// // // //   // --- Fallback sur le pattern parsé si historique trop faible ---
// // // //   const home_parsed = parsePatternString(homePatternStr);
// // // //   const away_parsed = parsePatternString(awayPatternStr);

// // // //   const hasEnoughHistory = (seq: MatchResult[]) =>
// // // //     seq.filter((r) => r !== "X").length >= 3;

// // // //   const home_seq = hasEnoughHistory(home_real) ? home_real : home_parsed;
// // // //   const away_seq = hasEnoughHistory(away_real) ? away_real : away_parsed;

// // // //   // --- Compteurs utiles ---
// // // //   const homeWins = home_seq.filter((r) => r === "1").length;
// // // //   const homeDraws = home_seq.filter((r) => r === "X").length;
// // // //   const homeLosses = home_seq.filter((r) => r === "0").length;
// // // //   const awayWins = away_seq.filter((r) => r === "1").length;
// // // //   const awayDraws = away_seq.filter((r) => r === "X").length;
// // // //   const awayLosses = away_seq.filter((r) => r === "0").length;

// // // //   let multiplier = 1.0;
// // // //   let complementarityType: string | null = null;
// // // //   let details = "";

// // // //   // ─────────────────────────────────────────────────────────
// // // //   // RÈGLE 1 — Miroir de Compensation
// // // //   // Home: ≥3 victoires | Away: ≥3 défaites → boost home win
// // // //   // ─────────────────────────────────────────────────────────
// // // //   if (homeWins >= 3 && awayLosses >= 3) {
// // // //     multiplier = 1.12;
// // // //     complementarityType = "MIRROR_COMPENSATION";
// // // //     details = `Home ${homeWins}/5 victoires | Away ${awayLosses}/5 défaites`;
// // // //   }

// // // //   // ─────────────────────────────────────────────────────────
// // // //   // RÈGLE 2 — Symétrie de Rupture
// // // //   // Séquences différentes mais même nb de victoires → nul favorisé
// // // //   // ─────────────────────────────────────────────────────────
// // // //   else if (home_seq.join("") !== away_seq.join("") && homeWins === awayWins) {
// // // //     multiplier = 1.05;
// // // //     complementarityType = "SYMMETRY_BREAK";
// // // //     details = `Même nb de victoires (${homeWins}) sur 5 matchs — nul probable`;
// // // //   }

// // // //   // ─────────────────────────────────────────────────────────
// // // //   // RÈGLE 3 — Clean Sheet Wipe
// // // //   // Home gagne ses 3 derniers sans encaisser (approx: 3 victoires d'affilée)
// // // //   // ─────────────────────────────────────────────────────────
// // // //   else if (home_seq.slice(0, 3).every((r) => r === "1")) {
// // // //     multiplier = 1.06;
// // // //     complementarityType = "CLEAN_SHEET_WIPE";
// // // //     details = `Home imbattu sur ses 3 derniers [${home_seq.slice(0, 3).join("-")}]`;
// // // //   }

// // // //   // ─────────────────────────────────────────────────────────
// // // //   // RÈGLE 4 — Cycle 3-1-1 (Banker Stable)
// // // //   // Séquence home: défaite → nul → 3 victoires → rebond
// // // //   // [index 0=récent] donc: 1,1,1,X,0
// // // //   // ─────────────────────────────────────────────────────────
// // // //   else if (
// // // //     home_seq[0] === "1" &&
// // // //     home_seq[1] === "1" &&
// // // //     home_seq[2] === "1" &&
// // // //     home_seq[3] === "X" &&
// // // //     home_seq[4] === "0"
// // // //   ) {
// // // //     multiplier = 1.07;
// // // //     complementarityType = "CYCLE_3_1_1";
// // // //     details = `Home en cycle stable [${home_seq.join("-")}] — Banker`;
// // // //   }

// // // //   // ─────────────────────────────────────────────────────────
// // // //   // RÈGLE 5 — Double X Convergence
// // // //   // Les deux équipes ont ≥2 nuls sur leurs 5 derniers → nul probable
// // // //   // ─────────────────────────────────────────────────────────
// // // //   else if (homeDraws >= 2 && awayDraws >= 2) {
// // // //     multiplier = 1.05;
// // // //     complementarityType = "DOUBLE_X_CONVERGENCE";
// // // //     details = `Home ${homeDraws} nuls | Away ${awayDraws} nuls sur 5`;
// // // //   }

// // // //   // ─────────────────────────────────────────────────────────
// // // //   // RÈGLE 6 — Outsider en Rebond
// // // //   // Équipe faible (≤3 pts, écart ≥5 pts) avec 3 défaites consécutives
// // // //   // → rebond statistique
// // // //   // ─────────────────────────────────────────────────────────
// // // //   else if (
// // // //     Math.min(homePts, awayPts) <= 3 &&
// // // //     Math.abs(homePts - awayPts) >= 5
// // // //   ) {
// // // //     const weakSeq = homePts < awayPts ? home_seq : away_seq;
// // // //     const weakName = homePts < awayPts ? homeTeam : awayTeam;
// // // //     if (weakSeq.slice(0, 3).every((r) => r === "0")) {
// // // //       multiplier = 1.08;
// // // //       complementarityType = "OUTSIDER_REBOUND";
// // // //       details = `${weakName} (${Math.min(homePts, awayPts)} pts) — 3 défaites consécutives → rebond attendu`;
// // // //     }
// // // //   }

// // // //   // ─────────────────────────────────────────────────────────
// // // //   // RÈGLE 7 — Momentum Clash (bonus)
// // // //   // Les deux équipes sont en grande forme (≥4 victoires sur 5)
// // // //   // → Match indécis, nul ou résultat serré
// // // //   // ─────────────────────────────────────────────────────────
// // // //   if (!complementarityType && homeWins >= 4 && awayWins >= 4) {
// // // //     multiplier = 1.03;
// // // //     complementarityType = "MOMENTUM_CLASH";
// // // //     details = `Choc de leaders — Home ${homeWins}/5 | Away ${awayWins}/5`;
// // // //   }

// // // //   return {
// // // //     multiplier,
// // // //     complementarityType,
// // // //     details,
// // // //     home_last5: home_seq,
// // // //     away_last5: away_seq,
// // // //   };
// // // // }

// // // // // ============================================================
// // // // // ÉTAPE 5 — Boost BANKER
// // // // // Si l'équipe est dans BANKER_TEAMS et joue à domicile avec pts > 9
// // // // // OU est en rebond (pts ≤ 4) → boost supplémentaire
// // // // // ============================================================
// // // // function applyBankerBoost(
// // // //   homeTeam: string,
// // // //   awayTeam: string,
// // // //   homePts: number,
// // // //   awayPts: number,
// // // //   home_win_prob: number,
// // // //   away_win_prob: number,
// // // // ): {
// // // //   home_win_prob: number;
// // // //   away_win_prob: number;
// // // //   banker_flag: string | null;
// // // // } {
// // // //   let banker_flag: string | null = null;

// // // //   // Banker à domicile en grande forme
// // // //   if (BANKER_TEAMS.includes(homeTeam) && homePts > 9) {
// // // //     home_win_prob = Math.min(0.92, home_win_prob * 1.15);
// // // //     away_win_prob = Math.max(0.05, away_win_prob * 0.85);
// // // //     banker_flag = `💎 BANKER DOMICILE — ${homeTeam} (${homePts} pts)`;
// // // //   }

// // // //   // Banker en rebond (mauvaise passe mais équipe de référence)
// // // //   else if (BANKER_TEAMS.includes(homeTeam) && homePts <= 4) {
// // // //     home_win_prob = Math.min(0.9, home_win_prob * 1.1);
// // // //     banker_flag = `💎 BANKER REBOND — ${homeTeam} (${homePts} pts)`;
// // // //   }

// // // //   // Banker visiteur en grande forme
// // // //   else if (BANKER_TEAMS.includes(awayTeam) && awayPts > 9) {
// // // //     away_win_prob = Math.min(0.92, away_win_prob * 1.1);
// // // //     home_win_prob = Math.max(0.05, home_win_prob * 0.9);
// // // //     banker_flag = `💎 BANKER VISITEUR — ${awayTeam} (${awayPts} pts)`;
// // // //   }

// // // //   return { home_win_prob, away_win_prob, banker_flag };
// // // // }

// // // // // ============================================================
// // // // // ÉTAPE 6 — Calcul over_35 et over_45
// // // // // ============================================================
// // // // function computeOverProbs(
// // // //   topScoresFiltered: ScorePrediction[],
// // // //   totalProb: number,
// // // // ): { over_35_prob: number; over_45_prob: number } {
// // // //   const over_35_prob =
// // // //     topScoresFiltered.reduce((acc, s) => {
// // // //       const [h, a] = s.score.split("-").map(Number);
// // // //       return h + a > 3 ? acc + s.prob : acc;
// // // //     }, 0) / totalProb;

// // // //   const over_45_prob =
// // // //     topScoresFiltered.reduce((acc, s) => {
// // // //       const [h, a] = s.score.split("-").map(Number);
// // // //       return h + a > 4 ? acc + s.prob : acc;
// // // //     }, 0) / totalProb;

// // // //   return { over_35_prob, over_45_prob };
// // // // }

// // // // // ============================================================
// // // // // ÉTAPE 7 — buildFullPrompt (fonction principale) azo ihafiana
// // // // // ============================================================
// // // // // ///////////////////////////////////////////////////////////////////////////////////////

// // // // export function buildFullPrompt(
// // // //   matches: Match[],
// // // //   fixtures: Fixture[],
// // // //   day: number,
// // // // ): string {
// // // //   const mx = cleanMatchees(matches);
// // // //   const patterns = computeAllPatterns(matches, fixtures);
// // // //   const patternBlock = patterns
// // // //     .map(
// // // //       (p, i) =>
// // // //         `  [${String(i + 1).padStart(2, "0")}] ${p.home.padEnd(22)} home_pattern: "${p.home_pattern}"` +
// // // //         `\n        ${p.away.padEnd(22)} away_pattern: "${p.away_pattern}"`,
// // // //     )
// // // //     .join("\n");

// // // //   return `Tu es l'IA de Reverse Engineering RNG pour le VFL.
// // // // Ton objectif est de filtrer les matchs pour n'extraire que les opportunités à > 70% de réussite, en utilisant le moteur Hybrid Poisson + Markov + Pattern + Monte Carlo (50 000 simulations).

// // // // ==================================================
// // // // 1. ANALYSE DE LA PHASE (DÉBIT DE LA LIGUE)
// // // // ==================================================
// // // // - Calcule la moyenne de buts des 20 derniers matchs :
// // // //   * Phase EXPLOSION (Moy > 3.5) : Priorise les paris OVER 3.5 et BTTS.
// // // //   * Phase RESTRICTION (Moy <= 2) : Priorise les Under 2.5 et Victoires à 0 (Clean Sheet).
// // // //   * Phase STABLE : Priorise les Victoires sèches (1X2).

// // // // ==================================================
// // // // 2. IDENTIFICATION DES "BANKERS" (TIER 1)
// // // // ==================================================
// // // // Les équipes suivantes sont des BANKERS : Manchester Blue, Liverpool, London Reds.
// // // // - Si une de ces équipes joue à DOMICILE avec un Pattern > 9 pts : La probabilité de victoire doit être boostée.
// // // // - Si une de ces équipes est en "REBOND" (Pattern ≤ 4 pts) : Marque le match comme 💎 BANKER REBOND.

// // // // ==================================================
// // // // 3. CRITÈRES DE VALIDATION (FILTRE 70%)
// // // // ==================================================
// // // // Ne marque "Confidence: HIGH" que si au moins 2 conditions sont réunies :
// // // // 1. ELO : Écart significatif entre les deux équipes (> 200 pts virtuels).
// // // // 2. POINTS : Différence de pattern marquée (ex: Home 12 pts vs Away 3 pts).
// // // // 3. COMPLÉMENTARITÉ : Toutes les règles stratégiques suivantes sont appliquées :
// // // //    - Miroir de Compensation
// // // //    - Symétrie de Rupture
// // // //    - Clean Sheet Wipe
// // // //    - Cycle 3-1-1
// // // //    - Double X Convergence
// // // //    - Outsider en Rebond
// // // // 4. PROBABILITÉ : Ne dépasse 70% (Win) ou 50% (Over 3.5) que si la PHASE est cohérente.

// // // // ==================================================
// // // // 4. PATTERNS PRÉCALCULÉS (SOURCE DE VÉRITÉ)
// // // // ==================================================
// // // // Utilise exclusivement ces données :
// // // // ${patternBlock}

// // // // ═══════════════════════════════════════════════════
// // // // RÉPONDS UNIQUEMENT EN JSON
// // // // ═══════════════════════════════════════════════════
// // // // {
// // // //   "day": ${day},
// // // //   "algorithm_phase": "EXPLOSION" | "RESTRICTION" | "STABLE",
// // // //   "predictions": [
// // // //     ${patterns
// // // //       .map((p) => {
// // // //         // ── Monte Carlo ──────────────────────────────────────────
// // // //         const hybridResult = predictHybridMonteCarlo(matches, p.home, p.away);

// // // //         const topScoresFiltered = hybridResult
// // // //           .filter((s) => s.prob > 0.03)
// // // //           .slice(0, 8);

// // // //         const totalProb =
// // // //           topScoresFiltered.reduce((acc, s) => acc + s.prob, 0) || 1;

// // // //         // ── Probabilités de base ─────────────────────────────────
// // // //         let home_win_prob =
// // // //           topScoresFiltered.reduce((acc, s) => {
// // // //             const [h, a] = s.score.split("-").map(Number);
// // // //             return h > a ? acc + s.prob : acc;
// // // //           }, 0) / totalProb;

// // // //         let draw_prob =
// // // //           topScoresFiltered.reduce((acc, s) => {
// // // //             const [h, a] = s.score.split("-").map(Number);
// // // //             return h === a ? acc + s.prob : acc;
// // // //           }, 0) / totalProb;

// // // //         let away_win_prob =
// // // //           topScoresFiltered.reduce((acc, s) => {
// // // //             const [h, a] = s.score.split("-").map(Number);
// // // //             return h < a ? acc + s.prob : acc;
// // // //           }, 0) / totalProb;

// // // //         let over_25_prob =
// // // //           topScoresFiltered.reduce((acc, s) => {
// // // //             const [h, a] = s.score.split("-").map(Number);
// // // //             return h + a > 2 ? acc + s.prob : acc;
// // // //           }, 0) / totalProb;

// // // //         let btts_prob =
// // // //           topScoresFiltered.reduce((acc, s) => {
// // // //             const [h, a] = s.score.split("-").map(Number);
// // // //             return h > 0 && a > 0 ? acc + s.prob : acc;
// // // //           }, 0) / totalProb;

// // // //         // ── Over 3.5 et Over 4.5 ────────────────────────────────
// // // //         const { over_35_prob, over_45_prob } = computeOverProbs(
// // // //           topScoresFiltered,
// // // //           totalProb,
// // // //         );

// // // //         // ── Points depuis les patterns ───────────────────────────
// // // //         const homePts = extractPts(p.home_pattern);
// // // //         const awayPts = extractPts(p.away_pattern);

// // // //         // ── Multiplicateur général (écart de points) ─────────────
// // // //         const patternDiff = homePts - awayPts;
// // // //         const patternMultiplier = Math.max(
// // // //           0.8,
// // // //           Math.min(1.3, 1 + patternDiff / 30),
// // // //         );

// // // //         home_win_prob = Math.min(0.9, home_win_prob * patternMultiplier);
// // // //         away_win_prob = Math.min(0.9, away_win_prob / patternMultiplier);

// // // //         // ── Complémentarité (6 règles + bonus) ───────────────────
// // // //         const comp = analyzePatternComplementarity(
// // // //           p.home,
// // // //           p.away,
// // // //           p.home_pattern,
// // // //           p.away_pattern,
// // // //           homePts,
// // // //           awayPts,
// // // //           matches,
// // // //         );

// // // //         home_win_prob = Math.min(0.9, home_win_prob * comp.multiplier);
// // // //         away_win_prob = Math.min(0.9, away_win_prob / comp.multiplier);

// // // //         // Boost over_25 si Double X Convergence
// // // //         over_25_prob = Math.min(
// // // //           1,
// // // //           over_25_prob *
// // // //             (comp.complementarityType === "DOUBLE_X_CONVERGENCE" ? 1.05 : 1),
// // // //         );

// // // //         // Boost btts si Clean Sheet Wipe ou Outsider Rebound
// // // //         btts_prob = Math.min(
// // // //           1,
// // // //           btts_prob *
// // // //             (comp.complementarityType === "CLEAN_SHEET_WIPE" ||
// // // //             comp.complementarityType === "OUTSIDER_REBOUND"
// // // //               ? 1.05
// // // //               : 1),
// // // //         );

// // // //         // ── Boost BANKER ─────────────────────────────────────────
// // // //         const bankerResult = applyBankerBoost(
// // // //           p.home,
// // // //           p.away,
// // // //           homePts,
// // // //           awayPts,
// // // //           home_win_prob,
// // // //           away_win_prob,
// // // //         );
// // // //         home_win_prob = bankerResult.home_win_prob;
// // // //         away_win_prob = bankerResult.away_win_prob;
// // // //         const banker_flag = bankerResult.banker_flag;

// // // //         // ── Résultat final ────────────────────────────────────────
// // // //         const predicted_winner =
// // // //           home_win_prob > away_win_prob && home_win_prob > draw_prob
// // // //             ? "home"
// // // //             : away_win_prob > home_win_prob && away_win_prob > draw_prob
// // // //               ? "away"
// // // //               : "draw";

// // // //         const winner_prob = Math.max(home_win_prob, away_win_prob, draw_prob);

// // // //         const confidence =
// // // //           winner_prob >= 0.65 ? "high" : winner_prob >= 0.5 ? "medium" : "low";

// // // //         const volatility_flag =
// // // //           winner_prob < 0.5 && Math.abs(home_win_prob - away_win_prob) < 0.1;

// // // //         const logic_applied = [
// // // //           "HYBRID_POISSON_MARKOV_MONTE_CARLO",
// // // //           "PATTERN_MULTIPLIER",
// // // //           comp.complementarityType ?? "NO_COMPLEMENTARITY",
// // // //           banker_flag ? "BANKER_BOOST" : null,
// // // //         ]
// // // //           .filter(Boolean)
// // // //           .join(" | ");

// // // //         return `{
// // // //   "home": "${p.home}",
// // // //   "away": "${p.away}",
// // // //   "home_pattern": "${p.home_pattern}",
// // // //   "away_pattern": "${p.away_pattern}",
// // // //   "home_last5": ${JSON.stringify(comp.home_last5)},
// // // //   "away_last5": ${JSON.stringify(comp.away_last5)},
// // // //   "complementarity_type": "${comp.complementarityType ?? "NONE"}",
// // // //   "complementarity_details": "${comp.details}",
// // // //   "banker_flag": "${banker_flag ?? ""}",
// // // //   "home_win_prob": ${home_win_prob.toFixed(2)},
// // // //   "draw_prob": ${draw_prob.toFixed(2)},
// // // //   "away_win_prob": ${away_win_prob.toFixed(2)},
// // // //   "over_25_prob": ${over_25_prob.toFixed(2)},
// // // //   "over_35_prob": ${over_35_prob.toFixed(2)},
// // // //   "over_45_prob": ${over_45_prob.toFixed(2)},
// // // //   "btts_prob": ${btts_prob.toFixed(2)},
// // // //   "predicted_winner": "${predicted_winner}",
// // // //   "top_scores": ${JSON.stringify(topScoresFiltered.slice(0, 3))},
// // // //   "logic_applied": "${logic_applied}",
// // // //   "confidence": "${confidence}",
// // // //   "value_bet_suggestion": "${banker_flag ?? (winner_prob >= 0.65 ? "💎 BANKER" : "VALUE BET")}",
// // // //   "volatility_flag": ${volatility_flag}
// // // // }`;
// // // //       })
// // // //       .join(",\n")}
// // // //   ]
// // // // }`;
// // // // }

// // // // ///::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// // // // // } // ─── ROUTER ──────────────────────────────────────────────────────────────────
// // // // export function buildPredictionPrompt(
// // // //   matches: Match[],
// // // //   fixtures: Fixture[],
// // // //   day: number,
// // // //   mode: AIMode = "full",
// // // // ): string {
// // // //   return buildFullPrompt(matches, fixtures, day);
// // // // }

// // // import { Match, Fixture } from "@/types";
// // // import { AIMode } from "@/types/aiMode";
// // // import { computeAllPatterns } from "./computePatterns";

// // // // ============================================================
// // // // TYPES
// // // // ============================================================
// // // type MatchResult = "1" | "X" | "0";

// // // interface Match {
// // //   home: string;
// // //   away: string;
// // //   home_goals: number;
// // //   away_goals: number;
// // //   home_score?: number;
// // //   away_score?: number;
// // //   day?: number;
// // // }

// // // interface Fixture {
// // //   home: string;
// // //   away: string;
// // // }

// // // interface PatternData {
// // //   home: string;
// // //   away: string;
// // //   home_pattern: string;
// // //   away_pattern: string;
// // // }

// // // interface ScorePrediction {
// // //   score: string;
// // //   prob: number;
// // // }

// // // interface ComplementarityResult {
// // //   multiplier: number;
// // //   complementarityType: string | null;
// // //   details: string;
// // //   home_last5: MatchResult[];
// // //   away_last5: MatchResult[];
// // // }

// // // // ============================================================
// // // // BANKERS — équipes premium
// // // // ============================================================
// // // const BANKER_TEAMS = ["Manchester Blue", "Liverpool", "London Reds"];

// // // // ============================================================
// // // // MATH UTILS
// // // // ============================================================
// // // function factorial(n: number): number {
// // //   if (n === 0) return 1;
// // //   let r = 1;
// // //   for (let i = 1; i <= n; i++) r *= i;
// // //   return r;
// // // }

// // // function poisson(lambda: number, k: number): number {
// // //   return (Math.pow(lambda, k) * Math.exp(-lambda)) / factorial(k);
// // // }

// // // // ============================================================
// // // // MODULE 0 — CHAOS DETECTOR
// // // // Détecte si la ligue est dans une phase RNG instable
// // // // Basé sur : variance des buts + fréquence d'inversion de résultats
// // // // ============================================================
// // // function computeChaosIndex(matches: Match[]): number {
// // //   if (matches.length < 5) return 0;

// // //   const last20 = matches.slice(-20);
// // //   const goals = last20.map((m) => m.home_goals + m.away_goals);

// // //   const mean = goals.reduce((a, b) => a + b, 0) / goals.length;
// // //   const variance =
// // //     goals.reduce((a, g) => a + (g - mean) ** 2, 0) / goals.length;

// // //   // Fréquence de changement du vainqueur (home win → away win → ...)
// // //   const switches =
// // //     last20.filter(
// // //       (m, i) =>
// // //         i > 0 &&
// // //         m.home_goals > m.away_goals !==
// // //           last20[i - 1].home_goals > last20[i - 1].away_goals,
// // //     ).length / last20.length;

// // //   // Normaliser la variance (buts virtuels : 0-6, variance max ~9)
// // //   const normalizedVariance = Math.min(variance / 4, 1);

// // //   return normalizedVariance * 0.5 + switches * 0.5;
// // // }

// // // // ============================================================
// // // // MODULE 1 — WINDOW DETECTOR
// // // // Détecte les fenêtres de matchs statistiquement stables
// // // // Concept : Sliding Window sur l'index de chaos
// // // // ============================================================
// // // function findStableWindows(matches: Match[]): { start: number; end: number }[] {
// // //   const windowSize = 5;
// // //   const windows: { start: number; end: number }[] = [];

// // //   for (let i = 0; i <= matches.length - windowSize; i++) {
// // //     const slice = matches.slice(i, i + windowSize);
// // //     const chaos = computeChaosIndex(slice);

// // //     if (chaos < 0.35) {
// // //       windows.push({ start: i, end: i + windowSize - 1 });
// // //     }
// // //   }

// // //   return windows;
// // // }

// // // function isInsideStableWindow(
// // //   matchIndex: number,
// // //   windows: { start: number; end: number }[],
// // // ): boolean {
// // //   return windows.some((w) => matchIndex >= w.start && matchIndex <= w.end);
// // // }

// // // // ============================================================
// // // // MODULE 2 — DAY PRESSURE / STATISTICAL CORRECTION ENGINE
// // // // Détecte la pression statistique du moteur sur Home/Draw/Away
// // // // Concept : Probabilité conditionnelle — rééquilibrage si déséquilibre
// // // // ============================================================
// // // function computeDayPressure(dayMatches: Match[]): {
// // //   homePressure: number;
// // //   drawPressure: number;
// // //   awayPressure: number;
// // // } {
// // //   if (!dayMatches || dayMatches.length === 0) {
// // //     return { homePressure: 0.45, drawPressure: 0.25, awayPressure: 0.3 };
// // //   }

// // //   const home = dayMatches.filter((m) => m.home_goals > m.away_goals).length;
// // //   const draw = dayMatches.filter((m) => m.home_goals === m.away_goals).length;
// // //   const away = dayMatches.filter((m) => m.home_goals < m.away_goals).length;
// // //   const total = dayMatches.length;

// // //   return {
// // //     homePressure: home / total,
// // //     drawPressure: draw / total,
// // //     awayPressure: away / total,
// // //   };
// // // }

// // // function applyDayPressureCorrection(
// // //   home_win_prob: number,
// // //   draw_prob: number,
// // //   away_win_prob: number,
// // //   pressure: ReturnType<typeof computeDayPressure>,
// // // ): { home_win_prob: number; draw_prob: number; away_win_prob: number } {
// // //   // Si les homes gagnent trop → correction vers équilibre
// // //   if (pressure.homePressure > 0.7) {
// // //     home_win_prob *= 0.9;
// // //     draw_prob *= 1.05;
// // //     away_win_prob *= 1.05;
// // //   }

// // //   // Si les away gagnent trop → correction vers équilibre
// // //   if (pressure.awayPressure > 0.7) {
// // //     away_win_prob *= 0.9;
// // //     home_win_prob *= 1.05;
// // //     draw_prob *= 1.02;
// // //   }

// // //   // Si trop de nuls → correction
// // //   if (pressure.drawPressure > 0.55) {
// // //     draw_prob *= 0.9;
// // //     home_win_prob *= 1.05;
// // //     away_win_prob *= 1.05;
// // //   }

// // //   // Normaliser pour que la somme reste ≈ 1
// // //   const sum = home_win_prob + draw_prob + away_win_prob;
// // //   return {
// // //     home_win_prob: home_win_prob / sum,
// // //     draw_prob: draw_prob / sum,
// // //     away_win_prob: away_win_prob / sum,
// // //   };
// // // }

// // // // ============================================================
// // // // MODULE 3 — MONTE CARLO CORRIGÉ
// // // // Correction du biais Math.random() via distribution Poisson normalisée
// // // // On limite les buts à maxGoals=6 et on normalise la distribution
// // // // ============================================================
// // // function poissonGoalDistribution(lambda: number, maxGoals = 6): number[] {
// // //   const probs: number[] = [];

// // //   for (let k = 0; k <= maxGoals; k++) {
// // //     probs.push(poisson(lambda, k));
// // //   }

// // //   const sum = probs.reduce((a, b) => a + b, 0);
// // //   return probs.map((p) => p / sum); // Normalisation
// // // }

// // // function randomPick(dist: number[]): number {
// // //   const r = Math.random();
// // //   let acc = 0;
// // //   for (let i = 0; i < dist.length; i++) {
// // //     acc += dist[i];
// // //     if (r <= acc) return i;
// // //   }
// // //   return dist.length - 1;
// // // }

// // // // Monte Carlo corrigé — distribution Poisson normalisée
// // // function simulateMatchImproved(
// // //   home_xg: number,
// // //   away_xg: number,
// // // ): { homeGoals: number; awayGoals: number } {
// // //   const homeDist = poissonGoalDistribution(home_xg);
// // //   const awayDist = poissonGoalDistribution(away_xg);
// // //   return {
// // //     homeGoals: randomPick(homeDist),
// // //     awayGoals: randomPick(awayDist),
// // //   };
// // // }

// // // function monteCarloSimulationImproved(
// // //   home_xg: number,
// // //   away_xg: number,
// // //   simulations = 50000,
// // // ): Record<string, number> {
// // //   const scoreMap: Record<string, number> = {};

// // //   for (let i = 0; i < simulations; i++) {
// // //     const result = simulateMatchImproved(home_xg, away_xg);
// // //     const score = `${result.homeGoals}-${result.awayGoals}`;
// // //     scoreMap[score] = (scoreMap[score] || 0) + 1;
// // //   }

// // //   return scoreMap;
// // // }

// // // // ============================================================
// // // // MODULE 4 — PATTERN ENGINE CORRIGÉ (Z-Score)
// // // // Filtre les faux patterns (Apophenia) avec un Z-score > 1.2
// // // // Concept : Seul un pattern statistiquement significatif est retenu
// // // // ============================================================
// // // interface ScorePatternStable {
// // //   score: string;
// // //   frequency: number;
// // //   zscore: number;
// // // }

// // // function detectScorePatternsStable(matches: Match[]): ScorePatternStable[] {
// // //   const map: Record<string, number> = {};

// // //   for (const m of matches) {
// // //     const score = `${m.home_goals}-${m.away_goals}`;
// // //     map[score] = (map[score] || 0) + 1;
// // //   }

// // //   const total = matches.length;
// // //   // Espérance : si 20 scores possibles, chaque score apparaît total/20 fois
// // //   const expected = total / 20;

// // //   const patterns = Object.entries(map)
// // //     .map(([score, count]) => {
// // //       const z = (count - expected) / Math.sqrt(Math.max(expected, 1));
// // //       return { score, frequency: count, zscore: z };
// // //     })
// // //     .filter((p) => p.zscore > 1.2) // Seuil de significativité statistique
// // //     .sort((a, b) => b.frequency - a.frequency);

// // //   return patterns.slice(0, 10);
// // // }

// // // // ============================================================
// // // // MODULE 5 — PATTERN BONUS CORRIGÉ (Z-score based)
// // // // Remplace le bonus agressif /maxFreq par un bonus doux via zscore
// // // // ============================================================
// // // function applyPatternBonusStable(
// // //   scores: { score: string; prob: number }[],
// // //   patterns: ScorePatternStable[],
// // // ): { score: string; prob: number }[] {
// // //   const map: Record<string, number> = {};

// // //   for (const p of patterns) {
// // //     map[p.score] = p.zscore;
// // //   }

// // //   return scores
// // //     .map((s) => {
// // //       let weight = 1;
// // //       if (map[s.score] !== undefined) {
// // //         // Bonus plafonné à 0.15 (vs 0.3 avant)
// // //         weight += Math.min(0.15, map[s.score] * 0.05);
// // //       }
// // //       return { score: s.score, prob: s.prob * weight };
// // //     })
// // //     .sort((a, b) => b.prob - a.prob);
// // // }

// // // // ============================================================
// // // // MODULE 6 — CONFIDENCE FILTER GLOBAL
// // // // Supprime les matchs trop équilibrés (trop peu de signal)
// // // // ============================================================
// // // function computePredictionConfidence(
// // //   homeProb: number,
// // //   drawProb: number,
// // //   awayProb: number,
// // // ): number {
// // //   const max = Math.max(homeProb, drawProb, awayProb);
// // //   const diff = Math.abs(homeProb - awayProb);
// // //   return max * diff;
// // // }

// // // // ============================================================
// // // // STATS ÉQUIPES & LIGUE
// // // // ============================================================
// // // function computeTeamStats(matches: Match[]) {
// // //   const stats: Record<
// // //     string,
// // //     {
// // //       matches: number;
// // //       goals_scored: number;
// // //       goals_conceded: number;
// // //       attack: number;
// // //       defense: number;
// // //     }
// // //   > = {};

// // //   for (const m of matches) {
// // //     if (!stats[m.home])
// // //       stats[m.home] = {
// // //         matches: 0,
// // //         goals_scored: 0,
// // //         goals_conceded: 0,
// // //         attack: 0,
// // //         defense: 0,
// // //       };
// // //     if (!stats[m.away])
// // //       stats[m.away] = {
// // //         matches: 0,
// // //         goals_scored: 0,
// // //         goals_conceded: 0,
// // //         attack: 0,
// // //         defense: 0,
// // //       };

// // //     stats[m.home].matches++;
// // //     stats[m.away].matches++;

// // //     stats[m.home].goals_scored += m.home_goals;
// // //     stats[m.home].goals_conceded += m.away_goals;

// // //     stats[m.away].goals_scored += m.away_goals;
// // //     stats[m.away].goals_conceded += m.home_goals;
// // //   }

// // //   for (const t of Object.values(stats)) {
// // //     t.attack = t.goals_scored / Math.max(t.matches, 1);
// // //     t.defense = t.goals_conceded / Math.max(t.matches, 1);
// // //   }

// // //   return stats;
// // // }

// // // function computeLeagueStats(matches: Match[]) {
// // //   let homeGoals = 0,
// // //     awayGoals = 0;
// // //   for (const m of matches) {
// // //     homeGoals += m.home_goals;
// // //     awayGoals += m.away_goals;
// // //   }
// // //   return {
// // //     avgGoalsHome: homeGoals / Math.max(matches.length, 1),
// // //     avgGoalsAway: awayGoals / Math.max(matches.length, 1),
// // //   };
// // // }

// // // function computeTeamStrength(
// // //   stats: ReturnType<typeof computeTeamStats>,
// // //   league: ReturnType<typeof computeLeagueStats>,
// // // ) {
// // //   const strengths: Record<string, { attack: number; defense: number }> = {};
// // //   for (const [teamName, t] of Object.entries(stats)) {
// // //     strengths[teamName] = {
// // //       attack: t.attack / (league.avgGoalsHome || 1),
// // //       defense: t.defense / (league.avgGoalsAway || 1),
// // //     };
// // //   }
// // //   return strengths;
// // // }

// // // function expectedGoalsAdvanced(
// // //   home: { attack: number; defense: number },
// // //   away: { attack: number; defense: number },
// // //   league: ReturnType<typeof computeLeagueStats>,
// // // ) {
// // //   const homeAdvantage = 1.15;
// // //   const home_xg =
// // //     league.avgGoalsHome * home.attack * away.defense * homeAdvantage;
// // //   const away_xg = league.avgGoalsAway * away.attack * home.defense;
// // //   return {
// // //     home_xg: Math.max(home_xg, 0.1),
// // //     away_xg: Math.max(away_xg, 0.1),
// // //   };
// // // }

// // // function scoreProbabilities(
// // //   scoreMap: Record<string, number>,
// // //   simulations = 50000,
// // // ): { score: string; prob: number }[] {
// // //   const scores = Object.entries(scoreMap).map(([score, count]) => ({
// // //     score,
// // //     prob: count / simulations,
// // //   }));
// // //   scores.sort((a, b) => b.prob - a.prob);
// // //   return scores;
// // // }

// // // // Markov momentum inchangé
// // // function applyMarkovBonus(
// // //   scores: { score: string; prob: number }[],
// // //   homeMomentum = 0.5,
// // //   awayMomentum = 0.5,
// // // ): { score: string; prob: number }[] {
// // //   return scores
// // //     .map((s) => {
// // //       const [h, a] = s.score.split("-").map(Number);
// // //       let bonus = 1;
// // //       if (homeMomentum > awayMomentum && h > a) bonus += 0.15;
// // //       if (awayMomentum > homeMomentum && a > h) bonus += 0.15;
// // //       return { score: s.score, prob: s.prob * bonus };
// // //     })
// // //     .sort((a, b) => b.prob - a.prob);
// // // }

// // // // ============================================================
// // // // FONCTION HYBRIDE MONTE CARLO — VERSION AMÉLIORÉE
// // // // ============================================================
// // // export function predictHybridMonteCarlo(
// // //   matches: Match[],
// // //   home: string,
// // //   away: string,
// // // ) {
// // //   const stats = computeTeamStats(matches);
// // //   const league = computeLeagueStats(matches);
// // //   const strength = computeTeamStrength(stats, league);

// // //   // Fallback si équipe inconnue
// // //   const homeStrength = strength[home] ?? { attack: 1.0, defense: 1.0 };
// // //   const awayStrength = strength[away] ?? { attack: 1.0, defense: 1.0 };

// // //   const { home_xg, away_xg } = expectedGoalsAdvanced(
// // //     homeStrength,
// // //     awayStrength,
// // //     league,
// // //   );

// // //   // Patterns corrigés (Z-score)
// // //   const patterns = detectScorePatternsStable(matches);

// // //   // Monte Carlo corrigé
// // //   const simulation = monteCarloSimulationImproved(home_xg, away_xg, 50000);
// // //   let scores = scoreProbabilities(simulation, 50000);

// // //   // Pattern bonus corrigé (Z-score, plafonné à 0.15)
// // //   scores = applyPatternBonusStable(scores, patterns);

// // //   // Markov momentum
// // //   scores = applyMarkovBonus(scores, 0.6, 0.4);

// // //   return scores.slice(0, 6);
// // // }

// // // // ============================================================
// // // // UTILS PATTERNS & HISTORIQUE
// // // // ============================================================
// // // function getLast5Results(teamName: string, matches: Match[]): MatchResult[] {
// // //   const results: MatchResult[] = [];
// // //   const reversedMatches = [...matches].reverse();

// // //   for (const match of reversedMatches) {
// // //     if (results.length >= 5) break;

// // //     const isHome = match.home === teamName;
// // //     const isAway = match.away === teamName;
// // //     if (!isHome && !isAway) continue;

// // //     const hg = match.home_goals ?? match.home_score ?? 0;
// // //     const ag = match.away_goals ?? match.away_score ?? 0;

// // //     if (hg === ag) results.push("X");
// // //     else if (hg > ag) results.push(isHome ? "1" : "0");
// // //     else results.push(isHome ? "0" : "1");
// // //   }

// // //   while (results.length < 5) results.push("X");
// // //   return results;
// // // }

// // // function parsePatternString(pattern: string): MatchResult[] {
// // //   const seqMatch = pattern.match(/^([01X](?:-[01X])*)/);
// // //   if (!seqMatch) return ["X", "X", "X", "X", "X"];
// // //   const parts = seqMatch[1].split("-") as MatchResult[];
// // //   while (parts.length < 5) parts.push("X");
// // //   return parts.slice(0, 5);
// // // }

// // // function extractPts(pattern: string): number {
// // //   const match = pattern.match(/\((\d+)\s*pts?\)/i);
// // //   return match ? parseInt(match[1], 10) : 7;
// // // }

// // // // ============================================================
// // // // COMPLÉMENTARITÉ (6 règles + bonus MOMENTUM CLASH)
// // // // ============================================================
// // // function analyzePatternComplementarity(
// // //   homeTeam: string,
// // //   awayTeam: string,
// // //   homePatternStr: string,
// // //   awayPatternStr: string,
// // //   homePts: number,
// // //   awayPts: number,
// // //   matches: Match[],
// // // ): ComplementarityResult {
// // //   const home_real = getLast5Results(homeTeam, matches);
// // //   const away_real = getLast5Results(awayTeam, matches);

// // //   const home_parsed = parsePatternString(homePatternStr);
// // //   const away_parsed = parsePatternString(awayPatternStr);

// // //   const hasEnoughHistory = (seq: MatchResult[]) =>
// // //     seq.filter((r) => r !== "X").length >= 3;

// // //   const home_seq = hasEnoughHistory(home_real) ? home_real : home_parsed;
// // //   const away_seq = hasEnoughHistory(away_real) ? away_real : away_parsed;

// // //   const homeWins = home_seq.filter((r) => r === "1").length;
// // //   const homeDraws = home_seq.filter((r) => r === "X").length;
// // //   const awayWins = away_seq.filter((r) => r === "1").length;
// // //   const awayDraws = away_seq.filter((r) => r === "X").length;
// // //   const awayLosses = away_seq.filter((r) => r === "0").length;

// // //   let multiplier = 1.0;
// // //   let complementarityType: string | null = null;
// // //   let details = "";

// // //   if (homeWins >= 3 && awayLosses >= 3) {
// // //     multiplier = 1.12;
// // //     complementarityType = "MIRROR_COMPENSATION";
// // //     details = `Home ${homeWins}/5 victoires | Away ${awayLosses}/5 défaites`;
// // //   } else if (home_seq.join("") !== away_seq.join("") && homeWins === awayWins) {
// // //     multiplier = 1.05;
// // //     complementarityType = "SYMMETRY_BREAK";
// // //     details = `Même nb de victoires (${homeWins}) sur 5 — nul probable`;
// // //   } else if (home_seq.slice(0, 3).every((r) => r === "1")) {
// // //     multiplier = 1.06;
// // //     complementarityType = "CLEAN_SHEET_WIPE";
// // //     details = `Home imbattu sur ses 3 derniers [${home_seq.slice(0, 3).join("-")}]`;
// // //   } else if (
// // //     home_seq[0] === "1" &&
// // //     home_seq[1] === "1" &&
// // //     home_seq[2] === "1" &&
// // //     home_seq[3] === "X" &&
// // //     home_seq[4] === "0"
// // //   ) {
// // //     multiplier = 1.07;
// // //     complementarityType = "CYCLE_3_1_1";
// // //     details = `Home en cycle stable [${home_seq.join("-")}] — Banker`;
// // //   } else if (homeDraws >= 2 && awayDraws >= 2) {
// // //     multiplier = 1.05;
// // //     complementarityType = "DOUBLE_X_CONVERGENCE";
// // //     details = `Home ${homeDraws} nuls | Away ${awayDraws} nuls sur 5`;
// // //   } else if (
// // //     Math.min(homePts, awayPts) <= 3 &&
// // //     Math.abs(homePts - awayPts) >= 5
// // //   ) {
// // //     const weakSeq = homePts < awayPts ? home_seq : away_seq;
// // //     const weakName = homePts < awayPts ? homeTeam : awayTeam;
// // //     if (weakSeq.slice(0, 3).every((r) => r === "0")) {
// // //       multiplier = 1.08;
// // //       complementarityType = "OUTSIDER_REBOUND";
// // //       details = `${weakName} (${Math.min(homePts, awayPts)} pts) — 3 défaites → rebond attendu`;
// // //     }
// // //   }

// // //   if (!complementarityType && homeWins >= 4 && awayWins >= 4) {
// // //     multiplier = 1.03;
// // //     complementarityType = "MOMENTUM_CLASH";
// // //     details = `Choc de leaders — Home ${homeWins}/5 | Away ${awayWins}/5`;
// // //   }

// // //   return {
// // //     multiplier,
// // //     complementarityType,
// // //     details,
// // //     home_last5: home_seq,
// // //     away_last5: away_seq,
// // //   };
// // // }

// // // // ============================================================
// // // // BANKER BOOST
// // // // ============================================================
// // // function applyBankerBoost(
// // //   homeTeam: string,
// // //   awayTeam: string,
// // //   homePts: number,
// // //   awayPts: number,
// // //   home_win_prob: number,
// // //   away_win_prob: number,
// // // ): {
// // //   home_win_prob: number;
// // //   away_win_prob: number;
// // //   banker_flag: string | null;
// // // } {
// // //   let banker_flag: string | null = null;

// // //   if (BANKER_TEAMS.includes(homeTeam) && homePts > 9) {
// // //     home_win_prob = Math.min(0.92, home_win_prob * 1.15);
// // //     away_win_prob = Math.max(0.05, away_win_prob * 0.85);
// // //     banker_flag = `💎 BANKER DOMICILE — ${homeTeam} (${homePts} pts)`;
// // //   } else if (BANKER_TEAMS.includes(homeTeam) && homePts <= 4) {
// // //     home_win_prob = Math.min(0.9, home_win_prob * 1.1);
// // //     banker_flag = `💎 BANKER REBOND — ${homeTeam} (${homePts} pts)`;
// // //   } else if (BANKER_TEAMS.includes(awayTeam) && awayPts > 9) {
// // //     away_win_prob = Math.min(0.92, away_win_prob * 1.1);
// // //     home_win_prob = Math.max(0.05, home_win_prob * 0.9);
// // //     banker_flag = `💎 BANKER VISITEUR — ${awayTeam} (${awayPts} pts)`;
// // //   }

// // //   return { home_win_prob, away_win_prob, banker_flag };
// // // }

// // // // ============================================================
// // // // OVER 3.5 / OVER 4.5
// // // // ============================================================
// // // function computeOverProbs(
// // //   topScoresFiltered: ScorePrediction[],
// // //   totalProb: number,
// // // ): { over_35_prob: number; over_45_prob: number } {
// // //   const over_35_prob =
// // //     topScoresFiltered.reduce((acc, s) => {
// // //       const [h, a] = s.score.split("-").map(Number);
// // //       return h + a > 3 ? acc + s.prob : acc;
// // //     }, 0) / totalProb;

// // //   const over_45_prob =
// // //     topScoresFiltered.reduce((acc, s) => {
// // //       const [h, a] = s.score.split("-").map(Number);
// // //       return h + a > 4 ? acc + s.prob : acc;
// // //     }, 0) / totalProb;

// // //   return { over_35_prob, over_45_prob };
// // // }

// // // // ============================================================
// // // // NETTOYEURS
// // // // ============================================================
// // // function cleanMatchees(matches: Match[]): string[] {
// // //   return matches.map((m, i) => {
// // //     const round = String(m.day ?? 0).padStart(2, "0");
// // //     return `[${String(i + 1).padStart(3, "0")}] J${round} | ${m.home.padEnd(22)} ${m.home_goals}-${m.away_goals}  ${m.away}`;
// // //   });
// // // }

// // // // ============================================================
// // // // buildFullPrompt — PIPELINE COMPLET OPTIMISÉ
// // // //
// // // // Ordre du pipeline :
// // // //   1. CHAOS DETECTOR    → bloque les journées instables
// // // //   2. WINDOW DETECTOR   → marque les zones stables
// // // //   3. Poisson xG + Monte Carlo corrigé
// // // //   4. Pattern Z-score + Markov
// // // //   5. DAY PRESSURE CORRECTION
// // // //   6. Complémentarité + Banker
// // // //   7. CONFIDENCE FILTER global
// // // // ============================================================
// // // export function buildFullPrompt(
// // //   matches: Match[],
// // //   fixtures: Fixture[],
// // //   day: number,
// // // ): string {
// // //   // ── ÉTAPE 1 : CHAOS DETECTOR ──────────────────────────────
// // //   // On calcule l'index de chaos mais on NE bloque JAMAIS les prédictions.
// // //   // Si la journée est chaotique, on affiche un avertissement dans chaque
// // //   // prédiction (chaos_warning) et on marque la confidence "chaotic" au lieu
// // //   // de "high" — l'utilisateur voit tout mais sait qu'il ne doit pas jouer.
// // //   const chaosIndex = computeChaosIndex(matches);
// // //   const isChaotic = chaosIndex > 0.65;

// // //   // ── ÉTAPE 2 : WINDOW DETECTOR ─────────────────────────────
// // //   const stableWindows = findStableWindows(matches);

// // //   // ── ÉTAPE 3 : DAY PRESSURE (sur les 10 derniers matchs) ───
// // //   const last10 = matches.slice(-10);
// // //   const dayPressure = computeDayPressure(last10);

// // //   // ── ÉTAPE 4 : PHASE DE LA LIGUE ───────────────────────────
// // //   const last20Goals = matches
// // //     .slice(-20)
// // //     .map((m) => m.home_goals + m.away_goals);
// // //   const avgGoals =
// // //     last20Goals.length > 0
// // //       ? last20Goals.reduce((a, b) => a + b, 0) / last20Goals.length
// // //       : 2.5;

// // //   const algorithm_phase = isChaotic
// // //     ? "CHAOTIC"
// // //     : avgGoals > 3.5
// // //       ? "EXPLOSION"
// // //       : avgGoals <= 2
// // //         ? "RESTRICTION"
// // //         : "STABLE";

// // //   // ── ÉTAPE 5 : PATTERNS & PROMPT ───────────────────────────
// // //   const mx = cleanMatchees(matches);
// // //   const patterns = computeAllPatterns(matches, fixtures);

// // //   const patternBlock = patterns
// // //     .map(
// // //       (p, i) =>
// // //         `  [${String(i + 1).padStart(2, "0")}] ${p.home.padEnd(22)} home_pattern: "${p.home_pattern}"` +
// // //         `\n        ${p.away.padEnd(22)} away_pattern: "${p.away_pattern}"`,
// // //     )
// // //     .join("\n");

// // //   // ── ÉTAPE 6 : GÉNÉRATION DES PRÉDICTIONS ──────────────────
// // //   const predictionsJSON = patterns
// // //     .map((p, patternIndex) => {
// // //       // ── Monte Carlo corrigé ──────────────────────────────
// // //       const hybridResult = predictHybridMonteCarlo(matches, p.home, p.away);

// // //       const topScoresFiltered = hybridResult
// // //         .filter((s) => s.prob > 0.03)
// // //         .slice(0, 8);

// // //       const totalProb =
// // //         topScoresFiltered.reduce((acc, s) => acc + s.prob, 0) || 1;

// // //       // ── Probabilités de base ─────────────────────────────
// // //       let home_win_prob =
// // //         topScoresFiltered.reduce((acc, s) => {
// // //           const [h, a] = s.score.split("-").map(Number);
// // //           return h > a ? acc + s.prob : acc;
// // //         }, 0) / totalProb;

// // //       let draw_prob =
// // //         topScoresFiltered.reduce((acc, s) => {
// // //           const [h, a] = s.score.split("-").map(Number);
// // //           return h === a ? acc + s.prob : acc;
// // //         }, 0) / totalProb;

// // //       let away_win_prob =
// // //         topScoresFiltered.reduce((acc, s) => {
// // //           const [h, a] = s.score.split("-").map(Number);
// // //           return h < a ? acc + s.prob : acc;
// // //         }, 0) / totalProb;

// // //       let over_25_prob =
// // //         topScoresFiltered.reduce((acc, s) => {
// // //           const [h, a] = s.score.split("-").map(Number);
// // //           return h + a > 2 ? acc + s.prob : acc;
// // //         }, 0) / totalProb;

// // //       let btts_prob =
// // //         topScoresFiltered.reduce((acc, s) => {
// // //           const [h, a] = s.score.split("-").map(Number);
// // //           return h > 0 && a > 0 ? acc + s.prob : acc;
// // //         }, 0) / totalProb;

// // //       const { over_35_prob, over_45_prob } = computeOverProbs(
// // //         topScoresFiltered,
// // //         totalProb,
// // //       );

// // //       // ── Points depuis les patterns ────────────────────────
// // //       const homePts = extractPts(p.home_pattern);
// // //       const awayPts = extractPts(p.away_pattern);

// // //       // ── Multiplicateur écart de points ───────────────────
// // //       const patternDiff = homePts - awayPts;
// // //       const patternMultiplier = Math.max(
// // //         0.8,
// // //         Math.min(1.3, 1 + patternDiff / 30),
// // //       );

// // //       home_win_prob = Math.min(0.9, home_win_prob * patternMultiplier);
// // //       away_win_prob = Math.min(0.9, away_win_prob / patternMultiplier);

// // //       // ── Complémentarité ───────────────────────────────────
// // //       const comp = analyzePatternComplementarity(
// // //         p.home,
// // //         p.away,
// // //         p.home_pattern,
// // //         p.away_pattern,
// // //         homePts,
// // //         awayPts,
// // //         matches,
// // //       );

// // //       home_win_prob = Math.min(0.9, home_win_prob * comp.multiplier);
// // //       away_win_prob = Math.min(0.9, away_win_prob / comp.multiplier);

// // //       over_25_prob = Math.min(
// // //         1,
// // //         over_25_prob *
// // //           (comp.complementarityType === "DOUBLE_X_CONVERGENCE" ? 1.05 : 1),
// // //       );

// // //       btts_prob = Math.min(
// // //         1,
// // //         btts_prob *
// // //           (comp.complementarityType === "CLEAN_SHEET_WIPE" ||
// // //           comp.complementarityType === "OUTSIDER_REBOUND"
// // //             ? 1.05
// // //             : 1),
// // //       );

// // //       // ── DAY PRESSURE CORRECTION ───────────────────────────
// // //       const corrected = applyDayPressureCorrection(
// // //         home_win_prob,
// // //         draw_prob,
// // //         away_win_prob,
// // //         dayPressure,
// // //       );
// // //       home_win_prob = corrected.home_win_prob;
// // //       draw_prob = corrected.draw_prob;
// // //       away_win_prob = corrected.away_win_prob;

// // //       // ── BANKER BOOST ──────────────────────────────────────
// // //       const bankerResult = applyBankerBoost(
// // //         p.home,
// // //         p.away,
// // //         homePts,
// // //         awayPts,
// // //         home_win_prob,
// // //         away_win_prob,
// // //       );
// // //       home_win_prob = bankerResult.home_win_prob;
// // //       away_win_prob = bankerResult.away_win_prob;
// // //       const banker_flag = bankerResult.banker_flag;

// // //       // ── WINDOW CHECK ──────────────────────────────────────
// // //       // On utilise l'index du pattern pour vérifier si on est dans une fenêtre stable
// // //       const inStableWindow = isInsideStableWindow(
// // //         matches.length - patterns.length + patternIndex,
// // //         stableWindows,
// // //       );
// // //       const window_status = inStableWindow ? "STABLE_WINDOW" : "OUTSIDE_WINDOW";

// // //       // ── CONFIDENCE FILTER GLOBAL ──────────────────────────
// // //       const confidenceScore = computePredictionConfidence(
// // //         home_win_prob,
// // //         draw_prob,
// // //         away_win_prob,
// // //       );

// // //       // ── Résultat final ────────────────────────────────────
// // //       const predicted_winner =
// // //         home_win_prob > away_win_prob && home_win_prob > draw_prob
// // //           ? "home"
// // //           : away_win_prob > home_win_prob && away_win_prob > draw_prob
// // //             ? "away"
// // //             : "draw";

// // //       const winner_prob = Math.max(home_win_prob, away_win_prob, draw_prob);

// // //       // Confidence intègre le confidence filter ET la fenêtre stable.
// // //       // En phase CHAOTIC : les prédictions sont TOUJOURS affichées mais
// // //       // marquées "chaotic" → l'utilisateur voit les données sans jouer.
// // //       let confidence: string;
// // //       if (isChaotic) {
// // //         // Phase instable : on affiche tout, mais on indique clairement de ne pas jouer
// // //         confidence = confidenceScore < 0.15 ? "skip" : "chaotic";
// // //       } else if (confidenceScore < 0.15 || !inStableWindow) {
// // //         confidence = "skip";
// // //       } else if (winner_prob >= 0.65) {
// // //         confidence = "high";
// // //       } else if (winner_prob >= 0.5) {
// // //         confidence = "medium";
// // //       } else {
// // //         confidence = "low";
// // //       }

// // //       // Avertissement chaos visible sur chaque match
// // //       const chaos_warning = isChaotic
// // //         ? `⚠️ JOURNÉE CHAOTIQUE (chaos index: ${chaosIndex.toFixed(3)}) — Prédiction affichée à titre informatif, NE PAS JOUER`
// // //         : null;

// // //       const volatility_flag =
// // //         winner_prob < 0.5 && Math.abs(home_win_prob - away_win_prob) < 0.1;

// // //       const logic_applied = [
// // //         "CHAOS_DETECTOR",
// // //         "WINDOW_DETECTOR",
// // //         "DAY_PRESSURE_CORRECTION",
// // //         "HYBRID_POISSON_MARKOV_MONTE_CARLO_FIXED",
// // //         "PATTERN_ZSCORE_STABLE",
// // //         "PATTERN_MULTIPLIER",
// // //         comp.complementarityType ?? "NO_COMPLEMENTARITY",
// // //         banker_flag ? "BANKER_BOOST" : null,
// // //         "CONFIDENCE_FILTER",
// // //       ]
// // //         .filter(Boolean)
// // //         .join(" | ");

// // //       return `{
// // //   "home": "${p.home}",
// // //   "away": "${p.away}",
// // //   "home_pattern": "${p.home_pattern}",
// // //   "away_pattern": "${p.away_pattern}",
// // //   "home_last5": ${JSON.stringify(comp.home_last5)},
// // //   "away_last5": ${JSON.stringify(comp.away_last5)},
// // //   "complementarity_type": "${comp.complementarityType ?? "NONE"}",
// // //   "complementarity_details": "${comp.details}",
// // //   "banker_flag": "${banker_flag ?? ""}",
// // //   "window_status": "${window_status}",
// // //   "chaos_index": ${chaosIndex.toFixed(3)},
// // //   "chaos_warning": ${chaos_warning ? `"${chaos_warning}"` : "null"},
// // //   "day_pressure": ${JSON.stringify(dayPressure)},
// // //   "confidence_score": ${confidenceScore.toFixed(3)},
// // //   "home_win_prob": ${home_win_prob.toFixed(2)},
// // //   "draw_prob": ${draw_prob.toFixed(2)},
// // //   "away_win_prob": ${away_win_prob.toFixed(2)},
// // //   "over_25_prob": ${over_25_prob.toFixed(2)},
// // //   "over_35_prob": ${over_35_prob.toFixed(2)},
// // //   "over_45_prob": ${over_45_prob.toFixed(2)},
// // //   "btts_prob": ${btts_prob.toFixed(2)},
// // //   "predicted_winner": "${predicted_winner}",
// // //   "top_scores": ${JSON.stringify(topScoresFiltered.slice(0, 3))},
// // //   "logic_applied": "${logic_applied}",
// // //   "confidence": "${confidence}",
// // //   "value_bet_suggestion": "${
// // //     isChaotic
// // //       ? "⚠️ NE PAS JOUER — Phase chaotique"
// // //       : (banker_flag ??
// // //         (winner_prob >= 0.65
// // //           ? "💎 BANKER"
// // //           : confidence === "skip"
// // //             ? "⛔ SKIP"
// // //             : "VALUE BET"))
// // //   }",
// // //   "volatility_flag": ${volatility_flag}
// // // }`;
// // //     })
// // //     .join(",\n");

// // //   return `Tu es l'IA de Reverse Engineering RNG pour le VFL.
// // // Ton objectif est de filtrer les matchs pour n'extraire que les opportunités à > 70% de réussite, en utilisant le moteur :
// // // Chaos Detector → Window Detector → Day Pressure → Poisson xG → Monte Carlo corrigé → Pattern Z-score → Markov → Complémentarité → Banker → Confidence Filter

// // // 📊 CHAOS INDEX : ${chaosIndex.toFixed(3)} / 1.00 — Phase : ${algorithm_phase}
// // // 📊 DAY PRESSURE : Home ${(dayPressure.homePressure * 100).toFixed(0)}% | Draw ${(dayPressure.drawPressure * 100).toFixed(0)}% | Away ${(dayPressure.awayPressure * 100).toFixed(0)}%

// // // ==================================================
// // // 1. ANALYSE DE LA PHASE (DÉBIT DE LA LIGUE)
// // // ==================================================
// // // Phase actuelle : ${algorithm_phase} (Moy buts/match : ${avgGoals.toFixed(2)})
// // // - EXPLOSION (Moy > 3.5) : Priorise OVER 3.5 et BTTS.
// // // - RESTRICTION (Moy ≤ 2) : Priorise Under 2.5 et Clean Sheet.
// // // - STABLE : Priorise les Victoires sèches (1X2).

// // // ==================================================
// // // 2. IDENTIFICATION DES "BANKERS" (TIER 1)
// // // ==================================================
// // // Les équipes suivantes sont des BANKERS : Manchester Blue, Liverpool, London Reds.
// // // - Domicile avec Pattern > 9 pts → victoire boostée.
// // // - En rebond (Pattern ≤ 4 pts) → 💎 BANKER REBOND.

// // // ==================================================
// // // 3. CRITÈRES DE VALIDATION (FILTRE 70%)
// // // ==================================================
// // // Ne marque "Confidence: HIGH" que si :
// // // - confidence_score > 0.15
// // // - window_status = STABLE_WINDOW
// // // - Au moins 2 conditions ELO/Points/Complémentarité réunies
// // // - confidence ≠ "skip"

// // // ==================================================
// // // 4. PATTERNS PRÉCALCULÉS (SOURCE DE VÉRITÉ)
// // // ==================================================
// // // ${patternBlock}

// // // ═══════════════════════════════════════════════════
// // // RÉPONDS UNIQUEMENT EN JSON
// // // ═══════════════════════════════════════════════════
// // // {
// // //   "day": ${day},
// // //   "algorithm_phase": "${algorithm_phase}",
// // //   "chaos_index": ${chaosIndex.toFixed(3)},
// // //   "day_pressure": ${JSON.stringify(dayPressure)},
// // //   "predictions": [
// // // ${predictionsJSON}
// // //   ]
// // // }`;
// // // }

// // // // ============================================================
// // // // ROUTER
// // // // ============================================================
// // // export function buildPredictionPrompt(
// // //   matches: Match[],
// // //   fixtures: Fixture[],
// // //   day: number,
// // //   mode: AIMode = "full",
// // // ): string {
// // //   return buildFullPrompt(matches, fixtures, day);
// // // }

// // import { Match, Fixture } from "@/types";
// // import { AIMode } from "@/types/aiMode";
// // import { computeAllPatterns } from "./computePatterns";

// // // ============================================================
// // // TYPES
// // // ============================================================
// // type MatchResult = "1" | "X" | "0";

// // interface Match {
// //   home: string;
// //   away: string;
// //   home_goals: number;
// //   away_goals: number;
// //   home_score?: number;
// //   away_score?: number;
// //   day?: number;
// // }

// // interface Fixture {
// //   home: string;
// //   away: string;
// // }

// // interface PatternData {
// //   home: string;
// //   away: string;
// //   home_pattern: string;
// //   away_pattern: string;
// // }

// // interface ScorePrediction {
// //   score: string;
// //   prob: number;
// // }

// // interface ComplementarityResult {
// //   multiplier: number;
// //   complementarityType: string | null;
// //   details: string;
// //   home_last5: MatchResult[];
// //   away_last5: MatchResult[];
// // }

// // // ============================================================
// // // BANKERS — équipes premium
// // // ============================================================
// // const BANKER_TEAMS = ["Manchester Blue", "Liverpool", "London Reds"];

// // // ============================================================
// // // MATH UTILS
// // // ============================================================
// // function factorial(n: number): number {
// //   if (n === 0) return 1;
// //   let r = 1;
// //   for (let i = 1; i <= n; i++) r *= i;
// //   return r;
// // }

// // function poisson(lambda: number, k: number): number {
// //   return (Math.pow(lambda, k) * Math.exp(-lambda)) / factorial(k);
// // }

// // // ============================================================
// // // MODULE 0 — CHAOS DETECTOR
// // // Détecte si la ligue est dans une phase RNG instable
// // // Basé sur : variance des buts + fréquence d'inversion de résultats
// // // ============================================================
// // function computeChaosIndex(matches: Match[]): number {
// //   if (matches.length < 5) return 0;

// //   const last20 = matches.slice(-20);
// //   const goals = last20.map((m) => m.home_goals + m.away_goals);

// //   const mean = goals.reduce((a, b) => a + b, 0) / goals.length;
// //   const variance =
// //     goals.reduce((a, g) => a + (g - mean) ** 2, 0) / goals.length;

// //   // Fréquence de changement du vainqueur (home win → away win → ...)
// //   const switches =
// //     last20.filter(
// //       (m, i) =>
// //         i > 0 &&
// //         m.home_goals > m.away_goals !==
// //           last20[i - 1].home_goals > last20[i - 1].away_goals,
// //     ).length / last20.length;

// //   // Normaliser la variance (buts virtuels : 0-6, variance max ~9)
// //   const normalizedVariance = Math.min(variance / 4, 1);

// //   return normalizedVariance * 0.5 + switches * 0.5;
// // }

// // // ============================================================
// // // MODULE 1 — WINDOW DETECTOR
// // // Détecte les fenêtres de matchs statistiquement stables
// // // Concept : Sliding Window sur l'index de chaos
// // // ============================================================
// // function findStableWindows(matches: Match[]): { start: number; end: number }[] {
// //   const windowSize = 5;
// //   const windows: { start: number; end: number }[] = [];

// //   for (let i = 0; i <= matches.length - windowSize; i++) {
// //     const slice = matches.slice(i, i + windowSize);
// //     const chaos = computeChaosIndex(slice);

// //     if (chaos < 0.35) {
// //       windows.push({ start: i, end: i + windowSize - 1 });
// //     }
// //   }

// //   return windows;
// // }

// // function isInsideStableWindow(
// //   matchIndex: number,
// //   windows: { start: number; end: number }[],
// // ): boolean {
// //   return windows.some((w) => matchIndex >= w.start && matchIndex <= w.end);
// // }

// // // ============================================================
// // // MODULE 2 — DAY PRESSURE / STATISTICAL CORRECTION ENGINE
// // // Détecte la pression statistique du moteur sur Home/Draw/Away
// // // Concept : Probabilité conditionnelle — rééquilibrage si déséquilibre
// // // ============================================================
// // function computeDayPressure(dayMatches: Match[]): {
// //   homePressure: number;
// //   drawPressure: number;
// //   awayPressure: number;
// // } {
// //   if (!dayMatches || dayMatches.length === 0) {
// //     return { homePressure: 0.45, drawPressure: 0.25, awayPressure: 0.3 };
// //   }

// //   const home = dayMatches.filter((m) => m.home_goals > m.away_goals).length;
// //   const draw = dayMatches.filter((m) => m.home_goals === m.away_goals).length;
// //   const away = dayMatches.filter((m) => m.home_goals < m.away_goals).length;
// //   const total = dayMatches.length;

// //   return {
// //     homePressure: home / total,
// //     drawPressure: draw / total,
// //     awayPressure: away / total,
// //   };
// // }

// // function applyDayPressureCorrection(
// //   home_win_prob: number,
// //   draw_prob: number,
// //   away_win_prob: number,
// //   pressure: ReturnType<typeof computeDayPressure>,
// // ): { home_win_prob: number; draw_prob: number; away_win_prob: number } {
// //   // Si les homes gagnent trop → correction vers équilibre
// //   if (pressure.homePressure > 0.7) {
// //     home_win_prob *= 0.9;
// //     draw_prob *= 1.05;
// //     away_win_prob *= 1.05;
// //   }

// //   // Si les away gagnent trop → correction vers équilibre
// //   if (pressure.awayPressure > 0.7) {
// //     away_win_prob *= 0.9;
// //     home_win_prob *= 1.05;
// //     draw_prob *= 1.02;
// //   }

// //   // Si trop de nuls → correction
// //   if (pressure.drawPressure > 0.55) {
// //     draw_prob *= 0.9;
// //     home_win_prob *= 1.05;
// //     away_win_prob *= 1.05;
// //   }

// //   // Normaliser pour que la somme reste ≈ 1
// //   const sum = home_win_prob + draw_prob + away_win_prob;
// //   return {
// //     home_win_prob: home_win_prob / sum,
// //     draw_prob: draw_prob / sum,
// //     away_win_prob: away_win_prob / sum,
// //   };
// // }

// // // ============================================================
// // // MODULE 3 — MONTE CARLO CORRIGÉ
// // // Correction du biais Math.random() via distribution Poisson normalisée
// // // On limite les buts à maxGoals=6 et on normalise la distribution
// // // ============================================================
// // function poissonGoalDistribution(lambda: number, maxGoals = 6): number[] {
// //   const probs: number[] = [];

// //   for (let k = 0; k <= maxGoals; k++) {
// //     probs.push(poisson(lambda, k));
// //   }

// //   const sum = probs.reduce((a, b) => a + b, 0);
// //   return probs.map((p) => p / sum); // Normalisation
// // }

// // function randomPick(dist: number[]): number {
// //   const r = Math.random();
// //   let acc = 0;
// //   for (let i = 0; i < dist.length; i++) {
// //     acc += dist[i];
// //     if (r <= acc) return i;
// //   }
// //   return dist.length - 1;
// // }

// // // Monte Carlo corrigé — distribution Poisson normalisée
// // function simulateMatchImproved(
// //   home_xg: number,
// //   away_xg: number,
// // ): { homeGoals: number; awayGoals: number } {
// //   const homeDist = poissonGoalDistribution(home_xg);
// //   const awayDist = poissonGoalDistribution(away_xg);
// //   return {
// //     homeGoals: randomPick(homeDist),
// //     awayGoals: randomPick(awayDist),
// //   };
// // }

// // function monteCarloSimulationImproved(
// //   home_xg: number,
// //   away_xg: number,
// //   simulations = 50000,
// // ): Record<string, number> {
// //   const scoreMap: Record<string, number> = {};

// //   for (let i = 0; i < simulations; i++) {
// //     const result = simulateMatchImproved(home_xg, away_xg);
// //     const score = `${result.homeGoals}-${result.awayGoals}`;
// //     scoreMap[score] = (scoreMap[score] || 0) + 1;
// //   }

// //   return scoreMap;
// // }

// // // ============================================================
// // // MODULE 4 — PATTERN ENGINE CORRIGÉ (Z-Score)
// // // Filtre les faux patterns (Apophenia) avec un Z-score > 1.2
// // // Concept : Seul un pattern statistiquement significatif est retenu
// // // ============================================================
// // interface ScorePatternStable {
// //   score: string;
// //   frequency: number;
// //   zscore: number;
// // }

// // function detectScorePatternsStable(matches: Match[]): ScorePatternStable[] {
// //   const map: Record<string, number> = {};

// //   for (const m of matches) {
// //     const score = `${m.home_goals}-${m.away_goals}`;
// //     map[score] = (map[score] || 0) + 1;
// //   }

// //   const total = matches.length;
// //   // Espérance : si 20 scores possibles, chaque score apparaît total/20 fois
// //   const expected = total / 20;

// //   const patterns = Object.entries(map)
// //     .map(([score, count]) => {
// //       const z = (count - expected) / Math.sqrt(Math.max(expected, 1));
// //       return { score, frequency: count, zscore: z };
// //     })
// //     .filter((p) => p.zscore > 1.2) // Seuil de significativité statistique
// //     .sort((a, b) => b.frequency - a.frequency);

// //   return patterns.slice(0, 10);
// // }

// // // ============================================================
// // // MODULE 5 — PATTERN BONUS CORRIGÉ (Z-score based)
// // // Remplace le bonus agressif /maxFreq par un bonus doux via zscore
// // // ============================================================
// // function applyPatternBonusStable(
// //   scores: { score: string; prob: number }[],
// //   patterns: ScorePatternStable[],
// // ): { score: string; prob: number }[] {
// //   const map: Record<string, number> = {};

// //   for (const p of patterns) {
// //     map[p.score] = p.zscore;
// //   }

// //   return scores
// //     .map((s) => {
// //       let weight = 1;
// //       if (map[s.score] !== undefined) {
// //         // Bonus plafonné à 0.15 (vs 0.3 avant)
// //         weight += Math.min(0.15, map[s.score] * 0.05);
// //       }
// //       return { score: s.score, prob: s.prob * weight };
// //     })
// //     .sort((a, b) => b.prob - a.prob);
// // }

// // // ============================================================
// // // MODULE 6 — CONFIDENCE FILTER GLOBAL
// // // Supprime les matchs trop équilibrés (trop peu de signal)
// // // ============================================================
// // function computePredictionConfidence(
// //   homeProb: number,
// //   drawProb: number,
// //   awayProb: number,
// // ): number {
// //   const max = Math.max(homeProb, drawProb, awayProb);
// //   const diff = Math.abs(homeProb - awayProb);
// //   return max * diff;
// // }

// // // ============================================================
// // // STATS ÉQUIPES & LIGUE
// // // ============================================================
// // function computeTeamStats(matches: Match[]) {
// //   const stats: Record<
// //     string,
// //     {
// //       matches: number;
// //       goals_scored: number;
// //       goals_conceded: number;
// //       attack: number;
// //       defense: number;
// //     }
// //   > = {};

// //   for (const m of matches) {
// //     if (!stats[m.home])
// //       stats[m.home] = {
// //         matches: 0,
// //         goals_scored: 0,
// //         goals_conceded: 0,
// //         attack: 0,
// //         defense: 0,
// //       };
// //     if (!stats[m.away])
// //       stats[m.away] = {
// //         matches: 0,
// //         goals_scored: 0,
// //         goals_conceded: 0,
// //         attack: 0,
// //         defense: 0,
// //       };

// //     stats[m.home].matches++;
// //     stats[m.away].matches++;

// //     stats[m.home].goals_scored += m.home_goals;
// //     stats[m.home].goals_conceded += m.away_goals;

// //     stats[m.away].goals_scored += m.away_goals;
// //     stats[m.away].goals_conceded += m.home_goals;
// //   }

// //   for (const t of Object.values(stats)) {
// //     t.attack = t.goals_scored / Math.max(t.matches, 1);
// //     t.defense = t.goals_conceded / Math.max(t.matches, 1);
// //   }

// //   return stats;
// // }

// // function computeLeagueStats(matches: Match[]) {
// //   let homeGoals = 0,
// //     awayGoals = 0;
// //   for (const m of matches) {
// //     homeGoals += m.home_goals;
// //     awayGoals += m.away_goals;
// //   }
// //   return {
// //     avgGoalsHome: homeGoals / Math.max(matches.length, 1),
// //     avgGoalsAway: awayGoals / Math.max(matches.length, 1),
// //   };
// // }

// // function computeTeamStrength(
// //   stats: ReturnType<typeof computeTeamStats>,
// //   league: ReturnType<typeof computeLeagueStats>,
// // ) {
// //   const strengths: Record<string, { attack: number; defense: number }> = {};
// //   for (const [teamName, t] of Object.entries(stats)) {
// //     strengths[teamName] = {
// //       attack: t.attack / (league.avgGoalsHome || 1),
// //       defense: t.defense / (league.avgGoalsAway || 1),
// //     };
// //   }
// //   return strengths;
// // }

// // function expectedGoalsAdvanced(
// //   home: { attack: number; defense: number },
// //   away: { attack: number; defense: number },
// //   league: ReturnType<typeof computeLeagueStats>,
// // ) {
// //   const homeAdvantage = 1.15;
// //   const home_xg =
// //     league.avgGoalsHome * home.attack * away.defense * homeAdvantage;
// //   const away_xg = league.avgGoalsAway * away.attack * home.defense;
// //   return {
// //     home_xg: Math.max(home_xg, 0.1),
// //     away_xg: Math.max(away_xg, 0.1),
// //   };
// // }

// // function scoreProbabilities(
// //   scoreMap: Record<string, number>,
// //   simulations = 50000,
// // ): { score: string; prob: number }[] {
// //   const scores = Object.entries(scoreMap).map(([score, count]) => ({
// //     score,
// //     prob: count / simulations,
// //   }));
// //   scores.sort((a, b) => b.prob - a.prob);
// //   return scores;
// // }

// // // Markov momentum inchangé
// // function applyMarkovBonus(
// //   scores: { score: string; prob: number }[],
// //   homeMomentum = 0.5,
// //   awayMomentum = 0.5,
// // ): { score: string; prob: number }[] {
// //   return scores
// //     .map((s) => {
// //       const [h, a] = s.score.split("-").map(Number);
// //       let bonus = 1;
// //       if (homeMomentum > awayMomentum && h > a) bonus += 0.15;
// //       if (awayMomentum > homeMomentum && a > h) bonus += 0.15;
// //       return { score: s.score, prob: s.prob * bonus };
// //     })
// //     .sort((a, b) => b.prob - a.prob);
// // }

// // // ============================================================
// // // FONCTION HYBRIDE MONTE CARLO — VERSION AMÉLIORÉE
// // // ============================================================
// // export function predictHybridMonteCarlo(
// //   matches: Match[],
// //   home: string,
// //   away: string,
// // ) {
// //   const stats = computeTeamStats(matches);
// //   const league = computeLeagueStats(matches);
// //   const strength = computeTeamStrength(stats, league);

// //   // Fallback si équipe inconnue
// //   const homeStrength = strength[home] ?? { attack: 1.0, defense: 1.0 };
// //   const awayStrength = strength[away] ?? { attack: 1.0, defense: 1.0 };

// //   const { home_xg, away_xg } = expectedGoalsAdvanced(
// //     homeStrength,
// //     awayStrength,
// //     league,
// //   );

// //   // Patterns corrigés (Z-score)
// //   const patterns = detectScorePatternsStable(matches);

// //   // Monte Carlo corrigé
// //   const simulation = monteCarloSimulationImproved(home_xg, away_xg, 50000);
// //   let scores = scoreProbabilities(simulation, 50000);

// //   // Pattern bonus corrigé (Z-score, plafonné à 0.15)
// //   scores = applyPatternBonusStable(scores, patterns);

// //   // Markov momentum
// //   scores = applyMarkovBonus(scores, 0.6, 0.4);

// //   return scores.slice(0, 6);
// // }

// // // ============================================================
// // // UTILS PATTERNS & HISTORIQUE
// // // ============================================================
// // function getLast5Results(teamName: string, matches: Match[]): MatchResult[] {
// //   const results: MatchResult[] = [];
// //   const reversedMatches = [...matches].reverse();

// //   for (const match of reversedMatches) {
// //     if (results.length >= 5) break;

// //     const isHome = match.home === teamName;
// //     const isAway = match.away === teamName;
// //     if (!isHome && !isAway) continue;

// //     const hg = match.home_goals ?? match.home_score ?? 0;
// //     const ag = match.away_goals ?? match.away_score ?? 0;

// //     if (hg === ag) results.push("X");
// //     else if (hg > ag) results.push(isHome ? "1" : "0");
// //     else results.push(isHome ? "0" : "1");
// //   }

// //   while (results.length < 5) results.push("X");
// //   return results;
// // }

// // function parsePatternString(pattern: string): MatchResult[] {
// //   const seqMatch = pattern.match(/^([01X](?:-[01X])*)/);
// //   if (!seqMatch) return ["X", "X", "X", "X", "X"];
// //   const parts = seqMatch[1].split("-") as MatchResult[];
// //   while (parts.length < 5) parts.push("X");
// //   return parts.slice(0, 5);
// // }

// // function extractPts(pattern: string): number {
// //   const match = pattern.match(/\((\d+)\s*pts?\)/i);
// //   return match ? parseInt(match[1], 10) : 7;
// // }

// // // ============================================================
// // // COMPLÉMENTARITÉ (6 règles + bonus MOMENTUM CLASH)
// // // ============================================================
// // function analyzePatternComplementarity(
// //   homeTeam: string,
// //   awayTeam: string,
// //   homePatternStr: string,
// //   awayPatternStr: string,
// //   homePts: number,
// //   awayPts: number,
// //   matches: Match[],
// // ): ComplementarityResult {
// //   const home_real = getLast5Results(homeTeam, matches);
// //   const away_real = getLast5Results(awayTeam, matches);

// //   const home_parsed = parsePatternString(homePatternStr);
// //   const away_parsed = parsePatternString(awayPatternStr);

// //   const hasEnoughHistory = (seq: MatchResult[]) =>
// //     seq.filter((r) => r !== "X").length >= 3;

// //   const home_seq = hasEnoughHistory(home_real) ? home_real : home_parsed;
// //   const away_seq = hasEnoughHistory(away_real) ? away_real : away_parsed;

// //   const homeWins = home_seq.filter((r) => r === "1").length;
// //   const homeDraws = home_seq.filter((r) => r === "X").length;
// //   const awayWins = away_seq.filter((r) => r === "1").length;
// //   const awayDraws = away_seq.filter((r) => r === "X").length;
// //   const awayLosses = away_seq.filter((r) => r === "0").length;

// //   let multiplier = 1.0;
// //   let complementarityType: string | null = null;
// //   let details = "";

// //   if (homeWins >= 3 && awayLosses >= 3) {
// //     multiplier = 1.12;
// //     complementarityType = "MIRROR_COMPENSATION";
// //     details = `Home ${homeWins}/5 victoires | Away ${awayLosses}/5 défaites`;
// //   } else if (home_seq.join("") !== away_seq.join("") && homeWins === awayWins) {
// //     multiplier = 1.05;
// //     complementarityType = "SYMMETRY_BREAK";
// //     details = `Même nb de victoires (${homeWins}) sur 5 — nul probable`;
// //   } else if (home_seq.slice(0, 3).every((r) => r === "1")) {
// //     multiplier = 1.06;
// //     complementarityType = "CLEAN_SHEET_WIPE";
// //     details = `Home imbattu sur ses 3 derniers [${home_seq.slice(0, 3).join("-")}]`;
// //   } else if (
// //     home_seq[0] === "1" &&
// //     home_seq[1] === "1" &&
// //     home_seq[2] === "1" &&
// //     home_seq[3] === "X" &&
// //     home_seq[4] === "0"
// //   ) {
// //     multiplier = 1.07;
// //     complementarityType = "CYCLE_3_1_1";
// //     details = `Home en cycle stable [${home_seq.join("-")}] — Banker`;
// //   } else if (homeDraws >= 2 && awayDraws >= 2) {
// //     multiplier = 1.05;
// //     complementarityType = "DOUBLE_X_CONVERGENCE";
// //     details = `Home ${homeDraws} nuls | Away ${awayDraws} nuls sur 5`;
// //   } else if (
// //     Math.min(homePts, awayPts) <= 3 &&
// //     Math.abs(homePts - awayPts) >= 5
// //   ) {
// //     const weakSeq = homePts < awayPts ? home_seq : away_seq;
// //     const weakName = homePts < awayPts ? homeTeam : awayTeam;
// //     if (weakSeq.slice(0, 3).every((r) => r === "0")) {
// //       multiplier = 1.08;
// //       complementarityType = "OUTSIDER_REBOUND";
// //       details = `${weakName} (${Math.min(homePts, awayPts)} pts) — 3 défaites → rebond attendu`;
// //     }
// //   }

// //   if (!complementarityType && homeWins >= 4 && awayWins >= 4) {
// //     multiplier = 1.03;
// //     complementarityType = "MOMENTUM_CLASH";
// //     details = `Choc de leaders — Home ${homeWins}/5 | Away ${awayWins}/5`;
// //   }

// //   return {
// //     multiplier,
// //     complementarityType,
// //     details,
// //     home_last5: home_seq,
// //     away_last5: away_seq,
// //   };
// // }

// // // ============================================================
// // // BANKER BOOST
// // // ============================================================
// // function applyBankerBoost(
// //   homeTeam: string,
// //   awayTeam: string,
// //   homePts: number,
// //   awayPts: number,
// //   home_win_prob: number,
// //   away_win_prob: number,
// // ): {
// //   home_win_prob: number;
// //   away_win_prob: number;
// //   banker_flag: string | null;
// // } {
// //   let banker_flag: string | null = null;

// //   if (BANKER_TEAMS.includes(homeTeam) && homePts > 9) {
// //     home_win_prob = Math.min(0.92, home_win_prob * 1.15);
// //     away_win_prob = Math.max(0.05, away_win_prob * 0.85);
// //     banker_flag = `💎 BANKER DOMICILE — ${homeTeam} (${homePts} pts)`;
// //   } else if (BANKER_TEAMS.includes(homeTeam) && homePts <= 4) {
// //     home_win_prob = Math.min(0.9, home_win_prob * 1.1);
// //     banker_flag = `💎 BANKER REBOND — ${homeTeam} (${homePts} pts)`;
// //   } else if (BANKER_TEAMS.includes(awayTeam) && awayPts > 9) {
// //     away_win_prob = Math.min(0.92, away_win_prob * 1.1);
// //     home_win_prob = Math.max(0.05, home_win_prob * 0.9);
// //     banker_flag = `💎 BANKER VISITEUR — ${awayTeam} (${awayPts} pts)`;
// //   }

// //   return { home_win_prob, away_win_prob, banker_flag };
// // }

// // // ============================================================
// // // OVER 3.5 / OVER 4.5
// // // ============================================================
// // function computeOverProbs(
// //   topScoresFiltered: ScorePrediction[],
// //   totalProb: number,
// // ): { over_35_prob: number; over_45_prob: number } {
// //   const over_35_prob =
// //     topScoresFiltered.reduce((acc, s) => {
// //       const [h, a] = s.score.split("-").map(Number);
// //       return h + a > 3 ? acc + s.prob : acc;
// //     }, 0) / totalProb;

// //   const over_45_prob =
// //     topScoresFiltered.reduce((acc, s) => {
// //       const [h, a] = s.score.split("-").map(Number);
// //       return h + a > 4 ? acc + s.prob : acc;
// //     }, 0) / totalProb;

// //   return { over_35_prob, over_45_prob };
// // }

// // // ============================================================
// // // NETTOYEURS
// // // ============================================================
// // function cleanMatchees(matches: Match[]): string[] {
// //   return matches.map((m, i) => {
// //     const round = String(m.day ?? 0).padStart(2, "0");
// //     return `[${String(i + 1).padStart(3, "0")}] J${round} | ${m.home.padEnd(22)} ${m.home_goals}-${m.away_goals}  ${m.away}`;
// //   });
// // }

// // // ============================================================
// // // buildFullPrompt — PIPELINE COMPLET OPTIMISÉ
// // //
// // // Ordre du pipeline :
// // //   1. CHAOS DETECTOR    → bloque les journées instables
// // //   2. WINDOW DETECTOR   → marque les zones stables
// // //   3. Poisson xG + Monte Carlo corrigé
// // //   4. Pattern Z-score + Markov
// // //   5. DAY PRESSURE CORRECTION
// // //   6. Complémentarité + Banker
// // //   7. CONFIDENCE FILTER global
// // // ============================================================
// // export function buildFullPrompt(
// //   matches: Match[],
// //   fixtures: Fixture[],
// //   day: number,
// // ): string {
// //   // ── ÉTAPE 1 : CHAOS DETECTOR ──────────────────────────────
// //   // On calcule l'index de chaos mais on NE bloque JAMAIS les prédictions.
// //   // Si la journée est chaotique, on affiche un avertissement dans chaque
// //   // prédiction (chaos_warning) et on marque la confidence "chaotic" au lieu
// //   // de "high" — l'utilisateur voit tout mais sait qu'il ne doit pas jouer.
// //   const chaosIndex = computeChaosIndex(matches);
// //   const isChaotic = chaosIndex > 0.65;

// //   // ── ÉTAPE 2 : WINDOW DETECTOR ─────────────────────────────
// //   const stableWindows = findStableWindows(matches);

// //   // ── ÉTAPE 3 : DAY PRESSURE (sur les 10 derniers matchs) ───
// //   const last10 = matches.slice(-10);
// //   const dayPressure = computeDayPressure(last10);

// //   // ── ÉTAPE 4 : PHASE DE LA LIGUE ───────────────────────────
// //   const last20Goals = matches
// //     .slice(-20)
// //     .map((m) => m.home_goals + m.away_goals);
// //   const avgGoals =
// //     last20Goals.length > 0
// //       ? last20Goals.reduce((a, b) => a + b, 0) / last20Goals.length
// //       : 2.5;

// //   const algorithm_phase = isChaotic
// //     ? "CHAOTIC"
// //     : avgGoals > 3.5
// //       ? "EXPLOSION"
// //       : avgGoals <= 2
// //         ? "RESTRICTION"
// //         : "STABLE";

// //   // ── ÉTAPE 5 : PATTERNS & PROMPT ───────────────────────────
// //   const mx = cleanMatchees(matches);
// //   const patterns = computeAllPatterns(matches, fixtures);

// //   const patternBlock = patterns
// //     .map(
// //       (p, i) =>
// //         `  [${String(i + 1).padStart(2, "0")}] ${p.home.padEnd(22)} home_pattern: "${p.home_pattern}"` +
// //         `\n        ${p.away.padEnd(22)} away_pattern: "${p.away_pattern}"`,
// //     )
// //     .join("\n");

// //   // ── ÉTAPE 6 : GÉNÉRATION DES PRÉDICTIONS ──────────────────
// //   const predictionsJSON = patterns
// //     .map((p, patternIndex) => {
// //       // ── Monte Carlo corrigé ──────────────────────────────
// //       const hybridResult = predictHybridMonteCarlo(matches, p.home, p.away);

// //       const topScoresFiltered = hybridResult
// //         .filter((s) => s.prob > 0.03)
// //         .slice(0, 8);

// //       const totalProb =
// //         topScoresFiltered.reduce((acc, s) => acc + s.prob, 0) || 1;

// //       // ── Probabilités de base ─────────────────────────────
// //       let home_win_prob =
// //         topScoresFiltered.reduce((acc, s) => {
// //           const [h, a] = s.score.split("-").map(Number);
// //           return h > a ? acc + s.prob : acc;
// //         }, 0) / totalProb;

// //       let draw_prob =
// //         topScoresFiltered.reduce((acc, s) => {
// //           const [h, a] = s.score.split("-").map(Number);
// //           return h === a ? acc + s.prob : acc;
// //         }, 0) / totalProb;

// //       let away_win_prob =
// //         topScoresFiltered.reduce((acc, s) => {
// //           const [h, a] = s.score.split("-").map(Number);
// //           return h < a ? acc + s.prob : acc;
// //         }, 0) / totalProb;

// //       let over_25_prob =
// //         topScoresFiltered.reduce((acc, s) => {
// //           const [h, a] = s.score.split("-").map(Number);
// //           return h + a > 2 ? acc + s.prob : acc;
// //         }, 0) / totalProb;

// //       let btts_prob =
// //         topScoresFiltered.reduce((acc, s) => {
// //           const [h, a] = s.score.split("-").map(Number);
// //           return h > 0 && a > 0 ? acc + s.prob : acc;
// //         }, 0) / totalProb;

// //       const { over_35_prob, over_45_prob } = computeOverProbs(
// //         topScoresFiltered,
// //         totalProb,
// //       );

// //       // ── Points depuis les patterns ────────────────────────
// //       const homePts = extractPts(p.home_pattern);
// //       const awayPts = extractPts(p.away_pattern);

// //       // ── Multiplicateur écart de points ───────────────────
// //       const patternDiff = homePts - awayPts;
// //       const patternMultiplier = Math.max(
// //         0.8,
// //         Math.min(1.3, 1 + patternDiff / 30),
// //       );

// //       home_win_prob = Math.min(0.9, home_win_prob * patternMultiplier);
// //       away_win_prob = Math.min(0.9, away_win_prob / patternMultiplier);

// //       // ── Complémentarité ───────────────────────────────────
// //       const comp = analyzePatternComplementarity(
// //         p.home,
// //         p.away,
// //         p.home_pattern,
// //         p.away_pattern,
// //         homePts,
// //         awayPts,
// //         matches,
// //       );

// //       home_win_prob = Math.min(0.9, home_win_prob * comp.multiplier);
// //       away_win_prob = Math.min(0.9, away_win_prob / comp.multiplier);

// //       over_25_prob = Math.min(
// //         1,
// //         over_25_prob *
// //           (comp.complementarityType === "DOUBLE_X_CONVERGENCE" ? 1.05 : 1),
// //       );

// //       btts_prob = Math.min(
// //         1,
// //         btts_prob *
// //           (comp.complementarityType === "CLEAN_SHEET_WIPE" ||
// //           comp.complementarityType === "OUTSIDER_REBOUND"
// //             ? 1.05
// //             : 1),
// //       );

// //       // ── DAY PRESSURE CORRECTION ───────────────────────────
// //       const corrected = applyDayPressureCorrection(
// //         home_win_prob,
// //         draw_prob,
// //         away_win_prob,
// //         dayPressure,
// //       );
// //       home_win_prob = corrected.home_win_prob;
// //       draw_prob = corrected.draw_prob;
// //       away_win_prob = corrected.away_win_prob;

// //       // ── BANKER BOOST ──────────────────────────────────────
// //       const bankerResult = applyBankerBoost(
// //         p.home,
// //         p.away,
// //         homePts,
// //         awayPts,
// //         home_win_prob,
// //         away_win_prob,
// //       );
// //       home_win_prob = bankerResult.home_win_prob;
// //       away_win_prob = bankerResult.away_win_prob;
// //       const banker_flag = bankerResult.banker_flag;

// //       // ── WINDOW CHECK ──────────────────────────────────────
// //       // On utilise l'index du pattern pour vérifier si on est dans une fenêtre stable
// //       const inStableWindow = isInsideStableWindow(
// //         matches.length - patterns.length + patternIndex,
// //         stableWindows,
// //       );
// //       const window_status = inStableWindow ? "STABLE_WINDOW" : "OUTSIDE_WINDOW";

// //       // ── CONFIDENCE FILTER GLOBAL ──────────────────────────
// //       const confidenceScore = computePredictionConfidence(
// //         home_win_prob,
// //         draw_prob,
// //         away_win_prob,
// //       );

// //       // ── Résultat final ────────────────────────────────────
// //       const predicted_winner =
// //         home_win_prob > away_win_prob && home_win_prob > draw_prob
// //           ? "home"
// //           : away_win_prob > home_win_prob && away_win_prob > draw_prob
// //             ? "away"
// //             : "draw";

// //       const winner_prob = Math.max(home_win_prob, away_win_prob, draw_prob);

// //       // Confidence intègre le confidence filter ET la fenêtre stable.
// //       // En phase CHAOTIC : les prédictions sont TOUJOURS affichées mais
// //       // marquées "chaotic" → l'utilisateur voit les données sans jouer.
// //       let confidence: string;
// //       if (isChaotic) {
// //         // Phase instable : on affiche tout, mais on indique clairement de ne pas jouer
// //         confidence = confidenceScore < 0.15 ? "skip" : "chaotic";
// //       } else if (confidenceScore < 0.15 || !inStableWindow) {
// //         confidence = "skip";
// //       } else if (winner_prob >= 0.65) {
// //         confidence = "high";
// //       } else if (winner_prob >= 0.5) {
// //         confidence = "medium";
// //       } else {
// //         confidence = "low";
// //       }

// //       // Avertissement chaos visible sur chaque match
// //       const chaos_warning = isChaotic
// //         ? `⚠️ JOURNÉE CHAOTIQUE (chaos index: ${chaosIndex.toFixed(3)}) — Prédiction affichée à titre informatif, NE PAS JOUER`
// //         : null;

// //       const volatility_flag =
// //         winner_prob < 0.5 && Math.abs(home_win_prob - away_win_prob) < 0.1;

// //       const logic_applied = [
// //         "CHAOS_DETECTOR",
// //         "WINDOW_DETECTOR",
// //         "DAY_PRESSURE_CORRECTION",
// //         "HYBRID_POISSON_MARKOV_MONTE_CARLO_FIXED",
// //         "PATTERN_ZSCORE_STABLE",
// //         "PATTERN_MULTIPLIER",
// //         comp.complementarityType ?? "NO_COMPLEMENTARITY",
// //         banker_flag ? "BANKER_BOOST" : null,
// //         "CONFIDENCE_FILTER",
// //       ]
// //         .filter(Boolean)
// //         .join(" | ");

// //       return `{
// //   "home": "${p.home}",
// //   "away": "${p.away}",
// //   "home_pattern": "${p.home_pattern}",
// //   "away_pattern": "${p.away_pattern}",
// //   "home_last5": ${JSON.stringify(comp.home_last5)},
// //   "away_last5": ${JSON.stringify(comp.away_last5)},
// //   "complementarity_type": "${comp.complementarityType ?? "NONE"}",
// //   "complementarity_details": "${comp.details}",
// //   "banker_flag": "${banker_flag ?? ""}",
// //   "window_status": "${window_status}",
// //   "chaos_index": ${chaosIndex.toFixed(3)},
// //   "chaos_warning": ${chaos_warning ? `"${chaos_warning}"` : "null"},
// //   "day_pressure": ${JSON.stringify(dayPressure)},
// //   "confidence_score": ${confidenceScore.toFixed(3)},
// //   "home_win_prob": ${home_win_prob.toFixed(2)},
// //   "draw_prob": ${draw_prob.toFixed(2)},
// //   "away_win_prob": ${away_win_prob.toFixed(2)},
// //   "over_25_prob": ${over_25_prob.toFixed(2)},
// //   "over_35_prob": ${over_35_prob.toFixed(2)},
// //   "over_45_prob": ${over_45_prob.toFixed(2)},
// //   "btts_prob": ${btts_prob.toFixed(2)},
// //   "predicted_winner": "${predicted_winner}",
// //   "top_scores": ${JSON.stringify(topScoresFiltered.slice(0, 3))},
// //   "logic_applied": "${logic_applied}",
// //   "confidence": "${confidence}",
// //   "value_bet_suggestion": "${
// //     isChaotic
// //       ? "⚠️ NE PAS JOUER — Phase chaotique"
// //       : (banker_flag ??
// //         (winner_prob >= 0.65
// //           ? "💎 BANKER"
// //           : confidence === "skip"
// //             ? "⛔ SKIP"
// //             : "VALUE BET"))
// //   }",
// //   "volatility_flag": ${volatility_flag}
// // }`;
// //     })
// //     .join(",\n");

// //   return `Tu es l'IA experte en Reverse Engineering RNG pour le VFL (Virtual Football League).

// // ╔══════════════════════════════════════════════════════════════════╗
// // ║  CONTEXTE : DOUBLE VALIDATION — MOTEUR + IA                     ║
// // ║                                                                  ║
// // ║  Le moteur statistique (Poisson + Monte Carlo + Chaos +         ║
// // ║  Window + Day Pressure + Pattern Z-score + Markov +             ║
// // ║  Complémentarité + Banker + Confidence Filter) a déjà calculé   ║
// // ║  des prédictions pour LES ${String(patterns.length).padEnd(2)} MATCHS de cette journée.    ║
// // ║                                                                  ║
// // ║  TON RÔLE : Analyser ces données, les confirmer ou les          ║
// // ║  corriger avec ton propre jugement, puis enrichir chaque        ║
// // ║  match avec ton analyse IA (ai_confirmation + ai_advice).       ║
// // ║                                                                  ║
// // ║  ⚠️  RÈGLE ABSOLUE : Retourne LES ${String(patterns.length).padEnd(2)} MATCHS — TOUS SANS    ║
// // ║  EXCEPTION. Ne supprime, ne filtre, ne regroupe aucun match.    ║
// // ║  Même les matchs "skip" ou "chaotic" doivent apparaître.        ║
// // ╚══════════════════════════════════════════════════════════════════╝

// // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// // CONTEXTE DE LA JOURNÉE ${day}
// // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// // Phase       : ${algorithm_phase}
// // Chaos Index : ${chaosIndex.toFixed(3)} / 1.00 ${chaosIndex > 0.65 ? "⚠️ JOURNÉE INSTABLE" : chaosIndex > 0.4 ? "⚠️ ATTENTION" : "✅ STABLE"}
// // Moy. buts   : ${avgGoals.toFixed(2)} buts/match (sur 20 derniers)
// // Day Pressure: Dom ${(dayPressure.homePressure * 100).toFixed(0)}% | Nul ${(dayPressure.drawPressure * 100).toFixed(0)}% | Ext ${(dayPressure.awayPressure * 100).toFixed(0)}%

// // Interprétation de la phase :
// // - EXPLOSION (>3.5 buts) → Privilégie OVER 3.5 et BTTS
// // - RESTRICTION (≤2 buts) → Privilégie Under 2.5 et Clean Sheet
// // - STABLE              → Privilégie les victoires sèches 1X2
// // - CHAOTIC             → Journée imprévisible, signale mais ne bloque pas

// // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// // BANKERS (TIER 1) — Équipes premium à booster
// // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// // Manchester Blue | Liverpool | London Reds
// // - À domicile avec pattern > 9 pts → boost victoire
// // - En rebond (pattern ≤ 4 pts) → 💎 BANKER REBOND

// // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// // DONNÉES CALCULÉES PAR LE MOTEUR — ${patterns.length} MATCHS
// // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// // Voici les données pré-calculées pour chaque match.
// // Tu dois les valider, les affiner, et ajouter ton analyse.

// // ${predictionsJSON
// //   .split("},\n{")
// //   .map(
// //     (block, i) =>
// //       `-- Match ${i + 1} --\n${block.startsWith("{") ? block : "{" + block}${block.endsWith("}") ? "" : "}"}`,
// //   )
// //   .join("\n\n")}

// // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// // INSTRUCTIONS DE TRAITEMENT (par match)
// // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// // Pour chaque match, tu dois :

// // 1. CONSERVER tous les champs du moteur tels quels (home_win_prob, draw_prob,
// //    away_win_prob, top_scores, complementarity_type, chaos_index, etc.)

// // 2. AJOUTER ces 3 champs issus de ton analyse IA :
// //    - "ai_confidence"    : "CONFIRME" | "CORRIGE" | "NEUTRE"
// //      → CONFIRME si tu es d'accord avec predicted_winner et confidence du moteur
// //      → CORRIGE  si ton analyse diverge (explique dans ai_advice)
// //      → NEUTRE   si match trop indécis pour trancher
// //    - "ai_predicted_winner" : "home" | "draw" | "away"
// //      → Ton propre pronostic basé sur les patterns, la phase, la complémentarité
// //    - "ai_advice"        : string (1-2 phrases max)
// //      → Conseil concret : quel marché jouer, quoi éviter, signal fort ou faible

// // 3. CALCULER "final_confidence" = fusion moteur + IA :
// //    - Si ai_confidence = "CONFIRME" ET confidence moteur = "high" → "HIGH_CONFIRMED"
// //    - Si ai_confidence = "CONFIRME" ET confidence moteur = "medium" → "MEDIUM_CONFIRMED"
// //    - Si ai_confidence = "CORRIGE"  → "AI_OVERRIDE"
// //    - Si confidence moteur = "skip" ET tu vois un signal → "AI_SIGNAL"
// //    - Si confidence moteur = "skip" ET tu confirmes → "SKIP_CONFIRMED"
// //    - Si confidence moteur = "chaotic" → "CHAOTIC_INFO"

// // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// // FORMAT DE RÉPONSE — JSON STRICT
// // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// // Réponds UNIQUEMENT avec ce JSON. Aucun texte avant ou après.
// // Le tableau "predictions" doit contenir EXACTEMENT ${patterns.length} objets.

// // {
// //   "day": ${day},
// //   "algorithm_phase": "${algorithm_phase}",
// //   "chaos_index": ${chaosIndex.toFixed(3)},
// //   "day_pressure": ${JSON.stringify(dayPressure)},
// //   "total_matches": ${patterns.length},
// //   "predictions": [
// //     {
// //       // ── Champs moteur (conservés tels quels) ──
// //       "home": "...",
// //       "away": "...",
// //       "home_pattern": "...",
// //       "away_pattern": "...",
// //       "home_last5": [...],
// //       "away_last5": [...],
// //       "complementarity_type": "...",
// //       "complementarity_details": "...",
// //       "banker_flag": "...",
// //       "window_status": "...",
// //       "chaos_index": ...,
// //       "chaos_warning": ...,
// //       "day_pressure": {...},
// //       "confidence_score": ...,
// //       "home_win_prob": ...,
// //       "draw_prob": ...,
// //       "away_win_prob": ...,
// //       "over_25_prob": ...,
// //       "over_35_prob": ...,
// //       "over_45_prob": ...,
// //       "btts_prob": ...,
// //       "predicted_winner": "...",
// //       "top_scores": [...],
// //       "logic_applied": "...",
// //       "confidence": "...",
// //       "value_bet_suggestion": "...",
// //       "volatility_flag": ...,
// //       // ── Champs IA (nouveaux) ──
// //       "ai_confidence": "CONFIRME" | "CORRIGE" | "NEUTRE",
// //       "ai_predicted_winner": "home" | "draw" | "away",
// //       "ai_advice": "...",
// //       "final_confidence": "HIGH_CONFIRMED" | "MEDIUM_CONFIRMED" | "AI_OVERRIDE" | "AI_SIGNAL" | "SKIP_CONFIRMED" | "CHAOTIC_INFO"
// //     }
// //     // ... ${patterns.length} objets au total
// //   ]
// // }`;
// // }

// // // ============================================================
// // // ROUTER
// // // ============================================================
// // export function buildPredictionPrompt(
// //   matches: Match[],
// //   fixtures: Fixture[],
// //   day: number,
// //   mode: AIMode = "full",
// // ): string {
// //   return buildFullPrompt(matches, fixtures, day);
// // }

// // import { Match, Fixture } from "@/types";
// // import { AIMode } from "@/types/aiMode";
// // import { computeAllPatterns } from "./computePatterns";

// // // ============================================================
// // // TYPES
// // // ============================================================
// // type MatchResult = "1" | "X" | "0";

// // interface Match {
// //   home: string;
// //   away: string;
// //   home_goals: number;
// //   away_goals: number;
// //   home_score?: number;
// //   away_score?: number;
// //   day?: number;
// // }

// // interface Fixture {
// //   home: string;
// //   away: string;
// // }

// // interface PatternData {
// //   home: string;
// //   away: string;
// //   home_pattern: string;
// //   away_pattern: string;
// // }

// // interface ScorePrediction {
// //   score: string;
// //   prob: number;
// // }

// // interface ComplementarityResult {
// //   multiplier: number;
// //   complementarityType: string | null;
// //   details: string;
// //   home_last5: MatchResult[];
// //   away_last5: MatchResult[];
// // }

// // // ============================================================
// // // BANKERS — équipes premium
// // // ============================================================
// // const BANKER_TEAMS = ["Manchester Blue", "Liverpool", "London Reds"];

// // // ============================================================
// // // MATH UTILS
// // // ============================================================
// // function factorial(n: number): number {
// //   if (n === 0) return 1;
// //   let r = 1;
// //   for (let i = 1; i <= n; i++) r *= i;
// //   return r;
// // }

// // function poisson(lambda: number, k: number): number {
// //   return (Math.pow(lambda, k) * Math.exp(-lambda)) / factorial(k);
// // }

// // // ============================================================
// // // MODULE 0 — CHAOS DETECTOR
// // // Détecte si la ligue est dans une phase RNG instable
// // // Basé sur : variance des buts + fréquence d'inversion de résultats
// // // ============================================================
// // function computeChaosIndex(matches: Match[]): number {
// //   if (matches.length < 5) return 0;

// //   const last20 = matches.slice(-20);
// //   const goals = last20.map((m) => m.home_goals + m.away_goals);

// //   const mean = goals.reduce((a, b) => a + b, 0) / goals.length;
// //   const variance =
// //     goals.reduce((a, g) => a + (g - mean) ** 2, 0) / goals.length;

// //   // Fréquence de changement du vainqueur (home win → away win → ...)
// //   const switches =
// //     last20.filter(
// //       (m, i) =>
// //         i > 0 &&
// //         m.home_goals > m.away_goals !==
// //           last20[i - 1].home_goals > last20[i - 1].away_goals,
// //     ).length / last20.length;

// //   // Normaliser la variance (buts virtuels : 0-6, variance max ~9)
// //   const normalizedVariance = Math.min(variance / 4, 1);

// //   return normalizedVariance * 0.5 + switches * 0.5;
// // }

// // // ============================================================
// // // MODULE 1 — WINDOW DETECTOR
// // // Détecte les fenêtres de matchs statistiquement stables
// // // Concept : Sliding Window sur l'index de chaos
// // // ============================================================
// // function findStableWindows(matches: Match[]): { start: number; end: number }[] {
// //   const windowSize = 5;
// //   const windows: { start: number; end: number }[] = [];

// //   for (let i = 0; i <= matches.length - windowSize; i++) {
// //     const slice = matches.slice(i, i + windowSize);
// //     const chaos = computeChaosIndex(slice);

// //     if (chaos < 0.35) {
// //       windows.push({ start: i, end: i + windowSize - 1 });
// //     }
// //   }

// //   return windows;
// // }

// // function isInsideStableWindow(
// //   matchIndex: number,
// //   windows: { start: number; end: number }[],
// // ): boolean {
// //   return windows.some((w) => matchIndex >= w.start && matchIndex <= w.end);
// // }

// // // ============================================================
// // // MODULE 2 — DAY PRESSURE / STATISTICAL CORRECTION ENGINE
// // // Détecte la pression statistique du moteur sur Home/Draw/Away
// // // Concept : Probabilité conditionnelle — rééquilibrage si déséquilibre
// // // ============================================================
// // function computeDayPressure(dayMatches: Match[]): {
// //   homePressure: number;
// //   drawPressure: number;
// //   awayPressure: number;
// // } {
// //   if (!dayMatches || dayMatches.length === 0) {
// //     return { homePressure: 0.45, drawPressure: 0.25, awayPressure: 0.3 };
// //   }

// //   const home = dayMatches.filter((m) => m.home_goals > m.away_goals).length;
// //   const draw = dayMatches.filter((m) => m.home_goals === m.away_goals).length;
// //   const away = dayMatches.filter((m) => m.home_goals < m.away_goals).length;
// //   const total = dayMatches.length;

// //   return {
// //     homePressure: home / total,
// //     drawPressure: draw / total,
// //     awayPressure: away / total,
// //   };
// // }

// // function applyDayPressureCorrection(
// //   home_win_prob: number,
// //   draw_prob: number,
// //   away_win_prob: number,
// //   pressure: ReturnType<typeof computeDayPressure>,
// // ): { home_win_prob: number; draw_prob: number; away_win_prob: number } {
// //   // Si les homes gagnent trop → correction vers équilibre
// //   if (pressure.homePressure > 0.7) {
// //     home_win_prob *= 0.9;
// //     draw_prob *= 1.05;
// //     away_win_prob *= 1.05;
// //   }

// //   // Si les away gagnent trop → correction vers équilibre
// //   if (pressure.awayPressure > 0.7) {
// //     away_win_prob *= 0.9;
// //     home_win_prob *= 1.05;
// //     draw_prob *= 1.02;
// //   }

// //   // Si trop de nuls → correction
// //   if (pressure.drawPressure > 0.55) {
// //     draw_prob *= 0.9;
// //     home_win_prob *= 1.05;
// //     away_win_prob *= 1.05;
// //   }

// //   // Normaliser pour que la somme reste ≈ 1
// //   const sum = home_win_prob + draw_prob + away_win_prob;
// //   return {
// //     home_win_prob: home_win_prob / sum,
// //     draw_prob: draw_prob / sum,
// //     away_win_prob: away_win_prob / sum,
// //   };
// // }

// // // ============================================================
// // // MODULE 3 — MONTE CARLO CORRIGÉ
// // // Correction du biais Math.random() via distribution Poisson normalisée
// // // On limite les buts à maxGoals=6 et on normalise la distribution
// // // ============================================================
// // function poissonGoalDistribution(lambda: number, maxGoals = 6): number[] {
// //   const probs: number[] = [];

// //   for (let k = 0; k <= maxGoals; k++) {
// //     probs.push(poisson(lambda, k));
// //   }

// //   const sum = probs.reduce((a, b) => a + b, 0);
// //   return probs.map((p) => p / sum); // Normalisation
// // }

// // function randomPick(dist: number[]): number {
// //   const r = Math.random();
// //   let acc = 0;
// //   for (let i = 0; i < dist.length; i++) {
// //     acc += dist[i];
// //     if (r <= acc) return i;
// //   }
// //   return dist.length - 1;
// // }

// // // Monte Carlo corrigé — distribution Poisson normalisée
// // function simulateMatchImproved(
// //   home_xg: number,
// //   away_xg: number,
// // ): { homeGoals: number; awayGoals: number } {
// //   const homeDist = poissonGoalDistribution(home_xg);
// //   const awayDist = poissonGoalDistribution(away_xg);
// //   return {
// //     homeGoals: randomPick(homeDist),
// //     awayGoals: randomPick(awayDist),
// //   };
// // }

// // function monteCarloSimulationImproved(
// //   home_xg: number,
// //   away_xg: number,
// //   simulations = 50000,
// // ): Record<string, number> {
// //   const scoreMap: Record<string, number> = {};

// //   for (let i = 0; i < simulations; i++) {
// //     const result = simulateMatchImproved(home_xg, away_xg);
// //     const score = `${result.homeGoals}-${result.awayGoals}`;
// //     scoreMap[score] = (scoreMap[score] || 0) + 1;
// //   }

// //   return scoreMap;
// // }

// // // ============================================================
// // // MODULE 4 — PATTERN ENGINE CORRIGÉ (Z-Score)
// // // Filtre les faux patterns (Apophenia) avec un Z-score > 1.2
// // // Concept : Seul un pattern statistiquement significatif est retenu
// // // ============================================================
// // interface ScorePatternStable {
// //   score: string;
// //   frequency: number;
// //   zscore: number;
// // }

// // function detectScorePatternsStable(matches: Match[]): ScorePatternStable[] {
// //   const map: Record<string, number> = {};

// //   for (const m of matches) {
// //     const score = `${m.home_goals}-${m.away_goals}`;
// //     map[score] = (map[score] || 0) + 1;
// //   }

// //   const total = matches.length;
// //   // Espérance : si 20 scores possibles, chaque score apparaît total/20 fois
// //   const expected = total / 20;

// //   const patterns = Object.entries(map)
// //     .map(([score, count]) => {
// //       const z = (count - expected) / Math.sqrt(Math.max(expected, 1));
// //       return { score, frequency: count, zscore: z };
// //     })
// //     .filter((p) => p.zscore > 1.2) // Seuil de significativité statistique
// //     .sort((a, b) => b.frequency - a.frequency);

// //   return patterns.slice(0, 10);
// // }

// // // ============================================================
// // // MODULE 5 — PATTERN BONUS CORRIGÉ (Z-score based)
// // // Remplace le bonus agressif /maxFreq par un bonus doux via zscore
// // // ============================================================
// // function applyPatternBonusStable(
// //   scores: { score: string; prob: number }[],
// //   patterns: ScorePatternStable[],
// // ): { score: string; prob: number }[] {
// //   const map: Record<string, number> = {};

// //   for (const p of patterns) {
// //     map[p.score] = p.zscore;
// //   }

// //   return scores
// //     .map((s) => {
// //       let weight = 1;
// //       if (map[s.score] !== undefined) {
// //         // Bonus plafonné à 0.15 (vs 0.3 avant)
// //         weight += Math.min(0.15, map[s.score] * 0.05);
// //       }
// //       return { score: s.score, prob: s.prob * weight };
// //     })
// //     .sort((a, b) => b.prob - a.prob);
// // }

// // // ============================================================
// // // MODULE 6 — CONFIDENCE FILTER GLOBAL
// // // Supprime les matchs trop équilibrés (trop peu de signal)
// // // ============================================================
// // function computePredictionConfidence(
// //   homeProb: number,
// //   drawProb: number,
// //   awayProb: number,
// // ): number {
// //   const max = Math.max(homeProb, drawProb, awayProb);
// //   const diff = Math.abs(homeProb - awayProb);
// //   return max * diff;
// // }

// // // ============================================================
// // // STATS ÉQUIPES & LIGUE
// // // ============================================================
// // function computeTeamStats(matches: Match[]) {
// //   const stats: Record<
// //     string,
// //     {
// //       matches: number;
// //       goals_scored: number;
// //       goals_conceded: number;
// //       attack: number;
// //       defense: number;
// //     }
// //   > = {};

// //   for (const m of matches) {
// //     if (!stats[m.home])
// //       stats[m.home] = {
// //         matches: 0,
// //         goals_scored: 0,
// //         goals_conceded: 0,
// //         attack: 0,
// //         defense: 0,
// //       };
// //     if (!stats[m.away])
// //       stats[m.away] = {
// //         matches: 0,
// //         goals_scored: 0,
// //         goals_conceded: 0,
// //         attack: 0,
// //         defense: 0,
// //       };

// //     stats[m.home].matches++;
// //     stats[m.away].matches++;

// //     stats[m.home].goals_scored += m.home_goals;
// //     stats[m.home].goals_conceded += m.away_goals;

// //     stats[m.away].goals_scored += m.away_goals;
// //     stats[m.away].goals_conceded += m.home_goals;
// //   }

// //   for (const t of Object.values(stats)) {
// //     t.attack = t.goals_scored / Math.max(t.matches, 1);
// //     t.defense = t.goals_conceded / Math.max(t.matches, 1);
// //   }

// //   return stats;
// // }

// // function computeLeagueStats(matches: Match[]) {
// //   let homeGoals = 0,
// //     awayGoals = 0;
// //   for (const m of matches) {
// //     homeGoals += m.home_goals;
// //     awayGoals += m.away_goals;
// //   }
// //   return {
// //     avgGoalsHome: homeGoals / Math.max(matches.length, 1),
// //     avgGoalsAway: awayGoals / Math.max(matches.length, 1),
// //   };
// // }

// // function computeTeamStrength(
// //   stats: ReturnType<typeof computeTeamStats>,
// //   league: ReturnType<typeof computeLeagueStats>,
// // ) {
// //   const strengths: Record<string, { attack: number; defense: number }> = {};
// //   for (const [teamName, t] of Object.entries(stats)) {
// //     strengths[teamName] = {
// //       attack: t.attack / (league.avgGoalsHome || 1),
// //       defense: t.defense / (league.avgGoalsAway || 1),
// //     };
// //   }
// //   return strengths;
// // }

// // function expectedGoalsAdvanced(
// //   home: { attack: number; defense: number },
// //   away: { attack: number; defense: number },
// //   league: ReturnType<typeof computeLeagueStats>,
// // ) {
// //   const homeAdvantage = 1.15;
// //   const home_xg =
// //     league.avgGoalsHome * home.attack * away.defense * homeAdvantage;
// //   const away_xg = league.avgGoalsAway * away.attack * home.defense;
// //   return {
// //     home_xg: Math.max(home_xg, 0.1),
// //     away_xg: Math.max(away_xg, 0.1),
// //   };
// // }

// // function scoreProbabilities(
// //   scoreMap: Record<string, number>,
// //   simulations = 50000,
// // ): { score: string; prob: number }[] {
// //   const scores = Object.entries(scoreMap).map(([score, count]) => ({
// //     score,
// //     prob: count / simulations,
// //   }));
// //   scores.sort((a, b) => b.prob - a.prob);
// //   return scores;
// // }

// // // Markov momentum inchangé
// // function applyMarkovBonus(
// //   scores: { score: string; prob: number }[],
// //   homeMomentum = 0.5,
// //   awayMomentum = 0.5,
// // ): { score: string; prob: number }[] {
// //   return scores
// //     .map((s) => {
// //       const [h, a] = s.score.split("-").map(Number);
// //       let bonus = 1;
// //       if (homeMomentum > awayMomentum && h > a) bonus += 0.15;
// //       if (awayMomentum > homeMomentum && a > h) bonus += 0.15;
// //       return { score: s.score, prob: s.prob * bonus };
// //     })
// //     .sort((a, b) => b.prob - a.prob);
// // }

// // // ============================================================
// // // FONCTION HYBRIDE MONTE CARLO — VERSION AMÉLIORÉE
// // // ============================================================
// // export function predictHybridMonteCarlo(
// //   matches: Match[],
// //   home: string,
// //   away: string,
// // ) {
// //   const stats = computeTeamStats(matches);
// //   const league = computeLeagueStats(matches);
// //   const strength = computeTeamStrength(stats, league);

// //   // Fallback si équipe inconnue
// //   const homeStrength = strength[home] ?? { attack: 1.0, defense: 1.0 };
// //   const awayStrength = strength[away] ?? { attack: 1.0, defense: 1.0 };

// //   const { home_xg, away_xg } = expectedGoalsAdvanced(
// //     homeStrength,
// //     awayStrength,
// //     league,
// //   );

// //   // Patterns corrigés (Z-score)
// //   const patterns = detectScorePatternsStable(matches);

// //   // Monte Carlo corrigé
// //   const simulation = monteCarloSimulationImproved(home_xg, away_xg, 50000);
// //   let scores = scoreProbabilities(simulation, 50000);

// //   // Pattern bonus corrigé (Z-score, plafonné à 0.15)
// //   scores = applyPatternBonusStable(scores, patterns);

// //   // Markov momentum
// //   scores = applyMarkovBonus(scores, 0.6, 0.4);

// //   return scores.slice(0, 6);
// // }

// // // ============================================================
// // // UTILS PATTERNS & HISTORIQUE
// // // ============================================================
// // function getLast5Results(teamName: string, matches: Match[]): MatchResult[] {
// //   const results: MatchResult[] = [];
// //   const reversedMatches = [...matches].reverse();

// //   for (const match of reversedMatches) {
// //     if (results.length >= 5) break;

// //     const isHome = match.home === teamName;
// //     const isAway = match.away === teamName;
// //     if (!isHome && !isAway) continue;

// //     const hg = match.home_goals ?? match.home_score ?? 0;
// //     const ag = match.away_goals ?? match.away_score ?? 0;

// //     if (hg === ag) results.push("X");
// //     else if (hg > ag) results.push(isHome ? "1" : "0");
// //     else results.push(isHome ? "0" : "1");
// //   }

// //   while (results.length < 5) results.push("X");
// //   return results;
// // }

// // function parsePatternString(pattern: string): MatchResult[] {
// //   const seqMatch = pattern.match(/^([01X](?:-[01X])*)/);
// //   if (!seqMatch) return ["X", "X", "X", "X", "X"];
// //   const parts = seqMatch[1].split("-") as MatchResult[];
// //   while (parts.length < 5) parts.push("X");
// //   return parts.slice(0, 5);
// // }

// // function extractPts(pattern: string): number {
// //   const match = pattern.match(/\((\d+)\s*pts?\)/i);
// //   return match ? parseInt(match[1], 10) : 7;
// // }

// // // ============================================================
// // // COMPLÉMENTARITÉ (6 règles + bonus MOMENTUM CLASH)
// // // ============================================================
// // function analyzePatternComplementarity(
// //   homeTeam: string,
// //   awayTeam: string,
// //   homePatternStr: string,
// //   awayPatternStr: string,
// //   homePts: number,
// //   awayPts: number,
// //   matches: Match[],
// // ): ComplementarityResult {
// //   const home_real = getLast5Results(homeTeam, matches);
// //   const away_real = getLast5Results(awayTeam, matches);

// //   const home_parsed = parsePatternString(homePatternStr);
// //   const away_parsed = parsePatternString(awayPatternStr);

// //   const hasEnoughHistory = (seq: MatchResult[]) =>
// //     seq.filter((r) => r !== "X").length >= 3;

// //   const home_seq = hasEnoughHistory(home_real) ? home_real : home_parsed;
// //   const away_seq = hasEnoughHistory(away_real) ? away_real : away_parsed;

// //   const homeWins = home_seq.filter((r) => r === "1").length;
// //   const homeDraws = home_seq.filter((r) => r === "X").length;
// //   const awayWins = away_seq.filter((r) => r === "1").length;
// //   const awayDraws = away_seq.filter((r) => r === "X").length;
// //   const awayLosses = away_seq.filter((r) => r === "0").length;

// //   let multiplier = 1.0;
// //   let complementarityType: string | null = null;
// //   let details = "";

// //   if (homeWins >= 3 && awayLosses >= 3) {
// //     multiplier = 1.12;
// //     complementarityType = "MIRROR_COMPENSATION";
// //     details = `Home ${homeWins}/5 victoires | Away ${awayLosses}/5 défaites`;
// //   } else if (home_seq.join("") !== away_seq.join("") && homeWins === awayWins) {
// //     multiplier = 1.05;
// //     complementarityType = "SYMMETRY_BREAK";
// //     details = `Même nb de victoires (${homeWins}) sur 5 — nul probable`;
// //   } else if (home_seq.slice(0, 3).every((r) => r === "1")) {
// //     multiplier = 1.06;
// //     complementarityType = "CLEAN_SHEET_WIPE";
// //     details = `Home imbattu sur ses 3 derniers [${home_seq.slice(0, 3).join("-")}]`;
// //   } else if (
// //     home_seq[0] === "1" &&
// //     home_seq[1] === "1" &&
// //     home_seq[2] === "1" &&
// //     home_seq[3] === "X" &&
// //     home_seq[4] === "0"
// //   ) {
// //     multiplier = 1.07;
// //     complementarityType = "CYCLE_3_1_1";
// //     details = `Home en cycle stable [${home_seq.join("-")}] — Banker`;
// //   } else if (homeDraws >= 2 && awayDraws >= 2) {
// //     multiplier = 1.05;
// //     complementarityType = "DOUBLE_X_CONVERGENCE";
// //     details = `Home ${homeDraws} nuls | Away ${awayDraws} nuls sur 5`;
// //   } else if (
// //     Math.min(homePts, awayPts) <= 3 &&
// //     Math.abs(homePts - awayPts) >= 5
// //   ) {
// //     const weakSeq = homePts < awayPts ? home_seq : away_seq;
// //     const weakName = homePts < awayPts ? homeTeam : awayTeam;
// //     if (weakSeq.slice(0, 3).every((r) => r === "0")) {
// //       multiplier = 1.08;
// //       complementarityType = "OUTSIDER_REBOUND";
// //       details = `${weakName} (${Math.min(homePts, awayPts)} pts) — 3 défaites → rebond attendu`;
// //     }
// //   }

// //   if (!complementarityType && homeWins >= 4 && awayWins >= 4) {
// //     multiplier = 1.03;
// //     complementarityType = "MOMENTUM_CLASH";
// //     details = `Choc de leaders — Home ${homeWins}/5 | Away ${awayWins}/5`;
// //   }

// //   return {
// //     multiplier,
// //     complementarityType,
// //     details,
// //     home_last5: home_seq,
// //     away_last5: away_seq,
// //   };
// // }

// // // ============================================================
// // // BANKER BOOST
// // // ============================================================
// // function applyBankerBoost(
// //   homeTeam: string,
// //   awayTeam: string,
// //   homePts: number,
// //   awayPts: number,
// //   home_win_prob: number,
// //   away_win_prob: number,
// // ): {
// //   home_win_prob: number;
// //   away_win_prob: number;
// //   banker_flag: string | null;
// // } {
// //   let banker_flag: string | null = null;

// //   if (BANKER_TEAMS.includes(homeTeam) && homePts > 9) {
// //     home_win_prob = Math.min(0.92, home_win_prob * 1.15);
// //     away_win_prob = Math.max(0.05, away_win_prob * 0.85);
// //     banker_flag = `💎 BANKER DOMICILE — ${homeTeam} (${homePts} pts)`;
// //   } else if (BANKER_TEAMS.includes(homeTeam) && homePts <= 4) {
// //     home_win_prob = Math.min(0.9, home_win_prob * 1.1);
// //     banker_flag = `💎 BANKER REBOND — ${homeTeam} (${homePts} pts)`;
// //   } else if (BANKER_TEAMS.includes(awayTeam) && awayPts > 9) {
// //     away_win_prob = Math.min(0.92, away_win_prob * 1.1);
// //     home_win_prob = Math.max(0.05, home_win_prob * 0.9);
// //     banker_flag = `💎 BANKER VISITEUR — ${awayTeam} (${awayPts} pts)`;
// //   }

// //   return { home_win_prob, away_win_prob, banker_flag };
// // }

// // // ============================================================
// // // OVER 3.5 / OVER 4.5
// // // ============================================================
// // function computeOverProbs(
// //   topScoresFiltered: ScorePrediction[],
// //   totalProb: number,
// // ): { over_35_prob: number; over_45_prob: number } {
// //   const over_35_prob =
// //     topScoresFiltered.reduce((acc, s) => {
// //       const [h, a] = s.score.split("-").map(Number);
// //       return h + a > 3 ? acc + s.prob : acc;
// //     }, 0) / totalProb;

// //   const over_45_prob =
// //     topScoresFiltered.reduce((acc, s) => {
// //       const [h, a] = s.score.split("-").map(Number);
// //       return h + a > 4 ? acc + s.prob : acc;
// //     }, 0) / totalProb;

// //   return { over_35_prob, over_45_prob };
// // }

// // // ============================================================
// // // NETTOYEURS
// // // ============================================================
// // function cleanMatchees(matches: Match[]): string[] {
// //   return matches.map((m, i) => {
// //     const round = String(m.day ?? 0).padStart(2, "0");
// //     return `[${String(i + 1).padStart(3, "0")}] J${round} | ${m.home.padEnd(22)} ${m.home_goals}-${m.away_goals}  ${m.away}`;
// //   });
// // }

// // // ============================================================
// // // buildFullPrompt — PIPELINE COMPLET OPTIMISÉ
// // //
// // // Ordre du pipeline :
// // //   1. CHAOS DETECTOR    → bloque les journées instables
// // //   2. WINDOW DETECTOR   → marque les zones stables
// // //   3. Poisson xG + Monte Carlo corrigé
// // //   4. Pattern Z-score + Markov
// // //   5. DAY PRESSURE CORRECTION
// // //   6. Complémentarité + Banker
// // //   7. CONFIDENCE FILTER global
// // // ============================================================
// // export function buildFullPrompt(
// //   matches: Match[],
// //   fixtures: Fixture[],
// //   day: number,
// // ): string {
// //   // ── ÉTAPE 1 : CHAOS DETECTOR ──────────────────────────────
// //   // On calcule l'index de chaos mais on NE bloque JAMAIS les prédictions.
// //   // Si la journée est chaotique, on affiche un avertissement dans chaque
// //   // prédiction (chaos_warning) et on marque la confidence "chaotic" au lieu
// //   // de "high" — l'utilisateur voit tout mais sait qu'il ne doit pas jouer.
// //   const chaosIndex = computeChaosIndex(matches);
// //   const isChaotic = chaosIndex > 0.65;

// //   // ── ÉTAPE 2 : WINDOW DETECTOR ─────────────────────────────
// //   const stableWindows = findStableWindows(matches);

// //   // ── ÉTAPE 3 : DAY PRESSURE (sur les 10 derniers matchs) ───
// //   const last10 = matches.slice(-10);
// //   const dayPressure = computeDayPressure(last10);

// //   // ── ÉTAPE 4 : PHASE DE LA LIGUE ───────────────────────────
// //   const last20Goals = matches
// //     .slice(-20)
// //     .map((m) => m.home_goals + m.away_goals);
// //   const avgGoals =
// //     last20Goals.length > 0
// //       ? last20Goals.reduce((a, b) => a + b, 0) / last20Goals.length
// //       : 2.5;

// //   const algorithm_phase = isChaotic
// //     ? "CHAOTIC"
// //     : avgGoals > 3.5
// //       ? "EXPLOSION"
// //       : avgGoals <= 2
// //         ? "RESTRICTION"
// //         : "STABLE";

// //   // ── ÉTAPE 5 : PATTERNS & PROMPT ───────────────────────────
// //   const mx = cleanMatchees(matches);
// //   const patterns = computeAllPatterns(matches, fixtures);

// //   const patternBlock = patterns
// //     .map(
// //       (p, i) =>
// //         `  [${String(i + 1).padStart(2, "0")}] ${p.home.padEnd(22)} home_pattern: "${p.home_pattern}"` +
// //         `\n        ${p.away.padEnd(22)} away_pattern: "${p.away_pattern}"`,
// //     )
// //     .join("\n");

// //   // ── ÉTAPE 6 : GÉNÉRATION DES PRÉDICTIONS ──────────────────
// //   const predictionsJSON = patterns
// //     .map((p, patternIndex) => {
// //       // ── Monte Carlo corrigé ──────────────────────────────
// //       const hybridResult = predictHybridMonteCarlo(matches, p.home, p.away);

// //       const topScoresFiltered = hybridResult
// //         .filter((s) => s.prob > 0.03)
// //         .slice(0, 8);

// //       const totalProb =
// //         topScoresFiltered.reduce((acc, s) => acc + s.prob, 0) || 1;

// //       // ── Probabilités de base ─────────────────────────────
// //       let home_win_prob =
// //         topScoresFiltered.reduce((acc, s) => {
// //           const [h, a] = s.score.split("-").map(Number);
// //           return h > a ? acc + s.prob : acc;
// //         }, 0) / totalProb;

// //       let draw_prob =
// //         topScoresFiltered.reduce((acc, s) => {
// //           const [h, a] = s.score.split("-").map(Number);
// //           return h === a ? acc + s.prob : acc;
// //         }, 0) / totalProb;

// //       let away_win_prob =
// //         topScoresFiltered.reduce((acc, s) => {
// //           const [h, a] = s.score.split("-").map(Number);
// //           return h < a ? acc + s.prob : acc;
// //         }, 0) / totalProb;

// //       let over_25_prob =
// //         topScoresFiltered.reduce((acc, s) => {
// //           const [h, a] = s.score.split("-").map(Number);
// //           return h + a > 2 ? acc + s.prob : acc;
// //         }, 0) / totalProb;

// //       let btts_prob =
// //         topScoresFiltered.reduce((acc, s) => {
// //           const [h, a] = s.score.split("-").map(Number);
// //           return h > 0 && a > 0 ? acc + s.prob : acc;
// //         }, 0) / totalProb;

// //       const { over_35_prob, over_45_prob } = computeOverProbs(
// //         topScoresFiltered,
// //         totalProb,
// //       );

// //       // ── Points depuis les patterns ────────────────────────
// //       const homePts = extractPts(p.home_pattern);
// //       const awayPts = extractPts(p.away_pattern);

// //       // ── Multiplicateur écart de points ───────────────────
// //       const patternDiff = homePts - awayPts;
// //       const patternMultiplier = Math.max(
// //         0.8,
// //         Math.min(1.3, 1 + patternDiff / 30),
// //       );

// //       home_win_prob = Math.min(0.9, home_win_prob * patternMultiplier);
// //       away_win_prob = Math.min(0.9, away_win_prob / patternMultiplier);

// //       // ── Complémentarité ───────────────────────────────────
// //       const comp = analyzePatternComplementarity(
// //         p.home,
// //         p.away,
// //         p.home_pattern,
// //         p.away_pattern,
// //         homePts,
// //         awayPts,
// //         matches,
// //       );

// //       home_win_prob = Math.min(0.9, home_win_prob * comp.multiplier);
// //       away_win_prob = Math.min(0.9, away_win_prob / comp.multiplier);

// //       over_25_prob = Math.min(
// //         1,
// //         over_25_prob *
// //           (comp.complementarityType === "DOUBLE_X_CONVERGENCE" ? 1.05 : 1),
// //       );

// //       btts_prob = Math.min(
// //         1,
// //         btts_prob *
// //           (comp.complementarityType === "CLEAN_SHEET_WIPE" ||
// //           comp.complementarityType === "OUTSIDER_REBOUND"
// //             ? 1.05
// //             : 1),
// //       );

// //       // ── DAY PRESSURE CORRECTION ───────────────────────────
// //       const corrected = applyDayPressureCorrection(
// //         home_win_prob,
// //         draw_prob,
// //         away_win_prob,
// //         dayPressure,
// //       );
// //       home_win_prob = corrected.home_win_prob;
// //       draw_prob = corrected.draw_prob;
// //       away_win_prob = corrected.away_win_prob;

// //       // ── BANKER BOOST ──────────────────────────────────────
// //       const bankerResult = applyBankerBoost(
// //         p.home,
// //         p.away,
// //         homePts,
// //         awayPts,
// //         home_win_prob,
// //         away_win_prob,
// //       );
// //       home_win_prob = bankerResult.home_win_prob;
// //       away_win_prob = bankerResult.away_win_prob;
// //       const banker_flag = bankerResult.banker_flag;

// //       // ── WINDOW CHECK ──────────────────────────────────────
// //       // On utilise l'index du pattern pour vérifier si on est dans une fenêtre stable
// //       const inStableWindow = isInsideStableWindow(
// //         matches.length - patterns.length + patternIndex,
// //         stableWindows,
// //       );
// //       const window_status = inStableWindow ? "STABLE_WINDOW" : "OUTSIDE_WINDOW";

// //       // ── CONFIDENCE FILTER GLOBAL ──────────────────────────
// //       const confidenceScore = computePredictionConfidence(
// //         home_win_prob,
// //         draw_prob,
// //         away_win_prob,
// //       );

// //       // ── Résultat final ────────────────────────────────────
// //       const predicted_winner =
// //         home_win_prob > away_win_prob && home_win_prob > draw_prob
// //           ? "home"
// //           : away_win_prob > home_win_prob && away_win_prob > draw_prob
// //             ? "away"
// //             : "draw";

// //       const winner_prob = Math.max(home_win_prob, away_win_prob, draw_prob);

// //       // Confidence intègre le confidence filter ET la fenêtre stable.
// //       // En phase CHAOTIC : les prédictions sont TOUJOURS affichées mais
// //       // marquées "chaotic" → l'utilisateur voit les données sans jouer.
// //       let confidence: string;
// //       if (isChaotic) {
// //         // Phase instable : on affiche tout, mais on indique clairement de ne pas jouer
// //         confidence = confidenceScore < 0.15 ? "skip" : "chaotic";
// //       } else if (confidenceScore < 0.15 || !inStableWindow) {
// //         confidence = "skip";
// //       } else if (winner_prob >= 0.65) {
// //         confidence = "high";
// //       } else if (winner_prob >= 0.5) {
// //         confidence = "medium";
// //       } else {
// //         confidence = "low";
// //       }

// //       // Avertissement chaos visible sur chaque match
// //       const chaos_warning = isChaotic
// //         ? `⚠️ JOURNÉE CHAOTIQUE (chaos index: ${chaosIndex.toFixed(3)}) — Prédiction affichée à titre informatif, NE PAS JOUER`
// //         : null;

// //       const volatility_flag =
// //         winner_prob < 0.5 && Math.abs(home_win_prob - away_win_prob) < 0.1;

// //       const logic_applied = [
// //         "CHAOS_DETECTOR",
// //         "WINDOW_DETECTOR",
// //         "DAY_PRESSURE_CORRECTION",
// //         "HYBRID_POISSON_MARKOV_MONTE_CARLO_FIXED",
// //         "PATTERN_ZSCORE_STABLE",
// //         "PATTERN_MULTIPLIER",
// //         comp.complementarityType ?? "NO_COMPLEMENTARITY",
// //         banker_flag ? "BANKER_BOOST" : null,
// //         "CONFIDENCE_FILTER",
// //       ]
// //         .filter(Boolean)
// //         .join(" | ");

// //       return `{
// //   "home": "${p.home}",
// //   "away": "${p.away}",
// //   "home_pattern": "${p.home_pattern}",
// //   "away_pattern": "${p.away_pattern}",
// //   "home_last5": ${JSON.stringify(comp.home_last5)},
// //   "away_last5": ${JSON.stringify(comp.away_last5)},
// //   "complementarity_type": "${comp.complementarityType ?? "NONE"}",
// //   "complementarity_details": "${comp.details}",
// //   "banker_flag": "${banker_flag ?? ""}",
// //   "window_status": "${window_status}",
// //   "chaos_index": ${chaosIndex.toFixed(3)},
// //   "chaos_warning": ${chaos_warning ? `"${chaos_warning}"` : "null"},
// //   "day_pressure": ${JSON.stringify(dayPressure)},
// //   "confidence_score": ${confidenceScore.toFixed(3)},
// //   "home_win_prob": ${home_win_prob.toFixed(2)},
// //   "draw_prob": ${draw_prob.toFixed(2)},
// //   "away_win_prob": ${away_win_prob.toFixed(2)},
// //   "over_25_prob": ${over_25_prob.toFixed(2)},
// //   "over_35_prob": ${over_35_prob.toFixed(2)},
// //   "over_45_prob": ${over_45_prob.toFixed(2)},
// //   "btts_prob": ${btts_prob.toFixed(2)},
// //   "predicted_winner": "${predicted_winner}",
// //   "top_scores": ${JSON.stringify(topScoresFiltered.slice(0, 3))},
// //   "logic_applied": "${logic_applied}",
// //   "confidence": "${confidence}",
// //   "value_bet_suggestion": "${
// //     isChaotic
// //       ? "⚠️ NE PAS JOUER — Phase chaotique"
// //       : (banker_flag ??
// //         (winner_prob >= 0.65
// //           ? "💎 BANKER"
// //           : confidence === "skip"
// //             ? "⛔ SKIP"
// //             : "VALUE BET"))
// //   }",
// //   "volatility_flag": ${volatility_flag}
// // }`;
// //     })
// //     .join(",\n");

// //   // ── Découper predictionsJSON en blocs individuels par match ─────────────
// //   // On split sur le séparateur exact produit par le .join(",\n") plus haut
// //   // Chaque bloc = contenu intérieur de l'objet (sans les accolades externes)
// //   const motorBlocks: string[] = [];
// //   let depth = 0;
// //   let current = "";
// //   for (let ci = 0; ci < predictionsJSON.length; ci++) {
// //     const ch = predictionsJSON[ci];
// //     if (ch === "{") {
// //       depth++;
// //       current += ch;
// //     } else if (ch === "}") {
// //       depth--;
// //       current += ch;
// //       if (depth === 0) {
// //         motorBlocks.push(
// //           current
// //             .replace(/^\s*\{/, "")
// //             .replace(/\}\s*$/, "")
// //             .trim(),
// //         );
// //         current = "";
// //       }
// //     } else {
// //       current += ch;
// //     }
// //   }

// //   // ── Ajouter les 4 slots IA sur chaque bloc moteur ────────────────────────
// //   const predictionsWithIASlots = motorBlocks
// //     .map((block) => {
// //       // Lire la confidence du moteur pour proposer un defaultFinal cohérent
// //       const conf = block.match(/"confidence":\s*"([^"]+)"/)?.[1] ?? "skip";
// //       const defaultFinal =
// //         conf === "high"
// //           ? "HIGH_CONFIRMED"
// //           : conf === "medium"
// //             ? "MEDIUM_CONFIRMED"
// //             : conf === "chaotic"
// //               ? "CHAOTIC_INFO"
// //               : "SKIP_CONFIRMED";

// //       return `{
// //   ${block},
// //   "ai_confidence": "REMPLACER_CONFIRME_CORRIGE_ou_NEUTRE",
// //   "ai_predicted_winner": "REMPLACER_home_draw_ou_away",
// //   "ai_advice": "REMPLACER_par_ton_analyse_en_1_phrase",
// //   "final_confidence": "REMPLACER_${defaultFinal}"
// // }`;
// //     })
// //     .join(",\n");

// //   // ── Prompt final ─────────────────────────────────────────────────────────
// //   return `Tu es expert en analyse VFL (Virtual Football League). Les calculs statistiques sont terminés.

// // MISSION UNIQUE : Pour chaque objet dans "predictions", remplace les 4 champs "REMPLACER_*" par tes vraies valeurs IA. Ne modifie, ne supprime, ne filtre AUCUN autre champ.

// // CONTEXTE JOURNÉE ${day} :
// // Phase=${algorithm_phase} | Chaos=${chaosIndex.toFixed(3)} | Moy.buts=${avgGoals.toFixed(2)}
// // Day Pressure : Dom ${(dayPressure.homePressure * 100).toFixed(0)}% | Nul ${(dayPressure.drawPressure * 100).toFixed(0)}% | Ext ${(dayPressure.awayPressure * 100).toFixed(0)}%
// // BANKERS : Manchester Blue, Liverpool, London Reds

// // RÈGLES des 4 champs à remplacer :

// // "ai_confidence" → UNE valeur parmi :
// //   "CONFIRME" si tu valides predicted_winner + confidence du moteur
// //   "CORRIGE"  si ton analyse diverge (justifie dans ai_advice)
// //   "NEUTRE"   si trop indécis

// // "ai_predicted_winner" → "home" | "draw" | "away"

// // "ai_advice" → 1 phrase concrète : marché conseillé, signal fort/faible, avertissement

// // "final_confidence" → une valeur parmi :
// //   "HIGH_CONFIRMED"    si CONFIRME + confidence=high
// //   "MEDIUM_CONFIRMED"  si CONFIRME + confidence=medium
// //   "AI_OVERRIDE"       si CORRIGE
// //   "AI_SIGNAL"         si confidence=skip mais tu vois un signal fort
// //   "SKIP_CONFIRMED"    si confidence=skip et tu confirmes le skip
// //   "CHAOTIC_INFO"      si confidence=chaotic

// // RÈGLES ABSOLUES :
// // 1. Retourne EXACTEMENT ${patterns.length} objets dans "predictions" — tous sans exception
// // 2. Réponds UNIQUEMENT avec le JSON — zéro texte avant ou après
// // 3. JSON strict — pas de commentaires, pas de virgule finale

// // {
// //   "day": ${day},
// //   "algorithm_phase": "${algorithm_phase}",
// //   "chaos_index": ${chaosIndex.toFixed(3)},
// //   "day_pressure": ${JSON.stringify(dayPressure)},
// //   "total_matches": ${patterns.length},
// //   "predictions": [
// // ${predictionsWithIASlots}
// //   ]
// // }`;
// // }

// // // ============================================================
// // // ROUTER
// // // ============================================================
// // export function buildPredictionPrompt(
// //   matches: Match[],
// //   fixtures: Fixture[],
// //   day: number,
// //   mode: AIMode = "full",
// // ): string {
// //   return buildFullPrompt(matches, fixtures, day);
// // }
// import { Match, Fixture } from "@/types";
// import { AIMode } from "@/types/aiMode";
// import { computeAllPatterns } from "./computePatterns";

// // ============================================================
// // TYPES
// // ============================================================
// type MatchResult = "1" | "X" | "0";

// interface Match {
//   home: string;
//   away: string;
//   home_goals: number;
//   away_goals: number;
//   home_score?: number;
//   away_score?: number;
//   day?: number;
// }

// interface Fixture {
//   home: string;
//   away: string;
// }

// interface PatternData {
//   home: string;
//   away: string;
//   home_pattern: string;
//   away_pattern: string;
// }

// interface ScorePrediction {
//   score: string;
//   prob: number;
// }

// interface ComplementarityResult {
//   multiplier: number;
//   complementarityType: string | null;
//   details: string;
//   home_last5: MatchResult[];
//   away_last5: MatchResult[];
// }

// // ============================================================
// // BANKERS — équipes premium
// // ============================================================
// const BANKER_TEAMS = ["Manchester Blue", "Liverpool", "London Reds"];

// // ============================================================
// // MATH UTILS
// // ============================================================
// function factorial(n: number): number {
//   if (n === 0) return 1;
//   let r = 1;
//   for (let i = 1; i <= n; i++) r *= i;
//   return r;
// }

// function poisson(lambda: number, k: number): number {
//   return (Math.pow(lambda, k) * Math.exp(-lambda)) / factorial(k);
// }

// // ============================================================
// // MODULE 0 — CHAOS DETECTOR
// // ============================================================
// function computeChaosIndex(matches: Match[]): number {
//   if (matches.length < 5) return 0;

//   const last20 = matches.slice(-20);
//   const goals = last20.map((m) => m.home_goals + m.away_goals);

//   const mean = goals.reduce((a, b) => a + b, 0) / goals.length;
//   const variance =
//     goals.reduce((a, g) => a + (g - mean) ** 2, 0) / goals.length;

//   const switches =
//     last20.filter(
//       (m, i) =>
//         i > 0 &&
//         m.home_goals > m.away_goals !==
//           last20[i - 1].home_goals > last20[i - 1].away_goals,
//     ).length / last20.length;

//   const normalizedVariance = Math.min(variance / 4, 1);
//   return normalizedVariance * 0.5 + switches * 0.5;
// }

// // ============================================================
// // MODULE 1 — WINDOW DETECTOR
// // ============================================================
// function findStableWindows(matches: Match[]): { start: number; end: number }[] {
//   const windowSize = 5;
//   const windows: { start: number; end: number }[] = [];
//   for (let i = 0; i <= matches.length - windowSize; i++) {
//     const slice = matches.slice(i, i + windowSize);
//     const chaos = computeChaosIndex(slice);
//     if (chaos < 0.35) windows.push({ start: i, end: i + windowSize - 1 });
//   }
//   return windows;
// }

// function isInsideStableWindow(
//   matchIndex: number,
//   windows: { start: number; end: number }[],
// ): boolean {
//   return windows.some((w) => matchIndex >= w.start && matchIndex <= w.end);
// }

// // ============================================================
// // MODULE 2 — DAY PRESSURE
// // ============================================================
// function computeDayPressure(dayMatches: Match[]): {
//   homePressure: number;
//   drawPressure: number;
//   awayPressure: number;
// } {
//   if (!dayMatches || dayMatches.length === 0)
//     return { homePressure: 0.45, drawPressure: 0.25, awayPressure: 0.3 };

//   const home = dayMatches.filter((m) => m.home_goals > m.away_goals).length;
//   const draw = dayMatches.filter((m) => m.home_goals === m.away_goals).length;
//   const away = dayMatches.filter((m) => m.home_goals < m.away_goals).length;
//   const total = dayMatches.length;
//   return {
//     homePressure: home / total,
//     drawPressure: draw / total,
//     awayPressure: away / total,
//   };
// }

// function applyDayPressureCorrection(
//   home_win_prob: number,
//   draw_prob: number,
//   away_win_prob: number,
//   pressure: ReturnType<typeof computeDayPressure>,
// ): { home_win_prob: number; draw_prob: number; away_win_prob: number } {
//   if (pressure.homePressure > 0.7) {
//     home_win_prob *= 0.9;
//     draw_prob *= 1.05;
//     away_win_prob *= 1.05;
//   }
//   if (pressure.awayPressure > 0.7) {
//     away_win_prob *= 0.9;
//     home_win_prob *= 1.05;
//     draw_prob *= 1.02;
//   }
//   if (pressure.drawPressure > 0.55) {
//     draw_prob *= 0.9;
//     home_win_prob *= 1.05;
//     away_win_prob *= 1.05;
//   }
//   const sum = home_win_prob + draw_prob + away_win_prob;
//   return {
//     home_win_prob: home_win_prob / sum,
//     draw_prob: draw_prob / sum,
//     away_win_prob: away_win_prob / sum,
//   };
// }

// // ============================================================
// // MODULE 3 — MONTE CARLO CORRIGÉ
// // ============================================================
// function poissonGoalDistribution(lambda: number, maxGoals = 6): number[] {
//   const probs: number[] = [];
//   for (let k = 0; k <= maxGoals; k++) probs.push(poisson(lambda, k));
//   const sum = probs.reduce((a, b) => a + b, 0);
//   return probs.map((p) => p / sum);
// }

// function randomPick(dist: number[]): number {
//   const r = Math.random();
//   let acc = 0;
//   for (let i = 0; i < dist.length; i++) {
//     acc += dist[i];
//     if (r <= acc) return i;
//   }
//   return dist.length - 1;
// }

// function simulateMatchImproved(
//   home_xg: number,
//   away_xg: number,
// ): { homeGoals: number; awayGoals: number } {
//   return {
//     homeGoals: randomPick(poissonGoalDistribution(home_xg)),
//     awayGoals: randomPick(poissonGoalDistribution(away_xg)),
//   };
// }

// function monteCarloSimulationImproved(
//   home_xg: number,
//   away_xg: number,
//   simulations = 50000,
// ): Record<string, number> {
//   const scoreMap: Record<string, number> = {};
//   for (let i = 0; i < simulations; i++) {
//     const result = simulateMatchImproved(home_xg, away_xg);
//     const score = `${result.homeGoals}-${result.awayGoals}`;
//     scoreMap[score] = (scoreMap[score] || 0) + 1;
//   }
//   return scoreMap;
// }

// // ============================================================
// // MODULE 4 — PATTERN ENGINE CORRIGÉ (Z-Score)
// // ============================================================
// interface ScorePatternStable {
//   score: string;
//   frequency: number;
//   zscore: number;
// }

// function detectScorePatternsStable(matches: Match[]): ScorePatternStable[] {
//   const map: Record<string, number> = {};
//   for (const m of matches) {
//     const score = `${m.home_goals}-${m.away_goals}`;
//     map[score] = (map[score] || 0) + 1;
//   }
//   const total = matches.length;
//   const expected = total / 20;
//   const patterns = Object.entries(map)
//     .map(([score, count]) => ({
//       score,
//       frequency: count,
//       zscore: (count - expected) / Math.sqrt(Math.max(expected, 1)),
//     }))
//     .filter((p) => p.zscore > 1.2)
//     .sort((a, b) => b.frequency - a.frequency);
//   return patterns.slice(0, 10);
// }

// // ============================================================
// // MODULE 5 — PATTERN BONUS CORRIGÉ
// // ============================================================
// function applyPatternBonusStable(
//   scores: { score: string; prob: number }[],
//   patterns: ScorePatternStable[],
// ): { score: string; prob: number }[] {
//   const map: Record<string, number> = {};
//   for (const p of patterns) map[p.score] = p.zscore;
//   return scores
//     .map((s) => ({
//       score: s.score,
//       prob:
//         s.prob *
//         (1 +
//           (map[s.score] !== undefined
//             ? Math.min(0.15, map[s.score] * 0.05)
//             : 0)),
//     }))
//     .sort((a, b) => b.prob - a.prob);
// }

// // ============================================================
// // MODULE 6 — CONFIDENCE FILTER GLOBAL
// // ============================================================
// function computePredictionConfidence(
//   homeProb: number,
//   drawProb: number,
//   awayProb: number,
// ): number {
//   const max = Math.max(homeProb, drawProb, awayProb);
//   const diff = Math.abs(homeProb - awayProb);
//   return max * diff;
// }

// // ============================================================
// // STATS ÉQUIPES & LIGUE
// // ============================================================
// function computeTeamStats(matches: Match[]) {
//   const stats: Record<
//     string,
//     {
//       matches: number;
//       goals_scored: number;
//       goals_conceded: number;
//       attack: number;
//       defense: number;
//     }
//   > = {};
//   for (const m of matches) {
//     if (!stats[m.home])
//       stats[m.home] = {
//         matches: 0,
//         goals_scored: 0,
//         goals_conceded: 0,
//         attack: 0,
//         defense: 0,
//       };
//     if (!stats[m.away])
//       stats[m.away] = {
//         matches: 0,
//         goals_scored: 0,
//         goals_conceded: 0,
//         attack: 0,
//         defense: 0,
//       };
//     stats[m.home].matches++;
//     stats[m.away].matches++;
//     stats[m.home].goals_scored += m.home_goals;
//     stats[m.home].goals_conceded += m.away_goals;
//     stats[m.away].goals_scored += m.away_goals;
//     stats[m.away].goals_conceded += m.home_goals;
//   }
//   for (const t of Object.values(stats)) {
//     t.attack = t.goals_scored / Math.max(t.matches, 1);
//     t.defense = t.goals_conceded / Math.max(t.matches, 1);
//   }
//   return stats;
// }

// function computeLeagueStats(matches: Match[]) {
//   let homeGoals = 0,
//     awayGoals = 0;
//   for (const m of matches) {
//     homeGoals += m.home_goals;
//     awayGoals += m.away_goals;
//   }
//   return {
//     avgGoalsHome: homeGoals / Math.max(matches.length, 1),
//     avgGoalsAway: awayGoals / Math.max(matches.length, 1),
//   };
// }

// function computeTeamStrength(
//   stats: ReturnType<typeof computeTeamStats>,
//   league: ReturnType<typeof computeLeagueStats>,
// ) {
//   const strengths: Record<string, { attack: number; defense: number }> = {};
//   for (const [teamName, t] of Object.entries(stats)) {
//     strengths[teamName] = {
//       attack: t.attack / (league.avgGoalsHome || 1),
//       defense: t.defense / (league.avgGoalsAway || 1),
//     };
//   }
//   return strengths;
// }

// function expectedGoalsAdvanced(
//   home: { attack: number; defense: number },
//   away: { attack: number; defense: number },
//   league: ReturnType<typeof computeLeagueStats>,
// ) {
//   const homeAdvantage = 1.15;
//   const home_xg =
//     league.avgGoalsHome * home.attack * away.defense * homeAdvantage;
//   const away_xg = league.avgGoalsAway * away.attack * home.defense;
//   return { home_xg: Math.max(home_xg, 0.1), away_xg: Math.max(away_xg, 0.1) };
// }

// function scoreProbabilities(
//   scoreMap: Record<string, number>,
//   simulations = 50000,
// ): { score: string; prob: number }[] {
//   const scores = Object.entries(scoreMap).map(([score, count]) => ({
//     score,
//     prob: count / simulations,
//   }));
//   scores.sort((a, b) => b.prob - a.prob);
//   return scores;
// }

// function applyMarkovBonus(
//   scores: { score: string; prob: number }[],
//   homeMomentum = 0.5,
//   awayMomentum = 0.5,
// ): { score: string; prob: number }[] {
//   return scores
//     .map((s) => {
//       const [h, a] = s.score.split("-").map(Number);
//       let bonus = 1;
//       if (homeMomentum > awayMomentum && h > a) bonus += 0.15;
//       if (awayMomentum > homeMomentum && a > h) bonus += 0.15;
//       return { score: s.score, prob: s.prob * bonus };
//     })
//     .sort((a, b) => b.prob - a.prob);
// }

// // ============================================================
// // MONTE CARLO HYBRIDE
// // ============================================================
// export function predictHybridMonteCarlo(
//   matches: Match[],
//   home: string,
//   away: string,
// ) {
//   const stats = computeTeamStats(matches);
//   const league = computeLeagueStats(matches);
//   const strength = computeTeamStrength(stats, league);
//   const homeStrength = strength[home] ?? { attack: 1.0, defense: 1.0 };
//   const awayStrength = strength[away] ?? { attack: 1.0, defense: 1.0 };
//   const { home_xg, away_xg } = expectedGoalsAdvanced(
//     homeStrength,
//     awayStrength,
//     league,
//   );
//   const patterns = detectScorePatternsStable(matches);
//   const simulation = monteCarloSimulationImproved(home_xg, away_xg, 50000);
//   let scores = scoreProbabilities(simulation, 50000);
//   scores = applyPatternBonusStable(scores, patterns);
//   scores = applyMarkovBonus(scores, 0.6, 0.4);
//   return scores.slice(0, 6);
// }

// // ============================================================
// // UTILS PATTERNS & HISTORIQUE
// // ============================================================
// function getLast5Results(teamName: string, matches: Match[]): MatchResult[] {
//   const results: MatchResult[] = [];
//   const reversedMatches = [...matches].reverse();
//   for (const match of reversedMatches) {
//     if (results.length >= 5) break;
//     const isHome = match.home === teamName;
//     const isAway = match.away === teamName;
//     if (!isHome && !isAway) continue;
//     const hg = match.home_goals ?? match.home_score ?? 0;
//     const ag = match.away_goals ?? match.away_score ?? 0;
//     if (hg === ag) results.push("X");
//     else if (hg > ag) results.push(isHome ? "1" : "0");
//     else results.push(isHome ? "0" : "1");
//   }
//   while (results.length < 5) results.push("X");
//   return results;
// }

// function parsePatternString(pattern: string): MatchResult[] {
//   const seqMatch = pattern.match(/^([01X](?:-[01X])*)/);
//   if (!seqMatch) return ["X", "X", "X", "X", "X"];
//   const parts = seqMatch[1].split("-") as MatchResult[];
//   while (parts.length < 5) parts.push("X");
//   return parts.slice(0, 5);
// }

// function extractPts(pattern: string): number {
//   const match = pattern.match(/\((\d+)\s*pts?\)/i);
//   return match ? parseInt(match[1], 10) : 7;
// }

// // ============================================================
// // COMPLÉMENTARITÉ
// // ============================================================
// function analyzePatternComplementarity(
//   homeTeam: string,
//   awayTeam: string,
//   homePatternStr: string,
//   awayPatternStr: string,
//   homePts: number,
//   awayPts: number,
//   matches: Match[],
// ): ComplementarityResult {
//   const home_real = getLast5Results(homeTeam, matches);
//   const away_real = getLast5Results(awayTeam, matches);
//   const home_parsed = parsePatternString(homePatternStr);
//   const away_parsed = parsePatternString(awayPatternStr);
//   const hasEnoughHistory = (seq: MatchResult[]) =>
//     seq.filter((r) => r !== "X").length >= 3;
//   const home_seq = hasEnoughHistory(home_real) ? home_real : home_parsed;
//   const away_seq = hasEnoughHistory(away_real) ? away_real : away_parsed;
//   const homeWins = home_seq.filter((r) => r === "1").length;
//   const homeDraws = home_seq.filter((r) => r === "X").length;
//   const awayWins = away_seq.filter((r) => r === "1").length;
//   const awayDraws = away_seq.filter((r) => r === "X").length;
//   const awayLosses = away_seq.filter((r) => r === "0").length;

//   let multiplier = 1.0;
//   let complementarityType: string | null = null;
//   let details = "";

//   if (homeWins >= 3 && awayLosses >= 3) {
//     multiplier = 1.12;
//     complementarityType = "MIRROR_COMPENSATION";
//     details = `Home ${homeWins}/5 victoires | Away ${awayLosses}/5 défaites`;
//   } else if (home_seq.join("") !== away_seq.join("") && homeWins === awayWins) {
//     multiplier = 1.05;
//     complementarityType = "SYMMETRY_BREAK";
//     details = `Même nb de victoires (${homeWins}) sur 5 — nul probable`;
//   } else if (home_seq.slice(0, 3).every((r) => r === "1")) {
//     multiplier = 1.06;
//     complementarityType = "CLEAN_SHEET_WIPE";
//     details = `Home imbattu sur ses 3 derniers [${home_seq.slice(0, 3).join("-")}]`;
//   } else if (
//     home_seq[0] === "1" &&
//     home_seq[1] === "1" &&
//     home_seq[2] === "1" &&
//     home_seq[3] === "X" &&
//     home_seq[4] === "0"
//   ) {
//     multiplier = 1.07;
//     complementarityType = "CYCLE_3_1_1";
//     details = `Home en cycle stable [${home_seq.join("-")}] — Banker`;
//   } else if (homeDraws >= 2 && awayDraws >= 2) {
//     multiplier = 1.05;
//     complementarityType = "DOUBLE_X_CONVERGENCE";
//     details = `Home ${homeDraws} nuls | Away ${awayDraws} nuls sur 5`;
//   } else if (
//     Math.min(homePts, awayPts) <= 3 &&
//     Math.abs(homePts - awayPts) >= 5
//   ) {
//     const weakSeq = homePts < awayPts ? home_seq : away_seq;
//     const weakName = homePts < awayPts ? homeTeam : awayTeam;
//     if (weakSeq.slice(0, 3).every((r) => r === "0")) {
//       multiplier = 1.08;
//       complementarityType = "OUTSIDER_REBOUND";
//       details = `${weakName} (${Math.min(homePts, awayPts)} pts) — 3 défaites → rebond attendu`;
//     }
//   }

//   if (!complementarityType && homeWins >= 4 && awayWins >= 4) {
//     multiplier = 1.03;
//     complementarityType = "MOMENTUM_CLASH";
//     details = `Choc de leaders — Home ${homeWins}/5 | Away ${awayWins}/5`;
//   }

//   return {
//     multiplier,
//     complementarityType,
//     details,
//     home_last5: home_seq,
//     away_last5: away_seq,
//   };
// }

// // ============================================================
// // BANKER BOOST
// // ============================================================
// function applyBankerBoost(
//   homeTeam: string,
//   awayTeam: string,
//   homePts: number,
//   awayPts: number,
//   home_win_prob: number,
//   away_win_prob: number,
// ): {
//   home_win_prob: number;
//   away_win_prob: number;
//   banker_flag: string | null;
// } {
//   let banker_flag: string | null = null;
//   if (BANKER_TEAMS.includes(homeTeam) && homePts > 9) {
//     home_win_prob = Math.min(0.92, home_win_prob * 1.15);
//     away_win_prob = Math.max(0.05, away_win_prob * 0.85);
//     banker_flag = `💎 BANKER DOMICILE — ${homeTeam} (${homePts} pts)`;
//   } else if (BANKER_TEAMS.includes(homeTeam) && homePts <= 4) {
//     home_win_prob = Math.min(0.9, home_win_prob * 1.1);
//     banker_flag = `💎 BANKER REBOND — ${homeTeam} (${homePts} pts)`;
//   } else if (BANKER_TEAMS.includes(awayTeam) && awayPts > 9) {
//     away_win_prob = Math.min(0.92, away_win_prob * 1.1);
//     home_win_prob = Math.max(0.05, home_win_prob * 0.9);
//     banker_flag = `💎 BANKER VISITEUR — ${awayTeam} (${awayPts} pts)`;
//   }
//   return { home_win_prob, away_win_prob, banker_flag };
// }

// // ============================================================
// // OVER 3.5 / OVER 4.5
// // ============================================================
// function computeOverProbs(
//   topScoresFiltered: ScorePrediction[],
//   totalProb: number,
// ): { over_35_prob: number; over_45_prob: number } {
//   const over_35_prob =
//     topScoresFiltered.reduce((acc, s) => {
//       const [h, a] = s.score.split("-").map(Number);
//       return h + a > 3 ? acc + s.prob : acc;
//     }, 0) / totalProb;
//   const over_45_prob =
//     topScoresFiltered.reduce((acc, s) => {
//       const [h, a] = s.score.split("-").map(Number);
//       return h + a > 4 ? acc + s.prob : acc;
//     }, 0) / totalProb;
//   return { over_35_prob, over_45_prob };
// }

// // ============================================================
// // NETTOYEURS
// // ============================================================
// function cleanMatchees(matches: Match[]): string[] {
//   return matches.map((m, i) => {
//     const round = String(m.day ?? 0).padStart(2, "0");
//     return `[${String(i + 1).padStart(3, "0")}] J${round} | ${m.home.padEnd(22)} ${m.home_goals}-${m.away_goals}  ${m.away}`;
//   });
// }

// // ============================================================
// // buildFullPrompt — PIPELINE COMPLET
// // ============================================================
// export function buildFullPrompt(
//   matches: Match[],
//   fixtures: Fixture[],
//   day: number,
// ): string {
//   // ── CHAOS DETECTOR ────────────────────────────────────────
//   const chaosIndex = computeChaosIndex(matches);
//   const isChaotic = chaosIndex > 0.65;

//   // ── WINDOW DETECTOR ───────────────────────────────────────
//   const stableWindows = findStableWindows(matches);

//   // ── DAY PRESSURE ──────────────────────────────────────────
//   const last10 = matches.slice(-10);
//   const dayPressure = computeDayPressure(last10);

//   // ── PHASE DE LA LIGUE ─────────────────────────────────────
//   const last20Goals = matches
//     .slice(-20)
//     .map((m) => m.home_goals + m.away_goals);
//   const avgGoals =
//     last20Goals.length > 0
//       ? last20Goals.reduce((a, b) => a + b, 0) / last20Goals.length
//       : 2.5;

//   const algorithm_phase = isChaotic
//     ? "CHAOTIC"
//     : avgGoals > 3.5
//       ? "EXPLOSION"
//       : avgGoals <= 2
//         ? "RESTRICTION"
//         : "STABLE";

//   // ── PATTERNS ──────────────────────────────────────────────
//   const patterns = computeAllPatterns(matches, fixtures);

//   // ══════════════════════════════════════════════════════════
//   // LOG 1 — Ce que le moteur va envoyer à l'IA
//   // ══════════════════════════════════════════════════════════
//   console.log(`\n${"▓".repeat(60)}`);
//   console.log(`  🔧 MOTEUR — buildFullPrompt J${day}`);
//   console.log(`${"▓".repeat(60)}`);
//   console.log(`  Phase        : ${algorithm_phase}`);
//   console.log(
//     `  Chaos Index  : ${chaosIndex.toFixed(3)} ${isChaotic ? "⚠️ CHAOTIQUE" : "✅"}`,
//   );
//   console.log(`  Moy. buts    : ${avgGoals.toFixed(2)}`);
//   console.log(
//     `  Day Pressure : Dom=${(dayPressure.homePressure * 100).toFixed(0)}% Nul=${(dayPressure.drawPressure * 100).toFixed(0)}% Ext=${(dayPressure.awayPressure * 100).toFixed(0)}%`,
//   );
//   console.log(`  Patterns     : ${patterns.length} matchs trouvés`);
//   patterns.forEach((p, i) => {
//     console.log(
//       `    [${String(i + 1).padStart(2, "0")}] ${p.home.padEnd(22)} vs ${p.away}`,
//     );
//     console.log(`         home_pattern: "${p.home_pattern}"`);
//     console.log(`         away_pattern: "${p.away_pattern}"`);
//   });
//   console.log(`${"▓".repeat(60)}\n`);

//   // ── GÉNÉRATION DES PRÉDICTIONS ────────────────────────────
//   const predictionsJSON = patterns
//     .map((p, patternIndex) => {
//       const hybridResult = predictHybridMonteCarlo(matches, p.home, p.away);
//       const topScoresFiltered = hybridResult
//         .filter((s) => s.prob > 0.03)
//         .slice(0, 8);
//       const totalProb =
//         topScoresFiltered.reduce((acc, s) => acc + s.prob, 0) || 1;

//       let home_win_prob =
//         topScoresFiltered.reduce((acc, s) => {
//           const [h, a] = s.score.split("-").map(Number);
//           return h > a ? acc + s.prob : acc;
//         }, 0) / totalProb;
//       let draw_prob =
//         topScoresFiltered.reduce((acc, s) => {
//           const [h, a] = s.score.split("-").map(Number);
//           return h === a ? acc + s.prob : acc;
//         }, 0) / totalProb;
//       let away_win_prob =
//         topScoresFiltered.reduce((acc, s) => {
//           const [h, a] = s.score.split("-").map(Number);
//           return h < a ? acc + s.prob : acc;
//         }, 0) / totalProb;
//       let over_25_prob =
//         topScoresFiltered.reduce((acc, s) => {
//           const [h, a] = s.score.split("-").map(Number);
//           return h + a > 2 ? acc + s.prob : acc;
//         }, 0) / totalProb;
//       let btts_prob =
//         topScoresFiltered.reduce((acc, s) => {
//           const [h, a] = s.score.split("-").map(Number);
//           return h > 0 && a > 0 ? acc + s.prob : acc;
//         }, 0) / totalProb;
//       const { over_35_prob, over_45_prob } = computeOverProbs(
//         topScoresFiltered,
//         totalProb,
//       );

//       const homePts = extractPts(p.home_pattern);
//       const awayPts = extractPts(p.away_pattern);
//       const patternDiff = homePts - awayPts;
//       const patternMultiplier = Math.max(
//         0.8,
//         Math.min(1.3, 1 + patternDiff / 30),
//       );

//       home_win_prob = Math.min(0.9, home_win_prob * patternMultiplier);
//       away_win_prob = Math.min(0.9, away_win_prob / patternMultiplier);

//       const comp = analyzePatternComplementarity(
//         p.home,
//         p.away,
//         p.home_pattern,
//         p.away_pattern,
//         homePts,
//         awayPts,
//         matches,
//       );
//       home_win_prob = Math.min(0.9, home_win_prob * comp.multiplier);
//       away_win_prob = Math.min(0.9, away_win_prob / comp.multiplier);
//       over_25_prob = Math.min(
//         1,
//         over_25_prob *
//           (comp.complementarityType === "DOUBLE_X_CONVERGENCE" ? 1.05 : 1),
//       );
//       btts_prob = Math.min(
//         1,
//         btts_prob *
//           (comp.complementarityType === "CLEAN_SHEET_WIPE" ||
//           comp.complementarityType === "OUTSIDER_REBOUND"
//             ? 1.05
//             : 1),
//       );

//       const corrected = applyDayPressureCorrection(
//         home_win_prob,
//         draw_prob,
//         away_win_prob,
//         dayPressure,
//       );
//       home_win_prob = corrected.home_win_prob;
//       draw_prob = corrected.draw_prob;
//       away_win_prob = corrected.away_win_prob;

//       const bankerResult = applyBankerBoost(
//         p.home,
//         p.away,
//         homePts,
//         awayPts,
//         home_win_prob,
//         away_win_prob,
//       );
//       home_win_prob = bankerResult.home_win_prob;
//       away_win_prob = bankerResult.away_win_prob;
//       const banker_flag = bankerResult.banker_flag;

//       const inStableWindow = isInsideStableWindow(
//         matches.length - patterns.length + patternIndex,
//         stableWindows,
//       );
//       const window_status = inStableWindow ? "STABLE_WINDOW" : "OUTSIDE_WINDOW";
//       const confidenceScore = computePredictionConfidence(
//         home_win_prob,
//         draw_prob,
//         away_win_prob,
//       );

//       const predicted_winner =
//         home_win_prob > away_win_prob && home_win_prob > draw_prob
//           ? "home"
//           : away_win_prob > home_win_prob && away_win_prob > draw_prob
//             ? "away"
//             : "draw";
//       const winner_prob = Math.max(home_win_prob, away_win_prob, draw_prob);

//       let confidence: string;
//       if (isChaotic) confidence = confidenceScore < 0.15 ? "skip" : "chaotic";
//       else if (confidenceScore < 0.15 || !inStableWindow) confidence = "skip";
//       else if (winner_prob >= 0.65) confidence = "high";
//       else if (winner_prob >= 0.5) confidence = "medium";
//       else confidence = "low";

//       const chaos_warning = isChaotic
//         ? `⚠️ JOURNÉE CHAOTIQUE (chaos index: ${chaosIndex.toFixed(3)}) — Prédiction affichée à titre informatif, NE PAS JOUER`
//         : null;
//       const volatility_flag =
//         winner_prob < 0.5 && Math.abs(home_win_prob - away_win_prob) < 0.1;
//       const logic_applied = [
//         "CHAOS_DETECTOR",
//         "WINDOW_DETECTOR",
//         "DAY_PRESSURE_CORRECTION",
//         "HYBRID_POISSON_MARKOV_MONTE_CARLO_FIXED",
//         "PATTERN_ZSCORE_STABLE",
//         "PATTERN_MULTIPLIER",
//         comp.complementarityType ?? "NO_COMPLEMENTARITY",
//         banker_flag ? "BANKER_BOOST" : null,
//         "CONFIDENCE_FILTER",
//       ]
//         .filter(Boolean)
//         .join(" | ");

//       // ══════════════════════════════════════════════════════
//       // LOG 2 — Données calculées par match AVANT envoi IA
//       // ══════════════════════════════════════════════════════
//       console.log(`  📊 Match [${patternIndex + 1}] ${p.home} vs ${p.away}`);
//       console.log(
//         `     home_win=${(home_win_prob * 100).toFixed(0)}% draw=${(draw_prob * 100).toFixed(0)}% away=${(away_win_prob * 100).toFixed(0)}%`,
//       );
//       console.log(
//         `     confidence=${confidence} | winner=${predicted_winner} | window=${window_status}`,
//       );
//       console.log(
//         `     confidenceScore=${confidenceScore.toFixed(3)} | chaos=${chaosIndex.toFixed(3)}`,
//       );
//       console.log(
//         `     top_scores=${JSON.stringify(topScoresFiltered.slice(0, 3))}`,
//       );
//       console.log(
//         `     complementarity=${comp.complementarityType ?? "NONE"} | banker=${banker_flag ?? "none"}`,
//       );

//       return `{
//   "home": "${p.home}",
//   "away": "${p.away}",
//   "home_pattern": "${p.home_pattern}",
//   "away_pattern": "${p.away_pattern}",
//   "home_last5": ${JSON.stringify(comp.home_last5)},
//   "away_last5": ${JSON.stringify(comp.away_last5)},
//   "complementarity_type": "${comp.complementarityType ?? "NONE"}",
//   "complementarity_details": "${comp.details}",
//   "banker_flag": "${banker_flag ?? ""}",
//   "window_status": "${window_status}",
//   "chaos_index": ${chaosIndex.toFixed(3)},
//   "chaos_warning": ${chaos_warning ? `"${chaos_warning}"` : "null"},
//   "day_pressure": ${JSON.stringify(dayPressure)},
//   "confidence_score": ${confidenceScore.toFixed(3)},
//   "home_win_prob": ${home_win_prob.toFixed(2)},
//   "draw_prob": ${draw_prob.toFixed(2)},
//   "away_win_prob": ${away_win_prob.toFixed(2)},
//   "over_25_prob": ${over_25_prob.toFixed(2)},
//   "over_35_prob": ${over_35_prob.toFixed(2)},
//   "over_45_prob": ${over_45_prob.toFixed(2)},
//   "btts_prob": ${btts_prob.toFixed(2)},
//   "predicted_winner": "${predicted_winner}",
//   "top_scores": ${JSON.stringify(topScoresFiltered.slice(0, 3))},
//   "logic_applied": "${logic_applied}",
//   "confidence": "${confidence}",
//   "value_bet_suggestion": "${
//     isChaotic
//       ? "⚠️ NE PAS JOUER — Phase chaotique"
//       : (banker_flag ??
//         (winner_prob >= 0.65
//           ? "💎 BANKER"
//           : confidence === "skip"
//             ? "⛔ SKIP"
//             : "VALUE BET"))
//   }",
//   "volatility_flag": ${volatility_flag},
//   "ai_confidence": "CONFIRME",
//   "ai_predicted_winner": "${predicted_winner}",
//   "ai_advice": "Analyse en attente.",
//   "final_confidence": "${
//     confidence === "high"
//       ? "HIGH_CONFIRMED"
//       : confidence === "medium"
//         ? "MEDIUM_CONFIRMED"
//         : confidence === "chaotic"
//           ? "CHAOTIC_INFO"
//           : "SKIP_CONFIRMED"
//   }"
// }`;
//     })
//     .join(",\n");

//   // ══════════════════════════════════════════════════════════
//   // LOG 3 — Résumé final avant envoi à l'IA
//   // ══════════════════════════════════════════════════════════
//   const totalMatches = patterns.length;
//   console.log(`\n${"▓".repeat(60)}`);
//   console.log(`  📤 PROMPT ENVOYÉ À L'IA — ${totalMatches} matchs`);
//   console.log(
//     `  → L'IA doit retourner ${totalMatches} objets dans "predictions"`,
//   );
//   console.log(
//     `  → Champs IA à enrichir : ai_confidence, ai_predicted_winner, ai_advice, final_confidence`,
//   );
//   console.log(`${"▓".repeat(60)}\n`);

//   return `Tu es expert en analyse VFL (Virtual Football League).

// MISSION : Analyse les ${totalMatches} matchs ci-dessous et enrichis les 4 champs IA de chaque objet.
// Retourne EXACTEMENT ${totalMatches} objets dans "predictions" — tous sans exception, même les "skip".

// CONTEXTE JOURNÉE ${day} :
// Phase=${algorithm_phase} | Chaos=${chaosIndex.toFixed(3)} | Moy.buts=${avgGoals.toFixed(2)}
// Day Pressure : Dom ${(dayPressure.homePressure * 100).toFixed(0)}% | Nul ${(dayPressure.drawPressure * 100).toFixed(0)}% | Ext ${(dayPressure.awayPressure * 100).toFixed(0)}%
// BANKERS : Manchester Blue, Liverpool, London Reds

// RÈGLES pour les 4 champs IA à remplir :
// - "ai_confidence"       → "CONFIRME" | "CORRIGE" | "NEUTRE"
// - "ai_predicted_winner" → "home" | "draw" | "away"
// - "ai_advice"           → 1 phrase concrète (marché, signal, avertissement)
// - "final_confidence"    → "HIGH_CONFIRMED" | "MEDIUM_CONFIRMED" | "AI_OVERRIDE" | "AI_SIGNAL" | "SKIP_CONFIRMED" | "CHAOTIC_INFO"

// RÈGLES ABSOLUES :
// 1. Retourne EXACTEMENT ${totalMatches} objets — aucun supprimé, aucun filtré
// 2. Conserve TOUS les autres champs tels quels
// 3. Réponds UNIQUEMENT avec le JSON — zéro texte avant ou après

// {
//   "day": ${day},
//   "algorithm_phase": "${algorithm_phase}",
//   "chaos_index": ${chaosIndex.toFixed(3)},
//   "day_pressure": ${JSON.stringify(dayPressure)},
//   "total_matches": ${totalMatches},
//   "predictions": [
// ${predictionsJSON}
//   ]
// }`;
// }

// // ============================================================
// // ROUTER
// // ============================================================
// export function buildPredictionPrompt(
//   matches: Match[],
//   fixtures: Fixture[],
//   day: number,
//   mode: AIMode = "full",
// ): string {
//   return buildFullPrompt(matches, fixtures, day);
// }

// ============================================================
// PREDICTION ENGINE VFL — COMPLET
// Modules : Chaos, Window, DayPressure, MonteCarlo, Pattern,
//           Complémentarité, Banker, Over5.5, TeamDNA6
// ============================================================

// ============================================================
// TYPES
// ============================================================
type MatchResult = "1" | "X" | "0";

export interface Match {
  home: string;
  away: string;
  home_goals: number;
  away_goals: number;
  home_score?: number;
  away_score?: number;
  day?: number;
}

export interface Fixture {
  home: string;
  away: string;
}

interface PatternData {
  home: string;
  away: string;
  home_pattern: string;
  away_pattern: string;
}

interface ScorePrediction {
  score: string;
  prob: number;
}

interface ComplementarityResult {
  multiplier: number;
  complementarityType: string | null;
  details: string;
  home_last5: MatchResult[];
  away_last5: MatchResult[];
}

export type TeamDnaProfile = "CANNON" | "SIEVE" | "CHAOS" | "NEUTRAL";

export interface TeamDna6 {
  team: string;
  total6_matches: number;
  total6_rate: number;
  recency_score: number;
  dna_score: number;
  profile: TeamDnaProfile;
  win_count: number;
  draw_count: number;
  loss_count: number;
  win_rate_in_6: number;
  loss_rate_in_6: number;
  top_scores_as_winner: string[];
  top_scores_as_loser: string[];
  top_scores_draw: string[];
  transfer_bonus: number;
  transfer_advice: string;
  // Streak — matchs récents à 6 buts
  streak6_last5: number; // nb matchs à 6 dans les 5 derniers
  streak6_last10: number; // nb matchs à 6 dans les 10 derniers
  is_on_fire: boolean; // true si 2+ matchs à 6 dans les 5 derniers
}

export interface MatchDna6Analysis {
  home_dna: TeamDna6;
  away_dna: TeamDna6;
  combined_dna_bonus: number;
  combined_profile: string;
  dominant_score_patterns: string[];
  total6_pattern_signal: "FORT" | "POSSIBLE" | "FAIBLE";
  dna_advice: string;
}

export interface Over55Result {
  over55_score: number;
  over55_prob: number;
  total6_prob: number;
  should_play: boolean;
  confidence: "HIGH" | "MEDIUM" | "LOW" | "SKIP";
  breakdown: {
    recent_goals_score: number;
    xg_score: number;
    btts_score: number;
    h2h_score: number;
    phase_score: number;
    dna_bonus: number;
  };
  h2h_info: { avgGoals: number; over55Rate: number; sampleSize: number };
  advice: string;
}

// ============================================================
// BANKERS
// ============================================================
const BANKER_TEAMS = ["Manchester Blue", "Liverpool", "London Reds"];

// ============================================================
// MATH UTILS
// ============================================================
function factorial(n: number): number {
  if (n === 0) return 1;
  let r = 1;
  for (let i = 1; i <= n; i++) r *= i;
  return r;
}

function poisson(lambda: number, k: number): number {
  return (Math.pow(lambda, k) * Math.exp(-lambda)) / factorial(k);
}

// ============================================================
// MODULE 0 — CHAOS DETECTOR
// ============================================================
function computeChaosIndex(matches: Match[]): number {
  if (matches.length < 5) return 0;
  const last20 = matches.slice(-20);
  const goals = last20.map((m) => m.home_goals + m.away_goals);
  const mean = goals.reduce((a, b) => a + b, 0) / goals.length;
  const variance =
    goals.reduce((a, g) => a + (g - mean) ** 2, 0) / goals.length;
  const switches =
    last20.filter(
      (m, i) =>
        i > 0 &&
        m.home_goals > m.away_goals !==
          last20[i - 1].home_goals > last20[i - 1].away_goals,
    ).length / last20.length;
  const normalizedVariance = Math.min(variance / 4, 1);
  return normalizedVariance * 0.5 + switches * 0.5;
}

// ============================================================
// MODULE 1 — WINDOW DETECTOR
// ============================================================
function findStableWindows(matches: Match[]): { start: number; end: number }[] {
  const windowSize = 5;
  const windows: { start: number; end: number }[] = [];
  for (let i = 0; i <= matches.length - windowSize; i++) {
    const slice = matches.slice(i, i + windowSize);
    const chaos = computeChaosIndex(slice);
    if (chaos < 0.35) windows.push({ start: i, end: i + windowSize - 1 });
  }
  return windows;
}

function isInsideStableWindow(
  matchIndex: number,
  windows: { start: number; end: number }[],
): boolean {
  return windows.some((w) => matchIndex >= w.start && matchIndex <= w.end);
}

// ============================================================
// MODULE 2 — DAY PRESSURE
// ============================================================
function computeDayPressure(dayMatches: Match[]): {
  homePressure: number;
  drawPressure: number;
  awayPressure: number;
} {
  if (!dayMatches || dayMatches.length === 0)
    return { homePressure: 0.45, drawPressure: 0.25, awayPressure: 0.3 };
  const home = dayMatches.filter((m) => m.home_goals > m.away_goals).length;
  const draw = dayMatches.filter((m) => m.home_goals === m.away_goals).length;
  const away = dayMatches.filter((m) => m.home_goals < m.away_goals).length;
  const total = dayMatches.length;
  return {
    homePressure: home / total,
    drawPressure: draw / total,
    awayPressure: away / total,
  };
}

function applyDayPressureCorrection(
  home_win_prob: number,
  draw_prob: number,
  away_win_prob: number,
  pressure: ReturnType<typeof computeDayPressure>,
): { home_win_prob: number; draw_prob: number; away_win_prob: number } {
  if (pressure.homePressure > 0.7) {
    home_win_prob *= 0.9;
    draw_prob *= 1.05;
    away_win_prob *= 1.05;
  }
  if (pressure.awayPressure > 0.7) {
    away_win_prob *= 0.9;
    home_win_prob *= 1.05;
    draw_prob *= 1.02;
  }
  if (pressure.drawPressure > 0.55) {
    draw_prob *= 0.9;
    home_win_prob *= 1.05;
    away_win_prob *= 1.05;
  }
  const sum = home_win_prob + draw_prob + away_win_prob;
  return {
    home_win_prob: home_win_prob / sum,
    draw_prob: draw_prob / sum,
    away_win_prob: away_win_prob / sum,
  };
}

// ============================================================
// MODULE 3 — MONTE CARLO
// ============================================================
function poissonGoalDistribution(lambda: number, maxGoals = 6): number[] {
  const probs: number[] = [];
  for (let k = 0; k <= maxGoals; k++) probs.push(poisson(lambda, k));
  const sum = probs.reduce((a, b) => a + b, 0);
  return probs.map((p) => p / sum);
}

// Liste exhaustive et fixe de tous les scores VFL possibles (total max = 6)
const ALL_VFL_SCORES: [number, number][] = [];
for (let h = 0; h <= 6; h++) {
  for (let a = 0; a <= 6; a++) {
    if (h + a <= 6) ALL_VFL_SCORES.push([h, a]);
  }
}

// Énumération exacte — pas de simulation aléatoire
// P(h-a) = Poisson(h | home_xg) × Poisson(a | away_xg), normalisé sur les scores valides
function enumerateVFLScores(
  home_xg: number,
  away_xg: number,
): Record<string, number> {
  const scoreMap: Record<string, number> = {};
  let totalProb = 0;

  for (const [h, a] of ALL_VFL_SCORES) {
    const prob = poisson(home_xg, h) * poisson(away_xg, a);
    const key = `${h}-${a}`;
    scoreMap[key] = prob;
    totalProb += prob;
  }

  // Normaliser pour que la somme = 1 sur l'espace des scores valides
  for (const key of Object.keys(scoreMap)) {
    scoreMap[key] = scoreMap[key] / totalProb;
  }

  return scoreMap;
}

// Alias conservé pour compatibilité avec le reste du code
function monteCarloSimulationImproved(
  home_xg: number,
  away_xg: number,
  _simulations = 50000, // paramètre ignoré — on est exhaustif
): Record<string, number> {
  return enumerateVFLScores(home_xg, away_xg);
}

// ============================================================
// MODULE 4 — PATTERN ENGINE (Z-Score)
// ============================================================
interface ScorePatternStable {
  score: string;
  frequency: number;
  zscore: number;
}

function detectScorePatternsStable(matches: Match[]): ScorePatternStable[] {
  const map: Record<string, number> = {};
  for (const m of matches) {
    const score = `${m.home_goals}-${m.away_goals}`;
    map[score] = (map[score] || 0) + 1;
  }
  const total = matches.length;
  const expected = total / 20;
  const patterns = Object.entries(map)
    .map(([score, count]) => ({
      score,
      frequency: count,
      zscore: (count - expected) / Math.sqrt(Math.max(expected, 1)),
    }))
    .filter((p) => p.zscore > 1.2)
    .sort((a, b) => b.frequency - a.frequency);
  return patterns.slice(0, 10);
}

// ============================================================
// MODULE 5 — PATTERN BONUS
// ============================================================
function applyPatternBonusStable(
  scores: ScorePrediction[],
  patterns: ScorePatternStable[],
): ScorePrediction[] {
  const map: Record<string, number> = {};
  for (const p of patterns) map[p.score] = p.zscore;
  return scores
    .map((s) => ({
      score: s.score,
      prob:
        s.prob *
        (1 +
          (map[s.score] !== undefined
            ? Math.min(0.15, map[s.score] * 0.05)
            : 0)),
    }))
    .sort((a, b) => b.prob - a.prob);
}

// ============================================================
// MODULE 6 — CONFIDENCE FILTER
// ============================================================
function computePredictionConfidence(
  homeProb: number,
  drawProb: number,
  awayProb: number,
): number {
  const max = Math.max(homeProb, drawProb, awayProb);
  const diff = Math.abs(homeProb - awayProb);
  return max * diff;
}

// ============================================================
// STATS ÉQUIPES & LIGUE
// ============================================================
function computeTeamStats(matches: Match[]) {
  const stats: Record<
    string,
    {
      matches: number;
      goals_scored: number;
      goals_conceded: number;
      attack: number;
      defense: number;
    }
  > = {};
  for (const m of matches) {
    if (!stats[m.home])
      stats[m.home] = {
        matches: 0,
        goals_scored: 0,
        goals_conceded: 0,
        attack: 0,
        defense: 0,
      };
    if (!stats[m.away])
      stats[m.away] = {
        matches: 0,
        goals_scored: 0,
        goals_conceded: 0,
        attack: 0,
        defense: 0,
      };
    stats[m.home].matches++;
    stats[m.away].matches++;
    stats[m.home].goals_scored += m.home_goals;
    stats[m.home].goals_conceded += m.away_goals;
    stats[m.away].goals_scored += m.away_goals;
    stats[m.away].goals_conceded += m.home_goals;
  }
  for (const t of Object.values(stats)) {
    t.attack = t.goals_scored / Math.max(t.matches, 1);
    t.defense = t.goals_conceded / Math.max(t.matches, 1);
  }
  return stats;
}

function computeLeagueStats(matches: Match[]) {
  let homeGoals = 0,
    awayGoals = 0;
  for (const m of matches) {
    homeGoals += m.home_goals;
    awayGoals += m.away_goals;
  }
  return {
    avgGoalsHome: homeGoals / Math.max(matches.length, 1),
    avgGoalsAway: awayGoals / Math.max(matches.length, 1),
  };
}

function computeTeamStrength(
  stats: ReturnType<typeof computeTeamStats>,
  league: ReturnType<typeof computeLeagueStats>,
) {
  const strengths: Record<string, { attack: number; defense: number }> = {};
  for (const [teamName, t] of Object.entries(stats)) {
    strengths[teamName] = {
      attack: t.attack / (league.avgGoalsHome || 1),
      defense: t.defense / (league.avgGoalsAway || 1),
    };
  }
  return strengths;
}

function expectedGoalsAdvanced(
  home: { attack: number; defense: number },
  away: { attack: number; defense: number },
  league: ReturnType<typeof computeLeagueStats>,
) {
  const homeAdvantage = 1.15;
  const home_xg =
    league.avgGoalsHome * home.attack * away.defense * homeAdvantage;
  const away_xg = league.avgGoalsAway * away.attack * home.defense;
  return { home_xg: Math.max(home_xg, 0.1), away_xg: Math.max(away_xg, 0.1) };
}

function scoreProbabilities(
  scoreMap: Record<string, number>,
  _simulations = 50000, // ignoré — probs déjà normalisées
): ScorePrediction[] {
  const scores = Object.entries(scoreMap).map(([score, prob]) => ({
    score,
    prob,
  }));
  scores.sort((a, b) => b.prob - a.prob);
  return scores;
}

function applyMarkovBonus(
  scores: ScorePrediction[],
  homeMomentum = 0.5,
  awayMomentum = 0.5,
): ScorePrediction[] {
  return scores
    .map((s) => {
      const [h, a] = s.score.split("-").map(Number);
      let bonus = 1;
      if (homeMomentum > awayMomentum && h > a) bonus += 0.15;
      if (awayMomentum > homeMomentum && a > h) bonus += 0.15;
      return { score: s.score, prob: s.prob * bonus };
    })
    .sort((a, b) => b.prob - a.prob);
}

// ============================================================
// HYBRID MONTE CARLO
// ============================================================
export function predictHybridMonteCarlo(
  matches: Match[],
  home: string,
  away: string,
): ScorePrediction[] {
  const stats = computeTeamStats(matches);
  const league = computeLeagueStats(matches);
  const strength = computeTeamStrength(stats, league);
  const homeStrength = strength[home] ?? { attack: 1.0, defense: 1.0 };
  const awayStrength = strength[away] ?? { attack: 1.0, defense: 1.0 };
  const { home_xg, away_xg } = expectedGoalsAdvanced(
    homeStrength,
    awayStrength,
    league,
  );
  const patterns = detectScorePatternsStable(matches);

  // Énumération exhaustive — tous les scores VFL (total ≤ 6)
  const scoreMap = enumerateVFLScores(home_xg, away_xg);
  let scores = scoreProbabilities(scoreMap);

  // Bonus pattern Z-Score et Markov
  scores = applyPatternBonusStable(scores, patterns);
  scores = applyMarkovBonus(scores, 0.6, 0.4);

  // Re-normaliser après les bonus
  const totalP = scores.reduce((a, s) => a + s.prob, 0);
  scores = scores.map((s) => ({ score: s.score, prob: s.prob / totalP }));
  scores.sort((a, b) => b.prob - a.prob);

  return scores; // Tous les scores retournés — filtre appliqué à l'usage
}

// ============================================================
// UTILS PATTERNS & HISTORIQUE
// ============================================================
function getLast5Results(teamName: string, matches: Match[]): MatchResult[] {
  const results: MatchResult[] = [];
  const reversedMatches = [...matches].reverse();
  for (const match of reversedMatches) {
    if (results.length >= 5) break;
    const isHome = match.home === teamName;
    const isAway = match.away === teamName;
    if (!isHome && !isAway) continue;
    const hg = match.home_goals ?? match.home_score ?? 0;
    const ag = match.away_goals ?? match.away_score ?? 0;
    if (hg === ag) results.push("X");
    else if (hg > ag) results.push(isHome ? "1" : "0");
    else results.push(isHome ? "0" : "1");
  }
  while (results.length < 5) results.push("X");
  return results;
}

function parsePatternString(pattern: string): MatchResult[] {
  const seqMatch = pattern.match(/^([01X](?:-[01X])*)/);
  if (!seqMatch) return ["X", "X", "X", "X", "X"];
  const parts = seqMatch[1].split("-") as MatchResult[];
  while (parts.length < 5) parts.push("X");
  return parts.slice(0, 5);
}

function extractPts(pattern: string): number {
  const match = pattern.match(/\((\d+)\s*pts?\)/i);
  return match ? parseInt(match[1], 10) : 7;
}

// ============================================================
// COMPLÉMENTARITÉ
// ============================================================
function analyzePatternComplementarity(
  homeTeam: string,
  awayTeam: string,
  homePatternStr: string,
  awayPatternStr: string,
  homePts: number,
  awayPts: number,
  matches: Match[],
): ComplementarityResult {
  const home_real = getLast5Results(homeTeam, matches);
  const away_real = getLast5Results(awayTeam, matches);
  const home_parsed = parsePatternString(homePatternStr);
  const away_parsed = parsePatternString(awayPatternStr);
  const hasEnoughHistory = (seq: MatchResult[]) =>
    seq.filter((r) => r !== "X").length >= 3;
  const home_seq = hasEnoughHistory(home_real) ? home_real : home_parsed;
  const away_seq = hasEnoughHistory(away_real) ? away_real : away_parsed;
  const homeWins = home_seq.filter((r) => r === "1").length;
  const homeDraws = home_seq.filter((r) => r === "X").length;
  const awayWins = away_seq.filter((r) => r === "1").length;
  const awayDraws = away_seq.filter((r) => r === "X").length;
  const awayLosses = away_seq.filter((r) => r === "0").length;

  let multiplier = 1.0;
  let complementarityType: string | null = null;
  let details = "";

  if (homeWins >= 3 && awayLosses >= 3) {
    multiplier = 1.12;
    complementarityType = "MIRROR_COMPENSATION";
    details = `Home ${homeWins}/5 victoires | Away ${awayLosses}/5 défaites`;
  } else if (home_seq.join("") !== away_seq.join("") && homeWins === awayWins) {
    multiplier = 1.05;
    complementarityType = "SYMMETRY_BREAK";
    details = `Même nb de victoires (${homeWins}) sur 5 — nul probable`;
  } else if (home_seq.slice(0, 3).every((r) => r === "1")) {
    multiplier = 1.06;
    complementarityType = "CLEAN_SHEET_WIPE";
    details = `Home imbattu sur ses 3 derniers [${home_seq.slice(0, 3).join("-")}]`;
  } else if (
    home_seq[0] === "1" &&
    home_seq[1] === "1" &&
    home_seq[2] === "1" &&
    home_seq[3] === "X" &&
    home_seq[4] === "0"
  ) {
    multiplier = 1.07;
    complementarityType = "CYCLE_3_1_1";
    details = `Home en cycle stable [${home_seq.join("-")}] — Banker`;
  } else if (homeDraws >= 2 && awayDraws >= 2) {
    multiplier = 1.05;
    complementarityType = "DOUBLE_X_CONVERGENCE";
    details = `Home ${homeDraws} nuls | Away ${awayDraws} nuls sur 5`;
  } else if (
    Math.min(homePts, awayPts) <= 3 &&
    Math.abs(homePts - awayPts) >= 5
  ) {
    const weakSeq = homePts < awayPts ? home_seq : away_seq;
    const weakName = homePts < awayPts ? homeTeam : awayTeam;
    if (weakSeq.slice(0, 3).every((r) => r === "0")) {
      multiplier = 1.08;
      complementarityType = "OUTSIDER_REBOUND";
      details = `${weakName} (${Math.min(homePts, awayPts)} pts) — 3 défaites → rebond attendu`;
    }
  }

  if (!complementarityType && homeWins >= 4 && awayWins >= 4) {
    multiplier = 1.03;
    complementarityType = "MOMENTUM_CLASH";
    details = `Choc de leaders — Home ${homeWins}/5 | Away ${awayWins}/5`;
  }

  return {
    multiplier,
    complementarityType,
    details,
    home_last5: home_seq,
    away_last5: away_seq,
  };
}

// ============================================================
// BANKER BOOST
// ============================================================
function applyBankerBoost(
  homeTeam: string,
  awayTeam: string,
  homePts: number,
  awayPts: number,
  home_win_prob: number,
  away_win_prob: number,
): {
  home_win_prob: number;
  away_win_prob: number;
  banker_flag: string | null;
} {
  let banker_flag: string | null = null;
  if (BANKER_TEAMS.includes(homeTeam) && homePts > 9) {
    home_win_prob = Math.min(0.92, home_win_prob * 1.15);
    away_win_prob = Math.max(0.05, away_win_prob * 0.85);
    banker_flag = `BANKER DOMICILE — ${homeTeam} (${homePts} pts)`;
  } else if (BANKER_TEAMS.includes(homeTeam) && homePts <= 4) {
    home_win_prob = Math.min(0.9, home_win_prob * 1.1);
    banker_flag = `BANKER REBOND — ${homeTeam} (${homePts} pts)`;
  } else if (BANKER_TEAMS.includes(awayTeam) && awayPts > 9) {
    away_win_prob = Math.min(0.92, away_win_prob * 1.1);
    home_win_prob = Math.max(0.05, home_win_prob * 0.9);
    banker_flag = `BANKER VISITEUR — ${awayTeam} (${awayPts} pts)`;
  }
  return { home_win_prob, away_win_prob, banker_flag };
}

function computeOverProbs(
  topScoresFiltered: ScorePrediction[],
  totalProb: number,
): { over_35_prob: number; over_45_prob: number } {
  const over_35_prob =
    topScoresFiltered.reduce((acc, s) => {
      const [h, a] = s.score.split("-").map(Number);
      return h + a > 3 ? acc + s.prob : acc;
    }, 0) / totalProb;
  const over_45_prob =
    topScoresFiltered.reduce((acc, s) => {
      const [h, a] = s.score.split("-").map(Number);
      return h + a > 4 ? acc + s.prob : acc;
    }, 0) / totalProb;
  return { over_35_prob, over_45_prob };
}

// ============================================================
// MODULE TEAM DNA 6 — PROFIL EXPLOSIF PAR ÉQUIPE
// ============================================================

function getGoals(m: Match): { hg: number; ag: number } {
  return {
    hg: m.home_goals ?? m.home_score ?? 0,
    ag: m.away_goals ?? m.away_score ?? 0,
  };
}

function isTotal6(m: Match): boolean {
  const { hg, ag } = getGoals(m);
  return hg + ag === 6;
}

function getTeamMatchesWithTotal6(teamName: string, matches: Match[]) {
  return matches
    .map((m, index) => ({ m, index }))
    .filter(
      ({ m }) => (m.home === teamName || m.away === teamName) && isTotal6(m),
    )
    .map(({ m, index }) => {
      const isHome = m.home === teamName;
      const { hg, ag } = getGoals(m);
      const teamScore = isHome ? hg : ag;
      const oppScore = isHome ? ag : hg;
      const teamWon = teamScore > oppScore;
      const teamLost = teamScore < oppScore;
      const isDraw = teamScore === oppScore;

      // scoreStr TOUJOURS du point de vue de l'équipe : buts_equipe-buts_adversaire
      // Ex : si l'équipe gagne 4-2 en déplacement → scoreStr = "4-2" (pas "2-4")
      // Cela permet de comparer les patterns indépendamment du côté home/away
      const scoreStr = `${teamScore}-${oppScore}`;

      // Score brut du match (pour référence)
      const matchScoreRaw = isHome ? `${hg}-${ag}` : `${ag}-${hg}`;

      return {
        match: m,
        teamWon,
        teamLost,
        isDraw,
        teamScore,
        oppScore,
        scoreStr, // perspective équipe : "4-2" = l'équipe a marqué 4
        matchScoreRaw, // score réel du match
        isHome,
        index,
        day: m.day ?? index,
      };
    });
}

// Détecte si l'équipe a eu des matchs à 6 buts dans ses N derniers matchs
function computeStreak6(
  teamName: string,
  matches: Match[],
  n = 10,
): {
  streak6_last10: number; // nb de matchs à 6 dans les 10 derniers
  streak6_last5: number; // nb de matchs à 6 dans les 5 derniers
  is_on_fire: boolean; // vrai si 2+ matchs à 6 dans les 5 derniers
} {
  const teamMatches = [...matches]
    .reverse()
    .filter((m) => m.home === teamName || m.away === teamName);

  const last10 = teamMatches.slice(0, 10);
  const last5 = teamMatches.slice(0, 5);

  const streak6_last10 = last10.filter(isTotal6).length;
  const streak6_last5 = last5.filter(isTotal6).length;

  return {
    streak6_last10,
    streak6_last5,
    is_on_fire: streak6_last5 >= 2,
  };
}

function topNScores(arr: string[], n = 3): string[] {
  const count: Record<string, number> = {};
  for (const s of arr) count[s] = (count[s] || 0) + 1;
  return Object.entries(count)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([score]) => score);
}

function computeRecencyScore(
  total6Indices: number[],
  totalMatches: number,
): number {
  if (total6Indices.length === 0) return 0;
  const weights = total6Indices.map((i) => (i + 1) / totalMatches);
  const score = weights.reduce((a, b) => a + b, 0) / total6Indices.length;
  return Math.min(1, score);
}

function classifyDnaProfile(
  winRate: number,
  lossRate: number,
  drawRate: number,
  dnaTotalRate: number,
): TeamDnaProfile {
  if (dnaTotalRate < 0.08) return "NEUTRAL";
  if (winRate >= 0.5) return "CANNON";
  if (lossRate >= 0.5) return "SIEVE";
  if (drawRate >= 0.35) return "CHAOS";
  if (winRate >= 0.35) return "CANNON";
  if (lossRate >= 0.35) return "SIEVE";
  return "NEUTRAL";
}

function computeTransferBonus(
  profile: TeamDnaProfile,
  dnaTotalRate: number,
): number {
  const rateMultiplier = Math.min(1.5, dnaTotalRate * 5);
  switch (profile) {
    case "CANNON":
      return parseFloat((1.5 * rateMultiplier).toFixed(2));
    case "SIEVE":
      return parseFloat((1.0 * rateMultiplier).toFixed(2));
    case "CHAOS":
      return parseFloat((0.8 * rateMultiplier).toFixed(2));
    case "NEUTRAL":
      return 0.0;
  }
}

export function buildTeamDna6(teamName: string, matches: Match[]): TeamDna6 {
  const teamMatches = matches.filter(
    (m) => m.home === teamName || m.away === teamName,
  );
  const total6Games = getTeamMatchesWithTotal6(teamName, matches);
  const streak = computeStreak6(teamName, matches, 10);

  const total6Matches = total6Games.length;
  const total6Rate =
    teamMatches.length > 0 ? total6Matches / teamMatches.length : 0;

  // recencyScore : pondère par position dans l'historique global (plus récent = plus fort)
  const recencyScore = computeRecencyScore(
    total6Games.map((g) => g.index),
    matches.length,
  );

  const wins = total6Games.filter((g) => g.teamWon);
  const draws = total6Games.filter((g) => g.isDraw);
  const losses = total6Games.filter((g) => g.teamLost);

  const winRate = total6Matches > 0 ? wins.length / total6Matches : 0;
  const drawRate = total6Matches > 0 ? draws.length / total6Matches : 0;
  const lossRate = total6Matches > 0 ? losses.length / total6Matches : 0;

  // scoreStr est maintenant normalisé du point de vue équipe
  // "4-2" = l'équipe a marqué 4 et en a encaissé 2 (victoire)
  // "1-5" = l'équipe a marqué 1 et en a encaissé 5 (défaite)
  // "3-3" = nul
  const topWinScores = topNScores(wins.map((g) => g.scoreStr));
  const topDrawScores = topNScores(draws.map((g) => g.scoreStr));
  const topLossScores = topNScores(losses.map((g) => g.scoreStr));

  // Score ADN = fréquence + récence + consistance + bonus streak
  const frequencyScore = Math.min(4, total6Rate * 20); // max 4 pts
  const recencyPart = recencyScore * 3; // max 3 pts
  const consistencyScore =
    total6Matches >= 3
      ? Math.min(3, Math.max(winRate, lossRate, drawRate) * 3)
      : 0; // max 3 pts
  const streakBonus = streak.is_on_fire
    ? 1.5
    : streak.streak6_last5 >= 1
      ? 0.75
      : streak.streak6_last10 >= 3
        ? 0.5
        : 0; // max 1.5 pts bonus

  const dnaScore = parseFloat(
    (frequencyScore + recencyPart + consistencyScore + streakBonus).toFixed(2),
  );

  const profile = classifyDnaProfile(winRate, lossRate, drawRate, total6Rate);

  // Bonus transfert amplifié si l'équipe est "on fire"
  const baseBonus = computeTransferBonus(profile, total6Rate);
  const transferBonus = streak.is_on_fire
    ? parseFloat(Math.min(3.0, baseBonus * 1.5).toFixed(2))
    : baseBonus;

  let transferAdvice = "";
  const streakInfo = streak.is_on_fire
    ? ` EN FEU : ${streak.streak6_last5}/5 derniers matchs à 6 buts.`
    : streak.streak6_last10 >= 2
      ? ` Active : ${streak.streak6_last10}/10 derniers matchs à 6 buts.`
      : "";

  switch (profile) {
    case "CANNON":
      transferAdvice = `${teamName} CANNON — gagne souvent à 6 buts (scores: ${topWinScores.join(", ")}).${streakInfo}`;
      break;
    case "SIEVE":
      transferAdvice = `${teamName} SIEVE — encaisse beaucoup (scores défaite: ${topLossScores.join(", ")}).${streakInfo}`;
      break;
    case "CHAOS":
      transferAdvice = `${teamName} CHAOS — souvent 3-3 (scores nul: ${topDrawScores.join(", ")}).${streakInfo}`;
      break;
    case "NEUTRAL":
      transferAdvice = `${teamName} — pas de profil ADN 6 marqué.${streakInfo}`;
      break;
  }

  return {
    team: teamName,
    total6_matches: total6Matches,
    total6_rate: parseFloat(total6Rate.toFixed(3)),
    recency_score: parseFloat(recencyScore.toFixed(3)),
    dna_score: dnaScore,
    profile,
    win_count: wins.length,
    draw_count: draws.length,
    loss_count: losses.length,
    win_rate_in_6: parseFloat(winRate.toFixed(3)),
    loss_rate_in_6: parseFloat(lossRate.toFixed(3)),
    top_scores_as_winner: topWinScores,
    top_scores_as_loser: topLossScores,
    top_scores_draw: topDrawScores,
    transfer_bonus: transferBonus,
    transfer_advice: transferAdvice,
    // Champs streak (ajoutés à l'interface)
    streak6_last5: streak.streak6_last5,
    streak6_last10: streak.streak6_last10,
    is_on_fire: streak.is_on_fire,
  } as TeamDna6;
}

export function analyzeMatchDna6(
  homeDna: TeamDna6,
  awayDna: TeamDna6,
): MatchDna6Analysis {
  const combinedBonus = Math.min(
    3.5,
    homeDna.transfer_bonus + awayDna.transfer_bonus,
  );
  const combinedProfile = `${homeDna.profile} vs ${awayDna.profile}`;

  const allPatterns: string[] = [];
  if (homeDna.profile === "CANNON" && awayDna.profile === "SIEVE") {
    allPatterns.push(...homeDna.top_scores_as_winner);
  } else if (homeDna.profile === "SIEVE" && awayDna.profile === "CANNON") {
    allPatterns.push(
      ...awayDna.top_scores_as_winner.map((s) => {
        const [a, b] = s.split("-");
        return `${b}-${a}`;
      }),
    );
  } else if (homeDna.profile === "CHAOS" || awayDna.profile === "CHAOS") {
    allPatterns.push("3-3", "4-2", "2-4");
  } else {
    allPatterns.push(...homeDna.top_scores_as_winner.slice(0, 2));
    allPatterns.push(
      ...awayDna.top_scores_as_winner
        .map((s) => {
          const [a, b] = s.split("-");
          return `${b}-${a}`;
        })
        .slice(0, 2),
    );
    allPatterns.push("3-3");
  }

  const dominantPatterns = topNScores(allPatterns, 4);

  const bothHaveDna = homeDna.total6_rate > 0.1 && awayDna.total6_rate > 0.1;
  const oneHasStrongDna = homeDna.dna_score >= 5 || awayDna.dna_score >= 5;
  let total6Signal: "FORT" | "POSSIBLE" | "FAIBLE";
  if (bothHaveDna && oneHasStrongDna) total6Signal = "FORT";
  else if (bothHaveDna || oneHasStrongDna) total6Signal = "POSSIBLE";
  else total6Signal = "FAIBLE";

  let dnaAdvice = `[ADN] ${combinedProfile} | Bonus: +${combinedBonus.toFixed(1)} pts | Signal: ${total6Signal}. `;
  if (total6Signal === "FORT") {
    dnaAdvice += `Patterns dominants: ${dominantPatterns.join(", ")}. Fort signal Over5.5 et Total=6.`;
  } else if (total6Signal === "POSSIBLE") {
    dnaAdvice += homeDna.transfer_advice || awayDna.transfer_advice;
  } else {
    dnaAdvice += `ADN insuffisant pour confirmer Over5.5.`;
  }

  return {
    home_dna: homeDna,
    away_dna: awayDna,
    combined_dna_bonus: parseFloat(combinedBonus.toFixed(2)),
    combined_profile: combinedProfile,
    dominant_score_patterns: dominantPatterns,
    total6_pattern_signal: total6Signal,
    dna_advice: dnaAdvice,
  };
}

export function buildLeagueDna6Registry(
  matches: Match[],
): Record<string, TeamDna6> {
  const teams = new Set<string>();
  for (const m of matches) {
    teams.add(m.home);
    teams.add(m.away);
  }
  const registry: Record<string, TeamDna6> = {};
  for (const team of teams) registry[team] = buildTeamDna6(team, matches);
  return registry;
}

// ============================================================
// MODULE OVER 5.5 / TOTAL = 6
// ============================================================

function getTeamRecentAvgGoals(
  teamName: string,
  matches: Match[],
  n = 5,
): number {
  const reversed = [...matches].reverse();
  const teamMatches: Match[] = [];
  for (const m of reversed) {
    if (teamMatches.length >= n) break;
    if (m.home === teamName || m.away === teamName) teamMatches.push(m);
  }
  if (teamMatches.length === 0) return 2.5;
  const total = teamMatches.reduce((acc, m) => {
    const { hg, ag } = getGoals(m);
    return acc + hg + ag;
  }, 0);
  return total / teamMatches.length;
}

// Scores Over5.5 dans la VFL (total max = 6, donc Over5.5 = Total exactement 6)
const SCORES_OVER55_VFL = ["3-3", "4-2", "2-4", "5-1", "1-5", "6-0", "0-6"];

// Probabilité Over5.5 directement depuis l'énumération Poisson — source de vérité
// Dans cette VFL : Over5.5 ≡ Total=6, ce sont les 7 seuls scores possibles
function computeOver55ProbFromPoisson(
  home_xg: number,
  away_xg: number,
): { over55_raw: number; top6_scores: { score: string; prob: number }[] } {
  const scoreMap = enumerateVFLScores(home_xg, away_xg);
  let over55_raw = 0;
  const top6_scores: { score: string; prob: number }[] = [];
  for (const sc of SCORES_OVER55_VFL) {
    const prob = scoreMap[sc] ?? 0;
    over55_raw += prob;
    top6_scores.push({ score: sc, prob });
  }
  top6_scores.sort((a, b) => b.prob - a.prob);
  return { over55_raw, top6_scores };
}

function scoreFromXG(home_xg: number, away_xg: number): number {
  // Calibré VFL : xG bornés, on score sur la somme totale
  const total_xg = home_xg + away_xg;
  if (total_xg >= 5.0) return 2.5;
  if (total_xg >= 4.0) return 2.0;
  if (total_xg >= 3.5) return 1.5;
  if (total_xg >= 3.0) return 1.0;
  if (total_xg >= 2.5) return 0.5;
  return 0.0;
}

function computeBttsRate(teamName: string, matches: Match[], n = 10): number {
  const reversed = [...matches].reverse();
  const teamMatches: Match[] = [];
  for (const m of reversed) {
    if (teamMatches.length >= n) break;
    if (m.home === teamName || m.away === teamName) teamMatches.push(m);
  }
  if (teamMatches.length === 0) return 0.5;
  const bttsCount = teamMatches.filter((m) => {
    const { hg, ag } = getGoals(m);
    return hg > 0 && ag > 0;
  }).length;
  return bttsCount / teamMatches.length;
}

function computeH2HGoals(
  home: string,
  away: string,
  matches: Match[],
): { avgGoals: number; over55Rate: number; sampleSize: number } {
  const h2h = matches.filter(
    (m) =>
      (m.home === home && m.away === away) ||
      (m.home === away && m.away === home),
  );
  if (h2h.length === 0) return { avgGoals: 2.5, over55Rate: 0, sampleSize: 0 };
  const goals = h2h.map((m) => (m.home_goals ?? 0) + (m.away_goals ?? 0));
  const avgGoals = goals.reduce((a, b) => a + b, 0) / goals.length;
  const over55Rate = goals.filter((g) => g > 5).length / goals.length;
  return { avgGoals, over55Rate, sampleSize: h2h.length };
}

function scoreFromLeaguePhase(
  algorithm_phase: string,
  chaosIndex: number,
  avgGoals: number,
): number {
  if (algorithm_phase === "EXPLOSION" && avgGoals > 4.0) return 1.5;
  if (algorithm_phase === "EXPLOSION") return 1.0;
  if (algorithm_phase === "CHAOTIC" && chaosIndex > 0.7) return 0.8;
  if (algorithm_phase === "STABLE" && avgGoals > 3.5) return 0.5;
  return 0.0;
}

export function computeOver55(
  home: string,
  away: string,
  home_xg: number,
  away_xg: number,
  matches: Match[],
  algorithm_phase: string,
  chaosIndex: number,
  leagueAvgGoals: number,
  topScores: ScorePrediction[],
  dnaBonusFromMatch: number = 0,
): Over55Result {
  // ── SOURCE DE VÉRITÉ : Probabilité Poisson directe ──────────
  // P(Over5.5) = somme des P(3-3) + P(4-2) + P(2-4) + P(5-1) + P(1-5) + P(6-0) + P(0-6)
  // Après bonus Pattern+Markov depuis topScores (déjà pondérés)
  const poissonResult = computeOver55ProbFromPoisson(home_xg, away_xg);
  const over55_poisson = poissonResult.over55_raw; // Probabilité pure Poisson

  // Probabilité enrichie depuis topScores (après Pattern+Markov+DNA)
  const over55_enriched = topScores.reduce((acc, s) => {
    const [h, a] = s.score.split("-").map(Number);
    return h + a === 6 ? acc + s.prob : acc;
  }, 0);

  // On prend le max des deux (Poisson pur vs enrichi) — le plus favorable
  const over55_prob_base = Math.max(over55_poisson, over55_enriched);

  // ── SIGNAUX CONTEXTUELS (score /10) ─────────────────────────

  // Signal 1 : Buts récents des 5 derniers matchs de chaque équipe
  const homeRecentAvg = getTeamRecentAvgGoals(home, matches, 5);
  const awayRecentAvg = getTeamRecentAvgGoals(away, matches, 5);
  const combinedRecentAvg = (homeRecentAvg + awayRecentAvg) / 2;
  let recentGoalsScore = 0;
  if (combinedRecentAvg >= 5.0) recentGoalsScore = 2.5;
  else if (combinedRecentAvg >= 4.0) recentGoalsScore = 2.0;
  else if (combinedRecentAvg >= 3.5) recentGoalsScore = 1.5;
  else if (combinedRecentAvg >= 3.0) recentGoalsScore = 1.0;
  else if (combinedRecentAvg >= 2.5) recentGoalsScore = 0.5;

  // Signal 2 : xG cumulé calibré VFL
  const xgScore = scoreFromXG(home_xg, away_xg);

  // Signal 3 : BTTS rate (les deux équipes marquent)
  const homeBtts = computeBttsRate(home, matches, 10);
  const awayBtts = computeBttsRate(away, matches, 10);
  const combinedBtts = (homeBtts + awayBtts) / 2;
  let bttsScore = 0;
  if (combinedBtts >= 0.75) bttsScore = 1.5;
  else if (combinedBtts >= 0.6) bttsScore = 1.0;
  else if (combinedBtts >= 0.45) bttsScore = 0.5;

  // Signal 4 : H2H direct
  const h2hInfo = computeH2HGoals(home, away, matches);
  let h2hScore = 0;
  if (h2hInfo.sampleSize > 0) {
    if (h2hInfo.over55Rate >= 0.5) h2hScore = 2.0;
    else if (h2hInfo.over55Rate >= 0.3) h2hScore = 1.5;
    else if (h2hInfo.avgGoals >= 4.5) h2hScore = 1.0;
    else if (h2hInfo.avgGoals >= 3.5) h2hScore = 0.5;
  } else {
    h2hScore = leagueAvgGoals >= 3.5 ? 1.0 : 0.5;
  }

  // Signal 5 : Phase de ligue
  const phaseScore = scoreFromLeaguePhase(
    algorithm_phase,
    chaosIndex,
    leagueAvgGoals,
  );

  // Bonus ADN Team 6
  const dnaBonusCapped = Math.min(3.5, dnaBonusFromMatch);

  const contextScore =
    recentGoalsScore +
    xgScore +
    bttsScore +
    h2hScore +
    phaseScore +
    dnaBonusCapped;

  // ── FUSION : Poisson + Contexte ─────────────────────────────
  // La prob Poisson est la vérité mathématique.
  // Le score contextuel la booste ou la confirme.
  // Formule : prob_finale = prob_poisson × (1 + contexte_multiplier)
  const contextMax = 10.0 + 3.5; // max théorique sans DNA vs avec
  const contextMultiplier = (contextScore / contextMax) * 0.6; // booste max +60%
  const over55_prob_final = Math.min(
    0.92,
    over55_prob_base * (1 + contextMultiplier),
  );

  // ── SCORE COMPOSITE (pour seuils de décision) ────────────────
  // Combine la prob Poisson normalisée + le score contextuel
  const poissonNormalized = over55_prob_base * 10; // ex: 0.18 → 1.8
  const totalScore = Math.min(13.5, poissonNormalized + contextScore);

  // ── Total=6 : score le plus probable parmi les 7 ────────────
  // On utilise les topScores enrichis pour trouver le score dominant
  const top6FromEnriched = topScores
    .filter((s) => {
      const [h, a] = s.score.split("-").map(Number);
      return h + a === 6;
    })
    .sort((a, b) => b.prob - a.prob);
  const total6_prob_final = Math.min(0.7, over55_prob_final); // Total=6 ≡ Over5.5 dans VFL

  // ── Décision ────────────────────────────────────────────────
  const shouldPlay = over55_prob_final >= 0.15; // 15% = seuil minimum jouable
  let confidence: "HIGH" | "MEDIUM" | "LOW" | "SKIP";
  if (over55_prob_final >= 0.3) confidence = "HIGH";
  else if (over55_prob_final >= 0.2) confidence = "MEDIUM";
  else if (over55_prob_final >= 0.15) confidence = "LOW";
  else confidence = "SKIP";

  // Score dominant parmi les 7 scores Over5.5
  const dominantScore6 =
    top6FromEnriched[0]?.score ?? poissonResult.top6_scores[0]?.score ?? "3-3";

  let advice = "";
  const poissonPct = (over55_prob_base * 100).toFixed(1);
  const finalPct = (over55_prob_final * 100).toFixed(1);
  if (confidence === "SKIP") {
    advice = `SKIP — Poisson Over5.5=${poissonPct}% trop faible. Score dominant: ${dominantScore6}.`;
  } else if (confidence === "LOW") {
    advice = `RISKY — Over5.5=${finalPct}% (Poisson pur ${poissonPct}%). Score probable: ${dominantScore6}. Mise réduite.`;
  } else if (confidence === "MEDIUM") {
    const detail =
      h2hInfo.sampleSize > 0
        ? `H2H moy. ${h2hInfo.avgGoals.toFixed(1)} buts`
        : `xG total ${(home_xg + away_xg).toFixed(2)}`;
    advice = `PLAY — Over5.5=${finalPct}% validé. ${detail}. Score le plus probable: ${dominantScore6}.`;
  } else {
    advice = `BANKER — Over5.5=${finalPct}% (Poisson ${poissonPct}%). Score dominant: ${dominantScore6}. Jouer Total=6.`;
  }

  return {
    over55_score: parseFloat(totalScore.toFixed(2)),
    over55_prob: parseFloat(over55_prob_final.toFixed(4)),
    total6_prob: parseFloat(total6_prob_final.toFixed(4)),
    should_play: shouldPlay,
    confidence,
    breakdown: {
      recent_goals_score: recentGoalsScore,
      xg_score: xgScore,
      btts_score: bttsScore,
      h2h_score: h2hScore,
      phase_score: phaseScore,
      dna_bonus: dnaBonusCapped,
    },
    h2h_info: h2hInfo,
    advice,
  };
}

// ============================================================
// buildFullPrompt — PIPELINE COMPLET
// ============================================================
export function buildFullPrompt(
  matches: Match[],
  fixtures: Fixture[],
  day: number,
  patterns: PatternData[],
): string {
  // — CHAOS DETECTOR
  const chaosIndex = computeChaosIndex(matches);
  const isChaotic = chaosIndex > 0.65;

  // — WINDOW DETECTOR
  const stableWindows = findStableWindows(matches);

  // — DAY PRESSURE
  const last10 = matches.slice(-10);
  const dayPressure = computeDayPressure(last10);

  // — PHASE DE LA LIGUE
  const last20Goals = matches
    .slice(-20)
    .map((m) => m.home_goals + m.away_goals);
  const avgGoals =
    last20Goals.length > 0
      ? last20Goals.reduce((a, b) => a + b, 0) / last20Goals.length
      : 2.5;

  const algorithm_phase = isChaotic
    ? "CHAOTIC"
    : avgGoals > 3.5
      ? "EXPLOSION"
      : avgGoals <= 2
        ? "RESTRICTION"
        : "STABLE";

  // — REGISTRE ADN (calculé une seule fois pour toute la ligue)
  const dna6Registry = buildLeagueDna6Registry(matches);

  console.log(`\n${"▓".repeat(60)}`);
  console.log(`  MOTEUR — buildFullPrompt J${day}`);
  console.log(`${"▓".repeat(60)}`);
  console.log(`  Phase       : ${algorithm_phase}`);
  console.log(
    `  Chaos Index : ${chaosIndex.toFixed(3)} ${isChaotic ? "CHAOTIQUE" : "OK"}`,
  );
  console.log(`  Moy. buts   : ${avgGoals.toFixed(2)}`);
  console.log(`  Patterns    : ${patterns.length} matchs`);
  console.log(`${"▓".repeat(60)}\n`);

  // — GÉNÉRATION DES PRÉDICTIONS
  const predictionsJSON = patterns
    .map((p, patternIndex) => {
      // ── Monte Carlo (énumération exhaustive) ─────────────
      const hybridResult = predictHybridMonteCarlo(matches, p.home, p.away);
      // Garder tous les scores avec prob > 0 — VFL = espace fini de 28 scores
      const topScoresFiltered = hybridResult.filter((s) => s.prob > 0.0005);
      const totalProb =
        topScoresFiltered.reduce((acc, s) => acc + s.prob, 0) || 1;

      // ── Stats ligue ──────────────────────────────────────
      const leagueStats = computeLeagueStats(matches);
      const teamStats = computeTeamStats(matches);
      const strength = computeTeamStrength(teamStats, leagueStats);
      const homeStrength = strength[p.home] ?? { attack: 1.0, defense: 1.0 };
      const awayStrength = strength[p.away] ?? { attack: 1.0, defense: 1.0 };
      const { home_xg, away_xg } = expectedGoalsAdvanced(
        homeStrength,
        awayStrength,
        leagueStats,
      );
      const leagueAvgGoals =
        leagueStats.avgGoalsHome + leagueStats.avgGoalsAway;

      // ── Probabilités 1X2 ─────────────────────────────────
      let home_win_prob =
        topScoresFiltered.reduce((acc, s) => {
          const [h, a] = s.score.split("-").map(Number);
          return h > a ? acc + s.prob : acc;
        }, 0) / totalProb;
      let draw_prob =
        topScoresFiltered.reduce((acc, s) => {
          const [h, a] = s.score.split("-").map(Number);
          return h === a ? acc + s.prob : acc;
        }, 0) / totalProb;
      let away_win_prob =
        topScoresFiltered.reduce((acc, s) => {
          const [h, a] = s.score.split("-").map(Number);
          return h < a ? acc + s.prob : acc;
        }, 0) / totalProb;
      let over_25_prob =
        topScoresFiltered.reduce((acc, s) => {
          const [h, a] = s.score.split("-").map(Number);
          return h + a > 2 ? acc + s.prob : acc;
        }, 0) / totalProb;
      let btts_prob =
        topScoresFiltered.reduce((acc, s) => {
          const [h, a] = s.score.split("-").map(Number);
          return h > 0 && a > 0 ? acc + s.prob : acc;
        }, 0) / totalProb;
      const { over_35_prob, over_45_prob } = computeOverProbs(
        topScoresFiltered,
        totalProb,
      );

      // ── Pattern pts ──────────────────────────────────────
      const homePts = extractPts(p.home_pattern);
      const awayPts = extractPts(p.away_pattern);
      const patternDiff = homePts - awayPts;
      const patternMultiplier = Math.max(
        0.8,
        Math.min(1.3, 1 + patternDiff / 30),
      );
      home_win_prob = Math.min(0.9, home_win_prob * patternMultiplier);
      away_win_prob = Math.min(0.9, away_win_prob / patternMultiplier);

      // ── Complémentarité ──────────────────────────────────
      const comp = analyzePatternComplementarity(
        p.home,
        p.away,
        p.home_pattern,
        p.away_pattern,
        homePts,
        awayPts,
        matches,
      );
      home_win_prob = Math.min(0.9, home_win_prob * comp.multiplier);
      away_win_prob = Math.min(0.9, away_win_prob / comp.multiplier);

      // ── Day Pressure ─────────────────────────────────────
      const corrected = applyDayPressureCorrection(
        home_win_prob,
        draw_prob,
        away_win_prob,
        dayPressure,
      );
      home_win_prob = corrected.home_win_prob;
      draw_prob = corrected.draw_prob;
      away_win_prob = corrected.away_win_prob;

      // ── Banker Boost ─────────────────────────────────────
      const bankerResult = applyBankerBoost(
        p.home,
        p.away,
        homePts,
        awayPts,
        home_win_prob,
        away_win_prob,
      );
      home_win_prob = bankerResult.home_win_prob;
      away_win_prob = bankerResult.away_win_prob;
      const banker_flag = bankerResult.banker_flag;

      // ── ADN Team 6 ───────────────────────────────────────
      const homeDna = dna6Registry[p.home] ?? buildTeamDna6(p.home, matches);
      const awayDna = dna6Registry[p.away] ?? buildTeamDna6(p.away, matches);
      const matchDna = analyzeMatchDna6(homeDna, awayDna);

      // ── Over 5.5 + Total=6 ───────────────────────────────
      const over55Result = computeOver55(
        p.home,
        p.away,
        home_xg,
        away_xg,
        matches,
        algorithm_phase,
        chaosIndex,
        leagueAvgGoals,
        topScoresFiltered,
        matchDna.combined_dna_bonus,
      );

      // ── Confidence globale ───────────────────────────────
      const inStableWindow = isInsideStableWindow(
        matches.length - patterns.length + patternIndex,
        stableWindows,
      );
      const window_status = inStableWindow ? "STABLE_WINDOW" : "OUTSIDE_WINDOW";
      const confidenceScore = computePredictionConfidence(
        home_win_prob,
        draw_prob,
        away_win_prob,
      );
      const winner_prob = Math.max(home_win_prob, away_win_prob, draw_prob);
      const predicted_winner =
        home_win_prob > away_win_prob && home_win_prob > draw_prob
          ? "home"
          : away_win_prob > home_win_prob && away_win_prob > draw_prob
            ? "away"
            : "draw";

      let confidence: string;
      if (isChaotic) confidence = confidenceScore < 0.15 ? "skip" : "chaotic";
      else if (confidenceScore < 0.15 || !inStableWindow) confidence = "skip";
      else if (winner_prob >= 0.65) confidence = "high";
      else if (winner_prob >= 0.5) confidence = "medium";
      else confidence = "low";

      const chaos_warning = isChaotic
        ? `JOURNEE CHAOTIQUE (chaos: ${chaosIndex.toFixed(3)}) — NE PAS JOUER`
        : null;
      const volatility_flag =
        winner_prob < 0.5 && Math.abs(home_win_prob - away_win_prob) < 0.1;

      const logic_applied = [
        "CHAOS_DETECTOR",
        "WINDOW_DETECTOR",
        "DAY_PRESSURE",
        "HYBRID_POISSON_MARKOV_MONTE_CARLO",
        "PATTERN_ZSCORE",
        "PATTERN_MULTIPLIER",
        comp.complementarityType ?? "NO_COMPLEMENTARITY",
        banker_flag ? "BANKER_BOOST" : null,
        "TEAM_DNA6",
        "OVER55_ENGINE",
        "CONFIDENCE_FILTER",
      ]
        .filter(Boolean)
        .join(" | ");

      console.log(`  Match [${patternIndex + 1}] ${p.home} vs ${p.away}`);
      console.log(
        `    1X2: home=${(home_win_prob * 100).toFixed(0)}% draw=${(draw_prob * 100).toFixed(0)}% away=${(away_win_prob * 100).toFixed(0)}%`,
      );
      console.log(
        `    Over5.5 Poisson brut: ${(computeOver55ProbFromPoisson(home_xg, away_xg).over55_raw * 100).toFixed(2)}%`,
      );
      console.log(
        `    Over5.5 final: ${(over55Result.over55_prob * 100).toFixed(2)}% | conf=${over55Result.confidence}`,
      );
      console.log(
        `    Total=6: ${(over55Result.total6_prob * 100).toFixed(2)}% | score dominant: ${computeOver55ProbFromPoisson(home_xg, away_xg).top6_scores[0]?.score}`,
      );
      console.log(
        `    DNA: home=${homeDna.profile}(${homeDna.dna_score}) away=${awayDna.profile}(${awayDna.dna_score}) bonus=+${matchDna.combined_dna_bonus}`,
      );
      console.log(
        `    DNA signal: ${matchDna.total6_pattern_signal} | patterns: ${matchDna.dominant_score_patterns.join(", ")}`,
      );

      return `{
  "home": "${p.home}",
  "away": "${p.away}",
  "home_pattern": "${p.home_pattern}",
  "away_pattern": "${p.away_pattern}",
  "home_last5": ${JSON.stringify(comp.home_last5)},
  "away_last5": ${JSON.stringify(comp.away_last5)},
  "complementarity_type": "${comp.complementarityType ?? "NONE"}",
  "complementarity_details": "${comp.details}",
  "banker_flag": "${banker_flag ?? ""}",
  "window_status": "${window_status}",
  "chaos_index": ${chaosIndex.toFixed(3)},
  "chaos_warning": ${chaos_warning ? `"${chaos_warning}"` : "null"},
  "day_pressure": ${JSON.stringify(dayPressure)},
  "confidence_score": ${confidenceScore.toFixed(3)},
  "home_win_prob": ${home_win_prob.toFixed(3)},
  "draw_prob": ${draw_prob.toFixed(3)},
  "away_win_prob": ${away_win_prob.toFixed(3)},
  "over_25_prob": ${over_25_prob.toFixed(3)},
  "over_35_prob": ${over_35_prob.toFixed(3)},
  "over_45_prob": ${over_45_prob.toFixed(3)},
  "btts_prob": ${btts_prob.toFixed(3)},
  "home_xg": ${home_xg.toFixed(3)},
  "away_xg": ${away_xg.toFixed(3)},
  "predicted_winner": "${predicted_winner}",
  "top_scores": ${JSON.stringify(topScoresFiltered.slice(0, 5))},
  "logic_applied": "${logic_applied}",
  "confidence": "${confidence}",
  "volatility_flag": ${volatility_flag},
  "home_dna_profile": "${homeDna.profile}",
  "home_dna_score": ${homeDna.dna_score},
  "home_total6_rate": ${homeDna.total6_rate},
  "home_total6_matches": ${homeDna.total6_matches},
  "home_win_rate_in_6": ${homeDna.win_rate_in_6},
  "home_loss_rate_in_6": ${homeDna.loss_rate_in_6},
  "home_top_scores_winner": ${JSON.stringify(homeDna.top_scores_as_winner)},
  "home_top_scores_loser": ${JSON.stringify(homeDna.top_scores_as_loser)},
  "home_top_scores_draw": ${JSON.stringify(homeDna.top_scores_draw)},
  "home_streak6_last5": ${homeDna.streak6_last5},
  "home_streak6_last10": ${homeDna.streak6_last10},
  "home_is_on_fire": ${homeDna.is_on_fire},
  "away_dna_profile": "${awayDna.profile}",
  "away_dna_score": ${awayDna.dna_score},
  "away_total6_rate": ${awayDna.total6_rate},
  "away_total6_matches": ${awayDna.total6_matches},
  "away_win_rate_in_6": ${awayDna.win_rate_in_6},
  "away_loss_rate_in_6": ${awayDna.loss_rate_in_6},
  "away_top_scores_winner": ${JSON.stringify(awayDna.top_scores_as_winner)},
  "away_top_scores_loser": ${JSON.stringify(awayDna.top_scores_as_loser)},
  "away_top_scores_draw": ${JSON.stringify(awayDna.top_scores_draw)},
  "away_streak6_last5": ${awayDna.streak6_last5},
  "away_streak6_last10": ${awayDna.streak6_last10},
  "away_is_on_fire": ${awayDna.is_on_fire},
  "dna_combined_profile": "${matchDna.combined_profile}",
  "dna_combined_bonus": ${matchDna.combined_dna_bonus},
  "dna_dominant_patterns": ${JSON.stringify(matchDna.dominant_score_patterns)},
  "dna_total6_signal": "${matchDna.total6_pattern_signal}",
  "dna_advice": "${matchDna.dna_advice.replace(/"/g, "'")}",
  "over55_score": ${over55Result.over55_score},
  "over55_poisson_prob": ${computeOver55ProbFromPoisson(home_xg, away_xg).over55_raw.toFixed(4)},
  "over55_prob": ${over55Result.over55_prob},
  "over55_confidence": "${over55Result.confidence}",
  "over55_should_play": ${over55Result.should_play},
  "over55_breakdown": ${JSON.stringify(over55Result.breakdown)},
  "top6_scores_poisson": ${JSON.stringify(computeOver55ProbFromPoisson(home_xg, away_xg).top6_scores.map((s) => ({ score: s.score, pct: parseFloat((s.prob * 100).toFixed(2)) })))},
  "total6_prob": ${over55Result.total6_prob},
  "h2h_avg_goals": ${over55Result.h2h_info.avgGoals.toFixed(2)},
  "h2h_over55_rate": ${over55Result.h2h_info.over55Rate.toFixed(2)},
  "h2h_sample": ${over55Result.h2h_info.sampleSize},
  "over55_advice": "${over55Result.advice.replace(/"/g, "'")}",
  "value_bet_suggestion": "${
    isChaotic
      ? "NE PAS JOUER — Chaotique"
      : banker_flag
        ? banker_flag
        : over55Result.confidence === "HIGH"
          ? "BANKER Over5.5"
          : over55Result.confidence === "MEDIUM"
            ? "PLAY Over5.5"
            : winner_prob >= 0.65
              ? "BANKER 1X2"
              : confidence === "skip"
                ? "SKIP"
                : "VALUE BET"
  }",
  "ai_confidence": "CONFIRME",
  "ai_predicted_winner": "${predicted_winner}",
  "ai_over55_confirm": "CONFIRME",
  "ai_total6_signal": "NEUTRE",
  "ai_advice": "Analyse en attente.",
  "ai_advice_over55": "Analyse en attente.",
  "final_confidence": "${
    confidence === "high"
      ? "HIGH_CONFIRMED"
      : confidence === "medium"
        ? "MEDIUM_CONFIRMED"
        : confidence === "chaotic"
          ? "CHAOTIC_INFO"
          : "SKIP_CONFIRMED"
  }",
  "final_over55_verdict": "${
    over55Result.confidence === "HIGH"
      ? "BANKER_OVER55"
      : over55Result.confidence === "MEDIUM"
        ? "PLAY_OVER55"
        : over55Result.confidence === "LOW"
          ? "RISKY_OVER55"
          : "SKIP_OVER55"
  }"
}`;
    })
    .join(",\n");

  const totalMatches = patterns.length;

  return `Tu es expert en analyse VFL (Virtual Football League).

MISSION : Analyser ${totalMatches} matchs et enrichir les champs IA de chaque objet.
Retourne EXACTEMENT ${totalMatches} objets dans "predictions".

CONTEXTE JOURNÉE ${day} :
Phase=${algorithm_phase} | Chaos=${chaosIndex.toFixed(3)} | Moy.buts=${avgGoals.toFixed(2)}
Day Pressure : Dom ${(dayPressure.homePressure * 100).toFixed(0)}% | Nul ${(dayPressure.drawPressure * 100).toFixed(0)}% | Ext ${(dayPressure.awayPressure * 100).toFixed(0)}%
BANKERS : Manchester Blue, Liverpool, London Reds

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CHAMPS IA À REMPLIR (7 par match) :
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SECTION 1X2 :
- "ai_confidence"       → "CONFIRME" | "CORRIGE" | "NEUTRE"
- "ai_predicted_winner" → "home" | "draw" | "away"
- "ai_advice"           → 1 phrase sur le marché 1X2

SECTION OVER 5.5 / TOTAL = 6 :
- "ai_over55_confirm"   → "CONFIRME" | "CORRIGE" | "NEUTRE"
- "ai_total6_signal"    → "FORT" | "POSSIBLE" | "FAIBLE"
- "ai_advice_over55"    → 1 phrase sur Over5.5 et Total=6

SECTION VERDICT :
- "final_confidence"    → "HIGH_CONFIRMED" | "MEDIUM_CONFIRMED" | "AI_OVERRIDE" | "AI_SIGNAL" | "SKIP_CONFIRMED" | "CHAOTIC_INFO"
- "final_over55_verdict"→ "BANKER_OVER55" | "PLAY_OVER55" | "RISKY_OVER55" | "SKIP_OVER55"

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RÈGLES OVER 5.5 / TOTAL = 6 :
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
IMPORTANT : Dans cette VFL max 6 buts, Over5.5 = Total exactement 6.
Les 7 seuls scores possibles sont : 3-3, 4-2, 2-4, 5-1, 1-5, 6-0, 0-6.
Regarde top6_scores_poisson pour voir lequel est le plus probable.

Seuils de décision basés sur over55_prob (probabilité finale) :
- over55_prob >= 0.30 → BANKER_OVER55 (fort signal)
- over55_prob >= 0.20 → PLAY_OVER55
- over55_prob >= 0.15 → RISKY_OVER55 (mise réduite)
- over55_prob <  0.15 → SKIP_OVER55

Signal Total=6 basé sur total6_prob :
- total6_prob >= 0.25 → ai_total6_signal = FORT
- total6_prob >= 0.18 → ai_total6_signal = POSSIBLE
- total6_prob <  0.15 → ai_total6_signal = FAIBLE

Signaux ADN supplémentaires :
- Si dna_total6_signal = FORT ET over55_prob >= 0.18 → forcer PLAY_OVER55 minimum
- Si home_is_on_fire = true OU away_is_on_fire = true → boost fort, Over5.5 très probable
- Si home_is_on_fire ET away_is_on_fire → BANKER_OVER55 si over55_prob >= 0.20
- Si dna_combined_profile = CANNON vs SIEVE → boost naturel vers scores 4-2 / 5-1
- Si dna_combined_profile = CHAOS → favoriser 3-3
- over55_poisson_prob = probabilité mathématique pure (avant contexte) — référence brute
- streak6_last5 / streak6_last10 = nb de matchs à 6 buts dans les N derniers matchs de l'équipe

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RÈGLES ABSOLUES :
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. Retourne EXACTEMENT ${totalMatches} objets — aucun supprimé
2. Conserve TOUS les autres champs tels quels
3. Réponds UNIQUEMENT avec le JSON — zéro texte avant ou après

{
  "day": ${day},
  "algorithm_phase": "${algorithm_phase}",
  "chaos_index": ${chaosIndex.toFixed(3)},
  "day_pressure": ${JSON.stringify(dayPressure)},
  "total_matches": ${totalMatches},
  "market_focus": "OVER_55_AND_TOTAL_6",
  "predictions": [
${predictionsJSON}
  ]
}`;
}

// ============================================================
// ROUTER (point d'entrée public — compatible avec ton code existant)
// ============================================================
export function buildPredictionPrompt(
  matches: Match[],
  fixtures: Fixture[],
  day: number,
  patterns: PatternData[],
): string {
  return buildFullPrompt(matches, fixtures, day, patterns);
}
