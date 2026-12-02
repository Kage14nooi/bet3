"use client";
import { useState } from "react";
import { useVflStore } from "@/store/useVflStore";
import type { OneXTwoPredictionResult } from "@/types";

export function usePredict() {
  const matches = useVflStore((s) => s.matches);
  const upcomingFixtures = useVflStore((s) => s.upcomingFixtures);
  const seasonHistory = useVflStore((s) => s.seasonHistory);
  const setPredictions1X2 = useVflStore((s) => s.setPredictions1X2);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runPrediction() {
    if (!matches.length) {
      setError("Aucun historique disponible.");
      return;
    }
    const predictionDay = upcomingFixtures[0]?.round;
    const targetFixtures = upcomingFixtures;

    if (!predictionDay || targetFixtures.length === 0) {
      setError("Aucun match à prédire. Chargez d'abord les prochains matchs.");
      return;
    }
    if (!seasonHistory?.fixtures?.length) {
      setError(
        "Historique non chargé — cliquez sur 'Charger l'historique' d'abord.",
      );
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // ── Dédupliquer l'historique ─────────────────────────────────────────
      const validMatches = matches.filter(
        (m) => m.home && m.away && m.home_goals != null && m.away_goals != null,
      );

      const bestByMatch = new Map<string, (typeof validMatches)[0]>();
      for (const m of validMatches) {
        const key = `${m.day}|${m.home.trim().toLowerCase()}|${m.away.trim().toLowerCase()}`;
        bestByMatch.set(key, m);
      }

      const matchesToSend = Array.from(bestByMatch.values()).sort(
        (a, b) => a.day - b.day,
      );
      const duplicatesRemoved = validMatches.length - matchesToSend.length;

      // ── Logs ─────────────────────────────────────────────────────────────
      console.log("╔══════════════════════════════════════════╗");
      console.log("║       usePredict — 1X2 LOCAL ENVOI       ║");
      console.log("╚══════════════════════════════════════════╝");
      console.log(
        "📦 matches historique  :",
        matchesToSend.length,
        duplicatesRemoved > 0
          ? `(${duplicatesRemoved} doublons supprimés)`
          : "",
      );
      console.log(
        "📦 fixtures OCR        :",
        targetFixtures.length,
        "(matchs Bet261 + cotes)",
      );
      console.log("📦 day                 :", predictionDay);

      // ── Log historique ────────────────────────────────────────────────────
      console.log(`\n${"═".repeat(70)}`);
      console.log(`  HISTORIQUE — ${matchesToSend.length} matchs`);
      console.log(`${"═".repeat(70)}`);
      matchesToSend.forEach((m, i) => {
        console.log(
          `  [${String(i + 1).padStart(3, "0")}] J${String(m.day).padStart(2, "0")} | ` +
            `${String(m.home).padEnd(22)} ${m.home_goals}-${m.away_goals}  ${m.away}`,
        );
      });

      console.log(`\n${"═".repeat(70)}`);
      console.log(
        `  FIXTURES — J${predictionDay} — ${targetFixtures.length} matchs`,
      );
      console.log(`${"═".repeat(70)}`);
      targetFixtures.forEach((f, i) => {
        console.log(
          `  [${String(i + 1).padStart(2, "0")}] ${String(f.home).padEnd(22)} vs ${f.away} | 1:${f.odds.home ?? "—"} X:${f.odds.draw ?? "—"} 2:${f.odds.away ?? "—"}`,
        );
      });
      console.log(`${"═".repeat(70)}`);

      if (matchesToSend.length < 10)
        throw new Error("Au moins 10 matchs historiques sont requis.");

      // ── Payload ───────────────────────────────────────────────────────────
      const payload = {
        matches: matchesToSend,
        fixtures: targetFixtures,
        day: predictionDay,
      };

      console.log(`\n📏 Payload : ${JSON.stringify(payload).length} chars`);
      console.log("🚀 Envoi vers /api/predict/1x2...\n");

      const res = await fetch("/api/predict/1x2", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as Partial<OneXTwoPredictionResult> & {
        error?: string;
      };

      if (!res.ok) {
        throw new Error(data.error ?? "Erreur locale lors de la prédiction 1X2.");
      }

      if (!Array.isArray(data.predictions) || !data.predictions.length)
        throw new Error("Aucune prédiction reçue.");

      console.log("\n✅ PRÉDICTIONS 1X2 LOCALES :", data.predictions.length);
      data.predictions.forEach((p, i) => {
        console.log(
          `  [${i + 1}] ${String(p.home).padEnd(22)} vs ${String(p.away).padEnd(22)}` +
            ` | modèle 1:${(p.modelProbabilities.home * 100).toFixed(0)}% X:${(p.modelProbabilities.draw * 100).toFixed(0)}% 2:${(p.modelProbabilities.away * 100).toFixed(0)}%` +
            ` | score ${p.mostLikelyScore}`,
        );
      });
      console.log("╔══════════════════════════════════════════╗");
      console.log("║         usePredict — FIN ✅              ║");
      console.log("╚══════════════════════════════════════════╝");

      setPredictions1X2(data as OneXTwoPredictionResult);
    } catch (e: unknown) {
      console.error("❌ Erreur prédiction :", e);
      setError(e instanceof Error ? e.message : "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  }

  return { runPrediction, loading, error };
}
