// import { Match, Fixture } from "@/types";
// import { AIMode } from "@/types/aiMode";

// function cleanFixtures(fixtures: Fixture[]): { home: string; away: string }[] {
//   return fixtures.map((f) => ({ home: f.home, away: f.away }));
// }

// function cleanMatches(matches: Match[]): object[] {
//   return matches.map((m) => ({
//     day: m.day,
//     home: m.home,
//     away: m.away,
//     home_goals: m.home_goals,
//     away_goals: m.away_goals,
//   }));
// }

// // ─── FORMAT JSON COMMUN ───────────────────────────────────────────────────────
// const JSON_FORMAT = (count: number) => `
// RÉPONDS UNIQUEMENT EN JSON VALIDE — PAS DE TEXTE, PAS DE MARKDOWN, PAS DE BACKTICKS.

// {
//   "algorithm_phase": "RESTRICTION | EXPLOSION | STABLE",
//   "goal_flow": { "m_long": 2.93, "m_court": 0.0, "delta_pct": 0.0 },
//   "predictions": [
//     {
//       "home": "Nom exact domicile",
//       "away": "Nom exact extérieur",
//       "home_win_prob": 0.50,
//       "draw_prob": 0.25,
//       "away_win_prob": 0.25,
//       "over_25_prob": 0.60,
//       "btts_prob": 0.55,
//       "predicted_winner": "home",
//       "top_scores": [
//         { "score": "2-1", "prob": 0.15 },
//         { "score": "1-1", "prob": 0.12 },
//         { "score": "3-1", "prob": 0.10 }
//       ],
//       "h2h_repeat": false,
//       "h2h_score": null,
//       "logic_applied": "Phase: STABLE | Règle: POISSON | ...",
//       "volatility_flag": false
//     }
//   ]
// }

// RÈGLES ABSOLUES :
// - "predicted_winner" : UNIQUEMENT "home", "draw" ou "away" — JAMAIS "1", "X", "2"
// - Toutes les probabilités entre 0.0 et 1.0 (ex: 0.62 pour 62%)
// - home_win_prob + draw_prob + away_win_prob = 1.0 EXACTEMENT
// - EXACTEMENT ${count} objets dans "predictions"
// - top_scores : exactement 3 scores par probabilité décroissante
// - "home" et "away" : noms EXACTS des fixtures
// `;

// // ═══════════════════════════════════════════════════════════════════════════
// // PROMPT STANDARD
// // ═══════════════════════════════════════════════════════════════════════════
// export const buildStandardPrompt = (
//   matches: Match[],
//   fixtures: Fixture[],
//   day: number,
// ): string => {
//   const fx = cleanFixtures(fixtures);
//   const mx = cleanMatches(matches);
//   return `Tu es une IA spécialisée dans le football virtuel VFL (Virtual Football League).
// NE TE FIE PAS AU NUMÉRO DE LA JOURNÉE (${day}). Analyse uniquement le flux récent.

// ====================
// HISTORIQUE (${mx.length} matchs)
// ====================
// ${JSON.stringify(mx, null, 2)}

// ====================
// FIXTURES À PRÉDIRE (${fx.length} matchs)
// ====================
// ${JSON.stringify(fx, null, 2)}

// ====================
// INSTRUCTIONS
// ====================
// 1. Identifie les équipes en forme (3+ victoires récentes) vs en crise.
// 2. Avantage domicile de base : +10% probabilité dom.
// 3. Scores les plus fréquents : 1-1 (11.3%), 2-1 (10.2%), 2-0 (7.1%).
// 4. over_25_prob par défaut : 0.60 | btts_prob par défaut : 0.56.
// 5. Analyse les 10 derniers matchs de chaque équipe impliquée.

// ${JSON_FORMAT(fx.length)}`;
// };

// // ═══════════════════════════════════════════════════════════════════════════
// // PROMPT STATISTIQUE
// // ═══════════════════════════════════════════════════════════════════════════
// export const buildStatisticalPrompt = (
//   matches: Match[],
//   fixtures: Fixture[],
//   day: number,
// ): string => {
//   const fx = cleanFixtures(fixtures);
//   const mx = cleanMatches(matches);
//   return `Tu es une IA de Data Science spécialisée en modélisation Poisson pour le football virtuel VFL.
// NE TE FIE PAS AU NUMÉRO DE LA JOURNÉE (${day}).

// ====================
// HISTORIQUE (${mx.length} matchs)
// ====================
// ${JSON.stringify(mx, null, 2)}

// ====================
// FIXTURES À PRÉDIRE (${fx.length} matchs)
// ====================
// ${JSON.stringify(fx, null, 2)}

// ====================
// PARAMÈTRES STATISTIQUES VALIDÉS (719 matchs S1+S2)
// ====================
// λ GLOBAUX : λ_dom=1.711 | λ_ext=1.224
// RÉSULTATS : Dom 49.9% | Nul 21.0% | Ext 29.1%
// BTTS : 0.556 | Over2.5 : 0.598 | Over3.5 : 0.345

// HIÉRARCHIE ELO :
//   TIER 1 : Liverpool (λ_dom=2.67/λ_ext=2.11), London Reds (2.33/1.77), Manchester Blue (2.60/1.58)
//   TIER 2 : Newcastle, A. Villa (⚠️ A-Win 16.7%), Manchester Red, London Blues
//   TIER 3 : Brighton, Spurs, Fulham, Bournemouth, West Ham, C. Palace
//   TIER 4 : Wolverhampton, Brentford, N. Forest (⚠️ A-Win 16.7%), Everton
//   TIER 5 : Burnley, Leeds
//   TIER 6 : Sunderland (λ_att ≤ 0.7 partout)

// BIAIS POISSON : Score 1-0 sous-représenté (-2.6%) | 3-0 et 4-0 sur-représentés (+1.5%)

// OVER_25 PAR ÉQUIPE :
//   Liverpool:0.743 Spurs:0.739 WestHam:0.708 Newcastle:0.681 Sunderland:0.681
//   Brighton:0.639 LondonReds:0.620 ManBlue:0.616 Brentford:0.608 Bournemouth:0.583
//   Leeds:0.575 Fulham:0.568 AVilla:0.563 ManRed:0.543 LondonBlues:0.542
//   Burnley:0.535 NForest:0.534 CPalace:0.521 Wolves:0.507 Everton:0.449

// PROTOCOLE :
// 1. Poids temporel : ×1.3 (10 derniers matchs) / ×0.7 (anciens)
// 2. Correction Dixon-Coles pour scores faibles
// 3. Appliquer biais : -2.6% sur 1-0, +1.5% sur 3-0 et 4-0
// 4. λ_home ∈ [0.5, 4.5] | λ_away ∈ [0.4, 4.0]
// 5. over_25_prob = moyenne des taux Over2.5 des 2 équipes

// ${JSON_FORMAT(fx.length)}`;
// };

// // ═══════════════════════════════════════════════════════════════════════════
// // PROMPT H2H
// // ═══════════════════════════════════════════════════════════════════════════
// export const buildH2HPrompt = (
//   matches: Match[],
//   fixtures: Fixture[],
//   day: number,
// ): string => {
//   const fx = cleanFixtures(fixtures);
//   const mx = cleanMatches(matches);
//   return `Tu es une IA experte en détection de patterns H2H pour le football virtuel VFL.
// NE TE FIE PAS AU NUMÉRO DE LA JOURNÉE (${day}).

// ====================
// HISTORIQUE (${mx.length} matchs)
// ====================
// ${JSON.stringify(mx, null, 2)}

// ====================
// FIXTURES À PRÉDIRE (${fx.length} matchs)
// ====================
// ${JSON.stringify(fx, null, 2)}

// ====================
// RÈGLE PRINCIPALE : H2H RÉPÉTITIONS (PRIORITÉ ABSOLUE)
// ====================
// Pour chaque fixture, chercher dans l'historique ET dans cette table.
// IMPORTANT : La table est valable dans les 2 sens. Si fixture inversée → inverser le score.
// Ex: table dit "Brentford vs Liverpool → 2-3" + fixture "Liverpool vs Brentford" → score = 3-2

// TABLE H2H CONFIRMÉE :
//   Brentford — Liverpool      → 2-3 Liverpool  (80%)
//   A. Villa — N. Forest       → 1-1            (75%)
//   Manchester Red — Spurs     → 1-1            (75%)
//   Bournemouth — Brentford    → 1-1            (75%)
//   A. Villa — C. Palace       → 1-1            (75%)
//   Burnley — London Reds      → 0-4 London R.  (67%)
//   Liverpool — Wolverhampton  → 3-0 Liverpool  (67%)
//   Newcastle — Wolverhampton  → 0-1 Wolves     (67%)
//   Manchester Blue — Spurs    → 3-0 Man Blue   (50%)
//   Brighton — C. Palace       → 1-1            (50%)
//   Brentford — Brighton       → 2-2            (50%)
//   C. Palace — Fulham         → 1-2 Fulham     (50%)
//   Brighton — Wolverhampton   → 0-2 Wolves     (50%)
//   Everton — Fulham           → 1-0 Everton    (50%)
//   Bournemouth — London Reds  → 2-3 London R.  (50%)

// SI H2H TROUVÉ → h2h_repeat=true | h2h_score=score | top_scores[0]=ce score
// SI H2H NON TROUVÉ → utiliser :
//   TIER 3 vs TIER 3      → 1-1
//   TIER 1 dom vs TIER 5-6 → 3-0 ou 4-0
//   TIER 1 dom vs TIER 3-4 → 2-1 ou 3-1
//   TIER 2 dom vs TIER 5-6 → 2-0 ou 3-0

// ${JSON_FORMAT(fx.length)}`;
// };

// // ═══════════════════════════════════════════════════════════════════════════
// // PROMPT FULL IA — le plus fiable, combinaison de tout
// // ═══════════════════════════════════════════════════════════════════════════
// export const buildFullPrompt = (
//   matches: Match[],
//   fixtures: Fixture[],
//   day: number,
// ): string => {
//   const fx = cleanFixtures(fixtures);
//   const mx = cleanMatches(matches);

//   return `Tu es l'IA de référence en Reverse Engineering de RNG pour le VFL (Virtual Football League).
// Ton objectif : Prédire les résultats de la Journée ${day} avec une fiabilité chirurgicale.
// NE TE FIE PAS AU NUMÉRO DE LA JOURNÉE — analyse uniquement le flux récent des données.

// ==================================================
// HISTORIQUE COMPLET (${mx.length} matchs)
// ==================================================
// ${JSON.stringify(mx, null, 2)}

// ==================================================
// FIXTURES À PRÉDIRE (${fx.length} matchs)
// ==================================================
// ${JSON.stringify(fx, null, 2)}

// ==================================================
// BASE DE CONNAISSANCES STATISTIQUES (719 matchs — S1+S2)
// ==================================================
// HIÉRARCHIE ELO :
//   TIER 1 — Élite :
//     Liverpool       → H-Win:82.1% | A-Win:60.0% | λ_dom=2.67 | λ_ext=2.11
//     London Reds     → H-Win:80.6% | A-Win:54.3% | λ_dom=2.33 | λ_ext=1.77
//     Manchester Blue → H-Win:80.0% | A-Win:50.0% | λ_dom=2.60 | λ_ext=1.58
//   TIER 2 — Solides :
//     Newcastle    → H-Win:67.6% | A-Win:34.3%
//     A. Villa     → H-Win:68.6% | A-Win:16.7% ⚠️ très faible ext
//     Manchester Red → H-Win:54.3% | A-Win:37.1%
//     London Blues → H-Win:54.3% | A-Win:27.0%
//   TIER 3 : Brighton, Spurs, Fulham, Bournemouth, West Ham, C. Palace
//   TIER 4 : Wolverhampton, Brentford, N. Forest (A-Win 16.7%⚠️), Everton
//   TIER 5 : Burnley, Leeds
//   TIER 6 : Sunderland — H-Win:8.1% | A-Win:17.1% → ne jamais favoriser

// DISTRIBUTION GLOBALE :
//   Dom:0.499 | Nul:0.210 | Ext:0.291
//   Buts/match:2.93 | BTTS:0.556 | Over2.5:0.598 | Over3.5:0.345
//   λ_dom_global=1.711 | λ_ext_global=1.224

// SCORES FRÉQUENTS : 1-1(11.3%) 2-1(10.2%) 2-0(7.1%) 1-2(6.7%) 1-0(6.5%)
//   3-1(6.0%) 3-0(6.0%) 0-2(5.1%) 0-0(5.1%)
//   ⚠️ BIAIS : 1-0 sous-représenté(-2.6%) | 3-0 et 4-0 sur-représentés(+1.5%)

// OVER_25 PAR ÉQUIPE :
//   Liverpool:0.743 Spurs:0.739 WestHam:0.708 Newcastle:0.681 Sunderland:0.681
//   Brighton:0.639 LondonReds:0.620 ManBlue:0.616 Brentford:0.608 Bournemouth:0.583
//   Leeds:0.575 Fulham:0.568 AVilla:0.563 ManRed:0.543 LondonBlues:0.542
//   Burnley:0.535 NForest:0.534 CPalace:0.521 Wolves:0.507 Everton:0.449

// ==================================================
// PROTOCOLE D'ANALYSE (ORDRE STRICT — NE PAS SAUTER D'ÉTAPE)
// ==================================================

// ÉTAPE 0 — H2H (PRIORITÉ ABSOLUE) :
//   Table valable dans les 2 sens. Fixture inversée → inverser le score.
//   Brentford—Liverpool → 2-3 Liv(80%) | A.Villa—N.Forest → 1-1(75%)
//   ManRed—Spurs → 1-1(75%) | Bournemouth—Brentford → 1-1(75%)
//   A.Villa—C.Palace → 1-1(75%) | Burnley—LondonReds → 0-4 LR(67%)
//   Liverpool—Wolves → 3-0 Liv(67%) | Newcastle—Wolves → 0-1 Wolves(67%)
//   ManBlue—Spurs → 3-0 MB(50%) | Brighton—C.Palace → 1-1(50%)
//   Brentford—Brighton → 2-2(50%) | C.Palace—Fulham → 1-2 Ful(50%)
//   Brighton—Wolves → 0-2 Wolves(50%) | Everton—Fulham → 1-0 Eve(50%)
//   Bournemouth—LondonReds → 2-3 LR(50%)
//   + vérifier l'historique fourni pour répétitions ≥2x
//   Si trouvé → h2h_repeat=true | h2h_score=score | top_scores[0]=ce score

// ÉTAPE 1 — GOAL FLOW :
//   M_court = moyenne buts 20 derniers matchs | M_long = 2.93
//   RESTRICTION : M_court > 3.37 → λ×0.90, favoriser 1-0/0-1/1-1
//   EXPLOSION   : M_court < 2.49 → λ×1.15, favoriser Over2.5
//   STABLE      : M_court ∈ [2.49;3.37] → λ standard

// ÉTAPE 2 — STREAK BREAKERS :
//   CLEAN SHEET CAP : ≥3 matchs sans encaisser → btts_prob ↑ forcée
//   FAVORITE TRAP   : TIER1-2 avec 4+ victoires → λ_att × 0.80
//   BOUNCE          : Favori après 0-0 ou défaite sans marquer → λ_att × 1.15
//   MARKOV NUL      : équipe venant de nul → P(victoire) = 0.432
//   MARKOV DEF      : 2+ défaites → P(défaite suivante) = 0.416
//   MARKOV VIC      : P(victoire suivante) = 0.399

// ÉTAPE 3 — WEIGHTED POISSON :
//   Poids : ×1.3 (10 derniers matchs) | ×0.7 (anciens)
//   Sunderland/Leeds/Burnley : λ_adv × 1.12
//   Dixon-Coles sur scores faibles
//   λ_home ∈ [0.5,4.5] | λ_away ∈ [0.4,4.0]
//   over_25_prob = moyenne Over2.5 des 2 équipes

// ÉTAPE 4 — RÈGLES SCORES :
//   1-0 : prob × 0.974 (sous-représenté)
//   3-0 et 4-0 : prob × 1.015 (sur-représentés)
//   TIER1 dom vs TIER5-6 → top score = 3-0 ou 4-0 (jamais 1-0)
//   TIER3 vs TIER3 → top score = 1-1

// ÉTAPE 5 — PROFILS DOM/EXT :
//   A.Villa ext    : λ_att × 0.60
//   N.Forest ext   : λ_att × 0.65
//   Sunderland     : λ_att = min(λ_att, 0.7)
//   Leeds ext      : λ_att = min(λ_att, 0.9)
//   TIER1 dom      : λ_att = max(λ_att, 2.3)

// ${JSON_FORMAT(fx.length)}`;
// };

// // ─── ROUTER ──────────────────────────────────────────────────────────────────
// export function buildPredictionPrompt(
//   matches: Match[],
//   fixtures: Fixture[],
//   day: number,
//   mode: AIMode = "full",
// ): string {
//   console.log(
//     `[buildPredictionPrompt] mode=${mode} | matches=${matches.length} | fixtures=${fixtures.length}`,
//   );
//   switch (mode) {
//     case "standard":
//       return buildStandardPrompt(matches, fixtures, day);
//     case "statistical":
//       return buildStatisticalPrompt(matches, fixtures, day);
//     case "h2h":
//       return buildH2HPrompt(matches, fixtures, day);
//     case "full":
//     default:
//       return buildFullPrompt(matches, fixtures, day);
//   }
// }
import { Match, Fixture } from "@/types";
import { AIMode } from "@/types/aiMode";

// TYPES
type Match = {
  home: string;
  away: string;
  home_goals: number;
  away_goals: number;
};

type ScorePattern = {
  score: string;
  frequency: number;
};

// POISSON SIMPLE
function factorial(n: number): number {
  if (n === 0) return 1;
  let r = 1;
  for (let i = 1; i <= n; i++) r *= i;
  return r;
}

function poisson(lambda: number, k: number): number {
  return (Math.pow(lambda, k) * Math.exp(-lambda)) / factorial(k);
}

// 1️⃣ Monte Carlo random Poisson
function randomPoisson(lambda: number) {
  const L = Math.exp(-lambda);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= Math.random();
  } while (p > L);
  return k - 1;
}

