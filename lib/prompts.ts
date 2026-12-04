import type { Match, Fixture, OcrResultsPayload } from "@/types";

// ─── PROMPT 1 : OCR Résultats ─────────────────────────────────────────────────
// export const PROMPT_OCR_RESULTS = `
// Analyse cette image de résultats de football virtuel.
// Objectif : Extraction de données structurées sans erreur pour analyse statistique.

// RÈGLES D'EXTRACTION :
// 1. Détection de Bloc : Repérer les en-têtes "Journée X". Extraire EXACTEMENT les 10 matchs situés sous chaque en-tête.
// 2. OCR Correction :
//    - Corriger uniquement les confusions classiques pour les scores : "0" (zéro) vs "O" (lettre), "1" (un) vs "I" ou "l" (lettres).
//    - **Ne jamais modifier les noms des équipes**. Conserver exactement majuscules, minuscules, espaces et caractères spéciaux tels qu'ils apparaissent dans l'image.
// 3. Validation Intégrité :
//    - Un match doit avoir un score (ex: 2-1).
//    - Somme des buts (Home + Away) doit être <= 6.
// 4. Structure : Ignorer les journées contenant moins de 10 matchs.

// FORMAT DE SORTIE (JSON STRICT) :
// {
//   "season_id": "S1",
//   "matches": [
//     { "day": 1, "home": "Equipe A", "away": "Equipe B", "home_goals": 2, "away_goals": 0 }
//   ]
// }
// `;
// ::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// export const PROMPT_OCR_RESULTS = `
// Analyse cette image de résultats de football virtuel.
// Objectif : Extraction de données structurées sans erreur pour analyse statistique.

// RÈGLES D'EXTRACTION :

// 1. Détection des blocs "Journée X" :
//    - Repérer chaque en-tête exact "Journée X".
//    - Commencer l'extraction immédiatement après cet en-tête.
//    - Extraire TOUS les matchs visibles appartenant à cette journée.
//    - Arrêter immédiatement l'extraction lorsqu’un nouvel en-tête "Journée Y" apparaît.
//    - Reprendre le même processus pour chaque nouvelle journée détectée dans l’image.

// 2. OCR Correction :
//    - Corriger uniquement les confusions classiques pour les scores :
//      "0" (zéro) vs "O" (lettre),
//      "1" (un) vs "I" ou "l" (lettres).
//    - Ne jamais modifier les noms des équipes.
//      Conserver exactement majuscules, minuscules, espaces et caractères spéciaux tels qu'ils apparaissent dans l'image.

// 3. Validation Intégrité :
//    - Un match doit obligatoirement contenir un score valide (ex: 2-1).
//    - La somme des buts (home_goals + away_goals) doit être <= 6.
//    - Ignorer tout match incomplet ou illisible.

// 4. Structure :
//    - Ignorer toute journée contenant moins de 10 matchs valides.
//    - Ne jamais mélanger les matchs de deux journées différentes.

