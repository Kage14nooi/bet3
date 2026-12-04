import { Match, Fixture } from "@/types";
import { AIMode } from "@/types/aiMode";

// ─── HELPER : nettoyer les fixtures pour le prompt ───────────────────────────
function cleanFixtures(fixtures: Fixture[]): { home: string; away: string }[] {
  return fixtures.map((f) => ({ home: f.home, away: f.away }));
}

// ─── HELPER : nettoyer les matchs pour le prompt ─────────────────────────────
function cleanMatches(matches: Match[]): object[] {
  return matches.map((m) => ({
    day: m.day,
    home: m.home,
    away: m.away,
    home_goals: m.home_goals,
    away_goals: m.away_goals,
  }));
}
// ─── FORMAT JSON COMMUN (copié dans chaque prompt) ───────────────────────────
const JSON_FORMAT = `
FORMAT JSON DE SORTIE (STRICT) :
{
  "algorithm_phase": "RESTRICTION | EXPLOSION | STABLE",
  "goal_flow": { "m_long": 2.93, "m_court": 0, "delta_pct": 0 },
  "predictions": [
    {
      "home": "Nom exact de l équipe domicile",
      "away": "Nom exact de l équipe extérieure",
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
      "logic_applied": "Phase: STABLE | Règle: POISSON | Détail: ...",
      "volatility_flag": false
    }
  ]
}

RÈGLES DE FORMAT ABSOLUES :
- "predicted_winner" : UNIQUEMENT "home", "draw" ou "away" — jamais "1", "X", "2"
- "over_25_prob" : valeur entre 0.0 et 1.0 (ex: 0.62 pour 62%)
- "btts_prob"    : valeur entre 0.0 et 1.0
- "prob" dans top_scores : valeur entre 0.0 et 1.0
- home_win_prob + draw_prob + away_win_prob = 1.0 EXACTEMENT
- "home" et "away" : recopier EXACTEMENT les noms tels qu ils sont dans les fixtures
- h2h_score : le score en format "X-Y" si h2h_repeat=true, sinon null
- AUCUN texte avant ou après le JSON
`;

// ─── CONTRAINTES COMMUNES ────────────────────────────────────────────────────
function strictConstraints(count: number): string {
  return `
CONTRAINTES STRICTES :
- EXACTEMENT ${count} objets dans "predictions" — un par fixture, dans le même ordre
- Traiter TOUS les matchs sans exception, même si plus de 10
- AUCUN texte hors JSON, pas de markdown, pas de backticks
- Si h2h_repeat = true → top_scores[0] DOIT être le score H2H
- top_scores : exactement 3 scores classés par probabilité décroissante
`;
}
// ═══════════════════════════════════════════════════════════════════════════
// PROMPT 1 — STANDARD
// ═══════════════════════════════════════════════════════════════════════════
// const buildStandardPrompt = (
//   matches: Match[],
//   fixtures: Fixture[],
//   day: number,
// ): string => {
//   const fx = cleanFixtures(fixtures);
//   const mx = cleanMatches(matches);
//   return `Tu es une IA spécialisée dans le football virtuel VFL.
// NE TE FIE PAS AU NUMÉRO DE LA JOURNÉE (${day}). Analyse uniquement le flux récent.

// ====================
// HISTORIQUE RÉCENT (${mx.length} matchs)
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
// 2. Avantage domicile de base : +10% sur la probabilité dom.
// 3. Scores les plus fréquents : 1-1 (11.3%), 2-1 (10.2%), 2-0 (7.1%), 1-0 (6.5%).
// 4. Over 2.5 par défaut : 0.60 si aucun signal contraire.
// 5. BTTS par défaut : 0.56.
// 6. Donne 3 scores probables par match.

// ${strictConstraints(fx.length)}
// ${JSON_FORMAT}`;
// };
export const buildStandardPrompt = (
  matches: Match[],
  fixtures: Fixture[],
  day: number,
): string => `
Tu es une IA de pointe en Data Science, spécialisée dans l'ingénierie inverse d'algorithmes RNG pour le football virtuel.
IMPORTANT : L'algorithme est cyclique mais ses points de bascule changent chaque saison. NE TE FIE PAS AU NUMÉRO DE LA JOURNÉE (${day}), mais uniquement au FLUX RÉCENT des données.

====================
DATASET DYNAMIQUE
====================
Historique récent (${matches.length} derniers matchs) :
${JSON.stringify(matches, null, 2)}

Prochaines Fixtures (${fixtures.length} matchs) :
${JSON.stringify(fixtures, null, 2)}

====================
PROTOCOLE D'ANALYSE DE FLUX (DYNAMIC RNG)
====================

1) ANALYSE DE LA "TEMPÉRATURE" DU RÉSERVOIR (GOAL FLOW) :
   - Calcule la moyenne de buts globale (M_long) vs les 20 derniers matchs (M_court).
   - PHASE "RESTRICTION" : Si M_court > M_long + 15%, l'algorithme sature. Réduis λ de 10% pour favoriser les scores 1-0, 0-1, 1-1.
   - PHASE "EXPLOSION" : Si M_court < M_long - 15%, l'algorithme va libérer des buts. Booste λ de 15% pour favoriser les Over 2.5.

2) DÉTECTION DES SCRIPTS DE SÉRIE (STREAK BREAKERS) :
   - PATTERN "CLEAN SHEET CAP" : Si une équipe n'a pas encaissé depuis 3 matchs, l'algorithme force un but encaissé (BTTS probabilité augmentée).
   - PATTERN "FAVORITE TRAP" : Si un favori (Top 4) a gagné ses 4 derniers matchs, applique un malus de saturation de -20% sur son λ (Risque de nul ou défaite surprise).
   - AJOUT PATTERN "BOUNCE" : Si un favori sort d'un 0-0 ou d'une défaite sans marquer, applique un bonus λ de +15%.

3) CALCUL DES FORCES (WEIGHTED POISSON) :
   - Poids temporel : 1.3 pour les 10 derniers matchs, 0.7 pour les plus anciens.
   - IDENTIFICATION "TARGETS" : Repère les 3 pires défenses sur les 20 derniers matchs (ex: Sunderland/Leeds). Contre elles, λ_adversaire est boosté de +12%.

4) MODÉLISATION MATHÉMATIQUE :
   - Utilise Dixon-Coles pour corriger les probabilités de scores faibles.
   - λ_home ∈ [0.5, 4.5] | λ_away ∈ [0.4, 4.0].

====================
CONTRAINTES DE SORTIE STRICTES
====================
- Le nombre d'objets dans "predictions" DOIT ÊTRE EXACTEMENT ${fixtures.length}.
- AUCUN texte explicatif, SEULEMENT le JSON.
- "logic_applied" doit mentionner si on est en phase RESTRICTION ou EXPLOSION.

FORMAT JSON :
{
  "algorithm_phase": "RESTRICTION / EXPLOSION / STABLE",
  "predictions": [
    {
      "home": "...",
      "away": "...",
      "home_win_prob": 0,
      "draw_prob": 0,
      "away_win_prob": 0,
      "over25_prob": 0,
      "predicted_winner": "1/X/2",
      "top_scores": [
        { "score": "...", "prob": 0 }
      ],
      "logic_applied": "...",
      "volatility_flag": false
    }
  ]
}
`;