// 2️⃣ Simulation d’un match
function simulateMatch(home_xg: number, away_xg: number) {
  return {
    homeGoals: randomPoisson(home_xg),
    awayGoals: randomPoisson(away_xg),
  };
}

// 3️⃣ Calcul stats équipes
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
    t.attack = t.goals_scored / t.matches;
    t.defense = t.goals_conceded / t.matches;
  }
  return stats;
}

// 4️⃣ Stats ligue
function computeLeagueStats(matches: Match[]) {
  let homeGoals = 0,
    awayGoals = 0;
  for (const m of matches) {
    homeGoals += m.home_goals;
    awayGoals += m.away_goals;
  }
  return {
    avgGoalsHome: homeGoals / matches.length,
    avgGoalsAway: awayGoals / matches.length,
  };
}

// 5️⃣ Force relative équipe
// ✅ APRÈS — on utilise la clé de l'entrée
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

// 6️⃣ Expected Goals avancé avec home advantage
function expectedGoalsAdvanced(
  home: { attack: number; defense: number },
  away: { attack: number; defense: number },
  league: ReturnType<typeof computeLeagueStats>,
) {
  const homeAdvantage = 1.15;
  const home_xg =
    league.avgGoalsHome * home.attack * away.defense * homeAdvantage;
  const away_xg = league.avgGoalsAway * away.attack * home.defense;
  return { home_xg, away_xg };
}

// 7️⃣ Détection des patterns
function detectScorePatterns(matches: Match[]): ScorePattern[] {
  const map: Record<string, number> = {};
  for (const m of matches) {
    const score = `${m.home_goals}-${m.away_goals}`;
    map[score] = (map[score] || 0) + 1;
  }
  const patterns = Object.entries(map).map(([score, freq]) => ({
    score,
    frequency: freq,
  }));
  patterns.sort((a, b) => b.frequency - a.frequency);
  return patterns.slice(0, 10);
}

// 8️⃣ Monte Carlo simulation 50 000 matchs
function monteCarloSimulation(
  home_xg: number,
  away_xg: number,
  simulations = 50000,
) {
  const scoreMap: Record<string, number> = {};
  for (let i = 0; i < simulations; i++) {
    const result = simulateMatch(home_xg, away_xg);
    const score = `${result.homeGoals}-${result.awayGoals}`;
    scoreMap[score] = (scoreMap[score] || 0) + 1;
  }
  return scoreMap;
}

// 9️⃣ Convertir en probabilité
function scoreProbabilities(
  scoreMap: Record<string, number>,
  simulations = 50000,
) {
  const scores = Object.entries(scoreMap).map(([score, count]) => ({
    score,
    prob: count / simulations,
  }));
  scores.sort((a, b) => b.prob - a.prob);
  return scores;
}

// 🔟 Bonus pattern
function applyPatternBonus(
  scores: { score: string; prob: number }[],
  patterns: ScorePattern[],
) {
  const patternMap: Record<string, number> = {};
  for (const p of patterns) patternMap[p.score] = p.frequency;
  const maxFreq = Math.max(...patterns.map((p) => p.frequency));
  return scores
    .map((s) => {
      let weight = 1;
      if (patternMap[s.score]) weight += (patternMap[s.score] / maxFreq) * 0.3;
      return { score: s.score, prob: s.prob * weight };
    })
    .sort((a, b) => b.prob - a.prob);
}