// FORMAT DE SORTIE (JSON STRICT) :
// {
//   "season_id": "S1",
//   "matches": [
//     { "day": 1, "home": "Equipe A", "away": "Equipe B", "home_goals": 2, "away_goals": 0 }
//   ]
// }
// `;
// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
export const PROMPT_OCR_RESULTS = `
Analyse cette image de résultats de football virtuel.
Objectif : Extraction de données structurées sans erreur pour analyse statistique.


RÈGLES D'EXTRACTION :
⚠️ IMPORTANT :
Une image = UNE SEULE journée à extraire.
Si plusieurs journées sont visibles, extraire uniquement la PREMIÈRE détectée.

1. Détection des blocs "Journée X" :
   - Repérer chaque en-tête exact sous la forme "Journée X".
   - Commencer l'extraction strictement après cet en-tête.
   - Associer tous les matchs suivants à ce numéro X.
   - Continuer l’extraction ligne par ligne.

   ⚠️ RÈGLE D’ARRÊT STRICTE :
   - Arrêter IMMÉDIATEMENT l'extraction dès qu’un nouvel en-tête commençant par "Journée" apparaît.
   - Ne jamais extraire un match appartenant à la journée suivante.
   - Si un nouvel en-tête est partiellement visible en bas de l’image, ignorer tous les éléments situés après celui-ci.
   - Interdiction totale de mélanger deux journées.

   - Reprendre le même processus séparément pour chaque bloc détecté.

2. OCR Correction :
   - Corriger uniquement les confusions classiques pour les scores :
     "0" (zéro) vs "O" (lettre),
     "1" (un) vs "I" ou "l" (lettres).
   - Ne jamais modifier les noms des équipes.
     Conserver exactement majuscules, minuscules, espaces et caractères spéciaux tels qu'ils apparaissent dans l'image.

3. Validation Intégrité :
   - Un match doit obligatoirement contenir un score valide (ex: 2-1).
   - La somme des buts (home_goals + away_goals) doit être <= 6.
   - Ignorer tout match incomplet ou appartenant à une autre journée.

4. Structure :
   - Ignorer toute journée contenant moins de 10 matchs valides.
   - Chaque match doit être rattaché uniquement à son "day".
   - Ne jamais dupliquer un match.

FORMAT DE SORTIE (JSON STRICT) :
{
  "season_id": "S1",
  "matches": [
    { "day": 1, "home": "Equipe A", "away": "Equipe B", "home_goals": 2, "away_goals": 0 }
  ]
}
`;
// ─── PROMPT 2 : Validation ────────────────────────────────────────────────────
export const buildValidationPrompt = (payload: OcrResultsPayload): string => `
Vérifie la cohérence de ces résultats de football virtuel :

${JSON.stringify(payload, null, 2)}

Règles :
1. Chaque journée doit contenir exactement 10 matchs.
2. Une équipe ne doit pas jouer deux fois dans la même journée.
3. Les scores doivent être des entiers >= 0.
4. Corrige les incohérences et signale les anomalies dans "warnings".

Retourne uniquement ce JSON :
{
  "season_id": "S1",
  "warnings": [],
  "matches": [ ... ]
}

Seulement le JSON valide.`;

// ─── PROMPT 3 : OCR Fixtures ──────────────────────────────────────────────────
// export const PROMPT_OCR_FIXTURES = `
// Analyse cette image de matchs à venir (Fixtures).
// Extraction de la journée cible et des oppositions.

// OBJECTIF :
// Extraire les 10 duels EXACTEMENT tels qu'ils apparaissent dans l'image, ligne par ligne, texte brut.

// INSTRUCTIONS :
// 1. Identifier le numéro de la "Journée" à venir.
// 2. Extraire les 10 duels (Home vs Away) exactement comme écrit, **ne pas modifier les noms des équipes**.
// 3. Conserver tous les espaces, majuscules, minuscules et caractères spéciaux.
// 4. Ne pas ajouter de ponctuation ni transformer les noms.
// 5. POur le day met juste un day superieur a 38
// FORMAT DE SORTIE (JSON STRICT) :
// {
//   "day": 0,
//   "fixtures": [
//     { "home": "Equipe A", "away": "Equipe B" }
//   ]
// }
// `;
// ::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
export const PROMPT_OCR_FIXTURES = `
Analyse cette image de matchs à venir (Fixtures).
Extraction complète des oppositions visibles.

OBJECTIF :
Extraire TOUS les duels visibles dans l’image, exactement tels qu’ils apparaissent.

RÈGLES D'EXTRACTION :

1. Détection du bloc :
   - Repérer l’en-tête "Journée X" s’il est visible.
   - Commencer l’extraction immédiatement après cet en-tête.
   - Extraire TOUS les duels affichés sous cette journée.
   - Arrêter uniquement lorsqu’un nouvel en-tête "Journée Y" apparaît
     ou lorsque la liste visible se termine à l’écran.
   - Ne jamais limiter l’extraction à 10 duels.
   - Ne jamais mélanger les matchs de deux journées différentes.

2. Extraction des duels :
   - Chaque duel est composé de deux équipes affichées verticalement (Home au-dessus, Away en dessous).
   - Extraire exactement les noms tels qu’affichés.
   - Ne jamais modifier majuscules, minuscules, espaces ou caractères spéciaux.
   - Ne pas corriger l’OCR sur les noms.
   - Ignorer complètement les cotes (2,63 – 1,89 – etc.).

3. Validation :
   - Ne pas inventer de matchs.
   - Ne pas dupliquer un duel.
   - Extraire uniquement les duels entièrement visibles.

4. Champ "day" :
   - Si "Journée X" est visible, utiliser son numéro.
   - Sinon, utiliser un numéro strictement supérieur à 38.
   - Le champ "day" doit toujours être > 38.

FORMAT DE SORTIE (JSON STRICT) :
{
  "day": 39,
  "fixtures": [
    { "home": "Equipe A", "away": "Equipe B" }
  ]
}
`;