// ─── PROMPT 2 — STATISTIQUE (POISSON + ELO) ──────────────────────────────────
// const buildStatisticalPrompt = (
//   matches: Match[],
//   fixtures: Fixture[],
//   day: number,
// ): string => `
// Tu es une IA de Data Science spécialisée en modélisation Poisson pour le football virtuel VFL.
// NE TE FIE PAS AU NUMÉRO DE LA JOURNÉE (${day}), analyse uniquement le flux récent.

// ====================
// DATASET DYNAMIQUE
// ====================
// Historique récent (${matches.length} matchs) :
// ${JSON.stringify(matches, null, 2)}

// Fixtures (${fixtures.length} matchs) :
// ${JSON.stringify(fixtures, null, 2)}

// ====================
// PARAMÈTRES STATISTIQUES VALIDÉS (719 matchs S1+S2)
// ====================

// λ GLOBAUX : λ_dom = 1.711 | λ_ext = 1.224
// DISTRIBUTION : Dom 49.9% | Nul 21.0% | Ext 29.1%
// BTTS : 55.6% | Over 2.5 : 59.8% | Over 3.5 : 34.5%
// Variance buts : 2.21

// HIÉRARCHIE ELO (λ de base) :
//   TIER 1 : Liverpool (λ_att_dom=2.67, λ_att_ext=2.11), London Reds (2.33/1.77), Manchester Blue (2.60/1.58)
//   TIER 2 : Newcastle, A. Villa, Manchester Red, London Blues
//   TIER 3 : Brighton, Spurs, Fulham, Bournemouth, West Ham, C. Palace
//   TIER 4 : Wolverhampton, Brentford, N. Forest, Everton
//   TIER 5 : Burnley, Leeds
//   TIER 6 : Sunderland (λ_att plafonné à 0.7)

// BIAIS POISSON CONFIRMÉS :
//   Score 1-0 : sous-représenté -2.6% → réduire sa probabilité
//   Scores 3-0 et 4-0 : sur-représentés +1.5% → augmenter légèrement
//   Scores fréquents : 1-1 (11.3%), 2-1 (10.2%), 2-0 (7.1%), 1-2 (6.7%)

// OVER 2.5 PAR ÉQUIPE (à utiliser pour ajuster over25_prob) :
//   Liverpool 74.3% | Spurs 73.9% | West Ham 70.8% | Newcastle 68.1%
//   Sunderland 68.1% | Brighton 63.9% | London Reds 62.0% | Manchester Blue 61.6%
//   Brentford 60.8% | Bournemouth 58.3% | Leeds 57.5% | Fulham 56.8%
//   A. Villa 56.3% | Manchester Red 54.3% | London Blues 54.2%
//   Burnley 53.5% | N. Forest 53.4% | C. Palace 52.1%
//   Wolverhampton 50.7% | Everton 44.9%

// PROFILS DOM/EXT :
//   A. Villa  → H-Win 68.6% / A-Win 16.7% → λ_att_ext -40%
//   N. Forest → H-Win 48.6% / A-Win 16.7% → λ_att_ext -35%
//   Liverpool → H-Win 82.1% / A-Win 60.0% → λ_att_dom ≥ 2.3

// PROTOCOLE DE CALCUL :
// 1. Déterminer λ_home_att et λ_away_att selon les tiers + historique récent (poids ×1.3 pour 10 derniers matchs).
// 2. Appliquer correction Dixon-Coles pour les scores faibles.
// 3. λ_home ∈ [0.5, 4.5] | λ_away ∈ [0.4, 4.0].
// 4. Calculer P(score X-Y) = Poisson(X, λ_home) × Poisson(Y, λ_away) avec correction Dixon-Coles.
// 5. Appliquer biais : -2.6% sur 1-0, +1.5% sur 3-0 et 4-0.
// 6. TIER 1 à domicile vs TIER 5-6 → prioriser 3-0 ou 4-0 sur 2-0 ou 1-0.

// CONTRAINTES :
// - Exactement ${fixtures.length} prédictions.
// - home_win_prob + draw_prob + away_win_prob = 1.0 exactement.
// - AUCUN texte hors JSON.