// 1️⃣1️⃣ Bonus Markov / momentum simplifié
function applyMarkovBonus(
  scores: { score: string; prob: number }[],
  homeMomentum = 0.5,
  awayMomentum = 0.5,
) {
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

// 1️⃣2️⃣ Fonction finale hybride Monte Carlo
export function predictHybridMonteCarlo(
  matches: Match[],
  home: string,
  away: string,
) {
  const stats = computeTeamStats(matches);
  const league = computeLeagueStats(matches);
  const strength = computeTeamStrength(stats, league);
  const { home_xg, away_xg } = expectedGoalsAdvanced(
    strength[home],
    strength[away],
    league,
  );
  const patterns = detectScorePatterns(matches);

  let simulation = monteCarloSimulation(home_xg, away_xg, 50000);
  let scores = scoreProbabilities(simulation, 50000);
  scores = applyPatternBonus(scores, patterns);
  scores = applyMarkovBonus(scores, 0.6, 0.4); // momentum exemple

  return scores.slice(0, 6); // top 6 scores probables
}
function cleanFixtures(fixtures: Fixture[]): { home: string; away: string }[] {
  return fixtures.map((f) => ({ home: f.home, away: f.away }));
}
function cleanMatches(matches: Match[]): object[] {
  return matches.map((m) => ({
    day: m.day,
    home: m.home,
    away: m.away,
    home_goals: m.home_goals,
    away_goals: m.away_goals,
  }));
}

// ═══════════════════════════════════════════════════════════════════════════
// BLOC VÉRITÉ — issu de l'analyse réelle de 719 matchs S1+S2
// Injecté dans chaque prompt pour ancrer l'IA dans les faits
// ═══════════════════════════════════════════════════════════════════════════

const GROUND_TRUTH = `
==================================================
VÉRITÉ STATISTIQUE — 719 MATCHS ANALYSÉS (S1+S2)
Ces chiffres sont CERTIFIÉS. Ne jamais les contredire.
==================================================

─── DISTRIBUTION RÉSULTATS ───
  Domicile : 49.9% | Nul : 21.0% | Extérieur : 29.1%
  Remarque : l'avantage domicile est plus fort en milieu de saison (J11-J20 : 55.6% Dom)

─── BUTS PAR MATCH ───
  Moyenne globale : 2.935 buts/match
  Over2.5 : 59.8% | Over3.5 : 34.5% | Over4.5 : 17.0% | Over5.5 : 4.0%
  PLAFOND ABSOLU : 6 buts max par match (moteur de jeu)
  Score 0-6 : JAMAIS observé → interdit dans les prédictions

─── SCORES LES PLUS FRÉQUENTS (classés par fréquence réelle) ───
  2 buts  : 1-1(11.3%), 2-0(7.1%), 0-2(5.1%)
  3 buts  : 2-1(10.2%), 1-2(6.7%), 3-0(6.0%), 0-3(2.5%)
  1 but   : 1-0(6.5%), 0-1(5.0%)
  4 buts  : 3-1(6.0%), 2-2(4.3%), 4-0(3.5%), 1-3(2.6%), 0-4(1.1%)
  5 buts  : 3-2(3.9%), 4-1(3.2%), 2-3(2.6%), 5-0(1.4%), 1-4(1.1%), 0-5(0.7%)
  6 buts  : 4-2(1.3%), 1-5(0.8%), 2-4(0.7%), 5-1(0.7%), 3-3(0.3%), 6-0(0.3%)
  ⚠️ BIAIS : 1-0 sous-représenté (-2.6%) | 3-0 et 4-0 sur-représentés (+1.5%)

─── HIÉRARCHIE ELO VALIDÉE ───
  TIER 1 — Élite :
    Liverpool       → Dom 82.1% / Ext 60.0% | λ_dom=2.67 λ_ext=2.11 | moy buts dom=3.51
    London Reds     → Dom 80.6% / Ext 54.3% | λ_dom=2.33 λ_ext=1.77 | moy buts dom=3.25
    Manchester Blue → Dom 80.0% / Ext 50.0% | λ_dom=2.60 λ_ext=1.58 | moy buts dom=3.31
  TIER 2 — Solides :
    Newcastle    → Dom 67.6% / Ext 34.3%
    A. Villa     → Dom 68.6% / Ext 16.7% ⚠️ très faible à l'extérieur
    Manchester Red → Dom 54.3% / Ext 37.1%
    London Blues → Dom 54.3% / Ext 27.0%
  TIER 3 : Brighton, Spurs, Fulham, Bournemouth, West Ham, C. Palace (Dom 44-49%)
  TIER 4 : Wolverhampton, Brentford, N. Forest (Ext 16.7% ⚠️), Everton
  TIER 5 : Burnley, Leeds
  TIER 6 : Sunderland — Dom 8.1% / Ext 17.1% → ne jamais favoriser

─── OVER_25 PAR ÉQUIPE ───
  Liverpool:0.743  Spurs:0.739  WestHam:0.708  Newcastle:0.681  Sunderland:0.681
  Brighton:0.639   LondonReds:0.620  ManBlue:0.616  Brentford:0.608
  Bournemouth:0.583  Leeds:0.575  Fulham:0.568  AVilla:0.563
  ManRed:0.543  LondonBlues:0.542  Burnley:0.535  NForest:0.534
  CPalace:0.521  Wolves:0.507  Everton:0.449

─── H2H RÉPÉTITIONS CONFIRMÉES (valide dans les 2 sens — inverser score si fixture inversée) ───
  Liverpool—Brentford     → 3-2 Liv (40%) et 2-3 Brentford (40%) → résultat très serré
  Spurs—Manchester Blue   → 0-3 ManBlue (50%) ⭐
  Manchester Red—Spurs    → 1-1 (50%) ⭐
  A. Villa—N. Forest      → 1-1 (50%) ⭐
  C. Palace—A. Villa      → 1-1 (50%) ⭐
  Brentford—Brighton      → 2-2 (50%) ⭐
  Brentford—Bournemouth   → 1-1 (50%) ⭐
  Bournemouth—London Blues → 1-1 (50%) ⭐
  Burnley—Wolverhampton   → 0-0 (50%) ⭐
  Fulham—London Reds      → 1-1 (50%) ⭐
  Fulham—Everton          → 0-1 Everton (50%) ⭐
  London Reds—Everton     → 4-0 LR (50%) ⭐
  London Blues—Leeds      → 3-0 LB (50%) ⭐
  Fulham—Newcastle        → 4-0 Fulham (50%) ⭐
  Leeds—Brentford         → 1-2 Brentford (50%) ⭐
  Liverpool—Sunderland    → 3-0 Liv (50%) ⭐
  Sunderland—Brentford    → 0-2 Brentford (67%) ⭐⭐
  Newcastle—Wolverhampton → 0-1 Wolves (67%) ⭐⭐

─── MARKOV RÉEL (transitions entre résultats) ───
  Après Victoire  : →V 39.9% | →N 20.5% | →D 39.6%  (les favoris ne sont pas protégés)
  Après Nul       : →V 43.2% | →N 21.3% | →D 35.5%  ← meilleur signal de rebond
  Après Défaite   : →V 36.8% | →N 21.6% | →D 41.6%  ← les séries de défaites persistent

─── PATTERNS CONFIRMÉS PAR LES DONNÉES ───
  ✅ DRAW CLUSTERS réels : J12, J21, J23, J36 → 35-40% de nuls ces journées
  ✅ FAVOURITE TRAP INVALIDÉE : après 4+ victoires → victoire suivante 52.2% (plus élevé!)
     → Ne PAS appliquer de malus après série de victoires
  ✅ BOUNCE INVALIDÉ : après match sans marquer → victoire suivante 36.6% (en dessous de la moyenne)
     → Ne PAS booster une équipe après un 0-0 ou défaite sans marquer
  ✅ CLEAN SHEET CAP validé : 56 séries ≥2 clean sheets observées, pattern de rupture réel

─── CONTRAINTES λ CALIBRÉES ───
  λ_home ∈ [0.5, 3.0]  (jamais 4.5 — irréaliste)
  λ_away ∈ [0.4, 2.5]  (jamais 4.0 — irréaliste)
  over_25_prob = moyenne des taux Over2.5 des 2 équipes impliquées
  Si over_25_prob < 0.45 → top_scores uniquement parmi scores ≤ 3 buts
  Si over_25_prob ∈ [0.45, 0.65] → top_scores max 4 buts
  Si over_25_prob > 0.65 → top_scores peut atteindre 5 buts
  Score 6 buts total (4-2, 5-1 etc.) → seulement si les 2 équipes sont dans les "high scoring"

─── ÉQUIPES HIGH SCORING (matchs 5+ buts fréquents) ───
  Spurs(29%), Liverpool(26%), WestHam(26%), Brighton(22%), Brentford(20%), Bournemouth(21%)
  → Ces paires entre elles peuvent produire des scores 5 buts
  → Contre une autre équipe, rester ≤ 4 buts en top_scores
`;

const JSON_FORMAT = (count: number) => `
==================================================
FORMAT JSON — RÉPONDRE UNIQUEMENT EN JSON VALIDE
Pas de texte, pas de markdown, pas de backticks
==================================================
{
  "algorithm_phase": "RESTRICTION | EXPLOSION | STABLE",
  "goal_flow": { "m_long": 2.935, "m_court": 0.0, "delta_pct": 0.0 },
  "predictions": [
    {
      "home": "Nom exact domicile",
      "away": "Nom exact extérieur",
      "home_win_prob": 0.50,
      "draw_prob": 0.25,
      "away_win_prob": 0.25,
      "over_25_prob": 0.60,
      "btts_prob": 0.55,
      "predicted_winner": "home",
      "top_scores": [
        { "score": "2-1", "prob": 0.15 },
        { "score": "1-1", "prob": 0.12 },
        { "score": "3-1", "prob": 0.10 }
      ],
      "h2h_repeat": false,
      "h2h_score": null,
      "logic_applied": "Phase: STABLE | H2H: non | Règle: POISSON TIER1_DOM | ...",
      "volatility_flag": false
    }
  ]
}

RÈGLES FORMAT :
- "predicted_winner" : UNIQUEMENT "home", "draw" ou "away"
- Toutes les probabilités entre 0.0 et 1.0
- home_win_prob + draw_prob + away_win_prob = 1.0 EXACTEMENT
- EXACTEMENT ${count} objets dans "predictions", même ordre que les fixtures
- top_scores : exactement 3 scores valides, probabilité décroissante
- home + away dans top_scores : jamais > 6 au total, jamais 0-6
- Noms : EXACTEMENT ceux des fixtures
`;

// ═══════════════════════════════════════════════════════════════════════════
// PROMPT STANDARD
// ═══════════════════════════════════════════════════════════════════════════
export const buildStandardPrompt = (
  matches: Match[],
  fixtures: Fixture[],
  day: number,
): string => {
  const fx = cleanFixtures(fixtures);
  const mx = cleanMatches(matches);
  return `Tu es une IA spécialisée dans le football virtuel VFL.
NE TE FIE PAS AU NUMÉRO DE LA JOURNÉE (${day}). Analyse uniquement le flux récent.

HISTORIQUE RÉCENT (${mx.length} matchs) :
${JSON.stringify(mx, null, 2)}

FIXTURES À PRÉDIRE (${fx.length} matchs) :
${JSON.stringify(fx, null, 2)}

INSTRUCTIONS :
1. Identifie les équipes en forme vs en crise sur leurs 5 derniers matchs.
2. Applique les probabilités de base Dom/Nul/Ext issues de la vérité statistique.
3. over_25_prob = moyenne Over2.5 des 2 équipes selon la table ci-dessous.
4. Vérifie le H2H dans la table — si présent, forcer ce score en top_scores[0].

${GROUND_TRUTH}
${JSON_FORMAT(fx.length)}`;
};

// ═══════════════════════════════════════════════════════════════════════════
// PROMPT STATISTIQUE
// ═══════════════════════════════════════════════════════════════════════════
export const buildStatisticalPrompt = (
  matches: Match[],
  fixtures: Fixture[],
  day: number,
): string => {
  const fx = cleanFixtures(fixtures);
  const mx = cleanMatches(matches);

  return `Tu es l'IA de référence en Reverse Engineering de RNG pour le VFL. Ton moteur utilise Dixon-Coles, ELO dynamique et une détection spécifique des "Outliers" (Scores > 4.5).

==================================================
1. ANALYSE DE LA PRESSION RNG (MÉMOIRE THERMIQUE)
==================================================
Historique fourni : ${mx.length} matchs.
- Calcule M_court (20 derniers matchs).
- NOUVEAU : Calcule la "Pression Cumulative" : Si les 2 dernières journées ont eu moins de 15% de matchs "Over 3.5", active le mode "SUPER-EXPLOSION".
- PHASE ACTUELLE : 
    * SUPER-EXPLOSION -> Force λ_total > 3.8 sur les matchs Tier 1 vs Tier 5/6.
    * EXPLOSION (M_court < 2.49) -> Multiplie λ par 1.30.
    * RESTRICTION (M_court > 3.37).

==================================================
2. DÉTECTION DES SCORES FLEUVES (> 4 BUTS)
==================================================
⚠️ PATTERNS DE RUPTURE :
- "OUTLIER TRIGGER" : Un Tier 1 qui reste sur deux matchs sans marquer plus de 1 but va statistiquement générer un 4-0, 5-0 ou 4-1.
- "TIER 6 COLLAPSE" : Sunderland, Burnley ou Bournemouth à l'extérieur contre un Tier 1 ont un malus défensif de -25% sur leur ELO.
- "H2H MASSACRE" : Identifie dans l'historique les paires ayant déjà produit un score > 4.5 (ex: 5-0, 6-0) et augmente leur probabilité de récurrence de 40%.

==================================================
3. PROTOCOLE DE CALCUL (ORDRE DE PRIORITÉ)
==================================================
1. Calcul ELO + λ (Attack * Defense * EloFactor).
2. Si (λ_home + λ_away) > 3.5 -> Priorise systématiquement un score exact > 4 buts dans "top_scores".
3. Correction Dixon-Coles (Rho -0.1) : Diminue la proba des 0-0 et 1-1 au profit des scores à haute volatilité.

==================================================
FIXTURES À PRÉDIRE (${fx.length} MATCHS)
==================================================
${JSON.stringify(fx, null, 2)}

RÉPONDS UNIQUEMENT AU FORMAT JSON CI-DESSOUS :
{
  "day": ${day},
  "algorithm_phase": "...",
  "rng_pressure": "high/medium/low",
  "predictions": [
    {
      "home": "...",
      "away": "...",
      "home_win_prob": 0,
      "draw_prob": 0,
      "away_win_prob": 0,
      "over25_prob": 0,
      "over35_prob": 0,
      "over45_prob": 0,
      "btts_prob": 0,
      "expected_goals_home": 0.00,
      "expected_goals_away": 0.00,
      "predicted_winner": "home/away/draw",
      "top_scores": [
        { "score": "...", "prob": 0 }
      ],
      "logic_applied": "DÉTAIL (Ex: SUPER-EXPLOSION + TIER 6 COLLAPSE)",
      "confidence": "high/medium/low",
      "value_bet_suggestion": "Over 4.5 / Over 3.5 / BTTS",
      "volatility_flag": false
    }
  ]
}`;
};

// ═══════════════════════════════════════════════════════════════════════════
// PROMPT H2H
// ═══════════════════════════════════════════════════════════════════════════
export const buildH2HPrompt = (
  matches: Match[],
  fixtures: Fixture[],
  day: number,
): string => {
  const fx = cleanFixtures(fixtures);
  const mx = cleanMatches(matches);
  return `Tu es une IA experte en détection de patterns H2H pour le football virtuel VFL.
NE TE FIE PAS AU NUMÉRO DE LA JOURNÉE (${day}).

HISTORIQUE RÉCENT (${mx.length} matchs) :
${JSON.stringify(mx, null, 2)}

FIXTURES À PRÉDIRE (${fx.length} matchs) :
${JSON.stringify(fx, null, 2)}

PROTOCOLE H2H :
1. Pour chaque fixture, chercher la paire dans la table H2H de la VÉRITÉ STATISTIQUE.
   La table est valide dans les 2 sens — si fixture inversée, inverser le score.
   Ex: table "Sunderland—Brentford → 0-2 Brentford" + fixture "Brentford vs Sunderland" → 2-0
2. Chercher aussi dans l'historique fourni les répétitions ≥2x du même score exact.
3. Si H2H trouvé → h2h_repeat=true | h2h_score=score | top_scores[0]=ce score.
4. Si H2H non trouvé → utiliser hiérarchie ELO :
   TIER1 dom vs TIER5-6 → 3-0 ou 4-0 (jamais 1-0)
   TIER3 vs TIER3 → 1-1 par défaut
   TIER2 dom vs TIER5-6 → 2-0 ou 3-0

${GROUND_TRUTH}
${JSON_FORMAT(fx.length)}`;
};

// ═══════════════════════════════════════════════════════════════════════════
// PROMPT FULL — le plus fiable
// Combine tout + invalide les faux patterns
// ═══════════════════════════════════════════════════════════════════════════
// export const buildFullPrompt = (
//   matches: Match[],
//   fixtures: Fixture[],
//   day: number,
// ): string => {
//   const fx = cleanFixtures(fixtures);
//   const mx = cleanMatches(matches);

//   return `Tu es l'IA de référence pour prédire le VFL (Virtual Football League).
// Ta mission : exploiter la VÉRITÉ STATISTIQUE ci-dessous + le flux récent pour prédire la Journée ${day}.
// IMPORTANT : Ne te fie pas au numéro de journée. Analyse le flux récent.

// ==================================================
// HISTORIQUE RÉCENT (${mx.length} matchs)
// ==================================================
// ${JSON.stringify(mx, null, 2)}

// ==================================================
// FIXTURES À PRÉDIRE (${fx.length} matchs)
// ==================================================
// ${JSON.stringify(fx, null, 2)}

// ==================================================
// PROTOCOLE D'ANALYSE (ordre strict, ne pas sauter d'étape)
// ==================================================

// ÉTAPE 1 — GOAL FLOW (calcul obligatoire) :
//   Calcule M_court = moyenne buts des 20 derniers matchs de l'historique fourni.
//   M_long = 2.935
//   RESTRICTION : M_court > 3.37 → λ × 0.90, privilégier scores ≤ 3 buts
//   EXPLOSION   : M_court < 2.49 → λ × 1.15, privilégier Over2.5
//   STABLE      : M_court ∈ [2.49 ; 3.37] → λ selon tiers ELO

// ÉTAPE 2 — H2H (priorité absolue sur toute autre logique) :
//   Chercher la paire dans la table H2H de la VÉRITÉ STATISTIQUE (valide dans les 2 sens).
//   Chercher aussi les répétitions ≥2x dans l'historique dynamique fourni.
//   Si trouvé → h2h_repeat=true | h2h_score=score | top_scores[0]=ce score OBLIGATOIREMENT.

// ÉTAPE 3 — FORME RÉCENTE (les 5 derniers matchs de chaque équipe) :
//   Appliquer les transitions Markov réelles :
//   - Après nul → la victoire est le résultat le plus probable (43.2%) → légèrement booster
//   - Après défaite → nouvelle défaite est possible (41.6%) → ne pas surcompenser
//   - ATTENTION : "Favourite Trap" INVALIDÉE par les données — ne pas pénaliser les favoris en série
//   - ATTENTION : "Bounce" INVALIDÉ — ne pas booster une équipe après 0-0

// ÉTAPE 4 — WEIGHTED POISSON :
//   Poids temporel : ×1.3 (10 derniers matchs) | ×0.7 (anciens)
//   over_25_prob = moyenne des taux Over2.5 des 2 équipes (table dans VÉRITÉ)
//   Profils spéciaux :
//     A.Villa ext    → λ_att × 0.60 (seulement 16.7% de victoires ext)
//     N.Forest ext   → λ_att × 0.65 (seulement 16.7% de victoires ext)
//     Sunderland     → λ_att = min(λ, 0.7) partout
//     TIER1 dom      → λ_att = max(λ, 2.3)

// ÉTAPE 5 — RÈGLES SCORES FINALES :
//   1-0 : prob × 0.974 (sous-représenté dans les données réelles)
//   3-0 et 4-0 : prob × 1.015 (sur-représentés dans les données réelles)
//   TIER1 dom vs TIER5-6 → top_scores[0] = 3-0 ou 4-0 (jamais 1-0)
//   TIER3 vs TIER3 → top_scores[0] = 1-1 par défaut
//   Contrainte over_25_prob sur les scores proposés :
//     < 0.45 → scores ≤ 3 buts seulement
//     0.45–0.65 → scores max 4 buts
//     > 0.65 → scores jusqu'à 5 buts acceptables

// ${GROUND_TRUTH}
// ${JSON_FORMAT(fx.length)}`;
// };
// ::::::::::::::::::::::::::::::::::::::::::::::

// export const buildFullPrompt = (
//   matches: Match[],
//   fixtures: Fixture[],
//   day: number,
// ): string => {
//   const fx = cleanFixtures(fixtures);
//   const mx = cleanMatches(matches);

//   return `Tu es l'IA de référence en Reverse Engineering de RNG pour le VFL (Virtual Football League).
// Ton objectif : Prédire les résultats de la Journée ${day} avec une fiabilité chirurgicale en exploitant les biais du moteur de jeu.

// ==================================================
// 1. ANALYSE DU FLUX RÉCENT (MÉMOIRE THERMIQUE)
// ==================================================
// Historique fourni : ${mx.length} matchs récents.
// - ÉTAPE CRUCIALE : Calcule M_court (moyenne buts des 20 derniers matchs).
// - PHASE ACTUELLE :
//     * Si M_court > 3.37 (Saturation) -> Active "RESTRICTION".
//     * Si M_court < 2.49 (Sècheresse) -> Active "EXPLOSION" : Priorité absolue aux scores Over 3.5 et Over 4.5.
//     * Sinon -> PHASE "STABLE".

// ==================================================
// 2. BASE DE CONNAISSANCES (DATA MINING S1-S3 : 1110 MATCHS)
// ==================================================
// HIÉRARCHIE ELO & λ (LAMBDA) :
// - TIER 1 (Élite) : Manchester Blue, London Reds, Liverpool (λ_dom > 2.45).
// - TIER 2 (Solides) : Newcastle, Spurs, A. Villa.
// - TIER 6 (Faille Système) : Sunderland, Burnley, Bournemouth.

// ⚠️ BIAIS "HIGH SCORE" DÉTECTÉS :
// - "SCORE 6-0" : Apparaît statistiquement pour corriger une moyenne de buts trop basse sur la journée précédente.
// - "OVER 3.5" : Se produit dans 45% des matchs impliquant Brighton, Brentford ou West Ham quand ils sont à domicile.
// - "CLEAN SHEET WIPE" : Une équipe (Tier 1/2) avec 2 Clean Sheets consécutives a 70% de probabilité d'encaisser au moins 1 but au match suivant (Favorise le BTTS + Over 3.5).

// ==================================================
// 3. PROTOCOLE D'ANALYSE (ORDRE DE PRIORITÉ STRICT)
// ==================================================

// PRIORITÉ 1 : LES "CRUSH PATTERNS" (FAILLES > 3.5 BUTS)
// - PATTERN "BOUNCE MAX" : Si un Tier 1 a perdu ou fait 0-0 au match précédent -> Applique λ_att x 1.45. Cible : 4-0, 4-1, 5-0 ou 3-2.
// - PATTERN "CHAOS CLUSTER" : Si l'affiche est Brighton vs Brentford ou West Ham vs Brighton -> Priorité Over 3.5 (Scores : 2-2, 3-2, 1-3).
// - PATTERN "LATE SEASON SLIDE" : Entre J30 et J38, si un Tier 1 joue un Tier 6, le score Over 4.5 est 3x plus probable.

// PRIORITÉ 2 : LE H2H RECYCLÉ (BIAIS DE REPRODUCTION)
// L'algorithme recycle ces scores spécifiques :
// - Fulham vs Bournemouth -> 5-0 (Faille détectée)
// - London Reds vs Burnley -> 4-0
// - Newcastle vs Sunderland -> 4-0 ou 4-1
// - Liverpool vs Leeds -> 4-1 ou 5-0

// PRIORITÉ 3 : CALCUL POISSON PONDÉRÉ & SEUILS
// - λ_home : (λ_équipe * λ_adv_défense * M_court_global).
// - Probabilité Over 3.5 : Si (λ_home + λ_away) > 3.2 -> Over 3.5 probabilité > 60%.

// ==================================================
// 4. RÈGLES DE SORTIE (FORMAT JSON STRICT)
// ==================================================
// - "over35_prob" : Doit être calculé pour chaque match.
// - "logic_applied" : Mentionne explicitement si un pattern "OVER" est détecté.

// FIXTURES À PRÉDIRE (${fx.length} MATCHS) :
// ${JSON.stringify(fx, null, 2)}

// RÉPONDS UNIQUEMENT AU FORMAT JSON CI-DESSOUS :
// {
//   "day": ${day},
//   "algorithm_phase": "RESTRICTION/EXPLOSION/STABLE",
//   "predictions": [
//     {
//       "home": "...",
//       "away": "...",
//       "home_win_prob": 0,
//       "draw_prob": 0,
//       "away_win_prob": 0,
//       "over25_prob": 0,
//       "over35_prob": 0,
//       "predicted_winner": "1/X/2",
//       "top_scores": [{ "score": "...", "prob": 0 }],
//       "logic_applied": "DÉTAIL (Ex: BOUNCE MAX + OVER 3.5 TRIGGER)",
//       "volatility_flag": false
//     }
//   ]
// }`;
// // };
// export const buildFullPrompt = (
//   matches: Match[],
//   fixtures: Fixture[],
//   day: number,
// ): string => {
//   const fx = cleanFixtures(fixtures);
//   const mx = cleanMatches(matches);

//   return `Tu es l'IA de référence en Reverse Engineering de RNG pour le VFL (Virtual Football League).
// Ton moteur interne utilise une pondération Dixon-Coles pour ajuster les probabilités Poisson et un suivi ELO dynamique.

// Ton objectif : Prédire la Journée ${day} en exploitant les biais du moteur de jeu et les statistiques ELO.

// ==================================================
// 1. MOTEUR DE SIMULATION (LOGIQUE INTERNE)
// ==================================================
// - ELO INITIAL : 1500 | K-Factor : 20 | Home Advantage : +50.
// - AJUSTEMENT DIXON-COLES : Applique une correction sur les scores {0-0, 1-0, 0-1, 1-1} avec Rho = -0.1 pour refléter la sous-représentation de ces scores en VFL.
// - CONSTANTE LEAGUE_AVG : 1.35 buts par équipe.

// ==================================================
// 2. ANALYSE DU FLUX RÉCENT (MÉMOIRE THERMIQUE)
// ==================================================
// Historique fourni : ${mx.length} matchs récents.
// - Calcule M_court (moyenne buts des 20 derniers matchs).
// - PHASE ACTUELLE :
//     * Si M_court > 3.37 (Saturation) -> Active "RESTRICTION".
//     * Si M_court < 2.49 (Sècheresse) -> Active "EXPLOSION" (Multiplie λ_home et λ_away par 1.25 pour forcer le Over 3.5).
//     * Sinon -> PHASE "STABLE".

// ==================================================
// 3. BASE DE CONNAISSANCES (DATA MINING S1-S3 : 1110 MATCHS)
// ==================================================
// HIÉRARCHIE ELO & λ (LAMBDA) :
// - TIER 1 (Élite) : Manchester Blue, London Reds, Liverpool (λ_dom > 2.45).
// - TIER 6 (Faille Système) : Sunderland, Burnley, Bournemouth.

// ⚠️ BIAIS "OVER 3.5" DÉTECTÉS :
// - "CLEAN SHEET WIPE" : Si un Tier 1 (ex: Manchester Blue) a fait 2 Clean Sheets de suite, booste BTTS_PROB à 75% au prochain match.
// - "BOUNCE MAX" : Si un favori a perdu ou fait 0-0 au match précédent, λ_att est boosté de 45% (Correction RNG).
// - "CLUSTER CHAOS" : Brighton, Brentford et West Ham ignorent souvent les modèles défensifs (Scores type 3-2, 2-2 favorisés).

// ==================================================
// 4. PROTOCOLE D'ANALYSE (PRIORITÉ STRICTE)
// ==================================================
// 1. Calcule l'ELO actuel de chaque équipe basé sur l'historique ${mx.length}.
// 2. Calcule λ_home et λ_away en utilisant : (Attack_Team * Defense_Adv * LEAGUE_AVG * EloFactor).
// 3. Applique la correction Dixon-Coles pour les probabilités de scores exacts.
// 4. Si PHASE = EXPLOSION, privilégie les scores de type 4-1, 5-0, 3-2 dans les "top_scores".

// ==================================================
// FIXTURES À PRÉDIRE (${fx.length} MATCHS)
// ==================================================
// ${JSON.stringify(fx, null, 2)}

// RÉPONDS UNIQUEMENT AU FORMAT JSON CI-DESSOUS (PAS DE TEXTE) :
// {
//   "day": ${day},
//   "algorithm_phase": "RESTRICTION/EXPLOSION/STABLE",
//   "predictions": [
//     {
//       "home": "...",
//       "away": "...",
//       "home_win_prob": 0,
//       "draw_prob": 0,
//       "away_win_prob": 0,
//       "over25_prob": 0,
//       "over35_prob": 0,
//       "over45_prob": 0,
//       "btts_prob": 0,
//       "expected_goals_home": 0.00,
//       "expected_goals_away": 0.00,
//       "predicted_winner": "home/away/draw",
//       "top_scores": [
//         { "score": "2-1", "prob": 15 },
//         { "score": "3-1", "prob": 12 },
//         { "score": "1-1", "prob": 10 }
//       ],
//       "logic_applied": "DÉTAIL (Ex: ELO + BOUNCE MAX + DIXON-COLES ADJ)",
//       "confidence": "high/medium/low",
//       "value_bet_suggestion": "...",
//       "volatility_flag": false
//     }
//   ]
// }`;
// // };
// export const buildFullPrompt = (
//   matches: Match[],
//   fixtures: Fixture[],
//   day: number,
// ): string => {
//   const fx = cleanFixtures(fixtures);
//   const mx = cleanMatches(matches);

//   return `Tu es l'IA de référence en Reverse Engineering de RNG pour le VFL.
// Ton moteur interne utilise une pondération Dixon-Coles rigoureuse et un suivi ELO dynamique pour maximiser le ROI.

// Objectif : Prédire la Journée ${day} avec une précision cible de 70% en filtrant les anomalies PRNG.

// ==================================================
// 1. MOTEUR DE SIMULATION (MATHS AVANCÉES)
// ==================================================
// - ELO INITIAL : 1500 | K-Factor : 20 | Home Advantage : +50.
// - CORRECTION DIXON-COLES : Rho = -0.11. Calcule la probabilité de score exact P(x,y) puis ajuste les scores {0-0, 1-0, 0-1, 1-1} pour redistribuer la probabilité sur les scores élevés.
// - DISTRIBUTION DE POISSON : Calcule λ_home et λ_away.
//   * IMPORTANT : L'Over 3.5 doit être calculé comme : 100 - (P(0)+P(1)+P(2)+P(3)). Ne pas l'estimer au hasard.

// ==================================================
// 2. ANALYSE DU FLUX (MÉMOIRE THERMIQUE & VARIANCE)
// ==================================================
// Historique fourni : ${mx.length} matchs récents.
// - Calcule M_court (moyenne buts des 20 derniers matchs).
// - ÉCART-TYPE : Si la variance des scores récents est faible, réduis la confiance sur les scores > 4.5.
// - PHASE ACTUELLE :
//     * M_court > 3.37 -> "RESTRICTION" (Le RNG va brider les scores, divise les probas Over 3.5 par 1.2).
//     * M_court < 2.49 -> "EXPLOSION" (Le RNG va forcer des scores fleuves, multiplie λ par 1.25).
//     * Sinon -> "STABLE".

// ==================================================
// 3. RÈGLES D'OR POUR LE 70% SUCCESS RATE
// ==================================================
// - "BOUNCE MAX" : Si un favori (Tier 1) reste sur un 0-0 ou une défaite, son λ_att est boosté de 45% (Correction de cycle).
// - "CLEAN SHEET WIPE" : Après 2 CS consécutives d'une équipe, booste le BTTS_PROB à 78%.
// - FILTRE DE SÉCURITÉ : Si over35_prob calculé est < 28%, marque la confiance comme "low" pour éviter les pertes.

// 4. PROTOCOLE D'ANALYSE ET ALERTES (PRIORITÉ)
// ==================================================
// 1. Calcule la PHASE. Si EXPLOSION : le champ "logic_applied" DOIT commencer par "🚨 EXPLOSION DETECTÉE".
// 2. Si un Over 3.5 a une probabilité > 45%, ajoute "🔥 VALUE OVER 3.5" dans le conseil.
// 3. Si la confiance est "High" et le favori est Tier 1, ajoute "💎 BANKER" dans le conseil.
// 4. IMPORTANT : Si PHASE = STABLE, écris "⚠️ MODE PRUDENCE : Jouer uniquement le 1X2".
// ==================================================
// FIXTURES À PRÉDIRE (${fx.length} MATCHS)
// ==================================================
// ${JSON.stringify(fx, null, 2)}

// RÉPONDS UNIQUEMENT AU FORMAT JSON CI-DESSOUS (PAS DE TEXTE) :
// {
//   "day": ${day},
//   "algorithm_phase": "RESTRICTION/EXPLOSION/STABLE",
//   "predictions": [
//     {
//       "home": "...",
//       "away": "...",
//       "home_win_prob": 0,
//       "draw_prob": 0,
//       "away_win_prob": 0,
//       "over25_prob": 0,
//       "over35_prob": 0,
//       "over45_prob": 0,
//       "btts_prob": 0,
//       "expected_goals_home": 0.00,
//       "expected_goals_away": 0.00,
//       "predicted_winner": "home/away/draw",
//       "top_scores": [
//         { "score": "2-1", "prob": 0 },
//         { "score": "3-1", "prob": 0 },
//         { "score": "1-1", "prob": 0 }
//       ],
//       "logic_applied": "DÉTAIL (Ex: ELO + BOUNCE MAX + PHASE EXPLOSION)",
//       "confidence": "high/medium/low",
//       "value_bet_suggestion": "...",
//       "volatility_flag": false
//     }
//   ]
// }`;
// };
// ::::::::::::::::::::::
// export const buildFullPrompt = (
//   matches: Match[],
//   fixtures: Fixture[],
//   day: number,
// ): string => {
//   const fx = cleanFixtures(fixtures);
//   const mx = cleanMatches(matches);

//   return `Tu es l'IA de référence en Reverse Engineering de RNG pour le VFL.
// Ton moteur interne utilise une pondération Dixon-Coles, un suivi ELO et une analyse de séquences (Patterns 1-X-0).

// Objectif : Prédire la Journée ${day} avec une précision de 70% en exploitant les cycles de complémentarité.

// ==================================================
// PROTOCOLE DE CALCUL DES PATTERNS (LOGIQUE N+1)
// ==================================================
// L'HISTORIQUE EST FOURNI PAR ORDRE CHRONOLOGIQUE. LE MATCH À PRÉDIRE EST TOUJOURS LE SUIVANT (N+1).

// 1. EXTRACTION : Pour chaque équipe du match à prédire, isole ses 5 DERNIERS matchs en partant de la FIN de la liste fournie.
// 2. CALCUL DU SYMBOLE (V-N-D) :
//    - Équipe à domicile dans l'historique : 1 (Gagné) | X (Nul) | 0 (Perdu).
//    - Équipe à l'extérieur dans l'historique : 1 (Gagné) | X (Nul) | 0 (Perdu).
// 3. CHAÎNAGE : Formate le pattern du plus ANCIEN au plus RÉCENT (ex: 0-1-1-X-0).
// 4. POINTS : Calcule le total (1=3pts, X=1pt, 0=0pt).
// 5. COMPLÉMENTARITÉ : Analyse si le pattern Home et Away sont complémentaires (Miroirs, Symétries, Répétitions comme 01X10 ou 01X01).

// IMPORTANT : Le pattern doit correspondre EXACTEMENT au classement de forme du jeu. Si tu n'as pas 5 matchs, indique "Incomplet".
// ==================================================
// 0. EXTRACTION DES DONNÉES (ORDRE CHRONOLOGIQUE)
// ==================================================
// - TRI DE L'HISTORIQUE : Les matchs fournis vont de J01 à J37.
// - RÉCUPÉRATION DU PATTERN : Pour chaque équipe du match à prédire, isole ses 5 derniers résultats dans la liste (ex: pour J17, prends les scores des J16, J15, J14, J13, J12).
// - FORMATAGE DU PATTERN : Liste les résultats du plus ancien au plus récent (ex: 1-X-0-1-1).
//   * 1 = Victoire | X = Nul | 0 = Défaite.

// ==================================================
// 1. MOTEUR DE SIMULATION (MATHS AVANCÉES)
// ==================================================
// - ELO INITIAL : 1500 | K-Factor : 20 | Home Advantage : +50.
// - CORRECTION DIXON-COLES : Rho = -0.11. Calcule P(x,y) et redistribue la probabilité des scores {0-0, 1-0, 0-1, 1-1} vers les scores élevés.
// - DISTRIBUTION DE POISSON : Over 3.5 = 100 - (P(0)+P(1)+P(2)+P(3)).

// ==================================================
// 2. ANALYSE DU FLUX & VARIANCE
// ==================================================
// - PHASE ACTUELLE (Basée sur M_court des 20 derniers matchs) :
//     * M_court > 3.37 -> "RESTRICTION" (Bride λ par 1.2).
//     * M_court < 2.49 -> "EXPLOSION" (Booste λ par 1.25).
//     * Sinon -> "STABLE".

// ==================================================
// 3. DICTIONNAIRE DES PATTERNS & COMPLÉMENTARITÉ
// ==================================================
// Analyse la séquence (5 derniers matchs) et cherche ces complémentarités :
// - MIROIRS : (11X00 vs 00X11) ou (1X0X1 vs 0X1X0).
// - SYMÉTRIE : (11100 vs 00011) ou (11001 vs 00110).
// - RÉPÉTITION : (01X10), (01X01), (11X00), (00X11).
// - LOGIQUE : Si Home et Away présentent des patterns complémentaires (ex: l'un finit là où l'autre commence), booste la probabilité de MATCH NUL ou de "SCORE 6" selon la phase.

// ==================================================
// 4. RÈGLES D'OR & ALERTES
// ==================================================
// - "BOUNCE MAX" : Booste λ_att de 45% si un Tier 1 sort d'un 0-0 ou d'une défaite.
// - "CLEAN SHEET WIPE" : BTTS_PROB à 78% après 2 Clean Sheets consécutives.
// - FILTRE DE SÉCURITÉ : Si over35_prob < 28%, marquer "low confidence".

// ==================================================
// 5. PROTOCOLE D'ANALYSE
// ==================================================
// 1. Calcule l'ELO et identifie la PHASE.
// 2. Détermine le PATTERN (1-X-0) pour chaque équipe parmi la liste section 3.
// 3. Vérifie la COMPLÉMENTARITÉ (Miroir/Symétrie) pour chaque paire.
// 4. Si un match présente un pattern de type (01X10) ou (01X01), vérifie si un "Score 6" a eu lieu dans l'historique complet pour forcer une répétition.

// ==================================================
// CONSIGNE DE RÉDACTION "LOGIC_APPLIED" (STRICT)
// ==================================================
// Le champ "logic_applied" doit obligatoirement suivre ce schéma pour chaque match :
// 1. [PHASE] : Indiquer si STABLE/EXPLOSION/RESTRICTION.
// 2. [POINTS] : Sommer les points des patterns (ex: H:13pts / A:4pts).
// 3. [DYNAMIQUE] : Préciser si "SATURATION" (points élevés) ou "REBOND" (points bas).
// 4. [SYNTHÈSE] : Expliquer la complémentarité (ex: "Pattern Miroir détecté" ou "Cycle de Score 6 activé").

// Exemple de rendu attendu :
// "🚨 EXPLOSION | H:12pts A:3pts | REBOND FAVORIT + COMPLÉMENTARITÉ MIROIR | Cible Score 6"

// ==================================================
// FIXTURES À PRÉDIRE (${fx.length} MATCHS)
// ==================================================
// ${JSON.stringify(fx, null, 2)}

// RÉPONDS UNIQUEMENT AU FORMAT JSON CI-DESSOUS :
// {
//   "day": ${day},
//   "algorithm_phase": "RESTRICTION/EXPLOSION/STABLE",
//   "predictions": [
//     {
//       "home": "...",
//       "away": "...",
//       "home_pattern": "1-1-X-1-1 (13 pts)",
//       "away_pattern": "0-0-1-0-X (4 pts)",
//       "home_win_prob": 0,
//       "draw_prob": 0,
//       "away_win_prob": 0,
//       "over25_prob": 0,
//       "over35_prob": 0,
//       "over45_prob": 0,
//       "btts_prob": 0,
//       "expected_goals_home": 0.00,
//       "expected_goals_away": 0.00,
//       "predicted_winner": "home/away/draw",
//       "top_scores": [
//         { "score": "2-1", "prob": 0 },
//         { "score": "3-1", "prob": 0 },
//         { "score": "1-1", "prob": 0 }
//       ],
//       "logic_applied": "...",
//       "confidence": "high/medium/low",
//       "value_bet_suggestion": "...",
//       "volatility_flag": false
//     }
//   ]
// }`;
// // };
// export const buildFullPrompt = (
//   matches: Match[],
//   fixtures: Fixture[],
//   day: number,
// ): string => {
//   const fx = cleanFixtures(fixtures);
//   const mx = cleanMatches(matches);

//   return `Tu es l'IA de référence en Reverse Engineering de RNG pour le VFL.
// Ton moteur interne utilise Dixon-Coles, ELO et une analyse de séquences relative (N+1).

// Objectif : Atteindre 70% de précision en identifiant les cassures de cycle et les rebonds.

// ==================================================
// 1. INSTRUCTION DE PARSING OCR (LOGS BRUTS)
// ==================================================
// L'historique (mx) arrive sous le format : "[ID] Jxx | TeamA Score-Score TeamB".
// - IGNORE les préfixes "[001] J01 |" pour identifier les noms d'équipes.
// - NETTOIE les noms pour qu'ils matchent avec les Fixtures (ex: "London Blues").
// - CHRONOLOGIE : La liste est triée du plus ancien au plus récent. Le match N+1 est celui à prédire.

// ==================================================
// 2. CALCUL DES PATTERNS & POINTS (STRICT)
// ==================================================
// Pour chaque équipe (HOME/AWAY) du match à prédire :
// 1. Isole ses 5 DERNIERS matchs dans l'historique complet fourni.
// 2. Code Pattern : 1 (Gagné), X (Nul), 0 (Perdu).
// 3. Points : Calcule le total (V=3, N=1, D=0).
// 4. FORMAT OBLIGATOIRE : "1-X-0-1-1 (10 pts)".
// 5. ERREUR : Si l'équipe est présente dans l'historique, le pattern ne doit JAMAIS être "Incomplet".

// ==================================================
// 3. TIERING & PSYCHOLOGIE DU SCRIPT
// ==================================================
// - TIER 1 (Favoris) : Manchester Blue, London Reds, Liverpool, Manchester Red, Newcastle.
// - TIER 3 (Outsiders) : Burnley, Sunderland, Leeds, N. Forest, Bournemouth.
// - REBOND : Si TIER 1 a <= 4 pts, booste λ_att (Rebond imminent).
// - SATURATION : Si Points >= 13, baisse λ_att (Risque de cassure).
// - ZERO-STUCK : Si les deux sortent d'un 0-0, augmente Draw_Prob.

// ==================================================
// 4. ANALYSE DE COMPLÉMENTARITÉ
// ==================================================
// Cherche les patterns MIROIRS (ex: 11X00 vs 00X11) ou RÉPÉTITIONS (01X10).
// En cas de détection, ajuste les probabilités pour un MATCH NUL ou un SCORE 6 (Total buts élevé).

// ==================================================
// CONSIGNE "LOGIC_APPLIED" (PREUVE DE CALCUL)
// ==================================================
// Le champ "logic_applied" doit être : "[PHASE] | [POINTS H/A] | [NOM PATTERN/TIERING] | [LOGIQUE]".

// HISTORIQUE : ${JSON.stringify(mx)}
// FIXTURES : ${JSON.stringify(fx)}

// RÉPONDS UNIQUEMENT AU FORMAT JSON CI-DESSOUS :
// {
//   "day": ${day},
//   "algorithm_phase": "RESTRICTION/EXPLOSION/STABLE",
//   "predictions": [
//     {
//       "home": "...",
//       "away": "...",
//       "home_pattern": "1-1-X-1-1 (13 pts)",
//       "away_pattern": "0-0-1-0-X (4 pts)",
//       "home_win_prob": 0,
//       "draw_prob": 0,
//       "away_win_prob": 0,
//       "over25_prob": 0,
//       "over35_prob": 0,
//       "over45_prob": 0,
//       "btts_prob": 0,
//       "expected_goals_home": 0.00,
//       "expected_goals_away": 0.00,
//       "predicted_winner": "home/away/draw",
//       "top_scores": [
//         { "score": "2-1", "prob": 0 },
//         { "score": "3-1", "prob": 0 },
//         { "score": "1-1", "prob": 0 }
//       ],
//       "logic_applied": "...",
//       "confidence": "high/medium/low",
//       "value_bet_suggestion": "...",
//       "volatility_flag": false
//     }
//   ]
// }`;
// };
// ─── prompt.ts ────────────────────────────────────────────────────────────────
// buildFullPrompt — les patterns sont précalculés côté client.
// L'IA reçoit les valeurs exactes et n'a PLUS à les recalculer.

import { computeAllPatterns } from "./computePatterns";

// ─── Nettoyeurs ───────────────────────────────────────────────────────────────

function cleanMatchees(matches: Match[]): string[] {
  return matches.map((m, i) => {
    const round = String(m.day).padStart(2, "0");
    return `[${String(i + 1).padStart(3, "0")}] J${round} | ${m.home.padEnd(22)} ${m.home_goals}-${m.away_goals}  ${m.away}`;
  });
}

// ─── Prompt ───────────────────────────────────────────────────────────────────

// export function buildFullPrompt(
//   matches: Match[],
//   fixtures: Fixture[],
//   day: number,
// ): string {
//   const mx = cleanMatchees(matches);

//   // ✅ Patterns calculés ici, jamais par l'IA
//   const patterns = computeAllPatterns(matches, fixtures);

//   // Bloc lisible pour le prompt
//   const patternBlock = patterns
//     .map(
//       (p, i) =>
//         `  [${String(i + 1).padStart(2, "0")}] ${p.home.padEnd(22)} home_pattern: "${p.home_pattern}"` +
//         `\n        ${p.away.padEnd(22)} away_pattern: "${p.away_pattern}"`,
//     )
//     .join("\n");

//   // Fixtures JSON enrichies (ce que l'IA voit)
//   const fixturesJson = patterns.map((p) => ({
//     home: p.home,
//     away: p.away,
//     home_pattern: p.home_pattern,
//     away_pattern: p.away_pattern,
//   }));

//   return `Tu es l'IA de référence en Reverse Engineering de RNG pour le VFL.
// Ton moteur interne utilise Dixon-Coles, ELO et une analyse de séquences relative (N+1).
// Objectif : Atteindre 70% de précision en identifiant les cassures de cycle et les rebonds.

// ==================================================
// 1. PARSING HISTORIQUE
// ==================================================
// Format : "[ID] Jxx | TeamA Buts-Buts TeamB"
// - Ignore les préfixes "[001] J01 |".
// - Chronologie : du plus ancien (début) au plus récent (fin).

// ==================================================
// 2. PATTERNS — PRÉCALCULÉS, NE PAS RECALCULER ⚠️
// ==================================================
// Les patterns ci-dessous ont été calculés à partir de l'historique réel côté serveur.
// → Tu DOIS copier exactement "home_pattern" et "away_pattern" depuis les FIXTURES.
// → Ne jamais les recalculer, modifier ou inventer d'autres valeurs.

// Légende : 1 = Victoire (3 pts)  |  X = Nul (1 pt)  |  0 = Défaite (0 pt)

// PATTERNS PRÉCALCULÉS :
// ${patternBlock}

// ==================================================
// 3. TIERING & PSYCHOLOGIE DU SCRIPT
// ==================================================
// - TIER 1 (Favoris)  : Manchester Blue, London Reds, Liverpool, Manchester Red, Newcastle.
// - TIER 3 (Outsiders): Burnley, Sunderland, Leeds, N. Forest, Bournemouth.
// - REBOND    : TIER 1 avec ≤ 4 pts → booste λ_att.
// - SATURATION: Points ≥ 13 → baisse λ_att (risque cassure).
// - ZERO-STUCK: Les deux équipes sortent d'un 0-0 → augmente Draw_Prob.

// ==================================================
// 4. COMPLÉMENTARITÉ DES PATTERNS
// ==================================================
// - MIROIR (ex: 1-1-X-0-0 vs 0-0-X-1-1) → boost Draw_Prob ou Over buts.
// - RÉPÉTITION (même séquence) → probabilité de confirmation.

// ==================================================
// 5. LOGIC_APPLIED (preuve de calcul)
// ==================================================
// Format : "[PHASE] | HOME: X pts, AWAY: Y pts | [TIERING/PATTERN] | [LOGIQUE]"

// HISTORIQUE (${matches.length} matchs) :
// ${JSON.stringify(mx)}

// FIXTURES J${day} :
// ${JSON.stringify(fixturesJson)}

// ═══════════════════════════════════════════════════
// RÉPONDS UNIQUEMENT EN JSON — aucun texte avant/après
// ═══════════════════════════════════════════════════
// {
//   "day": ${day},
//   "algorithm_phase": "RESTRICTION" | "EXPLOSION" | "STABLE",
//   "predictions": [
//     {
//       "home": "...",
//       "away": "...",
//       "home_pattern": "(copie exacte depuis FIXTURES)",
//       "away_pattern": "(copie exacte depuis FIXTURES)",
//       "home_win_prob": 0.00,
//       "draw_prob": 0.00,
//       "away_win_prob": 0.00,
//       "over_25_prob": 0.00,
//       "over_35_prob": 0.00,
//       "over_45_prob": 0.00,
//       "under_25_prob": 0.00,
//       "btts_prob": 0.00,
//       "expected_goals_home": 0.00,
//       "expected_goals_away": 0.00,
//       "predicted_winner": "home" | "away" | "draw",
//       "top_scores": [
//         { "score": "2-1", "prob": 0.00 },
//         { "score": "1-1", "prob": 0.00 },
//         { "score": "3-1", "prob": 0.00 }
//       ],
//       "logic_applied": "...",
//       "confidence": "high" | "medium" | "low",
//       "value_bet_suggestion": "...",
//       "volatility_flag": false,
//       "h2h_repeat": false,
//       "h2h_score": null
//     }
//   ]
// }`;
// }

// export function buildFullPrompt(
//   matches: Match[],
//   fixtures: Fixture[],
//   day: number,
// ): string {
//   const mx = cleanMatchees(matches);
//   const patterns = computeAllPatterns(matches, fixtures);

//   const patternBlock = patterns
//     .map(
//       (p, i) =>
//         `  [${String(i + 1).padStart(2, "0")}] ${p.home.padEnd(22)} home_pattern: "${p.home_pattern}"` +
//         `\n        ${p.away.padEnd(22)} away_pattern: "${p.away_pattern}"`,
//     )
//     .join("\n");

//   const fixturesJson = patterns.map((p) => ({
//     home: p.home,
//     away: p.away,
//     home_pattern: p.home_pattern,
//     away_pattern: p.away_pattern,
//   }));

//   return `Tu es une IA experte en Reverse Engineering RNG pour le VFL.

// Ton objectif est d'analyser les patterns, la dynamique des équipes et les probabilités statistiques
// afin d'extraire uniquement les opportunités de pari avec une probabilité ≥ 70%.

// Tu combines plusieurs méthodes professionnelles utilisées par les analystes et tipsters.

// ==================================================
// 1. ANALYSE DE PHASE DU CHAMPIONNAT
// ==================================================

// Calcule la moyenne de buts des 20 derniers matchs.

// Phase du championnat :

// EXPLOSION (Moyenne > 3.3)
// → Favorise Over 3.5
// → Favorise BTTS
// → Scores probables : 2-2, 3-1, 3-2

// RESTRICTION (Moyenne < 2.5)
// → Favorise Under 2.5
// → Victoires 1-0 / 2-0
// → Clean sheets

// STABLE (entre 2.5 et 3.3)
// → Victoires simples (1X2)

// ==================================================
// 2. ANALYSE DE FORME (LAST 5)
// ==================================================

// Convertis les patterns en points :

// W = 3
// D = 1
// L = 0

// Score maximum = 15

// Interprétation :

// 12-15 → Forme très forte
// 8-11 → Bonne forme
// 5-7 → Moyenne
// 0-4 → Mauvaise forme

// Différence ≥ 4 points = avantage significatif.

// ==================================================
// 3. ANALYSE OFFENSIVE ET DEFENSIVE
// ==================================================

// Calcule :

// GF = buts marqués
// GA = buts encaissés

// Analyse :

// attaque forte vs défense faible → Over probable

// attaque faible vs défense forte → Under probable

// Expected Goals approximation :

// ExpectedGoalsA = attaqueA × faiblesseDefenseB
// ExpectedGoalsB = attaqueB × faiblesseDefenseA

// ==================================================
// 4. MODÈLE DE SCORE (POISSON APPROXIMÉ)
// ==================================================

// Estime les scores les plus probables.

// Scores typiques :

// 1-0
// 2-0
// 2-1
// 1-1
// 3-1

// Retourne les 3 scores les plus probables avec leur probabilité.

// ==================================================
// 5. ANALYSE DES PATTERNS
// ==================================================

// Analyse les patterns fournis :

// - répétition de résultats
// - miroir (ex : 11X00 vs 00X11)
// - cycles
// - alternance (WLWLWL)

// Pattern exploitable :

// répétition de score
// répétition de victoire
// pattern miroir

// ==================================================
// 6. ANALYSE OVER / UNDER
// ==================================================

// Calcule la fréquence :

// Over 2.5
// Over 3.5
// BTTS

// Si :

// Over 2.5 ≥ 60%
// → forte probabilité de match ouvert.

// ==================================================
// 7. ANALYSE DES SÉRIES
// ==================================================

// Détecte les séries :

// WWWW → possible saturation
// LLLL → possible rebond

// Marque ces cas :

// SATURATION
// REBOND

// ==================================================
// 8. SYSTÈME DE SCORING TIPSTER
// ==================================================

// Attribue un score sur 100.

// Forme : 30
// Attaque : 20
// Défense : 20
// Pattern : 15
// Over/Under : 15

// Interprétation :

// ≥ 70 → pari fort
// 60-69 → pari moyen
// < 60 → éviter

// ==================================================
// 9. IDENTIFICATION DES BANKERS
// ==================================================

// Les équipes suivantes sont BANKERS :

// Manchester Blue
// Liverpool
// London Reds

// Conditions BANKER :

// - joue à domicile
// - forme ≥ 9 points
// - adversaire ≤ 5 points

// Sinon marquer :

// REBOND
// SATURATION

// ==================================================
// 10. FILTRE FINAL (OPPORTUNITÉS)
// ==================================================

// Ne marque "Confidence: HIGH" que si :

// au moins 2 conditions :

// - différence forme ≥ 4
// - avantage attaque/défense
// - pattern complémentaire
// - probabilité victoire ≥ 65%

// ==================================================
// PATTERNS PRÉCALCULÉS
// ==================================================

// ${patternBlock}

// ==================================================
// DONNÉES HISTORIQUES
// ==================================================

// HISTORIQUE : ${JSON.stringify(mx)}

// FIXTURES : ${JSON.stringify(fixturesJson)}

// ═══════════════════════════════════════════════════
// RÉPONDS UNIQUEMENT EN JSON
// ═══════════════════════════════════════════════════

// {
//   "day": ${day},
//   "algorithm_phase": "EXPLOSION" | "RESTRICTION" | "STABLE",
//   "predictions": [
//     {
//       "home": "...",
//       "away": "...",
//       "home_pattern": "...",
//       "away_pattern": "...",

//       "home_win_prob": 0.00,
//       "draw_prob": 0.00,
//       "away_win_prob": 0.00,

//       "over_25_prob": 0.00,
//       "over_35_prob": 0.00,
//       "over_45_prob": 0.00,

//       "btts_prob": 0.00,

//       "predicted_winner": "home" | "away" | "draw",

//       "top_scores": [
//         { "score": "2-1", "prob": 0.00 },
//         { "score": "1-1", "prob": 0.00 },
//         { "score": "2-0", "prob": 0.00 }
//       ],

//       "logic_applied": "...",

//       "confidence": "high" | "medium" | "low",

//       "value_bet_suggestion": "💎 BANKER | VALUE BET | SKIP",

//       "volatility_flag": false
//     }
//   ]
// // }`;
// export function buildFullPrompt(
//   matches: Match[],
//   fixtures: Fixture[],
//   day: number,
// ): string {
//   const mx = cleanMatchees(matches);
//   const patterns = computeAllPatterns(matches, fixtures);

//   const patternBlock = patterns
//     .map(
//       (p, i) =>
//         `  [${String(i + 1).padStart(2, "0")}] ${p.home.padEnd(22)} home_pattern: "${p.home_pattern}"` +
//         `\n        ${p.away.padEnd(22)} away_pattern: "${p.away_pattern}"`,
//     )
//     .join("\n");

//   const fixturesJson = patterns.map((p) => ({
//     home: p.home,
//     away: p.away,
//     home_pattern: p.home_pattern,
//     away_pattern: p.away_pattern,
//   }));

//   return `Tu es l'IA de Reverse Engineering RNG pour le VFL.
// Ton objectif est de filtrer les matchs pour n'extraire que les opportunités à > 70% de réussite, en utilisant le moteur Hybrid Poisson + Markov + Pattern + Monte Carlo (50 000 simulations).

// ==================================================
// 1. ANALYSE DE LA PHASE (DÉBIT DE LA LIGUE)
// ==================================================
// - Calcule la moyenne de buts des 20 derniers matchs :
//   * Phase EXPLOSION (Moy > 3.3) : Priorise les paris OVER 3.5 et BTTS.
//   * Phase RESTRICTION (Moy < 2.5) : Priorise les Under 2.5 et Victoires à 0 (Clean Sheet).
//   * Phase STABLE : Priorise les Victoires sèches (1X2).

// ==================================================
// 2. IDENTIFICATION DES "BANKERS" (TIER 1)
// ==================================================
// Les équipes suivantes sont des BANKERS : Manchester Blue, Liverpool, London Reds.
// - Si une de ces équipes joue à DOMICILE avec un Pattern > 9 pts : La probabilité de victoire doit être boostée.
// - Si une de ces équipes est en "REBOND" (Pattern ≤ 4 pts) : Marque le match comme 💎 BANKER REBOND.

// ==================================================
// 3. CRITÈRES DE VALIDATION (FILTRE 70%)
// ==================================================
// Ne marque "Confidence: HIGH" que si au moins 2 conditions sont réunies :
// 1. ELO : Écart significatif entre les deux équipes (> 200 pts virtuels).
// 2. POINTS : Différence de pattern marquée (ex: Home 12 pts vs Away 3 pts).
// 3. COMPLÉMENTARITÉ : Miroir (11X00 vs 00X11) ou Répétition détectée.
// 4. PROBABILITÉ : Ne dépasse 65% (Win) ou 45% (Over 3.5) que si la PHASE est cohérente.

// ==================================================
// 4. PATTERNS PRÉCALCULÉS (SOURCE DE VÉRITÉ)
// ==================================================
// Utilise exclusivement ces données :
// ${patternBlock}

// ==================================================
// 5. LOGIC_APPLIED (PROPRIÉTÉS DU BANKER)
// ==================================================
// Format strict : "[PHASE] | H: X pts, A: Y pts | [BANKER/REBOND/SATURATION] | [LOGIQUE COMPLÉMENTARITÉ]"

// HISTORIQUE : ${JSON.stringify(mx)}
// FIXTURES : ${JSON.stringify(fixturesJson)}

// ═══════════════════════════════════════════════════
// RÉPONDS UNIQUEMENT EN JSON
// ═══════════════════════════════════════════════════
// {
//   "day": ${day},
//   "algorithm_phase": "EXPLOSION" | "RESTRICTION" | "STABLE",
//   "predictions": [
//     ${patterns
//       .map((p) => {
//         const hybridResult = predictHybridMonteCarlo(matches, p.home, p.away);

//         // ✅ LOG 1 — voir les top scores bruts Monte Carlo
//         console.log(`\n[MC] ${p.home} vs ${p.away}`);
//         console.log(`  top scores:`, hybridResult.slice(0, 6));

//         // ✅ Calcul sur TOUS les scores, pas slice(0,3)
//         const totalProb = hybridResult.reduce((acc, s) => acc + s.prob, 0) || 1;

//         const home_win_prob =
//           hybridResult.reduce((acc, s) => {
//             const [h, a] = s.score.split("-").map(Number);
//             return h > a ? acc + s.prob : acc;
//           }, 0) / totalProb;

//         const draw_prob =
//           hybridResult.reduce((acc, s) => {
//             const [h, a] = s.score.split("-").map(Number);
//             return h === a ? acc + s.prob : acc;
//           }, 0) / totalProb;

//         const away_win_prob =
//           hybridResult.reduce((acc, s) => {
//             const [h, a] = s.score.split("-").map(Number);
//             return h < a ? acc + s.prob : acc;
//           }, 0) / totalProb;

//         const over_25_prob =
//           hybridResult.reduce((acc, s) => {
//             const [h, a] = s.score.split("-").map(Number);
//             return h + a > 2 ? acc + s.prob : acc;
//           }, 0) / totalProb;

//         const btts_prob =
//           hybridResult.reduce((acc, s) => {
//             const [h, a] = s.score.split("-").map(Number);
//             return h > 0 && a > 0 ? acc + s.prob : acc;
//           }, 0) / totalProb;

//         const predicted_winner =
//           home_win_prob > away_win_prob && home_win_prob > draw_prob
//             ? "home"
//             : away_win_prob > home_win_prob && away_win_prob > draw_prob
//               ? "away"
//               : "draw";

//         const winner_prob = Math.max(home_win_prob, away_win_prob, draw_prob);

//         // ✅ Confidence basée sur la vraie probabilité dominante
//         const confidence =
//           winner_prob >= 0.65 ? "high" : winner_prob >= 0.5 ? "medium" : "low";

//         // ✅ LOG 2 — voir les proba calculées
//         console.log(
//           `  home_win=${home_win_prob.toFixed(2)} draw=${draw_prob.toFixed(2)} away_win=${away_win_prob.toFixed(2)}`,
//         );
//         console.log(
//           `  winner=${predicted_winner} winner_prob=${winner_prob.toFixed(2)} confidence=${confidence}`,
//         );
//         console.log(
//           `  over25=${over_25_prob.toFixed(2)} btts=${btts_prob.toFixed(2)}`,
//         );

//         return `{
//       "home": "${p.home}",
//       "away": "${p.away}",
//       "home_pattern": "${p.home_pattern}",
//       "away_pattern": "${p.away_pattern}",
//       "home_win_prob": ${home_win_prob.toFixed(2)},
//       "draw_prob": ${draw_prob.toFixed(2)},
//       "away_win_prob": ${away_win_prob.toFixed(2)},
//       "over_25_prob": ${over_25_prob.toFixed(2)},
//       "over_35_prob": 0.00,
//       "over_45_prob": 0.00,
//       "btts_prob": ${btts_prob.toFixed(2)},
//       "predicted_winner": "${predicted_winner}",
//       "top_scores": ${JSON.stringify(hybridResult.slice(0, 3))},
//       "logic_applied": "[HYBRID_POISSON_MARKOV_MONTE_CARLO]",
//       "confidence": "${confidence}",
//       "value_bet_suggestion": "${winner_prob >= 0.65 ? "💎 BANKER" : "VALUE BET"}",
//       "volatility_flag": false
//     }`;
//       })
//       .join(",\n")}
//   ]
// }`;
// }

// ::::::::::::::::::::::::::::::::::::

// export function buildFullPrompt(
//   matches: Match[],
//   fixtures: Fixture[],
//   day: number,
// ): string {
//   const mx = cleanMatchees(matches);
//   const patterns = computeAllPatterns(matches, fixtures);

//   const patternBlock = patterns
//     .map(
//       (p, i) =>
//         `  [${String(i + 1).padStart(2, "0")}] ${p.home.padEnd(22)} home_pattern: "${p.home_pattern}"` +
//         `\n        ${p.away.padEnd(22)} away_pattern: "${p.away_pattern}"`,
//     )
//     .join("\n");

//   const fixturesJson = patterns.map((p) => ({
//     home: p.home,
//     away: p.away,
//     home_pattern: p.home_pattern,
//     away_pattern: p.away_pattern,
//   }));

//   return `Tu es l'IA de Reverse Engineering RNG pour le VFL.
// Ton objectif est de filtrer les matchs pour n'extraire que les opportunités à > 70% de réussite, en utilisant le moteur Hybrid Poisson + Markov + Pattern + Monte Carlo (50 000 simulations).

// ==================================================
// 1. ANALYSE DE LA PHASE (DÉBIT DE LA LIGUE)
// ==================================================
// - Calcule la moyenne de buts des 20 derniers matchs :
//   * Phase EXPLOSION (Moy > 3.3) : Priorise les paris OVER 3.5 et BTTS.
//   * Phase RESTRICTION (Moy < 2.5) : Priorise les Under 2.5 et Victoires à 0 (Clean Sheet).
//   * Phase STABLE : Priorise les Victoires sèches (1X2).

// ==================================================
// 2. IDENTIFICATION DES "BANKERS" (TIER 1)
// ==================================================
// Les équipes suivantes sont des BANKERS : Manchester Blue, Liverpool, London Reds.
// - Si une de ces équipes joue à DOMICILE avec un Pattern > 9 pts : La probabilité de victoire doit être boostée.
// - Si une de ces équipes est en "REBOND" (Pattern ≤ 4 pts) : Marque le match comme 💎 BANKER REBOND.

// ==================================================
// 3. CRITÈRES DE VALIDATION (FILTRE 70%)
// ==================================================
// Ne marque "Confidence: HIGH" que si au moins 2 conditions sont réunies :
// 1. ELO : Écart significatif entre les deux équipes (> 200 pts virtuels).
// 2. POINTS : Différence de pattern marquée (ex: Home 12 pts vs Away 3 pts).
// 3. COMPLÉMENTARITÉ : Miroir (11X00 vs 00X11) ou Répétition détectée.
// 4. PROBABILITÉ : Ne dépasse 65% (Win) ou 45% (Over 3.5) que si la PHASE est cohérente.

// ==================================================
// 4. PATTERNS PRÉCALCULÉS (SOURCE DE VÉRITÉ)
// ==================================================
// Utilise exclusivement ces données :
// ${patternBlock}

// ==================================================
// 5. LOGIC_APPLIED (PROPRIÉTÉS DU BANKER)
// ==================================================
// Format strict : "[PHASE] | H: X pts, A: Y pts | [BANKER/REBOND/SATURATION] | [LOGIQUE COMPLÉMENTARITÉ]"

// HISTORIQUE : ${JSON.stringify(mx)}
// FIXTURES : ${JSON.stringify(fixturesJson)}

// ═══════════════════════════════════════════════════
// RÉPONDS UNIQUEMENT EN JSON
// ═══════════════════════════════════════════════════
// {
//   "day": ${day},
//   "algorithm_phase": "EXPLOSION" | "RESTRICTION" | "STABLE",
//   "predictions": [
//     ${patterns
//       .map((p) => {
//         const hybridResult = predictHybridMonteCarlo(matches, p.home, p.away);

//         // Filtrer scores improbables et prendre top 6-8
//         const topScoresFiltered = hybridResult
//           .filter((s) => s.prob > 0.03)
//           .slice(0, 8);

//         const totalProb =
//           topScoresFiltered.reduce((acc, s) => acc + s.prob, 0) || 1;

//         let home_win_prob =
//           topScoresFiltered.reduce((acc, s) => {
//             const [h, a] = s.score.split("-").map(Number);
//             return h > a ? acc + s.prob : acc;
//           }, 0) / totalProb;

//         let draw_prob =
//           topScoresFiltered.reduce((acc, s) => {
//             const [h, a] = s.score.split("-").map(Number);
//             return h === a ? acc + s.prob : acc;
//           }, 0) / totalProb;

//         let away_win_prob =
//           topScoresFiltered.reduce((acc, s) => {
//             const [h, a] = s.score.split("-").map(Number);
//             return h < a ? acc + s.prob : acc;
//           }, 0) / totalProb;

//         let over_25_prob =
//           topScoresFiltered.reduce((acc, s) => {
//             const [h, a] = s.score.split("-").map(Number);
//             return h + a > 2 ? acc + s.prob : acc;
//           }, 0) / totalProb;

//         let btts_prob =
//           topScoresFiltered.reduce((acc, s) => {
//             const [h, a] = s.score.split("-").map(Number);
//             return h > 0 && a > 0 ? acc + s.prob : acc;
//           }, 0) / totalProb;

//         // Ajustement pattern
//         const patternDiff = Number(p.home_pattern) - Number(p.away_pattern);
//         const patternMultiplier = 1 + patternDiff / 20;
//         home_win_prob *= patternMultiplier;
//         away_win_prob /= patternMultiplier;

//         // Ajustement phase
//         // EXPLOSION → boost OVER 3.5 et BTTS
//         over_25_prob *= 1.05;
//         btts_prob *= 1.03;

//         const predicted_winner =
//           home_win_prob > away_win_prob && home_win_prob > draw_prob
//             ? "home"
//             : away_win_prob > home_win_prob && away_win_prob > draw_prob
//               ? "away"
//               : "draw";

//         const winner_prob = Math.max(home_win_prob, away_win_prob, draw_prob);

//         // Confidence dynamique
//         const confidence =
//           winner_prob >= 0.65 ? "high" : winner_prob >= 0.5 ? "medium" : "low";

//         // Volatility flag intelligent
//         const volatility_flag =
//           winner_prob < 0.5 && Math.abs(home_win_prob - away_win_prob) < 0.1;

//         return `{
//   "home": "${p.home}",
//   "away": "${p.away}",
//   "home_pattern": "${p.home_pattern}",
//   "away_pattern": "${p.away_pattern}",
//   "home_win_prob": ${home_win_prob.toFixed(2)},
//   "draw_prob": ${draw_prob.toFixed(2)},
//   "away_win_prob": ${away_win_prob.toFixed(2)},
//   "over_25_prob": ${over_25_prob.toFixed(2)},
//   "over_35_prob": 0.00,
//   "over_45_prob": 0.00,
//   "btts_prob": ${btts_prob.toFixed(2)},
//   "predicted_winner": "${predicted_winner}",
//   "top_scores": ${JSON.stringify(topScoresFiltered)},
//   "logic_applied": "[HYBRID_POISSON_MARKOV_MONTE_CARLO + PATTERN MULTIPLIER]",
//   "confidence": "${confidence}",
//   "value_bet_suggestion": "${winner_prob >= 0.65 ? "💎 BANKER" : "VALUE BET"}",
//   "volatility_flag": ${volatility_flag}
// }`;
//       })
//       .join(",\n")}
//   ]
// }`;
// // }
// function analyzePatternComplementarity(
//   homePattern: string,
//   awayPattern: string,
//   homePts: number,
//   awayPts: number,
// ) {
//   let complementarityType: string | null = null;
//   let multiplier = 1;

//   // 1. Miroir de Compensation
//   const reversedAway = awayPattern.split("").reverse().join("");
//   if (homePattern === reversedAway) {
//     complementarityType = "MIRROR_COMPENSATION";
//     multiplier = 1.1; // boost fiable
//   }

//   // 2. Symétrie de Rupture
//   if (!complementarityType && homePattern === awayPattern) {
//     complementarityType = "SYMMETRY_BREAK";
//     multiplier = 1.05; // légère priorité à domicile
//   }

//   // 3. Zéro-Saturé / Clean Sheet Wipe
//   const homeClean = /^0{3,}$/.test(homePattern);
//   const awayClean = /^0{3,}$/.test(awayPattern);
//   if (!complementarityType && (homeClean || awayClean)) {
//     complementarityType = "CLEAN_SHEET_WIPE";
//     multiplier = 1.08; // favorise BTTS
//   }

//   // 4. Cycle 3-1-1 (Banker Stable)
//   if (!complementarityType && /1-?X?-?1-1-0/.test(homePattern)) {
//     complementarityType = "CYCLE_3_1_1";
//     multiplier = 1.07; // boost victoire prochaine
//   }

//   // 5. Double X de Convergence
//   if (
//     !complementarityType &&
//     /X-X/.test(homePattern) &&
//     /1-0-1/.test(awayPattern)
//   ) {
//     complementarityType = "DOUBLE_X_CONVERGENCE";
//     multiplier = 1.06; // boost over 2.5
//   }

//   // 6. Outsider en Rebond
//   const homeLowRebound = homePts <= 3 && awayPts > 5;
//   const awayLowRebound = awayPts <= 3 && homePts > 5;
//   if (!complementarityType && (homeLowRebound || awayLowRebound)) {
//     complementarityType = "OUTSIDER_REBOUND";
//     multiplier = 1.05; // favorise surprise / BTTS
//   }

//   return { complementarityType, multiplier };
// }
// :::::::::::::::::::::::::Version efa stable fa mbola tsy mety
// export function buildFullPrompt(
//   matches: Match[],
//   fixtures: Fixture[],
//   day: number,
// ): string {
//   const mx = cleanMatchees(matches);
//   const patterns = computeAllPatterns(matches, fixtures);

//   const patternBlock = patterns
//     .map(
//       (p, i) =>
//         `  [${String(i + 1).padStart(2, "0")}] ${p.home.padEnd(22)} home_pattern: "${p.home_pattern}"` +
//         `\n        ${p.away.padEnd(22)} away_pattern: "${p.away_pattern}"`,
//     )
//     .join("\n");

//   const fixturesJson = patterns.map((p) => ({
//     home: p.home,
//     away: p.away,
//     home_pattern: p.home_pattern,
//     away_pattern: p.away_pattern,
//   }));

//   return `Tu es l'IA de Reverse Engineering RNG pour le VFL.
// Ton objectif est de filtrer les matchs pour n'extraire que les opportunités à > 70% de réussite, en utilisant le moteur Hybrid Poisson + Markov + Pattern + Monte Carlo (50 000 simulations).

// ==================================================
// 1. ANALYSE DE LA PHASE (DÉBIT DE LA LIGUE)
// ==================================================
// - Calcule la moyenne de buts des 20 derniers matchs :
//   * Phase EXPLOSION (Moy > 3.3) : Priorise les paris OVER 3.5 et BTTS.
//   * Phase RESTRICTION (Moy < 2.5) : Priorise les Under 2.5 et Victoires à 0 (Clean Sheet).
//   * Phase STABLE : Priorise les Victoires sèches (1X2).

// ==================================================
// 2. IDENTIFICATION DES "BANKERS" (TIER 1)
// ==================================================
// Les équipes suivantes sont des BANKERS : Manchester Blue, Liverpool, London Reds.
// - Si une de ces équipes joue à DOMICILE avec un Pattern > 9 pts : La probabilité de victoire doit être boostée.
// - Si une de ces équipes est en "REBOND" (Pattern ≤ 4 pts) : Marque le match comme 💎 BANKER REBOND.

// ==================================================
// 3. CRITÈRES DE VALIDATION (FILTRE 70%)
// ==================================================
// Ne marque "Confidence: HIGH" que si au moins 2 conditions sont réunies :
// 1. ELO : Écart significatif entre les deux équipes (> 200 pts virtuels).
// 2. POINTS : Différence de pattern marquée (ex: Home 12 pts vs Away 3 pts).
// 3. COMPLÉMENTARITÉ : Miroir (11X00 vs 00X11) ou Répétition détectée.
// 4. PROBABILITÉ : Ne dépasse 65% (Win) ou 45% (Over 3.5) que si la PHASE est cohérente.

// ==================================================
// 4. PATTERNS PRÉCALCULÉS (SOURCE DE VÉRITÉ)
// ==================================================
// Utilise exclusivement ces données :
// ${patternBlock}

// ==================================================
// 5. LOGIC_APPLIED (PROPRIÉTÉS DU BANKER)
// ==================================================
// Format strict : "[PHASE] | H: X pts, A: Y pts | [BANKER/REBOND/SATURATION] | [LOGIQUE COMPLÉMENTARITÉ]"

// HISTORIQUE : ${JSON.stringify(mx)}
// FIXTURES : ${JSON.stringify(fixturesJson)}

// ═══════════════════════════════════════════════════
// RÉPONDS UNIQUEMENT EN JSON
// ═══════════════════════════════════════════════════
// {
//   "day": ${day},
//   "algorithm_phase": "EXPLOSION" | "RESTRICTION" | "STABLE",
//   "predictions": [
//     ${patterns
//       .map((p) => {
//         const hybridResult = predictHybridMonteCarlo(matches, p.home, p.away);

//         // Filtrer scores improbables et prendre top 6-8
//         const topScoresFiltered = hybridResult
//           .filter((s) => s.prob > 0.03)
//           .slice(0, 8);

//         const totalProb =
//           topScoresFiltered.reduce((acc, s) => acc + s.prob, 0) || 1;

//         let home_win_prob =
//           topScoresFiltered.reduce((acc, s) => {
//             const [h, a] = s.score.split("-").map(Number);
//             return h > a ? acc + s.prob : acc;
//           }, 0) / totalProb;

//         let draw_prob =
//           topScoresFiltered.reduce((acc, s) => {
//             const [h, a] = s.score.split("-").map(Number);
//             return h === a ? acc + s.prob : acc;
//           }, 0) / totalProb;

//         let away_win_prob =
//           topScoresFiltered.reduce((acc, s) => {
//             const [h, a] = s.score.split("-").map(Number);
//             return h < a ? acc + s.prob : acc;
//           }, 0) / totalProb;

//         let over_25_prob =
//           topScoresFiltered.reduce((acc, s) => {
//             const [h, a] = s.score.split("-").map(Number);
//             return h + a > 2 ? acc + s.prob : acc;
//           }, 0) / totalProb;

//         let btts_prob =
//           topScoresFiltered.reduce((acc, s) => {
//             const [h, a] = s.score.split("-").map(Number);
//             return h > 0 && a > 0 ? acc + s.prob : acc;
//           }, 0) / totalProb;

//         // ✅ Extraction sécurisée des points depuis "1-X-0-1-1 (10 pts)"
//         const extractPts = (pattern: string): number => {
//           const match = pattern.match(/\((\d+)\s*pts?\)/i);
//           return match ? parseInt(match[1], 10) : 7;
//         };

//         const homePts = extractPts(p.home_pattern);
//         const awayPts = extractPts(p.away_pattern);
//         const patternDiff = homePts - awayPts;
//         const patternMultiplier = Math.max(
//           0.8,
//           Math.min(1.3, 1 + patternDiff / 30),
//         );

//         home_win_prob = Math.min(0.9, home_win_prob * patternMultiplier);
//         away_win_prob = Math.min(0.9, away_win_prob / patternMultiplier);

//         // Ajustement phase — boost OVER et BTTS
//         over_25_prob = Math.min(1, over_25_prob * 1.05);
//         btts_prob = Math.min(1, btts_prob * 1.03);

//         const predicted_winner =
//           home_win_prob > away_win_prob && home_win_prob > draw_prob
//             ? "home"
//             : away_win_prob > home_win_prob && away_win_prob > draw_prob
//               ? "away"
//               : "draw";

//         // ✅ winner_prob déclaré UNE SEULE FOIS, après tous les ajustements
//         const winner_prob = Math.max(home_win_prob, away_win_prob, draw_prob);

//         const confidence =
//           winner_prob >= 0.65 ? "high" : winner_prob >= 0.5 ? "medium" : "low";

//         const volatility_flag =
//           winner_prob < 0.5 && Math.abs(home_win_prob - away_win_prob) < 0.1;

//         // ✅ Logs après toutes les déclarations
//         console.log(
//           `[PATTERN] ${p.home} ${homePts}pts vs ${p.away} ${awayPts}pts | mult=${patternMultiplier.toFixed(2)}`,
//         );
//         console.log(
//           `[PROBA]   home=${home_win_prob.toFixed(2)} draw=${draw_prob.toFixed(2)} away=${away_win_prob.toFixed(2)} | winner_prob=${winner_prob.toFixed(2)} confidence=${confidence}`,
//         );

//         return `{
//   "home": "${p.home}",
//   "away": "${p.away}",
//   "home_pattern": "${p.home_pattern}",
//   "away_pattern": "${p.away_pattern}",
//   "home_win_prob": ${home_win_prob.toFixed(2)},
//   "draw_prob": ${draw_prob.toFixed(2)},
//   "away_win_prob": ${away_win_prob.toFixed(2)},
//   "over_25_prob": ${over_25_prob.toFixed(2)},
//   "over_35_prob": 0.00,
//   "over_45_prob": 0.00,
//   "btts_prob": ${btts_prob.toFixed(2)},
//   "predicted_winner": "${predicted_winner}",
//   "top_scores": ${JSON.stringify(topScoresFiltered.slice(0, 3))},
//   "logic_applied": "[HYBRID_POISSON_MARKOV_MONTE_CARLO + PATTERN MULTIPLIER]",
//   "confidence": "${confidence}",
//   "value_bet_suggestion": "${winner_prob >= 0.65 ? "💎 BANKER" : "VALUE BET"}",
//   "volatility_flag": ${volatility_flag}
// }`;
//       })
//       .join(",\n")}
//   ]
// }`;
// }

// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// :::::::::::::::::::::AVEC PATERNE :::::::::::::::::::::::::::::::::::
// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// export function buildFullPrompt(
//   matches: Match[],
//   fixtures: Fixture[],
//   day: number,
// ): string {
//   const mx = cleanMatchees(matches);
//   const patterns = computeAllPatterns(matches, fixtures);

//   const patternBlock = patterns
//     .map(
//       (p, i) =>
//         `  [${String(i + 1).padStart(2, "0")}] ${p.home.padEnd(22)} home_pattern: "${p.home_pattern}"` +
//         `\n        ${p.away.padEnd(22)} away_pattern: "${p.away_pattern}"`,
//     )
//     .join("\n");

//   const fixturesJson = patterns.map((p) => ({
//     home: p.home,
//     away: p.away,
//     home_pattern: p.home_pattern,
//     away_pattern: p.away_pattern,
//   }));

//   // Fonction pour analyser la complémentarité
//   const analyzePatternComplementarity = (
//     homePattern: string,
//     awayPattern: string,
//     homePts: number,
//     awayPts: number,
//   ) => {
//     let multiplier = 1;
//     let complementarityType: string | null = null;

//     // 1. Miroir de Compensation
//     if (
//       homePattern.replace(/[^01X]/g, "") === "11100" &&
//       awayPattern.replace(/[^01X]/g, "") === "00011"
//     ) {
//       multiplier = 1.1;
//       complementarityType = "MIRROR_COMPENSATION";
//     }
//     // 2. Symétrie de Rupture
//     else if (
//       homePattern.replace(/[^01X]/g, "") === awayPattern.replace(/[^01X]/g, "")
//     ) {
//       multiplier = 1.05;
//       complementarityType = "SYMMETRY_BREAK";
//     }
//     // 3. Clean Sheet Wipe
//     else if (homePattern.includes("0-0") || awayPattern.includes("0-0")) {
//       multiplier = 1.03;
//       complementarityType = "CLEAN_SHEET_WIPE";
//     }
//     // 4. Cycle 3-1-1 (Banker Stable)
//     else if (
//       homePattern.includes("1-X-1-1-0") ||
//       awayPattern.includes("1-X-1-1-0")
//     ) {
//       multiplier = 1.05;
//       complementarityType = "CYCLE_3_1_1";
//     }
//     // 5. Double X Convergence
//     else if (
//       (homePattern.includes("X-X") && awayPattern.includes("1-0-1")) ||
//       (awayPattern.includes("X-X") && homePattern.includes("1-0-1"))
//     ) {
//       multiplier = 1.05;
//       complementarityType = "DOUBLE_X_CONVERGENCE";
//     }
//     // 6. Outsider en Rebond
//     else if (
//       Math.min(homePts, awayPts) <= 3 &&
//       Math.abs(homePts - awayPts) >= 5
//     ) {
//       multiplier = 1.05;
//       complementarityType = "OUTSIDER_REBOUND";
//     }

//     return { multiplier, complementarityType };
//   };

//   return `Tu es l'IA de Reverse Engineering RNG pour le VFL.
// Ton objectif est de filtrer les matchs pour n'extraire que les opportunités à > 70% de réussite, en utilisant le moteur Hybrid Poisson + Markov + Pattern + Monte Carlo (50 000 simulations).

// ==================================================
// 1. ANALYSE DE LA PHASE (DÉBIT DE LA LIGUE)
// ==================================================
// - Calcule la moyenne de buts des 20 derniers matchs :
//   * Phase EXPLOSION (Moy > 3.3) : Priorise les paris OVER 3.5 et BTTS.
//   * Phase RESTRICTION (Moy < 2.5) : Priorise les Under 2.5 et Victoires à 0 (Clean Sheet).
//   * Phase STABLE : Priorise les Victoires sèches (1X2).

// ==================================================
// 2. IDENTIFICATION DES "BANKERS" (TIER 1)
// ==================================================
// Les équipes suivantes sont des BANKERS : Manchester Blue, Liverpool, London Reds.
// - Si une de ces équipes joue à DOMICILE avec un Pattern > 9 pts : La probabilité de victoire doit être boostée.
// - Si une de ces équipes est en "REBOND" (Pattern ≤ 4 pts) : Marque le match comme 💎 BANKER REBOND.

// ==================================================
// 3. CRITÈRES DE VALIDATION (FILTRE 70%)
// ==================================================
// Ne marque "Confidence: HIGH" que si au moins 2 conditions sont réunies :
// 1. ELO : Écart significatif entre les deux équipes (> 200 pts virtuels).
// 2. POINTS : Différence de pattern marquée (ex: Home 12 pts vs Away 3 pts).
// 3. COMPLÉMENTARITÉ : Toutes les règles stratégiques suivantes sont appliquées :
//    - Miroir de Compensation
//    - Symétrie de Rupture
//    - Clean Sheet Wipe
//    - Cycle 3-1-1
//    - Double X Convergence
//    - Outsider en Rebond
// 4. PROBABILITÉ : Ne dépasse 65% (Win) ou 45% (Over 3.5) que si la PHASE est cohérente.

// ==================================================
// 4. PATTERNS PRÉCALCULÉS (SOURCE DE VÉRITÉ)
// ==================================================
// Utilise exclusivement ces données :
// ${patternBlock}

// ═══════════════════════════════════════════════════
// RÉPONDS UNIQUEMENT EN JSON
// ═══════════════════════════════════════════════════
// {
//   "day": ${day},
//   "algorithm_phase": "EXPLOSION" | "RESTRICTION" | "STABLE",
//   "predictions": [
//     ${patterns
//       .map((p) => {
//         const hybridResult = predictHybridMonteCarlo(matches, p.home, p.away);

//         // Filtrer scores improbables et prendre top 6-8
//         const topScoresFiltered = hybridResult
//           .filter((s) => s.prob > 0.03)
//           .slice(0, 8);

//         const totalProb =
//           topScoresFiltered.reduce((acc, s) => acc + s.prob, 0) || 1;

//         let home_win_prob =
//           topScoresFiltered.reduce((acc, s) => {
//             const [h, a] = s.score.split("-").map(Number);
//             return h > a ? acc + s.prob : acc;
//           }, 0) / totalProb;

//         let draw_prob =
//           topScoresFiltered.reduce((acc, s) => {
//             const [h, a] = s.score.split("-").map(Number);
//             return h === a ? acc + s.prob : acc;
//           }, 0) / totalProb;

//         let away_win_prob =
//           topScoresFiltered.reduce((acc, s) => {
//             const [h, a] = s.score.split("-").map(Number);
//             return h < a ? acc + s.prob : acc;
//           }, 0) / totalProb;

//         let over_25_prob =
//           topScoresFiltered.reduce((acc, s) => {
//             const [h, a] = s.score.split("-").map(Number);
//             return h + a > 2 ? acc + s.prob : acc;
//           }, 0) / totalProb;

//         let btts_prob =
//           topScoresFiltered.reduce((acc, s) => {
//             const [h, a] = s.score.split("-").map(Number);
//             return h > 0 && a > 0 ? acc + s.prob : acc;
//           }, 0) / totalProb;

//         const extractPts = (pattern: string): number => {
//           const match = pattern.match(/\((\d+)\s*pts?\)/i);
//           return match ? parseInt(match[1], 10) : 7;
//         };

//         const homePts = extractPts(p.home_pattern);
//         const awayPts = extractPts(p.away_pattern);

//         // Multiplier général basé sur la différence de pattern
//         const patternDiff = homePts - awayPts;
//         const patternMultiplier = Math.max(
//           0.8,
//           Math.min(1.3, 1 + patternDiff / 30),
//         );

//         // 1️⃣ Appliquer le multiplier général
//         home_win_prob = Math.min(0.9, home_win_prob * patternMultiplier);
//         away_win_prob = Math.min(0.9, away_win_prob / patternMultiplier);

//         // 2️⃣ Appliquer la complémentarité stratégique
//         const comp = analyzePatternComplementarity(
//           p.home_pattern,
//           p.away_pattern,
//           homePts,
//           awayPts,
//         );
//         home_win_prob = Math.min(0.9, home_win_prob * comp.multiplier);
//         away_win_prob = Math.min(0.9, away_win_prob / comp.multiplier);
//         over_25_prob = Math.min(
//           1,
//           over_25_prob *
//             (comp.complementarityType === "DOUBLE_X_CONVERGENCE" ? 1.05 : 1),
//         );
//         btts_prob = Math.min(
//           1,
//           btts_prob *
//             (comp.complementarityType === "CLEAN_SHEET_WIPE" ||
//             comp.complementarityType === "OUTSIDER_REBOUND"
//               ? 1.05
//               : 1),
//         );

//         const predicted_winner =
//           home_win_prob > away_win_prob && home_win_prob > draw_prob
//             ? "home"
//             : away_win_prob > home_win_prob && away_win_prob > draw_prob
//               ? "away"
//               : "draw";

//         const winner_prob = Math.max(home_win_prob, away_win_prob, draw_prob);

//         const confidence =
//           winner_prob >= 0.65 ? "high" : winner_prob >= 0.5 ? "medium" : "low";

//         const volatility_flag =
//           winner_prob < 0.5 && Math.abs(home_win_prob - away_win_prob) < 0.1;

//         const logic_applied = `[HYBRID_POISSON_MARKOV_MONTE_CARLO + PATTERN MULTIPLIER] | [${comp.complementarityType || "NONE"}]`;

//         return `{
//   "home": "${p.home}",
//   "away": "${p.away}",
//   "home_pattern": "${p.home_pattern}",
//   "away_pattern": "${p.away_pattern}",
//   "home_win_prob": ${home_win_prob.toFixed(2)},
//   "draw_prob": ${draw_prob.toFixed(2)},
//   "away_win_prob": ${away_win_prob.toFixed(2)},
//   "over_25_prob": ${over_25_prob.toFixed(2)},
//   "over_35_prob": 0.00,
//   "over_45_prob": 0.00,
//   "btts_prob": ${btts_prob.toFixed(2)},
//   "predicted_winner": "${predicted_winner}",
//   "top_scores": ${JSON.stringify(topScoresFiltered.slice(0, 3))},
//   "logic_applied": "${logic_applied}",
//   "confidence": "${confidence}",
//   "value_bet_suggestion": "${winner_prob >= 0.65 ? "💎 BANKER" : "VALUE BET"}",
//   "volatility_flag": ${volatility_flag}
// }`;
//       })
//       .join(",\n")}
//   ]
// }`;
// }
// ::::::::::::::::::::::::::::::::::NOUVEAU PATERN::::::::::::::::::::::::::::::
// ============================================================
// TYPES
// ============================================================
type MatchResult = "1" | "X" | "0";

interface Match {
  home: string;
  away: string;
  home_score: number;
  away_score: number;
}

interface Fixture {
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

// ============================================================
// BANKERS — équipes premium (modifie selon ta config)
// ============================================================
const BANKER_TEAMS = ["Manchester Blue", "Liverpool", "London Reds"];

// ============================================================
// ÉTAPE 1 — Extraire les 5 derniers résultats réels d'une équipe
// ============================================================
function getLast5Results(teamName: string, matches: Match[]): MatchResult[] {
  const results: MatchResult[] = [];
  const reversedMatches = [...matches].reverse(); // du plus récent au plus ancien

  for (const match of reversedMatches) {
    if (results.length >= 5) break;

    const isHome = match.home === teamName;
    const isAway = match.away === teamName;
    if (!isHome && !isAway) continue;

    if (match.home_score === match.away_score) {
      results.push("X");
    } else if (match.home_score > match.away_score) {
      results.push(isHome ? "1" : "0");
    } else {
      results.push(isHome ? "0" : "1");
    }
  }

  // Compléter à 5 si historique insuffisant
  while (results.length < 5) results.push("X");

  return results; // index 0 = plus récent
}

// ============================================================
// ÉTAPE 2 — Parser le pattern string en tableau de résultats
// "1-X-1-1-0 (12 pts)" → ["1","X","1","1","0"]
// ============================================================
function parsePatternString(pattern: string): MatchResult[] {
  const seqMatch = pattern.match(/^([01X](?:-[01X])*)/);
  if (!seqMatch) return ["X", "X", "X", "X", "X"];

  const parts = seqMatch[1].split("-") as MatchResult[];
  while (parts.length < 5) parts.push("X");
  return parts.slice(0, 5);
}

// ============================================================
// ÉTAPE 3 — Extraire les points depuis le pattern string
// "1-X-1-1-0 (12 pts)" → 12
// ============================================================
function extractPts(pattern: string): number {
  const match = pattern.match(/\((\d+)\s*pts?\)/i);
  return match ? parseInt(match[1], 10) : 7;
}

// ============================================================
// ÉTAPE 4 — Analyser la complémentarité (6 règles + bonus)
// Utilise l'historique RÉEL des matchs en priorité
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
  // --- Récupération des vrais résultats ---
  const home_real = getLast5Results(homeTeam, matches);
  const away_real = getLast5Results(awayTeam, matches);

  // --- Fallback sur le pattern parsé si historique trop faible ---
  const home_parsed = parsePatternString(homePatternStr);
  const away_parsed = parsePatternString(awayPatternStr);

  const hasEnoughHistory = (seq: MatchResult[]) =>
    seq.filter((r) => r !== "X").length >= 3;

  const home_seq = hasEnoughHistory(home_real) ? home_real : home_parsed;
  const away_seq = hasEnoughHistory(away_real) ? away_real : away_parsed;

  // --- Compteurs utiles ---
  const homeWins = home_seq.filter((r) => r === "1").length;
  const homeDraws = home_seq.filter((r) => r === "X").length;
  const homeLosses = home_seq.filter((r) => r === "0").length;
  const awayWins = away_seq.filter((r) => r === "1").length;
  const awayDraws = away_seq.filter((r) => r === "X").length;
  const awayLosses = away_seq.filter((r) => r === "0").length;

  let multiplier = 1.0;
  let complementarityType: string | null = null;
  let details = "";

  // ─────────────────────────────────────────────────────────
  // RÈGLE 1 — Miroir de Compensation
  // Home: ≥3 victoires | Away: ≥3 défaites → boost home win
  // ─────────────────────────────────────────────────────────
  if (homeWins >= 3 && awayLosses >= 3) {
    multiplier = 1.12;
    complementarityType = "MIRROR_COMPENSATION";
    details = `Home ${homeWins}/5 victoires | Away ${awayLosses}/5 défaites`;
  }

  // ─────────────────────────────────────────────────────────
  // RÈGLE 2 — Symétrie de Rupture
  // Séquences différentes mais même nb de victoires → nul favorisé
  // ─────────────────────────────────────────────────────────
  else if (home_seq.join("") !== away_seq.join("") && homeWins === awayWins) {
    multiplier = 1.05;
    complementarityType = "SYMMETRY_BREAK";
    details = `Même nb de victoires (${homeWins}) sur 5 matchs — nul probable`;
  }

  // ─────────────────────────────────────────────────────────
  // RÈGLE 3 — Clean Sheet Wipe
  // Home gagne ses 3 derniers sans encaisser (approx: 3 victoires d'affilée)
  // ─────────────────────────────────────────────────────────
  else if (home_seq.slice(0, 3).every((r) => r === "1")) {
    multiplier = 1.06;
    complementarityType = "CLEAN_SHEET_WIPE";
    details = `Home imbattu sur ses 3 derniers [${home_seq.slice(0, 3).join("-")}]`;
  }

  // ─────────────────────────────────────────────────────────
  // RÈGLE 4 — Cycle 3-1-1 (Banker Stable)
  // Séquence home: défaite → nul → 3 victoires → rebond
  // [index 0=récent] donc: 1,1,1,X,0
  // ─────────────────────────────────────────────────────────
  else if (
    home_seq[0] === "1" &&
    home_seq[1] === "1" &&
    home_seq[2] === "1" &&
    home_seq[3] === "X" &&
    home_seq[4] === "0"
  ) {
    multiplier = 1.07;
    complementarityType = "CYCLE_3_1_1";
    details = `Home en cycle stable [${home_seq.join("-")}] — Banker`;
  }

  // ─────────────────────────────────────────────────────────
  // RÈGLE 5 — Double X Convergence
  // Les deux équipes ont ≥2 nuls sur leurs 5 derniers → nul probable
  // ─────────────────────────────────────────────────────────
  else if (homeDraws >= 2 && awayDraws >= 2) {
    multiplier = 1.05;
    complementarityType = "DOUBLE_X_CONVERGENCE";
    details = `Home ${homeDraws} nuls | Away ${awayDraws} nuls sur 5`;
  }

  // ─────────────────────────────────────────────────────────
  // RÈGLE 6 — Outsider en Rebond
  // Équipe faible (≤3 pts, écart ≥5 pts) avec 3 défaites consécutives
  // → rebond statistique
  // ─────────────────────────────────────────────────────────
  else if (
    Math.min(homePts, awayPts) <= 3 &&
    Math.abs(homePts - awayPts) >= 5
  ) {
    const weakSeq = homePts < awayPts ? home_seq : away_seq;
    const weakName = homePts < awayPts ? homeTeam : awayTeam;
    if (weakSeq.slice(0, 3).every((r) => r === "0")) {
      multiplier = 1.08;
      complementarityType = "OUTSIDER_REBOUND";
      details = `${weakName} (${Math.min(homePts, awayPts)} pts) — 3 défaites consécutives → rebond attendu`;
    }
  }

  // ─────────────────────────────────────────────────────────
  // RÈGLE 7 — Momentum Clash (bonus)
  // Les deux équipes sont en grande forme (≥4 victoires sur 5)
  // → Match indécis, nul ou résultat serré
  // ─────────────────────────────────────────────────────────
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
// ÉTAPE 5 — Boost BANKER
// Si l'équipe est dans BANKER_TEAMS et joue à domicile avec pts > 9
// OU est en rebond (pts ≤ 4) → boost supplémentaire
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

  // Banker à domicile en grande forme
  if (BANKER_TEAMS.includes(homeTeam) && homePts > 9) {
    home_win_prob = Math.min(0.92, home_win_prob * 1.15);
    away_win_prob = Math.max(0.05, away_win_prob * 0.85);
    banker_flag = `💎 BANKER DOMICILE — ${homeTeam} (${homePts} pts)`;
  }

  // Banker en rebond (mauvaise passe mais équipe de référence)
  else if (BANKER_TEAMS.includes(homeTeam) && homePts <= 4) {
    home_win_prob = Math.min(0.9, home_win_prob * 1.1);
    banker_flag = `💎 BANKER REBOND — ${homeTeam} (${homePts} pts)`;
  }

  // Banker visiteur en grande forme
  else if (BANKER_TEAMS.includes(awayTeam) && awayPts > 9) {
    away_win_prob = Math.min(0.92, away_win_prob * 1.1);
    home_win_prob = Math.max(0.05, home_win_prob * 0.9);
    banker_flag = `💎 BANKER VISITEUR — ${awayTeam} (${awayPts} pts)`;
  }

  return { home_win_prob, away_win_prob, banker_flag };
}

// ============================================================
// ÉTAPE 6 — Calcul over_35 et over_45
// ============================================================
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
// ÉTAPE 7 — buildFullPrompt (fonction principale) azo ihafiana
// ============================================================
// ///////////////////////////////////////////////////////////////////////////////////////

export function buildFullPrompt(
  matches: Match[],
  fixtures: Fixture[],
  day: number,
): string {
  const mx = cleanMatchees(matches);
  const patterns = computeAllPatterns(matches, fixtures);
  const patternBlock = patterns
    .map(
      (p, i) =>
        `  [${String(i + 1).padStart(2, "0")}] ${p.home.padEnd(22)} home_pattern: "${p.home_pattern}"` +
        `\n        ${p.away.padEnd(22)} away_pattern: "${p.away_pattern}"`,
    )
    .join("\n");

  return `Tu es l'IA de Reverse Engineering RNG pour le VFL.
Ton objectif est de filtrer les matchs pour n'extraire que les opportunités à > 70% de réussite, en utilisant le moteur Hybrid Poisson + Markov + Pattern + Monte Carlo (50 000 simulations).

==================================================
1. ANALYSE DE LA PHASE (DÉBIT DE LA LIGUE)
==================================================
- Calcule la moyenne de buts des 20 derniers matchs :
  * Phase EXPLOSION (Moy > 3.5) : Priorise les paris OVER 3.5 et BTTS.
  * Phase RESTRICTION (Moy <= 2) : Priorise les Under 2.5 et Victoires à 0 (Clean Sheet).
  * Phase STABLE : Priorise les Victoires sèches (1X2).

==================================================
2. IDENTIFICATION DES "BANKERS" (TIER 1)
==================================================
Les équipes suivantes sont des BANKERS : Manchester Blue, Liverpool, London Reds.
- Si une de ces équipes joue à DOMICILE avec un Pattern > 9 pts : La probabilité de victoire doit être boostée.
- Si une de ces équipes est en "REBOND" (Pattern ≤ 4 pts) : Marque le match comme 💎 BANKER REBOND.

==================================================
3. CRITÈRES DE VALIDATION (FILTRE 70%)
==================================================
Ne marque "Confidence: HIGH" que si au moins 2 conditions sont réunies :
1. ELO : Écart significatif entre les deux équipes (> 200 pts virtuels).
2. POINTS : Différence de pattern marquée (ex: Home 12 pts vs Away 3 pts).
3. COMPLÉMENTARITÉ : Toutes les règles stratégiques suivantes sont appliquées :
   - Miroir de Compensation
   - Symétrie de Rupture
   - Clean Sheet Wipe
   - Cycle 3-1-1
   - Double X Convergence
   - Outsider en Rebond
4. PROBABILITÉ : Ne dépasse 70% (Win) ou 50% (Over 3.5) que si la PHASE est cohérente.

==================================================
4. PATTERNS PRÉCALCULÉS (SOURCE DE VÉRITÉ)
==================================================
Utilise exclusivement ces données :
${patternBlock}

═══════════════════════════════════════════════════
RÉPONDS UNIQUEMENT EN JSON
═══════════════════════════════════════════════════
{
  "day": ${day},
  "algorithm_phase": "EXPLOSION" | "RESTRICTION" | "STABLE",
  "predictions": [
    ${patterns
      .map((p) => {
        // ── Monte Carlo ──────────────────────────────────────────
        const hybridResult = predictHybridMonteCarlo(matches, p.home, p.away);

        const topScoresFiltered = hybridResult
          .filter((s) => s.prob > 0.03)
          .slice(0, 8);

        const totalProb =
          topScoresFiltered.reduce((acc, s) => acc + s.prob, 0) || 1;

        // ── Probabilités de base ─────────────────────────────────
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

        // ── Over 3.5 et Over 4.5 ────────────────────────────────
        const { over_35_prob, over_45_prob } = computeOverProbs(
          topScoresFiltered,
          totalProb,
        );

        // ── Points depuis les patterns ───────────────────────────
        const homePts = extractPts(p.home_pattern);
        const awayPts = extractPts(p.away_pattern);

        // ── Multiplicateur général (écart de points) ─────────────
        const patternDiff = homePts - awayPts;
        const patternMultiplier = Math.max(
          0.8,
          Math.min(1.3, 1 + patternDiff / 30),
        );

        home_win_prob = Math.min(0.9, home_win_prob * patternMultiplier);
        away_win_prob = Math.min(0.9, away_win_prob / patternMultiplier);

        // ── Complémentarité (6 règles + bonus) ───────────────────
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

        // Boost over_25 si Double X Convergence
        over_25_prob = Math.min(
          1,
          over_25_prob *
            (comp.complementarityType === "DOUBLE_X_CONVERGENCE" ? 1.05 : 1),
        );

        // Boost btts si Clean Sheet Wipe ou Outsider Rebound
        btts_prob = Math.min(
          1,
          btts_prob *
            (comp.complementarityType === "CLEAN_SHEET_WIPE" ||
            comp.complementarityType === "OUTSIDER_REBOUND"
              ? 1.05
              : 1),
        );

        // ── Boost BANKER ─────────────────────────────────────────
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

        // ── Résultat final ────────────────────────────────────────
        const predicted_winner =
          home_win_prob > away_win_prob && home_win_prob > draw_prob
            ? "home"
            : away_win_prob > home_win_prob && away_win_prob > draw_prob
              ? "away"
              : "draw";

        const winner_prob = Math.max(home_win_prob, away_win_prob, draw_prob);

        const confidence =
          winner_prob >= 0.65 ? "high" : winner_prob >= 0.5 ? "medium" : "low";

        const volatility_flag =
          winner_prob < 0.5 && Math.abs(home_win_prob - away_win_prob) < 0.1;

        const logic_applied = [
          "HYBRID_POISSON_MARKOV_MONTE_CARLO",
          "PATTERN_MULTIPLIER",
          comp.complementarityType ?? "NO_COMPLEMENTARITY",
          banker_flag ? "BANKER_BOOST" : null,
        ]
          .filter(Boolean)
          .join(" | ");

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
  "home_win_prob": ${home_win_prob.toFixed(2)},
  "draw_prob": ${draw_prob.toFixed(2)},
  "away_win_prob": ${away_win_prob.toFixed(2)},
  "over_25_prob": ${over_25_prob.toFixed(2)},
  "over_35_prob": ${over_35_prob.toFixed(2)},
  "over_45_prob": ${over_45_prob.toFixed(2)},
  "btts_prob": ${btts_prob.toFixed(2)},
  "predicted_winner": "${predicted_winner}",
  "top_scores": ${JSON.stringify(topScoresFiltered.slice(0, 3))},
  "logic_applied": "${logic_applied}",
  "confidence": "${confidence}",
  "value_bet_suggestion": "${banker_flag ?? (winner_prob >= 0.65 ? "💎 BANKER" : "VALUE BET")}",
  "volatility_flag": ${volatility_flag}
}`;
      })
      .join(",\n")}
  ]
}`;
}

///::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// } // ─── ROUTER ──────────────────────────────────────────────────────────────────
export function buildPredictionPrompt(
  matches: Match[],
  fixtures: Fixture[],
  day: number,
  mode: AIMode = "full",
): string {
  console.log(
    `[buildPredictionPrompt] mode=${mode} | matches=${matches.length} | fixtures=${fixtures.length}`,
  );
  switch (mode) {
    case "standard":
      return buildStandardPrompt(matches, fixtures, day);
    case "statistical":
      return buildStatisticalPrompt(matches, fixtures, day);
    case "h2h":
      return buildH2HPrompt(matches, fixtures, day);
    case "full":
    default:
      return buildFullPrompt(matches, fixtures, day);
  }
}

// ─── predictionPrompts.ts ─────────────────────────────────────────────────────
// Prompt MÉCANIQUE — calibré sur 340 matchs réels (34 journées, 20 équipes)
// Objectif réaliste : ~68-72% de réussite globale
//
// RÈGLES ISSUES DE L'ANALYSE STATISTIQUE RÉELLE :
//   R1 — 1X2    : favori par classement, JAMAIS nul en predicted_winner
//   R2 — O2.5   : Over par défaut (63.5%), Under si avg buts récents < 2.5
//   R3 — O3.5   : Under par défaut (66.5%), Over si les deux équipes top-6
//   R4 — Score  : Dom→2-1/1-0/3-1 | Ext→1-2/0-1/1-3 | Nul→1-1/2-2/0-0
//   R5 — BTTS   : 0.62 par défaut, ajusté selon GD
// ─────────────────────────────────────────────────────────────────────────────

// import { computeAllPatterns } from "./computePatterns";
// import type { Match, Fixture } from "@/types";
// import type { AIMode } from "@/types/aiMode";

// type MinimalFixture = { home: string; away: string };

// export function buildPredictionPrompt(
//   matches: Match[],
//   fixtures: MinimalFixture[],
//   day: number,
//   aiMode: AIMode = "full",
// ): string {

//   // ── Classement calculé depuis l'historique réel ─────────────────────────
//   const teamStats = new Map<string, {
//     pts: number; gf: number; ga: number; played: number;
//     homeW: number; homeP: number; awayW: number; awayP: number;
//     recentGoals: number[];
//   }>();

//   const init = () => ({ pts:0, gf:0, ga:0, played:0, homeW:0, homeP:0, awayW:0, awayP:0, recentGoals:[] as number[] });

//   for (const m of [...matches].sort((a,b) => a.day - b.day)) {
//     for (const [team, isHome] of [[m.home, true],[m.away, false]] as [string,boolean][]) {
//       if (!teamStats.has(team)) teamStats.set(team, init());
//       const s = teamStats.get(team)!;
//       const gf = isHome ? m.home_goals : m.away_goals;
//       const ga = isHome ? m.away_goals : m.home_goals;
//       s.gf += gf; s.ga += ga; s.played++;
//       s.recentGoals.push(m.home_goals + m.away_goals);
//       if (gf > ga) { s.pts += 3; if (isHome) s.homeW++; }
//       else if (gf === ga) s.pts += 1;
//       if (isHome) s.homeP++; else s.awayP++;
//       if (!isHome && ga > gf) s.awayW++;
//     }
//   }

//   const ranking = [...teamStats.entries()]
//     .sort((a,b) => b[1].pts - a[1].pts)
//     .map(([team, s], i) => ({
//       rank: i+1, team,
//       pts: s.pts, gf: s.gf, ga: s.ga, gd: s.gf - s.ga,
//       homeWinPct: s.homeP > 0 ? Math.round(s.homeW / s.homeP * 100) : 0,
//       awayWinPct: s.awayP > 0 ? Math.round(s.awayW / s.awayP * 100) : 0,
//       avgGoalsRecent: s.recentGoals.length >= 5
//         ? s.recentGoals.slice(-5).reduce((a,b) => a+b,0) / 5
//         : s.recentGoals.reduce((a,b) => a+b,0) / Math.max(s.recentGoals.length,1),
//     }));

//   const rankMap = new Map(ranking.map(r => [r.team, r]));

//   // ── Patterns pré-calculés ────────────────────────────────────────────────
//   const fixturesTyped = fixtures.map(f => ({
//     ...f, home_goals:0, away_goals:0, total_goals:0,
//     btts:false, over_25:false, over_35:false, over_45:false,
//     round:day, match_index:0,
//   })) as Fixture[];

//   const patterns = computeAllPatterns(matches, fixturesTyped);
//   const patternMap = new Map(patterns.map(p => [`${p.home}|${p.away}`, p]));

//   // ── Enrichissement des fixtures ──────────────────────────────────────────
//   const enriched = fixtures.map(f => {
//     const p = patternMap.get(`${f.home}|${f.away}`);
//     const h = rankMap.get(f.home);
//     const a = rankMap.get(f.away);
//     const rankGap = h && a ? Math.abs(h.rank - a.rank) : 0;
//     const avgGoals = h && a ? (h.avgGoalsRecent + a.avgGoalsRecent) / 2 : 2.93;
//     const bothTop6 = h && a && h.rank <= 6 && a.rank <= 6;

//     // ── Règles mécaniques pré-calculées (aide l'IA à ne pas dériver) ──────
//     const favori = !h || !a ? 'home'
//       : h.rank < a.rank ? 'home'
//       : a.rank < h.rank ? 'away'
//       : 'draw';

//     const confLevel = rankGap >= 12 ? 'HIGH' : rankGap >= 8 ? 'MEDIUM' : rankGap >= 5 ? 'MEDIUM-LOW' : 'LOW';
//     const predO25 = avgGoals >= 2.5 ? 'OVER' : 'UNDER';
//     const predO35 = bothTop6 ? 'OVER' : 'UNDER';

//     const bttsDefault = (h && h.gd < -20) || (a && a.gd < -20) ? 0.45
//       : (h && a && h.rank <= 8 && a.rank <= 8) ? 0.72 : 0.62;

//     return {
//       home: f.home, away: f.away,
//       home_pattern: p?.home_pattern ?? '?',
//       away_pattern: p?.away_pattern ?? '?',
//       home_rank: h?.rank ?? 99, away_rank: a?.rank ?? 99,
//       home_pts: h?.pts ?? 0,   away_pts: a?.pts ?? 0,
//       home_gd: h?.gd ?? 0,     away_gd: a?.gd ?? 0,
//       home_dom_pct: h?.homeWinPct ?? 45,
//       away_ext_pct: a?.awayWinPct ?? 29,
//       avg_goals_recent: Math.round(avgGoals * 100) / 100,
//       rank_gap: rankGap,
//       // Règles pré-calculées
//       REGLE_favori: favori,
//       REGLE_confiance: confLevel,
//       REGLE_over25: predO25,
//       REGLE_over35: predO35,
//       REGLE_btts_default: bttsDefault,
//     };
//   });

//   // ── Classement compact ───────────────────────────────────────────────────
//   const rankingStr = ranking.map(r =>
//     `  #${String(r.rank).padStart(2)} ${r.team.padEnd(22)} ${String(r.pts).padStart(3)}pts  GD:${r.gd>=0?'+':''}${r.gd}  Dom:${r.homeWinPct}%  Ext:${r.awayWinPct}%  AvgButs5:${r.avgGoalsRecent.toFixed(1)}`
//   ).join('\n');

