// // import type { AIMode } from "@/types/aiMode";

// // // ─── Saison ───────────────────────────────────────────────────────────────────
// // export type SeasonId = string;

// // // ─── Match & Fixture ──────────────────────────────────────────────────────────
// // export interface Match {
// //   day: number;
// //   home: string;
// //   away: string;
// //   home_goals: number;
// //   away_goals: number;
// // }

// // export interface Fixture {
// //   home: string;
// //   away: string;
// // }

// // // ─── OCR payloads ─────────────────────────────────────────────────────────────
// // export interface OcrResultsPayload {
// //   season_id: string;
// //   warnings?: string[];
// //   matches: Match[];
// // }

// // export interface OcrFixturesPayload {
// //   day: number;
// //   fixtures: Fixture[];
// // }

// // // ─── Stats équipe ─────────────────────────────────────────────────────────────
// // export type TeamStats = {
// //   team: string;
// //   avg_goals_scored: number;
// //   avg_goals_conceded: number;
// //   form_last_5: number[];
// //   poisson_lambda: number;
// //   variance_goals: number;
// //   runs_patterns: Record<string, number>;
// //   autocorr_1: number;
// //   autocorr_2: number;
// //   hurst: number;
// //   entropy: number;
// //   n_grams: Record<string, number>;
// //   fft_cycles: number[];
// //   confidence_local: number;
// // };

// // export type MLPrediction = {
// //   predicted_winner: string;
// //   confidence: number;
// // };

// // export interface MatchAnalysis {
// //   match: Match;
// //   home_stats: TeamStats;
// //   away_stats: TeamStats;
// //   ml_prediction: MLPrediction;
// //   confidence_local: number;
// // }

// // // ─── Analyse ──────────────────────────────────────────────────────────────────
// // export interface TopScore {
// //   score: string;
// //   count: number;
// // }

// // export interface TopTeam {
// //   team: string;
// //   wins: number;
// //   goals_scored: number;
// // }

// // export interface AnalysisResult {
// //   avg_goals_per_match?: number;
// //   avg_home_goals?: number;
// //   avg_away_goals?: number;
// //   home_win_pct?: number;
// //   draw_pct?: number;
// //   away_win_pct?: number;
// //   top_scores?: TopScore[];
// //   top_teams?: TopTeam[];
// //   patterns?: string;
// //   recommendations?: string[];
// //   teamStats?: TeamStats[];
// //   matchAnalysis?: MatchAnalysis[];
// // }

// // // ─── Prédiction ───────────────────────────────────────────────────────────────
// // export type Confidence = "low" | "medium" | "high";
// // export type PredictedWinner = "home" | "draw" | "away";

// // export interface ScoreProb {
// //   score: string;
// //   prob: number;
// // }

// // // export type MatchPrediction = {
// // //   home: string;
// // //   away: string;

// // //   // Probabilités 1N2 (somme = 1.0)
// // //   home_win_prob: number;
// // //   draw_prob: number;
// // //   away_win_prob: number;

// // //   // Marchés
// // //   over_25_prob: number;
// // //   over_35_prob: number;
// // //   over_45_prob: number;
// // //   under_25_prob: number;
// // //   btts_prob: number;

// // //   // Résultat prédit
// // //   predicted_winner: PredictedWinner;

// // //   // Scores exacts
// // //   top_scores: ScoreProb[];

// // //   // Qualité
// // //   confidence: Confidence;
// // //   advice: string;

// // //   // ← nouveaux champs IA
// // //   h2h_repeat: boolean;
// // //   h2h_score: string | null;
// // //   logic_applied: string;
// // // };

// // export interface PredictionResult {
// //   day: number;
// //   predictions: MatchPrediction[];
// // }

// // // ─── Store ────────────────────────────────────────────────────────────────────
// // // ⚠️ UNE SEULE DÉFINITION — pas de doublon
// // export interface VflStore {
// //   // 🔹 SAISON
// //   currentSeason: SeasonId;
// //   setSeason: (season: SeasonId) => void;