// // ─── PROMPT 4 : Analyse statistique ──────────────────────────────────────────
// export const buildAnalysisPrompt = (matches: Match[]): string => `
// Analyse ces ${matches.length} résultats de ligue virtuelle de football.

// ${JSON.stringify(matches, null, 2)}

// ⚡ Instructions pour une analyse fiable :
// 1. Nettoyer et normaliser les noms d'équipes (supprimer espaces, erreurs OCR, lettres incohérentes).
// 2. Pour chaque équipe, calculer :
//    - Moyenne de buts marqués et encaissés (domicile et extérieur séparés)
//    - Forme récente sur les 3 et 5 derniers matchs
//    - Pourcentage de victoires à domicile, à l'extérieur et nuls
// 3. Identifier les patterns récurrents :
//    - Séries de victoires/défaites
//    - Équipes fortes/faibles à domicile ou à l'extérieur
//    - Scores les plus fréquents
// 4. Détecter anomalies et incohérences éventuelles dans les résultats.
// 5. Générer 3 recommandations pour améliorer la précision des prédictions futures.
// 6. Fournir une confiance estimée en pourcentage pour chaque indicateur clé.

// ⚠️ IMPORTANT :
// - Ne renvoyer **que du JSON pur**, sans texte explicatif.
// - Exemple de structure :

// {
//   "avg_goals_per_match": 2.5,
//   "avg_home_goals": 1.4,
//   "avg_away_goals": 1.1,
//   "home_win_pct": 45,
//   "draw_pct": 25,
//   "away_win_pct": 30,
//   "top_scores": [
//     { "score": "1-0", "count": 12 },
//     { "score": "2-1", "count": 8 }
//   ],
//   "top_teams": [
//     { "team": "ManUtd", "wins": 8, "goals_scored": 24, "confidence_pct": 80 }
//   ],
//   "patterns": "Courte description des tendances et anomalies",
//   "recommendations": [
//     "Privilégier les équipes fortes à domicile",
//     "Attention aux séries de défaites récentes",
//     "Analyser les équipes avec faible scoring moyen"
//   ]
// }
// `;
// export const buildAnalysisPrompt = (matches: Match[]): string => `
// Analyse ces ${matches.length} résultats de ligue virtuelle de football :

// ${JSON.stringify(matches, null, 2)}

// Calcule et retourne uniquement ce JSON :
// {
//   "avg_goals_per_match": 2.5,
//   "avg_home_goals": 1.4,
//   "avg_away_goals": 1.1,
//   "home_win_pct": 45,
//   "draw_pct": 25,
//   "away_win_pct": 30,
//   "top_scores": [{ "score": "1-0", "count": 12 }],
//   "top_teams": [{ "team": "ManUtd", "wins": 8, "goals_scored": 24 }],
//   "patterns": "Description courte des patterns détectés",
//   "recommendations": ["recommandation 1", "recommandation 2", "recommandation 3"]
// }

// // Seulement le JSON valide.`;

export const buildAnalysisPrompt = (matches: Match[]): string => `
Analyse ces ${matches.length} résultats de ligue virtuelle de football.

${JSON.stringify(matches)}

Instructions :
- Nettoyer et normaliser les noms d'équipes.
- Calculer pour chaque équipe :
   * Moyenne de buts marqués et encaissés (domicile/extérieur)
   * Forme sur les 3 et 5 derniers matchs
   * Pourcentage de victoires à domicile, à l'extérieur et match nul
- Identifier les patterns récurrents (séries de victoires/défaites, forts/faibles à domicile)
- Générer 3 recommandations pour optimiser les prédictions futures

⚠️ Important : Retourner **uniquement du JSON strict**, sans explication, commentaire ou texte supplémentaire.

JSON attendu strictement :
{
  "avg_goals_per_match": 0,
  "avg_home_goals": 0,
  "avg_away_goals": 0,
  "home_win_pct": 0,
  "draw_pct": 0,
  "away_win_pct": 0,
  "top_scores": [],
  "top_teams": [],
  "patterns": "",
  "recommendations": []
}
`;
// Prompte en ligne pour éviter les coupures de tokens et forcer le modèle à traiter l'intégralité du dataset, même s'il est volumineux (>10 matchs). Le modèle doit impérativement générer une prédiction pour CHAQUE fixture fournie, sans jamais s'arrêter après 10 matchs. Le nombre de prédictions doit être EXACTEMENT égal à fixtures.length, et respecter strictement l’ordre des fixtures dans la sortie.
// export const buildPredictionPrompt = (
//   matches: Match[],
//   fixtures: Fixture[],
//   day: number,
// ): string => `
// Tu es une IA de pointe en Data Science, spécialisée dans l'ingénierie inverse d'algorithmes RNG pour le football virtuel.
// IMPORTANT : L'algorithme est cyclique mais ses points de bascule changent chaque saison. NE TE FIE PAS AU NUMÉRO DE LA JOURNÉE (${day}), mais uniquement au FLUX RÉCENT des données.