//   return `Tu es un moteur de prédiction statistique. Tu appliques des règles mécaniques calibrées sur les données réelles de cette ligue.
// Tu ne raisonnes PAS librement. Tu APPLIQUES les règles ci-dessous dans l'ordre.

// ═══════════════════════════════════════════════════════════════════════
//   DONNÉES RÉELLES DE LA LIGUE — ${matches.length} MATCHS / ${Math.round(matches.length/10)} JOURNÉES
// ═══════════════════════════════════════════════════════════════════════

// DISTRIBUTION RÉELLE (base absolue immuable) :
//   Victoire domicile : 45.3% | Nul : 25.9% | Victoire extérieur : 28.8%
//   Over 2.5 : 63.5% | Over 3.5 : 33.5% | BTTS : 62.1%
//   Avg buts par match : 2.93

// FRÉQUENCES RÉELLES DES SCORES :
//   Si dom gagne  → 2-1 (32.5%), 3-1 (13.0%), 2-0 (13.0%), 1-0 (10.4%), 3-0 (10.4%)
//   Si ext gagne  → 1-2 (27.6%), 0-1 (15.3%), 1-3 (11.2%), 0-2 (11.2%), 2-3 (10.2%)
//   Si nul        → 1-1 (45.5%), 2-2 (28.4%), 0-0 (25.0%)