// //   // 🔹 MODE IA
// //   aiMode: AIMode;
// //   setAiMode: (mode: AIMode) => void;

// //   // 🔹 DONNÉES
// //   matches: Match[];
// //   fixtures: OcrFixturesPayload | null;
// //   analysis: AnalysisResult | null;
// //   predictions: PredictionResult | null;

// //   // 🔹 ACTIONS
// //   addMatches: (m: Match[]) => void;
// //   setFixtures: (f: OcrFixturesPayload) => void;
// //   setAnalysis: (a: AnalysisResult) => void;
// //   setPredictions: (p: PredictionResult) => void;
// //   clearAll: () => void;
// // }
// // export type MatchPrediction = {
// //   home: string;
// //   away: string;

// //   // Probabilités 1N2
// //   home_win_prob: number;
// //   draw_prob: number;
// //   away_win_prob: number;

// //   // Marchés
// //   over_25_prob: number;
// //   over_35_prob: number;
// //   over_45_prob: number;
// //   under_25_prob: number;
// //   btts_prob: number;

// //   // Buts attendus
// //   expected_goals_home: number;
// //   expected_goals_away: number;

// //   // Résultat prédit
// //   predicted_winner: PredictedWinner;

// //   // Scores exacts
// //   top_scores: ScoreProb[];

// //   // Qualité
// //   confidence: Confidence;
// //   advice?: string;
// //   logic_applied: string;
// //   value_bet_suggestion: string;
// //   volatility_flag: boolean;

// //   // H2H
// //   h2h_repeat?: boolean;
// //   h2h_score?: string | null;
// // };

// // export interface PredictionResult {
// //   day: number;
// //   algorithm_phase: "RESTRICTION" | "EXPLOSION" | "STABLE";
// //   predictions: MatchPrediction[];
// // }
// import type { AIMode } from "@/types/aiMode";

// // ─── Saison ───────────────────────────────────────────────────────────────────
// export type SeasonId = string;

// // ─── Match & Fixture ──────────────────────────────────────────────────────────
// export interface Match {
//   day: number;
//   home: string;
//   away: string;
//   home_goals: number;
//   away_goals: number;
// }

// // ── Fixture : historique d'un match joué (alimenté par Sporty API) ────────────
// export interface Fixture {
//   home: string;
//   away: string;
//   // Résultat final
//   home_goals: number;
//   away_goals: number;
//   total_goals: number;
//   // Marchés réels
//   btts: boolean;
//   over_25: boolean;
//   over_35: boolean;
//   over_45: boolean;
//   // Contexte
//   round: number;
//   match_index: number;
// }

// // ─── OCR payloads ─────────────────────────────────────────────────────────────
// export interface OcrResultsPayload {
//   season_id: string;
//   warnings?: string[];
//   matches: Match[];
// }

// export interface OcrFixturesPayload {
//   day: number;
//   fixtures: Fixture[];
// }

// // ─── Stats équipe ─────────────────────────────────────────────────────────────
// export type TeamStats = {
//   team: string;
//   avg_goals_scored: number;
//   avg_goals_conceded: number;
//   form_last_5: number[];
//   poisson_lambda: number;
//   variance_goals: number;
//   runs_patterns: Record<string, number>;
//   autocorr_1: number;
//   autocorr_2: number;
//   hurst: number;
//   entropy: number;
//   n_grams: Record<string, number>;
//   fft_cycles: number[];
//   confidence_local: number;
// };

// export type MLPrediction = {
//   predicted_winner: string;
//   confidence: number;
// };

// export interface MatchAnalysis {
//   match: Match;
//   home_stats: TeamStats;
//   away_stats: TeamStats;
//   ml_prediction: MLPrediction;
//   confidence_local: number;
// }

// // ─── Analyse ──────────────────────────────────────────────────────────────────
// export interface TopScore {
//   score: string;
//   count: number;
// }

// export interface TopTeam {
//   team: string;
//   wins: number;
//   goals_scored: number;
// }