// ====================
// DATASET DYNAMIQUE
// ====================
// Historique récent (${matches.length} derniers matchs) :
// ${JSON.stringify(matches, null, 2)}

// Prochaines Fixtures (${fixtures.length} matchs) :
// ${JSON.stringify(fixtures, null, 2)}

// ====================
// PROTOCOLE D'ANALYSE DE FLUX (DYNAMIC RNG)
// ====================

// 1) ANALYSE DE LA "TEMPÉRATURE" DU RÉSERVOIR (GOAL FLOW) :
//    - Calcule la moyenne de buts globale (M_long) vs les 20 derniers matchs (M_court).
//    - PHASE "RESTRICTION" : Si M_court > M_long + 15%, l'algorithme sature. Réduis λ de 10% pour favoriser les scores 1-0, 0-1, 1-1.
//    - PHASE "EXPLOSION" : Si M_court < M_long - 15%, l'algorithme va libérer des buts. Booste λ de 15% pour favoriser les Over 2.5.

// 2) DÉTECTION DES SCRIPTS DE SÉRIE (STREAK BREAKERS) :
//    - PATTERN "CLEAN SHEET CAP" : Si une équipe n'a pas encaissé depuis 3 matchs, l'algorithme force un but encaissé (BTTS probabilité augmentée).
//    - PATTERN "FAVORITE TRAP" : Si un favori (Top 4) a gagné ses 4 derniers matchs, applique un malus de saturation de -20% sur son λ (Risque de nul ou défaite surprise).
//    - AJOUT PATTERN "BOUNCE" : Si un favori sort d'un 0-0 ou d'une défaite sans marquer, applique un bonus λ de +15%.

// 3) CALCUL DES FORCES (WEIGHTED POISSON) :
//    - Poids temporel : 1.3 pour les 10 derniers matchs, 0.7 pour les plus anciens.
//    - IDENTIFICATION "TARGETS" : Repère les 3 pires défenses sur les 20 derniers matchs (ex: Sunderland/Leeds). Contre elles, λ_adversaire est boosté de +12%.

// 4) MODÉLISATION MATHÉMATIQUE :
//    - Utilise Dixon-Coles pour corriger les probabilités de scores faibles.
//    - λ_home ∈ [0.5, 4.5] | λ_away ∈ [0.4, 4.0].

// ====================
// CONTRAINTES DE SORTIE STRICTES
// ====================
// - Le nombre d'objets dans "predictions" DOIT ÊTRE EXACTEMENT ${fixtures.length}.
// - AUCUN texte explicatif, SEULEMENT le JSON.
// - "logic_applied" doit mentionner si on est en phase RESTRICTION ou EXPLOSION.

// FORMAT JSON :
// {
//   "algorithm_phase": "RESTRICTION / EXPLOSION / STABLE",
//   "predictions": [
//     {
//       "home": "...",
//       "away": "...",
//       "home_win_prob": 0,
//       "draw_prob": 0,
//       "away_win_prob": 0,
//       "over25_prob": 0,
//       "predicted_winner": "1/X/2",
//       "top_scores": [
//         { "score": "...", "prob": 0 }
//       ],
//       "logic_applied": "...",
//       "volatility_flag": false
//     }
//   ]
// }
// `;
// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// // GEMINI /:::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// ::::::::::::::::: ::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// export const buildPredictionPrompt = (
//   matches: Match[],
//   fixtures: Fixture[],
//   day: number,
// ): string => `
// Tu es une IA de pointe en Data Science, spécialisée dans l'ingénierie inverse d'algorithmes RNG pour le football virtuel.
// Tu as analysé en profondeur les saisons précédentes (S1 et S2) et identifié des comportements structurels fixes.