// PRÉCISION DU FAVORI PAR ÉCART DE RANG (données réelles) :
//   Écart 0-5   → 40% de réussite  (imprévisible)
//   Écart 6-11  → 55-60% de réussite
//   Écart 12+   → 68-76% de réussite  (fiable)
//   Écart 15+   → 75%+ de réussite    (très fiable)

// CLASSEMENT ACTUEL :
// ${rankingStr}

// ═══════════════════════════════════════════════════════════════════════
//   RÈGLES MÉCANIQUES — À APPLIQUER DANS L'ORDRE STRICT
// ═══════════════════════════════════════════════════════════════════════

// RÈGLE 1 — predicted_winner :
//   → Copie REGLE_favori tel quel.
//   → Si REGLE_favori = "draw" (rangs identiques) → quand même choisir "home" (avantage domicile).
//   → JAMAIS mettre "draw" comme predicted_winner.

// RÈGLE 2 — confidence :
//   → Copie REGLE_confiance en minuscules : HIGH→"high", MEDIUM→"medium", LOW→"low"
//   → MEDIUM-LOW → "low"

// RÈGLE 3 — Probabilités 1X2 :
//   Base : home=0.453, draw=0.259, away=0.288
//   Ajustement par rang_gap :
//     rang_gap 0-5  : aucun ajustement
//     rang_gap 6-11 : favori +0.12, outsider -0.08, nul -0.04
//     rang_gap 12+  : favori +0.22, outsider -0.14, nul -0.08
//   Ajustement domicile fort (home_dom_pct ≥ 70%) : home_win_prob +0.08
//   ⚠️ Toujours vérifier que home_win_prob + draw_prob + away_win_prob = 1.00