// export interface AnalysisResult {
//   avg_goals_per_match?: number;
//   avg_home_goals?: number;
//   avg_away_goals?: number;
//   home_win_pct?: number;
//   draw_pct?: number;
//   away_win_pct?: number;
//   top_scores?: TopScore[];
//   top_teams?: TopTeam[];
//   patterns?: string;
//   recommendations?: string[];
//   teamStats?: TeamStats[];
//   matchAnalysis?: MatchAnalysis[];
// }

// // ─── Prédiction ───────────────────────────────────────────────────────────────
// export type Confidence = "low" | "medium" | "high";
// export type PredictedWinner = "home" | "draw" | "away";

// export interface ScoreProb {
//   score: string;
//   prob: number;
// }

// export type MatchPrediction = {
//   home: string;
//   away: string;

//   // Probabilités 1N2
//   home_win_prob: number;
//   draw_prob: number;
//   away_win_prob: number;

//   // Marchés
//   over_25_prob: number;
//   over_35_prob: number;
//   over_45_prob: number;
//   under_25_prob: number;
//   btts_prob: number;

//   // Buts attendus
//   expected_goals_home: number;
//   expected_goals_away: number;

//   // Résultat prédit
//   predicted_winner: PredictedWinner;

//   // Scores exacts
//   top_scores: ScoreProb[];

//   // Qualité
//   confidence: Confidence;
//   advice?: string;
//   logic_applied: string;
//   value_bet_suggestion: string | null;
//   volatility_flag: boolean;

//   // H2H
//   h2h_repeat?: boolean;
//   h2h_score?: string | null;
// };

// export interface PredictionResult {
//   day: number;
//   algorithm_phase: "RESTRICTION" | "EXPLOSION" | "STABLE";
//   predictions: MatchPrediction[];
// }

// // ─── Store ────────────────────────────────────────────────────────────────────
// export interface VflStore {
//   // 🔹 SAISON
//   currentSeason: SeasonId;
//   setSeason: (season: SeasonId) => void;

//   // 🔹 MODE IA
//   aiMode: AIMode;
//   setAiMode: (mode: AIMode) => void;

//   // 🔹 EVENT CATEGORY ID  ← AJOUTER CES 2 LIGNES
//   eventCategoryId: string;
//   setEventCategoryId: (id: string) => void;

//   // 🔹 DONNÉES
//   matches: Match[];
//   fixtures: OcrFixturesPayload | null;
//   analysis: AnalysisResult | null;
//   predictions: PredictionResult | null;

//   // 🔹 ACTIONS
//   addMatches: (m: Match[]) => void;
//   setFixtures: (f: OcrFixturesPayload) => void;
//   setAnalysis: (a: AnalysisResult) => void;
//   setPredictions: (p: PredictionResult) => void;
//   clearAll: () => void;
// }
import type { AIMode } from "@/types/aiMode";

// ─── Saison ───────────────────────────────────────────────────────────────────
export type SeasonId = string;

// ─── Match & Fixture ──────────────────────────────────────────────────────────
export interface Match {
  day: number;
  home: string;
  away: string;
  home_goals: number;
  away_goals: number;
}

export interface Fixture {
  home: string;
  away: string;
  home_goals: number;
  away_goals: number;
  total_goals: number;
  btts: boolean;
  over_25: boolean;
  over_35: boolean;
  over_45: boolean;
  round: number;
  match_index: number;
}

// ─── OCR payloads ─────────────────────────────────────────────────────────────
export interface OcrResultsPayload {
  season_id: string;
  warnings?: string[];
  matches: Match[];
}

export interface OcrFixturesPayload {
  day: number;
  fixtures: Fixture[];
}

// ─── Historique saison (chargé depuis Sporty API) ────────────────────────────
export interface SeasonSummary {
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
}

export interface SeasonHistoryState {
  fixtures: Fixture[];
  nextRoundId: number;
  nextPhase: "EXPLOSION" | "RESTRICTION" | "STABLE";
  completedRounds: number;
  seasonSummary: SeasonSummary;
}

