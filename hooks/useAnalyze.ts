// "use client";

// import { useState } from "react";
// import { useVflStore } from "@/store/useVflStore";

// export function useAnalyze() {
//   const matches = useVflStore((s) => s.matches);
//   const setAnalysis = useVflStore((s) => s.setAnalysis);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);

//   async function runAnalysis() {
//     if (!matches.length) {
//       setError("Aucun match en base. Uploadez d'abord des résultats.");
//       return;
//     }
//     setLoading(true);
//     setError(null);

//     try {
//       const res = await fetch("/api/analyze", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ matches }),
//       });
//       const data = await res.json();
//       if (!data.success) throw new Error(data.error);
//       setAnalysis(data.data);
//     } catch (e: unknown) {
//       setError(e instanceof Error ? e.message : "Erreur inconnue");
//     } finally {
//       setLoading(false);
//     }
//   }

//   return { runAnalysis, loading, error };
// }

"use client";

import { useState } from "react";
import { useVflStore } from "@/store/useVflStore";

export function useAnalyze() {
  const matches = useVflStore((s) => s.matches);
  const setAnalysis = useVflStore((s) => s.setAnalysis);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runAnalysis() {
    if (!matches.length) {
      setError("Aucun match en base. Uploadez d'abord des résultats.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // ✅ Limiter le nombre de matchs pour éviter trop de tokens
      const matchesToSend = matches
        .slice(-30)
        .filter(
          (m) =>
            m.home && m.away && m.home_goals != null && m.away_goals != null,
        );

      if (matchesToSend.length < 10) {
        throw new Error(
          "Au moins 10 matchs valides sont nécessaires pour l'analyse.",
        );
      }

      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ matches: matchesToSend }),
      });

      // ⚠️ Lire la réponse brute pour debug
      const text = await res.text();
      console.log("Réponse brute analyse IA :", text);

      // Parse seulement après avoir vérifié la réponse
      const data = JSON.parse(text);

      if (!res.ok || !data.success) {
        // Gestion spéciale du rate limit
        if (data?.error?.code === "rate_limit_exceeded") {
          throw new Error(
            "Trop de requêtes IA envoyées, réessayez dans quelques secondes.",
          );
        }
        throw new Error(
          data?.error?.message || "Erreur inconnue lors de l'analyse",
        );
      }

      setAnalysis(data.data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  }

  return { runAnalysis, loading, error };
}