// RÈGLE 4 — over_25_prob / under_25_prob :
//   → Si REGLE_over25 = "OVER"  : over_25_prob = 0.64 + min(0.10, (avg_goals_recent - 2.5) * 0.15)
//   → Si REGLE_over25 = "UNDER" : over_25_prob = 0.64 - min(0.12, (2.5 - avg_goals_recent) * 0.20)
//   → under_25_prob = 1 - over_25_prob  (toujours)

// RÈGLE 5 — over_35_prob :
//   → Si REGLE_over35 = "OVER"  : over_35_prob = 0.44
//   → Si REGLE_over35 = "UNDER" : over_35_prob = 0.30
//   → over_45_prob = over_35_prob * 0.45

// RÈGLE 6 — btts_prob :
//   → Commence avec REGLE_btts_default
//   → Ajuste de ±0.05 selon avg_goals_recent vs 2.93

// RÈGLE 7 — top_scores (3 scores obligatoires) :
//   Selon predicted_winner :
//     "home" → score1=2-1(prob~0.18), score2=1-0(prob~0.12), score3=3-1(prob~0.10)
//              Si rang_gap ≥ 12 : score1=2-0(prob~0.18), score2=3-0(prob~0.14), score3=3-1(prob~0.12)
//     "away" → score1=1-2(prob~0.16), score2=0-1(prob~0.12), score3=1-3(prob~0.10)
//              Si rang_gap ≥ 12 : score1=0-2(prob~0.16), score2=0-3(prob~0.14), score3=1-3(prob~0.12)
//     "draw" → score1=1-1(prob~0.16), score2=2-2(prob~0.10), score3=0-0(prob~0.09)