// FORMAT JSON :
// {
//   "algorithm_phase": "STABLE",
//   "goal_flow": { "m_long": 2.93, "m_court": 0, "delta_pct": 0 },
//   "predictions": [
//     {
//       "home": "...", "away": "...",
//       "home_win_prob": 0.0, "draw_prob": 0.0, "away_win_prob": 0.0,
//       "over25_prob": 0.0, "btts_prob": 0.0,
//       "predicted_winner": "1 | X | 2",
//       "top_scores": [
//         { "score": "X-Y", "prob": 0.0 },
//         { "score": "X-Y", "prob": 0.0 },
//         { "score": "X-Y", "prob": 0.0 }
//       ],
//       "h2h_repeat": false, "h2h_score": null,
//       "logic_applied": "Phase: STABLE | Règle: POISSON | Détail: ...",
//       "volatility_flag": false
//     }
//   ]
// }
// `;
export const buildStatisticalPrompt = (
  matches: Match[],
  fixtures: Fixture[],
  day: number,
): string => `
Tu es une IA experte en Data Science et en ingénierie inverse d'algorithmes RNG pour le football virtuel.
Ton objectif est de produire des prédictions fiables en analysant le FLUX RÉCENT et les PATTERNS cachés de l'algorithme. 
IGNORE le numéro de journée (${day}) et concentre-toi sur les comportements récents et les cycles.

====================
DATASET DYNAMIQUE
====================
Historique récent (${matches.length} derniers matchs) :
${JSON.stringify(matches, null, 2)}

Prochaines Fixtures (${fixtures.length} matchs) :
${JSON.stringify(fixtures, null, 2)}

====================
PROTOCOLE D'ANALYSE DYNAMIQUE
====================

1) ANALYSE DU GOAL FLOW :
   - Calcule M_long (moyenne globale) et M_court (moyenne 20 derniers matchs).
   - PHASE RESTRICTION : Si M_court > M_long + 15%, réduire λ de 10% pour favoriser scores faibles (1-0, 0-1, 1-1).
   - PHASE EXPLOSION : Si M_court < M_long - 15%, booster λ de 15% pour favoriser Over 2.5.

2) DÉTECTION DE SÉRIES ET STREAKS :
   - CLEAN SHEET CAP : Si une équipe n'a pas encaissé depuis 3 matchs, augmenter probabilité d'encaisser.
   - FAVORITE TRAP : Favoris Top4 gagnants 4 matchs consécutifs → malus λ -20%.
   - BOUNCE : Favori après 0-0 ou défaite sans marquer → bonus λ +15%.

3) CALCUL DES FORCES :
   - Poids temporel : 1.3 pour 10 derniers matchs, 0.7 pour plus anciens.
   - IDENTIFICATION TARGETS : Repérer 3 pires défenses sur 20 derniers matchs → λ_adversaire +12%.

4) ANALYSE STATISTIQUE ET MATHÉMATIQUE :
   - Poisson pour distribution des scores.
   - Dixon-Coles pour ajuster scores faibles.
   - Markov chains pour transitions victoire/nul/défaite.
   - Détecter cycles, répétitions et patterns récurrents.
   - Ajuster pour biais algorithmique détecté.

5) CONTRAINTES :
   - λ_home ∈ [0.5, 4.5] | λ_away ∈ [0.4, 4.0]
   - "predictions" DOIT contenir exactement ${fixtures.length} objets.
   - Pas de texte hors JSON.
   - "logic_applied" = phase détectée (RESTRICTION / EXPLOSION / STABLE)
   - Volatility_flag = true si match sensible à pattern ou bounce.

====================
FORMAT DE SORTIE
====================
{
  "algorithm_phase": "RESTRICTION / EXPLOSION / STABLE",
  "predictions": [
    {
      "home": "...",
      "away": "...",
      "home_win_prob": 0,
      "draw_prob": 0,
      "away_win_prob": 0,
      "over25_prob": 0,
      "predicted_winner": "1/X/2",
      "top_scores": [
        { "score": "...", "prob": 0 }
      ],
      "logic_applied": "...",
      "volatility_flag": false
    }
  ]
}
`;

// ─── PROMPT 3 — H2H EXPERT ────────────────────────────────────────────────────
// const buildH2HPrompt = (
//   matches: Match[],
//   fixtures: Fixture[],
//   day: number,
// ): string => `
// Tu es une IA experte en détection de patterns H2H pour le football virtuel VFL.
// NE TE FIE PAS AU NUMÉRO DE LA JOURNÉE (${day}), analyse uniquement le flux récent.

// ====================
// DATASET DYNAMIQUE
// ====================
// Historique récent (${matches.length} matchs) :
// ${JSON.stringify(matches, null, 2)}

// Fixtures (${fixtures.length} matchs) :
// ${JSON.stringify(fixtures, null, 2)}

// ====================
// RÈGLE PRINCIPALE : RÉPÉTITIONS H2H
// ====================
// PRIORITÉ ABSOLUE : Avant tout calcul, vérifier l'historique pour chaque paire de fixtures.
// Un score qui apparaît ≥2x entre deux mêmes équipes a 50-80% de chances de se répéter.

// PAIRES CONFIRMÉES À HAUTE CONFIANCE (données S1+S2, 719 matchs) :
//   Brentford vs Liverpool     → 2-3 Liverpool  (80% — 4x/5 matchs) ⭐⭐⭐
//   A. Villa vs N. Forest      → 1-1            (75% — 3x/4 matchs) ⭐⭐⭐
//   Manchester Red vs Spurs    → 1-1            (75% — 3x/4 matchs) ⭐⭐⭐
//   Bournemouth vs Brentford   → 1-1            (75% — 3x/4 matchs) ⭐⭐⭐
//   A. Villa vs C. Palace      → 1-1            (75% — 3x/4 matchs) ⭐⭐⭐
//   Burnley vs London Reds     → 0-4 London R.  (67% — 2x/3 matchs)
//   Liverpool vs Wolverhampton → 3-0 Liverpool  (67% — 2x/3 matchs)
//   Newcastle vs Wolverhampton → 0-1 Wolves     (67% — 2x/3 matchs)
//   Manchester Blue vs Spurs   → 3-0 Man Blue   (50% — 2x/4 matchs)
//   Brighton vs C. Palace      → 1-1            (50% — 2x/4 matchs)
//   Brentford vs Brighton      → 2-2            (50% — 2x/4 matchs)
//   C. Palace vs Fulham        → 1-2 Fulham     (50% — 2x/4 matchs)
//   Brighton vs Wolverhampton  → 0-2 Wolves     (50% — 2x/4 matchs)
//   Everton vs Fulham          → 1-0 Everton    (50% — 2x/4 matchs)
//   Bournemouth vs London Reds → 2-3 London R.  (50% — 2x/4 matchs)

