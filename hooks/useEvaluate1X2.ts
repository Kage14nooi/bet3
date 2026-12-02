"use client";

import { useEffect, useState } from "react";
import { evaluate1X2WalkForward } from "@/lib/evaluate1X2";
import type { WalkForwardEvaluation } from "@/lib/evaluate1X2";
import type { Match } from "@/types";

export function useEvaluate1X2(matches: Match[]) {
  const [evaluation, setEvaluation] =
    useState<WalkForwardEvaluation | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (matches.length < 30) {
      setEvaluation(null);
      setError(null);
      return;
    }

    try {
      setEvaluation(evaluate1X2WalkForward(matches));
      setError(null);
    } catch (cause) {
      setEvaluation(null);
      setError(
        cause instanceof Error
          ? cause.message
          : "Erreur pendant le backtest chronologique.",
      );
    }
  }, [matches]);

  return { evaluation, error };
}