// ─── Stats équipe ─────────────────────────────────────────────────────────────
export type TeamStats = {
  team: string;
  avg_goals_scored: number;
  avg_goals_conceded: number;
  form_last_5: number[];
  poisson_lambda: number;
  variance_goals: number;
  runs_patterns: Record<string, number>;
  autocorr_1: number;
  autocorr_2: number;
  hurst: number;
  entropy: number;
  n_grams: Record<string, number>;
  fft_cycles: number[];
  confidence_local: number;
};

export type MLPrediction = {
  predicted_winner: string;
  confidence: number;
};

export interface MatchAnalysis {
  match: Match;
  home_stats: TeamStats;
  away_stats: TeamStats;
  ml_prediction: MLPrediction;
  confidence_local: number;
}

// ─── Analyse ──────────────────────────────────────────────────────────────────
export interface TopScore {
  score: string;
  count: number;
}

export interface TopTeam {
  team: string;
  wins: number;
  goals_scored: number;
}

export interface AnalysisResult {
  avg_goals_per_match?: number;
  avg_home_goals?: number;
  avg_away_goals?: number;
  home_win_pct?: number;
  draw_pct?: number;
  away_win_pct?: number;
  top_scores?: TopScore[];
  top_teams?: TopTeam[];
  patterns?: string;
  recommendations?: string[];
  teamStats?: TeamStats[];
  matchAnalysis?: MatchAnalysis[];
}

// ─── Prédiction ───────────────────────────────────────────────────────────────
export type Confidence = "low" | "medium" | "high";
export type PredictedWinner = "home" | "draw" | "away";

export interface ScoreProb {
  score: string;
  prob: number;
}

export type MatchPrediction = {
  home: string;
  away: string;
  home_pattern: string;
  away_pattern: string;
  home_win_prob: number;
  draw_prob: number;
  away_win_prob: number;
  over_25_prob: number;
  over_35_prob: number;
  over_45_prob: number;
  under_25_prob: number;
  btts_prob: number;
  expected_goals_home: number;
  expected_goals_away: number;
  predicted_winner: PredictedWinner;
  top_scores: ScoreProb[];
  confidence: Confidence;
  advice?: string;
  logic_applied: string;
  value_bet_suggestion: string | null;
  volatility_flag: boolean;
  h2h_repeat?: boolean;
  h2h_score?: string | null;
};

export interface PredictionResult {
  day: number;
  algorithm_phase: "RESTRICTION" | "EXPLOSION" | "STABLE";
  predictions: MatchPrediction[];
}

// ─── Store ────────────────────────────────────────────────────────────────────
export interface VflStore {
  // 🔹 SAISON
  currentSeason: SeasonId;
  setSeason: (season: SeasonId) => void;

  // 🔹 MODE IA
  aiMode: AIMode;
  setAiMode: (mode: AIMode) => void;

  // 🔹 EVENT CATEGORY ID
  eventCategoryId: string;
  setEventCategoryId: (id: string) => void;

  // 🔹 HISTORIQUE SAISON (chargé manuellement via bouton)
  seasonHistory: SeasonHistoryState | null;
  setSeasonHistory: (h: SeasonHistoryState | null) => void;

  // 🔹 DONNÉES
  matches: Match[];
  fixtures: OcrFixturesPayload | null;
  analysis: AnalysisResult | null;
  predictions: PredictionResult | null;

  // // 🔹 ACTIONS
  // addMatches: (m: Match[]) => void;
  // setFixtures: (f: OcrFixturesPayload) => void;
  // setAnalysis: (a: AnalysisResult) => void;
  // setPredictions: (p: PredictionResult) => void;
  // clearAll: () => void;
  // 🔹 ACTIONS
  addMatches: (m: Match[]) => void;
  replaceMatches: (m: Match[]) => void; // ← ajoute cette ligne
  setFixtures: (f: OcrFixturesPayload) => void;
  setAnalysis: (a: AnalysisResult) => void;
  setPredictions: (p: PredictionResult) => void;
  clearAll: () => void;
}