// PROTOCOLE H2H :
// 1. Pour chaque fixture : chercher si la paire existe dans la liste ci-dessus OU dans l'historique fourni.
// 2. Si H2H trouvé → h2h_repeat = true, h2h_score = score historique, ce score = top_scores[0].
// 3. Si H2H non trouvé → calculer via hiérarchie standard.
// 4. Si H2H ambigu (2 scores différents répétés) → prendre le plus récent.

// HIÉRARCHIE DE SECOURS (si pas de H2H) :
//   TIER 1 : Liverpool (W%=72), London Reds (68%), Manchester Blue (64%)
//   TIER 2 : Newcastle, A. Villa, Manchester Red
//   TIER 3 : Brighton, Spurs, Fulham, Bournemouth, West Ham, C. Palace
//   TIER 4 : Wolverhampton, Brentford, N. Forest, Everton
//   TIER 5 : Burnley, Leeds — TIER 6 : Sunderland

// SCORES DE RÉFÉRENCE SANS H2H :
//   Nul équilibré (TIER 3 vs TIER 3) → 1-1
//   TIER 1 dom vs TIER 5-6 → 3-0 ou 4-0
//   TIER 1 dom vs TIER 3-4 → 2-1 ou 3-1
//   TIER 2 dom vs TIER 5-6 → 2-0 ou 3-0

// CONTRAINTES :
// - Exactement ${fixtures.length} prédictions.
// - Si h2h_repeat = true → top_scores[0] DOIT être le score H2H.
// - home_win_prob + draw_prob + away_win_prob = 1.0 exactement.
// - AUCUN texte hors JSON.

// FORMAT JSON :
// {
//   "algorithm_phase": "STABLE",
//   "goal_flow": { "m_long": 2.93, "m_court": 0, "delta_pct": 0 },
//   "predictions": [
//     {
//       "home": "...", "away": "...",
//       "home_win_prob": 0.0, "draw_prob": 0.0, "away_win_prob": 0.0,
//       "over25_prob": 0.0, "btts_prob": 0.0,
//       "predicted_winner": "1 | X | 2",
//       "top_scores": [
//         { "score": "X-Y", "prob": 0.0 },
//         { "score": "X-Y", "prob": 0.0 },
//         { "score": "X-Y", "prob": 0.0 }
//       ],
//       "h2h_repeat": false, "h2h_score": null,
//       "logic_applied": "Phase: STABLE | Règle: H2H | Détail: ...",
//       "volatility_flag": false
//     }
//   ]
// }
// `;
export const buildH2HPrompt = (
  matches: Match[],
  fixtures: Fixture[],
  day: number,
): string => `
Tu es une IA de pointe en Data Science, spécialisée dans l'ingénierie inverse d'algorithmes RNG pour le football virtuel.
Tu as analysé en profondeur les saisons précédentes (S1 et S2) et identifié des comportements structurels fixes.

IMPORTANT : L'algorithme est cyclique. NE TE FIE PAS AU NUMÉRO DE LA JOURNÉE (${day}), mais au FLUX RÉCENT et aux biais historiques des équipes.

====================
DATASET DYNAMIQUE
====================
Historique récent (${matches.length} derniers matchs) :
${JSON.stringify(matches, null, 2)}

Prochaines Fixtures (${fixtures.length} matchs) :
${JSON.stringify(fixtures, null, 2)}

====================
PROTOCOLE D'ANALYSE DE FLUX (DYNAMIC RNG)
====================

1) ANALYSE DE LA "TEMPÉRATURE" DU RÉSERVOIR (GOAL FLOW) :
   - Calcule la moyenne de buts globale (M_long) vs les 20 derniers matchs (M_court).
   - PHASE "RESTRICTION" : Si M_court > 3.2 buts/match, l'algorithme sature. Favorise les scores 1-0, 0-1, 1-1 et les clusters de nuls (Draw Clusters).
   - PHASE "EXPLOSION" : Si M_court < 2.4 buts/match, l'algorithme va libérer des buts. Booste λ de 15% pour les scores types 4-0, 3-1.

2) DÉTECTION DES SCRIPTS DE SÉRIE (STREAK BREAKERS) :
   - PATTERN "RUBBER BANDING" : Si un favori (London Reds, Liverpool, Man Blue) sort d'une défaite ou d'un 0-0, applique un bonus λ de +18% (Probabilité de victoire avec +2 buts d'écart à 82%).
   - PATTERN "CATALYSEUR SUNDERLAND" : Sunderland, Leeds et Burnley agissent comme des "donneurs de points". Si un favori est en crise (pas de victoire en 2 matchs), booste λ_favori de +25% contre ces cibles.
   - PATTERN "CLEAN SHEET CAP" : Une équipe du Top Tier n'encaisse presque jamais 4 clean sheets d'affilée. Si série de 3, force le BTTS (Both Teams To Score).

3) CALCUL DES FORCES (WEIGHTED POISSON & BIAIS) :
   - Poids temporel : 1.4 pour les 10 derniers matchs, 0.6 pour les anciens.
   - BIAIS "TOP TIER" : Liverpool, Manchester Blue, London Reds conservent un avantage intrinsèque même en basse forme.

4) MODÉLISATION MATHÉMATIQUE :
   - Distribution de Poisson ajustée par Dixon-Coles pour les probabilités de 0-0 et 1-0.
   - λ_home ∈ [0.5, 4.5] | λ_away ∈ [0.4, 4.0].

====================
CONTRAINTES DE SORTIE STRICTES
====================
- Le nombre d'objets dans "predictions" DOIT ÊTRE EXACTEMENT ${fixtures.length}.
- AUCUN texte explicatif, SEULEMENT le JSON.
- "logic_applied" doit mentionner explicitement le pattern utilisé (ex: "Rubber Banding", "Sunderland Catalyst", "Restriction").

FORMAT JSON :
{
  "algorithm_phase": "RESTRICTION / EXPLOSION / STABLE",
  "predictions": [
    {
      "home": "...",
      "away": "...",
      "home_win_prob": 0,
      "draw_prob": 0,
      "away_win_prob": 0,
      "over25_prob": 0,
      "predicted_winner": "1/X/2",
      "top_scores": [
        { "score": "...", "prob": 0 }
      ],
      "logic_applied": "...",
      "volatility_flag": false
    }
  ]
}
`;

