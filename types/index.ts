import type { AIMode } from "@/types/aiMode";
import type { MatchOver6WithAI } from "@/lib/preprompte";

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

// ─── Historique saison ────────────────────────────────────────────────────────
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

// ─── Prédiction Over 5.5 / Total = 6 ─────────────────────────────────────────
export interface Over6Result {
  day: number;
  phase: string;
  league_avg_goals: number;
  total_matches: number;
  playable_count: number;
  predictions: MatchOver6WithAI[];
}

// ─── Prédiction (ancien format — conservé pour compatibilité) ─────────────────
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

  // 🔹 HISTORIQUE SAISON
  seasonHistory: SeasonHistoryState | null;
  setSeasonHistory: (h: SeasonHistoryState | null) => void;

  // 🔹 DONNÉES
  matches: Match[];
  fixtures: OcrFixturesPayload | null;
  analysis: AnalysisResult | null;
  predictions: Over6Result | null; // ← Over6Result uniquement

  // 🔹 ACTIONS
  addMatches: (m: Match[]) => void;
  replaceMatches: (m: Match[]) => void;
  setFixtures: (f: OcrFixturesPayload) => void;
  setAnalysis: (a: AnalysisResult) => void;
  setPredictions: (p: Over6Result) => void; // ← Over6Result
  clearAll: () => void;
}