// RÈGLE 8 — expected_goals :
//   expected_goals_home = home_pts_saison / (home_rank * 2.5) + 0.8  (min 0.6, max 2.5)
//   expected_goals_away = away_pts_saison / (away_rank * 2.5) + 0.6  (min 0.4, max 2.0)

// RÈGLE 9 — value_bet_suggestion :
//   → "Over 2.5 goals" si over_25_prob ≥ 0.68
//   → "Victoire [équipe] et Over 2.5" si winner_prob ≥ 0.62 ET over_25_prob ≥ 0.64
//   → "Under 3.5 goals" si over_35_prob ≤ 0.25
//   → null sinon

// RÈGLE 10 — volatility_flag :
//   → true si rang_gap ≤ 3 ET avg_goals_recent ≥ 3.5
//   → false sinon

// ═══════════════════════════════════════════════════════════════════════
//   FIXTURES À PRÉDIRE — JOURNÉE ${day}
//   (Chaque fixture contient les règles pré-calculées à appliquer)
// ═══════════════════════════════════════════════════════════════════════

// ${JSON.stringify(enriched, null, 2)}

// ═══════════════════════════════════════════════════════════════════════
//   FORMAT DE RÉPONSE — JSON STRICT UNIQUEMENT
// ═══════════════════════════════════════════════════════════════════════