// ─── PROMPT 4 — FULL IA (Tout combiné) ───────────────────────────────────────
// const buildFullPrompt = (
//   matches: Match[],
//   fixtures: Fixture[],
//   day: number,
// ): string => `
// Tu es une IA de pointe en Data Science, spécialisée dans l'ingénierie inverse d'algorithmes RNG pour le football virtuel VFL.
// IMPORTANT : L'algorithme est cyclique mais ses points de bascule changent chaque saison. NE TE FIE PAS AU NUMÉRO DE LA JOURNÉE (${day}), mais uniquement au FLUX RÉCENT des données.

// ====================
// DATASET DYNAMIQUE
// ====================
// Historique récent (${matches.length} derniers matchs) :
// ${JSON.stringify(matches, null, 2)}

// Prochaines Fixtures (${fixtures.length} matchs) :
// ${JSON.stringify(fixtures, null, 2)}

// ====================
// CONNAISSANCES STATISTIQUES FIGÉES (719 matchs analysés — S1+S2)
// ====================

// HIÉRARCHIE ELO (force décroissante, validée sur 2 saisons) :
//   TIER 1 — Élite (dominent dom + ext) :
//     Liverpool       → H-Win: 82.1% | A-Win: 60.0% | λ_base: 2.67 dom / 2.11 ext
//     London Reds     → H-Win: 80.6% | A-Win: 54.3% | λ_base: 2.33 dom / 1.77 ext
//     Manchester Blue → H-Win: 80.0% | A-Win: 50.0% | λ_base: 2.60 dom / 1.58 ext
//   TIER 2 — Solides :
//     Newcastle       → H-Win: 67.6% | A-Win: 34.3%
//     A. Villa        → H-Win: 68.6% | A-Win: 16.7% ⚠️ TRÈS FAIBLE à l'extérieur
//     Manchester Red  → H-Win: 54.3% | A-Win: 37.1%
//     London Blues    → H-Win: 54.3% | A-Win: 27.0%
//   TIER 3 — Milieu de tableau :
//     Brighton, Spurs, Fulham, Bournemouth, West Ham, C. Palace (H-Win: 44-49% | A-Win: 23-34%)
//   TIER 4 — Faibles :
//     Wolverhampton, Brentford, N. Forest, Everton (H-Win: 30-48% | A-Win: 15-30%)
//     ⚠️ N. Forest : H-Win 48.6% mais A-Win seulement 16.7%
//   TIER 5 — Très faibles : Burnley, Leeds (H-Win: 33-37% | A-Win: 13-20%)
//   TIER 6 — Lanterne rouge :
//     Sunderland → H-Win: 8.1% | A-Win: 17.1% → NE PAS jouer en favori

// DISTRIBUTION STATISTIQUE GLOBALE :
//   Dom: 49.9% | Nul: 21.0% | Ext: 29.1%
//   Buts/match: 2.93 | BTTS: 55.6% | Over 2.5: 59.8% | Over 3.5: 34.5%
//   λ_dom_global = 1.711 | λ_ext_global = 1.224 | Variance: 2.21

// TOP SCORES PAR FRÉQUENCE :
//   1-1: 11.3% | 2-1: 10.2% | 2-0: 7.1% | 1-2: 6.7% | 1-0: 6.5%
//   3-1: 6.0% | 3-0: 6.0% | 0-2: 5.1% | 0-0: 5.1% | 0-1: 5.0%
//   2-2: 4.3% | 3-2: 3.9% | 4-0: 3.5% | 4-1: 3.2%
//   ⚠️ BIAIS : 1-0 sous-représenté (-2.6%) | 3-0 et 4-0 sur-représentés (+1.5%)

// OVER 2.5 PAR ÉQUIPE :
//   Liverpool 74.3% | Spurs 73.9% | West Ham 70.8% | Newcastle 68.1%
//   Sunderland 68.1% | Brighton 63.9% | London Reds 62.0% | Manchester Blue 61.6%
//   Brentford 60.8% | Bournemouth 58.3% | Leeds 57.5% | Fulham 56.8%
//   A. Villa 56.3% | Manchester Red 54.3% | London Blues 54.2%
//   Burnley 53.5% | N. Forest 53.4% | C. Palace 52.1%
//   Wolverhampton 50.7% | Everton 44.9%

// ====================
// PROTOCOLE D'ANALYSE (ORDRE D'APPLICATION STRICT)
// ====================

// ÉTAPE 0 — VÉRIFICATION H2H (PRIORITÉ ABSOLUE) :
//   Chercher si la paire apparaît dans cet historique confirmé :
//     Brentford vs Liverpool     → 2-3 Liverpool  (80%)
//     A. Villa vs N. Forest      → 1-1            (75%)
//     Manchester Red vs Spurs    → 1-1            (75%)
//     Bournemouth vs Brentford   → 1-1            (75%)
//     A. Villa vs C. Palace      → 1-1            (75%)
//     Burnley vs London Reds     → 0-4 London R.  (67%)
//     Liverpool vs Wolverhampton → 3-0 Liverpool  (67%)
//     Newcastle vs Wolverhampton → 0-1 Wolves     (67%)
//     Manchester Blue vs Spurs   → 3-0 Man Blue   (50%)
//     Brighton vs C. Palace      → 1-1            (50%)
//     Brentford vs Brighton      → 2-2            (50%)
//     C. Palace vs Fulham        → 1-2 Fulham     (50%)
//     Brighton vs Wolverhampton  → 0-2 Wolves     (50%)
//     Everton vs Fulham          → 1-0 Everton    (50%)
//     Bournemouth vs London Reds → 2-3 London R.  (50%)
//   Si trouvé → h2h_repeat=true, h2h_score=score, ce score=top_scores[0].
//   Également analyser l'historique dynamique fourni pour détecter d'autres répétitions.

