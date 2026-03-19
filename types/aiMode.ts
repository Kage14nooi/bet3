// ─── AI MODE TYPES ────────────────────────────────────────────────────────────

export type AIMode = "standard" | "statistical" | "h2h" | "full";

export interface AIModeConfig {
  id: AIMode;
  label: string;
  emoji: string;
  description: string;
  badge?: string;
}

export const AI_MODES: AIModeConfig[] = [
  {
    id: "standard",
    emoji: "⚡",
    label: "Standard",
    description: "Analyse rapide basée sur la forme récente et les probabilités de base.",
  },
  {
    id: "statistical",
    emoji: "📊",
    label: "Statistique",
    description: "Modèle Poisson + Elo. Utilise les λ dom/ext et la distribution des scores.",
  },
  {
    id: "h2h",
    emoji: "🔁",
    label: "H2H Expert",
    description: "Priorité aux répétitions de scores historiques entre les mêmes paires.",
    badge: "Précis",
  },
  {
    id: "full",
    emoji: "🧠",
    label: "Full IA",
    description: "Analyse complète : Poisson + H2H + Markov + Flux buts + Profils dom/ext.",
    badge: "Recommandé",
  },
];