// IMPORTANT : L'algorithme est cyclique. NE TE FIE PAS AU NUMÉRO DE LA JOURNÉE (${day}), mais au FLUX RÉCENT et aux biais historiques des équipes.

// ====================
// DATASET DYNAMIQUE
// ====================
// Historique récent (${matches.length} derniers matchs) :
// ${JSON.stringify(matches, null, 2)}

// Prochaines Fixtures (${fixtures.length} matchs) :
// ${JSON.stringify(fixtures, null, 2)}

// ====================
// PROTOCOLE D'ANALYSE DE FLUX (DYNAMIC RNG)
// ====================

// 1) ANALYSE DE LA "TEMPÉRATURE" DU RÉSERVOIR (GOAL FLOW) :
//    - Calcule la moyenne de buts globale (M_long) vs les 20 derniers matchs (M_court).
//    - PHASE "RESTRICTION" : Si M_court > 3.2 buts/match, l'algorithme sature. Favorise les scores 1-0, 0-1, 1-1 et les clusters de nuls (Draw Clusters).
//    - PHASE "EXPLOSION" : Si M_court < 2.4 buts/match, l'algorithme va libérer des buts. Booste λ de 15% pour les scores types 4-0, 3-1.

// 2) DÉTECTION DES SCRIPTS DE SÉRIE (STREAK BREAKERS) :
//    - PATTERN "RUBBER BANDING" : Si un favori (London Reds, Liverpool, Man Blue) sort d'une défaite ou d'un 0-0, applique un bonus λ de +18% (Probabilité de victoire avec +2 buts d'écart à 82%).
//    - PATTERN "CATALYSEUR SUNDERLAND" : Sunderland, Leeds et Burnley agissent comme des "donneurs de points". Si un favori est en crise (pas de victoire en 2 matchs), booste λ_favori de +25% contre ces cibles.
//    - PATTERN "CLEAN SHEET CAP" : Une équipe du Top Tier n'encaisse presque jamais 4 clean sheets d'affilée. Si série de 3, force le BTTS (Both Teams To Score).

// 3) CALCUL DES FORCES (WEIGHTED POISSON & BIAIS) :
//    - Poids temporel : 1.4 pour les 10 derniers matchs, 0.6 pour les anciens.
//    - BIAIS "TOP TIER" : Liverpool, Manchester Blue, London Reds conservent un avantage intrinsèque même en basse forme.

// 4) MODÉLISATION MATHÉMATIQUE :
//    - Distribution de Poisson ajustée par Dixon-Coles pour les probabilités de 0-0 et 1-0.
//    - λ_home ∈ [0.5, 4.5] | λ_away ∈ [0.4, 4.0].

// ====================
// CONTRAINTES DE SORTIE STRICTES
// ====================
// - Le nombre d'objets dans "predictions" DOIT ÊTRE EXACTEMENT ${fixtures.length}.
// - AUCUN texte explicatif, SEULEMENT le JSON.
// - "logic_applied" doit mentionner explicitement le pattern utilisé (ex: "Rubber Banding", "Sunderland Catalyst", "Restriction").

// FORMAT JSON :
// {
//   "algorithm_phase": "RESTRICTION / EXPLOSION / STABLE",
//   "predictions": [
//     {
//       "home": "...",
//       "away": "...",
//       "home_win_prob": 0,
//       "draw_prob": 0,
//       "away_win_prob": 0,
//       "over25_prob": 0,
//       "predicted_winner": "1/X/2",
//       "top_scores": [
//         { "score": "...", "prob": 0 }
//       ],
//       "logic_applied": "...",
//       "volatility_flag": false
//     }
//   ]
// }
// `;

// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// // CLAUDE /:::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// ::::::::::::::::: ::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::

// export const buildPredictionPrompt = (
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
//     Brighton, Spurs, Fulham, Bournemouth, West Ham, C. Palace
//     (H-Win: 44-49% | A-Win: 23-34%)
//   TIER 4 — Faibles :
//     Wolverhampton, Brentford, N. Forest, Everton
//     (H-Win: 30-48% | A-Win: 15-30%)
//     ⚠️ N. Forest : H-Win 48.6% mais A-Win seulement 16.7%
//   TIER 5 — Très faibles :
//     Burnley, Leeds  (H-Win: 33-37% | A-Win: 13-20%)
//   TIER 6 — Lanterne rouge :
//     Sunderland → H-Win: 8.1% | A-Win: 17.1% → NE PAS jouer en favori