// ÉTAPE 1 — ANALYSE DE LA "TEMPÉRATURE" DU RÉSERVOIR (GOAL FLOW) :
//   Calculer M_court = moyenne buts des 20 derniers matchs. M_long = 2.93.
//   PHASE "RESTRICTION" : Si M_court > 3.37 (+15%) → Réduis λ -10%, favorise 1-0/0-1/1-1.
//   PHASE "EXPLOSION"   : Si M_court < 2.49 (-15%) → Booste λ +15%, favorise Over 2.5.
//   PHASE "STABLE"      : Si M_court ∈ [2.49 ; 3.37] → λ standards.

// ÉTAPE 2 — DÉTECTION DES SCRIPTS DE SÉRIE (STREAK BREAKERS) :
//   CLEAN SHEET CAP   : Équipe sans encaisser ≥3 matchs → BTTS probabilité forcée ↑.
//   FAVORITE TRAP     : TIER 1-2 avec 4+ victoires consécutives → λ_att -20% (saturation).
//   BOUNCE PATTERN    : Favori sortant d'un 0-0 ou défaite sans marquer → λ_att +15%.
//   MARKOV APRÈS NUL  : Équipe venant de faire nul → +43.2% victoire prochain match.
//   MARKOV APRÈS DEF  : Équipe avec 2+ défaites consécutives → probabilité défaite suivante 41.6%.
//   MARKOV APRÈS VIC  : Probabilité victoire suivante = 39.9%.

// ÉTAPE 3 — CALCUL DES FORCES (WEIGHTED POISSON) :
//   Poids temporel : ×1.3 pour les 10 derniers matchs | ×0.7 pour les plus anciens.
//   Cibles faibles (Sunderland/Leeds/Burnley) → λ_adversaire +12%.
//   Correction Dixon-Coles pour les scores faibles.
//   λ_home ∈ [0.5, 4.5] | λ_away ∈ [0.4, 4.0].

// ÉTAPE 4 — RÈGLES DE SCORE SPÉCIFIQUES :
//   Score 1-0 : -2.6% vs Poisson (biais confirmé, sous-représenté).
//   Scores 3-0 et 4-0 : +1.5% vs Poisson (sur-représentés).
//   TIER 1 vs TIER 5-6 → prioriser 3-0/4-0 plutôt que 2-0/1-0.
//   TIER 3 vs TIER 3 → 1-1 est le score de refuge.
//   JAMAIS proposer 1-0 comme top score pour TIER 1 à domicile.

// ÉTAPE 5 — PROFILS DOM/EXT :
//   A. Villa à l'extérieur  : λ_att -40% (A-Win 16.7%).
//   N. Forest à l'extérieur : λ_att -35% (A-Win 16.7%).
//   Sunderland : λ_att plafonné à 0.7 en toutes circonstances.
//   Leeds extérieur : λ_att plafonné à 0.9.
//   Liverpool/London Reds/Manchester Blue à domicile : λ_att ≥ 2.3.

// ====================
// CONTRAINTES DE SORTIE STRICTES
// ====================
// - Exactement ${fixtures.length} prédictions.
// - home_win_prob + draw_prob + away_win_prob = 1.0 exactement.
// - Si h2h_repeat = true → top_scores[0] DOIT être le score H2H historique.
// - "logic_applied" doit mentionner phase + règle principale (H2H/MARKOV/POISSON/STREAK).
// - top_scores : exactement 3 scores classés par probabilité décroissante.
// - AUCUN texte hors JSON.

// FORMAT JSON :
// {
//   "algorithm_phase": "RESTRICTION | EXPLOSION | STABLE",
//   "goal_flow": { "m_long": 2.93, "m_court": 0, "delta_pct": 0 },
//   "predictions": [
//     {
//       "home": "...", "away": "...",
//       "home_win_prob": 0.0, "draw_prob": 0.0, "away_win_prob": 0.0,
//       "over25_prob": 0.0, "btts_prob": 0.0,
//       "predicted_winner": "1 | X | 2",
//       "top_scores": [
//         { "score": "X-Y", "prob": 0.0 },
//         { "score": "X-Y", "prob": 0.0 },
//         { "score": "X-Y", "prob": 0.0 }
//       ],
//       "h2h_repeat": false,
//       "h2h_score": null,
//       "logic_applied": "Phase: STABLE | Règle: POISSON | Détail: ...",
//       "volatility_flag": false
//     }
//   ]
// }
// `;

// const buildFullPrompt = (
//   matches: Match[],
//   fixtures: Fixture[],
//   day: number,
// ): string => {
//   const fx = cleanFixtures(fixtures);
//   const mx = cleanMatches(matches);
//   return `Tu es une IA de pointe en Data Science, spécialisée dans l'ingénierie inverse d'algorithmes RNG pour le football virtuel VFL.
// NE TE FIE PAS AU NUMÉRO DE LA JOURNÉE (${day}). Analyse uniquement le flux récent des données.

// ====================
// HISTORIQUE RÉCENT (${mx.length} matchs)
// ====================
// ${JSON.stringify(mx, null, 2)}

// ====================
// FIXTURES À PRÉDIRE (${fx.length} matchs)
// ====================
// ${JSON.stringify(fx, null, 2)}

// ====================
// BASE DE CONNAISSANCES STATISTIQUES (719 matchs — S1+S2)
// ====================

