"use client";

import { useCallback, useState } from "react";
import { useVflStore } from "@/store/useVflStore";
import type { UpcomingFixture } from "@/types";

export function useLoadUpcomingFixtures() {
  const setUpcomingFixtures = useVflStore((state) => state.setUpcomingFixtures);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadUpcomingFixtures = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/fixtures");
      const data = (await response.json()) as {
        fixtures?: UpcomingFixture[];
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error ?? `HTTP ${response.status}`);
      }

      if (!Array.isArray(data.fixtures)) {
        throw new Error("Réponse invalide pour les prochains matchs.");
      }

      setUpcomingFixtures(data.fixtures);
      return data.fixtures;
    } catch (cause) {
      const message =
        cause instanceof Error ? cause.message : "Erreur de chargement.";
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [setUpcomingFixtures]);

  return { loadUpcomingFixtures, loading, error };
}