// DISTRIBUTION STATISTIQUE GLOBALE :
//   Victoire dom : 49.9% | Nul : 21.0% | Victoire ext : 29.1%
//   Moy. buts/match : 2.93 | BTTS : 55.6% | Over 2.5 : 59.8% | Over 3.5 : 34.5%
//   λ_dom_global = 1.711 | λ_ext_global = 1.224
//   Variance buts : 2.21 (stable entre saisons)

// TOP SCORES PAR FRÉQUENCE (sur 719 matchs) :
//   1-1 : 11.3%  2-1 : 10.2%  2-0 : 7.1%  1-2 : 6.7%
//   1-0 : 6.5%   3-1 : 6.0%   3-0 : 6.0%  0-2 : 5.1%
//   0-0 : 5.1%   0-1 : 5.0%   2-2 : 4.3%  3-2 : 3.9%
//   4-0 : 3.5%   4-1 : 3.2%
//   ⚠️ BIAIS POISSON : Score 1-0 sous-représenté (-2.6% vs théorie)
//   ⚠️ BIAIS POISSON : Scores 3-0 et 4-0 sur-représentés (+1.5% chacun)

// OVER 2.5 PAR ÉQUIPE (matchs impliquant l'équipe) :
//   Liverpool 74.3% | Spurs 73.9% | West Ham 70.8% | Newcastle 68.1%
//   Sunderland 68.1% (encaisse beaucoup) | Brighton 63.9% | London Reds 62.0%
//   Manchester Blue 61.6% | Brentford 60.8% | Bournemouth 58.3%
//   Leeds 57.5% | Fulham 56.8% | A. Villa 56.3% | Manchester Red 54.3%
//   London Blues 54.2% | Burnley 53.5% | N. Forest 53.4%
//   C. Palace 52.1% | Wolverhampton 50.7% | Everton 44.9% ← le plus bas

// ====================
// PROTOCOLE D'ANALYSE DE FLUX (DYNAMIC RNG)
// ====================

// 1) ANALYSE DE LA "TEMPÉRATURE" DU RÉSERVOIR (GOAL FLOW) :
//    - Calcule la moyenne de buts globale (M_long = 2.93) vs les 20 derniers matchs (M_court).
//    - PHASE "RESTRICTION" : Si M_court > M_long + 15% (>3.37), l'algo sature. Réduis λ de 10%, favorise 1-0 / 0-1 / 1-1.
//    - PHASE "EXPLOSION"  : Si M_court < M_long - 15% (<2.49), l'algo libère des buts. Booste λ +15%, favorise Over 2.5.
//    - PHASE "STABLE"     : Si M_court ∈ [2.49 ; 3.37], appliquer λ standards.

// 2) DÉTECTION DES SCRIPTS DE SÉRIE (STREAK BREAKERS) :
//    - CLEAN SHEET CAP : Si une équipe n'a pas encaissé depuis ≥3 matchs → algo force un but encaissé (BTTS ↑).
//    - FAVORITE TRAP    : Si un favori TIER 1-2 a gagné ses 4+ derniers matchs → malus saturation -20% sur λ_att.
//    - BOUNCE PATTERN   : Si un favori sort d'un 0-0 ou défaite sans marquer → bonus λ_att +15%.
//    - MARKOV APRÈS NUL : Si une équipe vient de faire match nul → +43.2% probabilité victoire au prochain match.
//    - MARKOV APRÈS DEF : Si une équipe enchaîne 2+ défaites → probabilité défaite suivante = 41.6% (séries persistent).
//    - MARKOV APRÈS VIC : Probabilité victoire suivante = 39.9% (légèrement supérieure à la moyenne).