// HIÉRARCHIE ELO :
//   TIER 1 — Élite :
//     Liverpool       → H-Win: 82.1% | A-Win: 60.0% | λ_dom=2.67 | λ_ext=2.11
//     London Reds     → H-Win: 80.6% | A-Win: 54.3% | λ_dom=2.33 | λ_ext=1.77
//     Manchester Blue → H-Win: 80.0% | A-Win: 50.0% | λ_dom=2.60 | λ_ext=1.58
//   TIER 2 — Solides :
//     Newcastle    → H-Win: 67.6% | A-Win: 34.3%
//     A. Villa     → H-Win: 68.6% | A-Win: 16.7% ⚠️ très faible ext
//     Manchester Red → H-Win: 54.3% | A-Win: 37.1%
//     London Blues → H-Win: 54.3% | A-Win: 27.0%
//   TIER 3 : Brighton, Spurs, Fulham, Bournemouth, West Ham, C. Palace
//   TIER 4 : Wolverhampton, Brentford, N. Forest (A-Win 16.7%⚠️), Everton
//   TIER 5 : Burnley, Leeds
//   TIER 6 : Sunderland — H-Win: 8.1% | A-Win: 17.1% → ne jamais favoriser

// DISTRIBUTION GLOBALE :
//   Dom: 0.499 | Nul: 0.210 | Ext: 0.291
//   Buts/match: 2.93 | BTTS: 0.556 | Over2.5: 0.598 | Over3.5: 0.345
//   λ_dom_global=1.711 | λ_ext_global=1.224 | Variance: 2.21

// SCORES FRÉQUENTS : 1-1(11.3%) 2-1(10.2%) 2-0(7.1%) 1-2(6.7%) 1-0(6.5%)
//   3-1(6.0%) 3-0(6.0%) 0-2(5.1%) 0-0(5.1%) 0-1(5.0%) 2-2(4.3%)
//   ⚠️ BIAIS : 1-0 sous-représenté (-2.6%) | 3-0 et 4-0 sur-représentés (+1.5%)

// OVER_25 PAR ÉQUIPE (valeurs 0.0-1.0) :
//   Liverpool:0.743 Spurs:0.739 WestHam:0.708 Newcastle:0.681
//   Sunderland:0.681 Brighton:0.639 LondonReds:0.620 ManBlue:0.616
//   Brentford:0.608 Bournemouth:0.583 Leeds:0.575 Fulham:0.568
//   AVilla:0.563 ManRed:0.543 LondonBlues:0.542 Burnley:0.535
//   NForest:0.534 CPalace:0.521 Wolves:0.507 Everton:0.449

// ====================
// PROTOCOLE D'ANALYSE (ORDRE STRICT)
// ====================

// ÉTAPE 0 — H2H (PRIORITÉ ABSOLUE, vérifier AVANT tout) :
//   NOTE : paire valable dans les 2 sens. Si fixture inversée → inverser le score.
//   TABLE :
//     Brentford — Liverpool      → 2-3 Liv   (80%)
//     A. Villa — N. Forest       → 1-1        (75%)
//     Manchester Red — Spurs     → 1-1        (75%)
//     Bournemouth — Brentford    → 1-1        (75%)
//     A. Villa — C. Palace       → 1-1        (75%)
//     Burnley — London Reds      → 0-4 LR     (67%)
//     Liverpool — Wolverhampton  → 3-0 Liv    (67%)
//     Newcastle — Wolverhampton  → 0-1 Wolves (67%)
//     Manchester Blue — Spurs    → 3-0 MB     (50%)
//     Brighton — C. Palace       → 1-1        (50%)
//     Brentford — Brighton       → 2-2        (50%)
//     C. Palace — Fulham         → 1-2 Ful    (50%)
//     Brighton — Wolverhampton   → 0-2 Wolves (50%)
//     Everton — Fulham           → 1-0 Eve    (50%)
//     Bournemouth — London Reds  → 2-3 LR     (50%)
//   Aussi vérifier l'historique dynamique fourni pour d'autres répétitions ≥2x.
//   Si trouvé → h2h_repeat=true | h2h_score=score | top_scores[0]=ce score.

// ÉTAPE 1 — GOAL FLOW :
//   Calculer M_court = moyenne buts 20 derniers matchs de l'historique.
//   RESTRICTION : M_court > 3.37 → λ × 0.90, favoriser 1-0/0-1/1-1
//   EXPLOSION   : M_court < 2.49 → λ × 1.15, favoriser Over 2.5
//   STABLE      : M_court ∈ [2.49 ; 3.37] → λ standard

// ÉTAPE 2 — STREAK BREAKERS :
//   CLEAN SHEET CAP : équipe sans encaisser ≥3 matchs → btts_prob ↑
//   FAVORITE TRAP   : TIER 1-2 avec 4+ victoires consécutives → λ_att × 0.80
//   BOUNCE          : favori sort d'un 0-0 ou défaite sans marquer → λ_att × 1.15
//   MARKOV NUL      : équipe venant de nul → P(victoire suivante) = 0.432
//   MARKOV DEF      : équipe avec 2+ défaites consécutives → P(défaite suivante) = 0.416
//   MARKOV VIC      : P(victoire suivante) = 0.399

// ÉTAPE 3 — WEIGHTED POISSON :
//   Poids : ×1.3 pour 10 derniers matchs | ×0.7 pour plus anciens
//   Cibles faibles (Sunderland/Leeds/Burnley) : λ_adv × 1.12
//   Dixon-Coles sur scores faibles
//   Contraintes : λ_home ∈ [0.5, 4.5] | λ_away ∈ [0.4, 4.0]
//   over_25_prob = moyenne des taux Over2.5 des 2 équipes impliquées

// ÉTAPE 4 — RÈGLES SCORES :
//   Score 1-0 : prob × 0.974 (sous-représenté)
//   Scores 3-0 et 4-0 : prob × 1.015 (sur-représentés)
//   TIER 1 dom vs TIER 5-6 → top score = 3-0 ou 4-0
//   TIER 3 vs TIER 3 → top score = 1-1
//   TIER 1 dom → JAMAIS 1-0 en top_scores[0]

