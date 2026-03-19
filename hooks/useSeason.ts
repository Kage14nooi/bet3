// hooks/useSeason.ts
// ─────────────────────────────────────────────────────────────────────────────
// Hook pour gérer la saison courante et son historique
// eventCategoryId s'incrémente à chaque nouvelle saison
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useCallback } from "react";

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

export interface RecentRound {
  roundId: number;
  avgGoals: number;
  over35Rate: number;
  bttsRate: number;
  homeWinRate: number;
  totalMatches: number;
}

export interface SeasonData {
  eventCategoryId: string;
  completedRounds: number;
  totalRounds: number;
  nextRoundId: number;
  nextPhase: "EXPLOSION" | "RESTRICTION" | "STABLE";
  seasonSummary: SeasonSummary;
  recentRounds: RecentRound[];
  fromCache?: boolean;
}

export function useSeason() {
  const [seasonData, setSeasonData] = useState<SeasonData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSeason = useCallback(
    async (
      eventCategoryId: string,
      parentEventCategoryId = "8035",
      forceRefresh = false
    ) => {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          eventCategoryId,
          parentEventCategoryId,
          ...(forceRefresh ? { refresh: "true" } : {}),
        });

        const res = await fetch(`/api/season?${params}`);
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error ?? `HTTP ${res.status}`);
        }

        const data: SeasonData = await res.json();
        setSeasonData(data);
        return data;
      } catch (e: any) {
        setError(e.message);
        return null;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { seasonData, loading, error, fetchSeason };
}