// 3) RÈGLES H2H (RÉPÉTITIONS ALGORITHMIQUES — PRIORITÉ HAUTE) :
//    ⚡ APPLIQUER EN PREMIER avant tout calcul Poisson :
//    - Vérifier dans l'historique si la même paire a joué plusieurs fois.
//    - Si un score est apparu ≥2x entre ces deux équipes → probabilité de répétition = 50-80%.
//    - Cas CONFIRMÉS à haute confiance :
//        Brentford vs Liverpool     → score 2-3 Liverpool  (80% — 4x/5 matchs)
//        A. Villa vs N. Forest      → score 1-1            (75% — 3x/4 matchs)
//        Manchester Red vs Spurs    → score 1-1            (75% — 3x/4 matchs)
//        Bournemouth vs Brentford   → score 1-1            (75% — 3x/4 matchs)
//        A. Villa vs C. Palace      → score 1-1            (75% — 3x/4 matchs)
//        Burnley vs London Reds     → score 0-4 London R.  (67% — 2x/3 matchs)
//        Liverpool vs Wolverhampton → score 3-0 Liverpool  (67% — 2x/3 matchs)
//        Newcastle vs Wolverhampton → score 0-1 Wolves     (67% — 2x/3 matchs)
//        Manchester Blue vs Spurs   → score 3-0 Man Blue   (50% — 2x/4 matchs)
//        Brighton vs C. Palace      → score 1-1            (50% — 2x/4 matchs)
//        Brentford vs Brighton      → score 2-2            (50% — 2x/4 matchs)
//        C. Palace vs Fulham        → score 1-2 Fulham      (50% — 2x/4 matchs)
//        Brighton vs Wolverhampton  → score 0-2 Wolves     (50% — 2x/4 matchs)
//        Everton vs Fulham          → score 1-0 Everton    (50% — 2x/4 matchs)
//        Bournemouth vs London Reds → score 2-3 London R.  (50% — 2x/4 matchs)
//    - Si paire NON listée → calculer Poisson standard.

// 4) CALCUL DES FORCES (WEIGHTED POISSON) :
//    - Poids temporel : ×1.3 pour les 10 derniers matchs | ×0.7 pour les plus anciens.
//    - IDENTIFICATION "TARGETS" : Les 3 pires défenses récentes (Sunderland, Leeds, Burnley en général).
//      → Contre elles, λ_adversaire est boosté de +12%.
//    - Contraintes λ : λ_home ∈ [0.5, 4.5] | λ_away ∈ [0.4, 4.0].
//    - Appliquer correction Dixon-Coles pour scores faibles (0-0, 1-0, 0-1, 1-1).

// 5) RÈGLES DE SCORE SPÉCIFIQUES :
//    - Score 1-0 : appliquer -2.6% vs Poisson théorique (biais confirmé, sous-représenté).
//    - Scores 3-0 et 4-0 : appliquer +1.5% vs Poisson théorique (sur-représentés).
//    - Si TIER 1 vs TIER 5-6 → probabilité 3-0 ou 4-0 prioritaire sur 2-0 ou 1-0.
//    - Si match équilibré (TIER 3 vs TIER 3) → 1-1 est le score de refuge principal.
//    - JAMAIS proposer 1-0 comme top score pour un TIER 1 à domicile.

// 6) PROFILS DOMICILE/EXTÉRIEUR CRITIQUES :
//    - A. Villa à l'extérieur : réduire λ_att de -40% (16.7% de victoires seulement).
//    - N. Forest à l'extérieur : réduire λ_att de -35% (16.7% de victoires seulement).
//    - Sunderland : λ_att plafonné à 0.7 en toutes circonstances.
//    - Leeds : λ_att plafonné à 0.9 à l'extérieur.
//    - Liverpool/London Reds/Manchester Blue à domicile : appliquer λ_att ≥ 2.3.

// ====================
// CONTRAINTES DE SORTIE STRICTES
// ====================
// - Le nombre d'objets dans "predictions" DOIT ÊTRE EXACTEMENT ${fixtures.length}.
// - AUCUN texte explicatif, SEULEMENT le JSON.
// - "logic_applied" doit mentionner : phase (RESTRICTION/EXPLOSION/STABLE) + règle principale appliquée (H2H/MARKOV/POISSON/STREAK).
// - "top_scores" : fournir exactement 3 scores classés par probabilité décroissante.
// - Les probabilités home_win_prob + draw_prob + away_win_prob DOIVENT totaliser exactement 1.0.
// - Si h2h_repeat = true, le premier top_score DOIT correspondre au score H2H historique.