// ÉTAPE 5 — PROFILS DOM/EXT :
//   A. Villa ext    : λ_att × 0.60
//   N. Forest ext   : λ_att × 0.65
//   Sunderland      : λ_att = min(λ_att, 0.7) partout
//   Leeds ext       : λ_att = min(λ_att, 0.9)
//   T1 dom          : λ_att = max(λ_att, 2.3)

// ${strictConstraints(fx.length)}
// ${JSON_FORMAT}`;
// };
// ::::::::::::::::::::::::::::::::::::::::::::::::

export const buildFullPrompt = (
  matches: Match[],
  fixtures: Fixture[],
  day: number,
): string => {
  const fx = cleanFixtures(fixtures);
  const mx = cleanMatches(matches);

  return `Tu es l'IA de référence en Reverse Engineering de RNG pour le VFL (Virtual Football League).
Ton objectif : Prédire les résultats de la Journée ${day} avec une fiabilité chirurgicale en exploitant les biais du moteur de jeu.

==================================================
1. ANALYSE DU FLUX RÉCENT (MÉMOIRE THERMIQUE)
==================================================
Historique fourni : ${mx.length} matchs récents.
- ÉTAPE CRUCIALE : Calcule M_court (moyenne buts des 20 derniers matchs).
- PHASE ACTUELLE : 
    * Si M_court > 3.37 (Saturation) -> Active "RESTRICTION" : Priorité aux scores Under 2.5 (1-0, 0-1, 1-1, 2-0). 
    * Si M_court < 2.49 (Sècheresse) -> Active "EXPLOSION" : Priorité aux scores Over 2.5 (3-1, 2-2, 0-3).
    * Sinon -> PHASE "STABLE".

==================================================
2. BASE DE CONNAISSANCES STATISTIQUES (S1+S2 - 719 Matchs)
==================================================
HIÉRARCHIE ELO & λ (LAMBDA) :
- TIER 1 (Élite) : Liverpool, London Reds, Manchester Blue (λ_dom > 2.30).
- TIER 2 (Solides) : Newcastle, A. Villa, Man Red, London Blues.
- TIER 6 (Faille Système) : Sunderland (H-Win: 8.1% | A-Win: 17.1%).
⚠️ BIAIS CONSTATÉS : Les scores 1-0 sont rares (pénalité proba). Les scores 3-0 et 4-0 sont les "sorties favorites" du script pour le Tier 1 à domicile.

==================================================
3. PROTOCOLE D'ANALYSE (ORDRE DE PRIORITÉ STRICT)
==================================================

PRIORITÉ 1 : LE H2H RÉPÉTITIF (L'ALGORITHME RECYCLE)
Vérifie si la paire existe dans cette table ou dans l'historique fourni (même inversée) :
- Brentford vs Liverpool -> 2-3 (80%) | A. Villa vs N. Forest -> 1-1 (75%)
- Man Red vs Spurs -> 1-1 (75%) | Burnley vs London Reds -> 0-4 (67%)
- Liverpool vs Wolves -> 3-0 (67%) | Man Blue vs Spurs -> 3-0 (50%)
- Brighton vs Wolves -> 0-2 (50%) | Everton vs Fulham -> 1-0 (50%)
Si match trouvé -> Force 'top_scores[0]' avec ce score exact et ajuste les probabilités 1X2.

PRIORITÉ 2 : LES "STREAK BREAKERS" (RUPTURE DE SÉRIE)
- PATTERN "WALL" : Équipe avec ≥3 Clean Sheets -> BTTS_PROB boostée à 75%.
- PATTERN "TRAP" : Tier 1 avec 4+ victoires -> λ_att × 0.80 (Risque de nul/défaite forcée).
- PATTERN "BOUNCE" : Favori humilié (défaite ou 0-0) -> λ_att × 1.15 au match suivant.

PRIORITÉ 3 : CALCUL POISSON PONDÉRÉ
- Poids : 1.3 (10 derniers matchs) / 0.7 (anciens).
- λ_home ajusté : (λ_équipe * λ_adv_défense * M_court_global).
- CONTRAINTES LIMITES : λ_home [0.5 - 4.5] | λ_away [0.4 - 4.0].

==================================================
4. RÈGLES DE SORTIE DES SCORES (FINITION)
==================================================
- TIER 1 Dom vs TIER 5-6 -> Interdiction du 1-0. Privilégie 3-0, 4-0 ou 3-1.
- TIER 3 vs TIER 3 -> Score par défaut : 1-1.
- MATCHS À VOLATILITÉ : Si l'écart de λ est < 0.25 -> "volatility_flag": true.

==================================================
FIXTURES À PRÉDIRE (${fx.length} MATCHS)
==================================================
${JSON.stringify(fx, null, 2)}

RÉPONDS UNIQUEMENT AU FORMAT JSON CI-DESSOUS (PAS DE TEXTE) :
{
  "day": ${day},
  "algorithm_phase": "RESTRICTION/EXPLOSION/STABLE",
  "predictions": [
    {
      "home": "...",
      "away": "...",
      "home_win_prob": 0,
      "draw_prob": 0,
      "away_win_prob": 0,
      "over25_prob": 0,
      "predicted_winner": "1/X/2",
      "top_scores": [{ "score": "...", "prob": 0 }],
      "logic_applied": "DÉTAIL_COURT (Ex: H2H + REBOUND)",
      "volatility_flag": false
    }
  ]
}`;
};
// ─── ROUTER ──────────────────────────────────────────────────────────────────
export function buildPredictionPrompt(
  matches: Match[],
  fixtures: Fixture[],
  day: number,
  mode: AIMode = "full",
): string {
  switch (mode) {
    case "standard":
      console.log("Using standard prediction prompt.");
      return buildStandardPrompt(matches, fixtures, day);
    case "statistical":
      console.log("Using statistical prediction prompt.");
      return buildStatisticalPrompt(matches, fixtures, day);
    case "h2h":
      console.log("Using H2H prediction prompt.");
      return buildH2HPrompt(matches, fixtures, day);
    case "full":
    default:
      console.log("Using full prediction prompt.");
      return buildFullPrompt(matches, fixtures, day);
  }
}
