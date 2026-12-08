// Audit du generateur : types partages (module independant, aucune dependance vers le reste de l'application).

export type ModuleKey = "quality" | "temporal" | "distributions" | "odds" | "dependencies" | "breaks" | "validation";
export type Reliability = "faible" | "moyenne" | "élevée";
/** Les 5 niveaux a distinguer obligatoirement (+ "aucune"). */
export type Classification =
  | "aucune"
  | "anomalie_detectee"
  | "anomalie_confirmee"
  | "dependance_predictive"
  | "avantage_hors_echantillon"
  | "rentabilite_non_demontree";

export interface Stage { z: number; p: number; n: number }

export interface AuditTest {
  id: string;
  module: ModuleKey;
  /** Famille de tests : la correction des tests multiples (Holm, Benjamini-Hochberg) se fait dans la famille. */
  family: string;
  title: string;
  hypothesis: string;
  period: string;
  n: number;
  statLabel: string;
  statistic: number;
  p: number | null;
  pHolm: number | null;
  pBH: number | null;
  ci: [number, number] | null;
  ciLabel?: string;
  conclusion: string;
  reliability: Reliability;
  classification: Classification;
  params: string;
  limits: string;
  /** Test en 3 etapes chronologiques (exploration 60 %, validation 20 %, confirmation 20 %). */
  stages?: { explo: Stage; valid: Stage; conf: Stage };
  /** Reponse a "l'ecart persiste-t-il quand on rejoue le test sur chaque moitie du temps ?" (tests globaux detectes). */
  replication?: { p1: number | null; p2: number | null };
  /** Interne : test deja hors echantillon par construction ; classe appliquee s'il est detecte. */
  onDetect?: Classification;
  /** Interne : classe quand rien n'est detecte. */
  defaultClass?: Classification;
  /** Interne : dependance ATTENDUE par construction (explication) ; un ecart significatif n'est alors pas une anomalie. */
  structural?: string;
}

export interface Check {
  id: string;
  label: string;
  value: string;
  expected: string;
  status: "ok" | "info" | "warn" | "error";
  detail: string;
}

export interface ChartSeries {
  id: string;
  module: ModuleKey;
  title: string;
  kind: "bar" | "line" | "scatter";
  xLabel?: string;
  yLabel?: string;
  keys: string[];
  data: Record<string, number | string>[];
  note?: string;
}

export interface AuditReport {
  generatedAt: string;
  durationMs: number;
  params: { permutations: number; seed: number; split: string; minPeriod: string; maxPeriod: string };
  dashboard: {
    seasons: number;
    seasonsComplete: number;
    matches: number;
    played: number;
    rounds: number;
    missingMatches: number;
    duplicates: number;
    qualityAnomalies: number;
    hypotheses: number;
    anomaliesDetected: number;
    anomaliesConfirmed: number;
    status: "clean" | "watch" | "alert";
    statusLabel: string;
  };
  checks: Check[];
  tests: AuditTest[];
  charts: ChartSeries[];
  nullExperiment: { runs: number; realDetected: number; realConfirmed: number; nullDetectedMean: number; nullConfirmedMean: number; nullConfirmedMax: number } | null;
  limits: string[];
}