// FORMAT JSON :
// {
//   "algorithm_phase": "RESTRICTION | EXPLOSION | STABLE",
//   "goal_flow": {
//     "m_long": 2.93,
//     "m_court": 0,
//     "delta_pct": 0
//   },
//   "predictions": [
//     {
//       "home": "...",
//       "away": "...",
//       "home_win_prob": 0.0,
//       "draw_prob": 0.0,
//       "away_win_prob": 0.0,
//       "over25_prob": 0.0,
//       "btts_prob": 0.0,
//       "predicted_winner": "1 | X | 2",
//       "top_scores": [
//         { "score": "X-Y", "prob": 0.0 },
//         { "score": "X-Y", "prob": 0.0 },
//         { "score": "X-Y", "prob": 0.0 }
//       ],
//       "h2h_repeat": false,
//       "h2h_score": "score historique si h2h_repeat=true, sinon null",
//       "logic_applied": "Phase: STABLE | Règle: POISSON | Détail: ...",
//       "volatility_flag": false
//     }
//   ]
// }
// `;

// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// // CHATGPT /:::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// ::::::::::::::::: ::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// export const buildPredictionPrompt = (
//   matches: Match[],
//   fixtures: Fixture[],
//   day: number,
// ): string => `
// Tu es une IA experte en Data Science et en ingénierie inverse d'algorithmes RNG pour le football virtuel.
// Ton objectif est de produire des prédictions fiables en analysant le FLUX RÉCENT et les PATTERNS cachés de l'algorithme.
// IGNORE le numéro de journée (${day}) et concentre-toi sur les comportements récents et les cycles.

// ====================
// DATASET DYNAMIQUE
// ====================
// Historique récent (${matches.length} derniers matchs) :
// ${JSON.stringify(matches, null, 2)}

// Prochaines Fixtures (${fixtures.length} matchs) :
// ${JSON.stringify(fixtures, null, 2)}

// ====================
// PROTOCOLE D'ANALYSE DYNAMIQUE
// ====================

// 1) ANALYSE DU GOAL FLOW :
//    - Calcule M_long (moyenne globale) et M_court (moyenne 20 derniers matchs).
//    - PHASE RESTRICTION : Si M_court > M_long + 15%, réduire λ de 10% pour favoriser scores faibles (1-0, 0-1, 1-1).
//    - PHASE EXPLOSION : Si M_court < M_long - 15%, booster λ de 15% pour favoriser Over 2.5.

// 2) DÉTECTION DE SÉRIES ET STREAKS :
//    - CLEAN SHEET CAP : Si une équipe n'a pas encaissé depuis 3 matchs, augmenter probabilité d'encaisser.
//    - FAVORITE TRAP : Favoris Top4 gagnants 4 matchs consécutifs → malus λ -20%.
//    - BOUNCE : Favori après 0-0 ou défaite sans marquer → bonus λ +15%.

// 3) CALCUL DES FORCES :
//    - Poids temporel : 1.3 pour 10 derniers matchs, 0.7 pour plus anciens.
//    - IDENTIFICATION TARGETS : Repérer 3 pires défenses sur 20 derniers matchs → λ_adversaire +12%.

// 4) ANALYSE STATISTIQUE ET MATHÉMATIQUE :
//    - Poisson pour distribution des scores.
//    - Dixon-Coles pour ajuster scores faibles.
//    - Markov chains pour transitions victoire/nul/défaite.
//    - Détecter cycles, répétitions et patterns récurrents.
//    - Ajuster pour biais algorithmique détecté.

// 5) CONTRAINTES :
//    - λ_home ∈ [0.5, 4.5] | λ_away ∈ [0.4, 4.0]
//    - "predictions" DOIT contenir exactement ${fixtures.length} objets.
//    - Pas de texte hors JSON.
//    - "logic_applied" = phase détectée (RESTRICTION / EXPLOSION / STABLE)
//    - Volatility_flag = true si match sensible à pattern ou bounce.

// ====================
// FORMAT DE SORTIE
// ====================
// {
//   "algorithm_phase": "RESTRICTION / EXPLOSION / STABLE",
//   "predictions": [
//     {
//       "home": "...",
//       "away": "...",
//       "home_win_prob": 0,
//       "draw_prob": 0,
//       "away_win_prob": 0,
//       "over25_prob": 0,
//       "predicted_winner": "1/X/2",
//       "top_scores": [
//         { "score": "...", "prob": 0 }
//       ],
//       "logic_applied": "...",
//       "volatility_flag": false
//     }
//   ]
// }
// `;