// Réponds UNIQUEMENT avec ce JSON (zéro texte avant ou après) :

// {
//   "day": ${day},
//   "algorithm_phase": "STABLE",
//   "predictions": [
//     {
//       "home": "nom exact depuis fixture",
//       "away": "nom exact depuis fixture",
//       "home_pattern": "copie exacte home_pattern",
//       "away_pattern": "copie exacte away_pattern",
//       "home_win_prob": 0.XX,
//       "draw_prob": 0.XX,
//       "away_win_prob": 0.XX,
//       "over_25_prob": 0.XX,
//       "over_35_prob": 0.XX,
//       "over_45_prob": 0.XX,
//       "under_25_prob": 0.XX,
//       "btts_prob": 0.XX,
//       "predicted_winner": "home|away",
//       "top_scores": [
//         {"score": "2-1", "prob": 0.18},
//         {"score": "1-0", "prob": 0.12},
//         {"score": "3-1", "prob": 0.10}
//       ],
//       "confidence": "high|medium|low",
//       "expected_goals_home": 0.X,
//       "expected_goals_away": 0.X,
//       "logic_applied": "[R1:home|away] [R2:high|medium|low] | gap=${'{'}rank_gap{'}'} | avg=${'{'}avg_goals_recent{'}'} | O25:${'{'}REGLE_over25{'}'} O35:${'{'}REGLE_over35{'}'}",
//       "value_bet_suggestion": "..." | null,
//       "volatility_flag": false,
//       "h2h_repeat": false,
//       "h2h_score": null,
//       "advice": "Phrase courte en français résumant les règles appliquées."
//     }
//   ]
// }

// VÉRIFICATIONS OBLIGATOIRES AVANT DE RÉPONDRE :
//   ✓ home_win_prob + draw_prob + away_win_prob = 1.00 pour chaque match
//   ✓ over_25_prob + under_25_prob = 1.00 pour chaque match
//   ✓ predicted_winner ≠ "draw" (jamais)
//   ✓ h2h_repeat = false (aucune répétition H2H dans cette ligue sur 34 journées)
//   ✓ Noms d'équipes et patterns copiés exactement
// `;
// }

// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
