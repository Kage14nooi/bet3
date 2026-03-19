"use client";

import { useState } from "react";
import { useVflStore } from "@/store/useVflStore";

export function usePredict() {
  const matches = useVflStore((s) => s.matches);
  const fixtures = useVflStore((s) => s.fixtures);
  const seasonHistory = useVflStore((s) => s.seasonHistory);
  const setPredictions = useVflStore((s) => s.setPredictions);
  const eventCategoryId = useVflStore((s) => s.eventCategoryId);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runPrediction() {
    if (!matches.length) {
      setError("Aucun historique disponible.");
      return;
    }
    if (!fixtures?.day) {
      setError("Aucune journée définie.");
      return;
    }
    if (!eventCategoryId?.trim()) {
      setError("Event Category ID manquant.");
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

      const bestByScore = new Map<string, (typeof validMatches)[0]>();
      for (const m of validMatches) {
        const key = `${m.home}|${m.away}|${m.home_goals}|${m.away_goals}`;
        const existing = bestByScore.get(key);
        if (!existing || m.day > existing.day) bestByScore.set(key, m);
      }

      const matchesToSend = Array.from(bestByScore.values()).sort(
        (a, b) => a.day - b.day,
      );
      const duplicatesRemoved = validMatches.length - matchesToSend.length;

      // ── Fixtures à prédire (home + away uniquement) ──────────────────────
      const fixturesOCR = (fixtures?.fixtures ?? []).map((f) => ({
        home: f.home,
        away: f.away,
      }));

      // ── Logs ─────────────────────────────────────────────────────────────
      console.log("╔══════════════════════════════════════════╗");
      console.log("║       usePredict — OVER6 ENVOI API       ║");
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
        fixturesOCR.length,
        "(matchs à prédire)",
      );
      console.log("📦 day                 :", fixtures.day);
      console.log("📦 eventCategoryId     :", eventCategoryId);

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
        `  FIXTURES — J${fixtures.day} — ${fixturesOCR.length} matchs`,
      );
      console.log(`${"═".repeat(70)}`);
      fixturesOCR.forEach((f, i) => {
        console.log(
          `  [${String(i + 1).padStart(2, "0")}] ${String(f.home).padEnd(22)} vs  ${f.away}`,
        );
      });
      console.log(`${"═".repeat(70)}`);

      if (matchesToSend.length < 10)
        throw new Error("Au moins 10 matchs historiques sont requis.");

      // ── Payload ───────────────────────────────────────────────────────────
      const payload = {
        matches: matchesToSend, // historique complet
        fixtures: fixturesOCR, // matchs à prédire (home+away seulement)
        day: fixtures.day,
      };

      console.log(`\n📏 Payload : ${JSON.stringify(payload).length} chars`);
      console.log("🚀 Envoi vers /api/predict...\n");

      const res = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const text = await res.text();
      console.log("📨 Réponse brute (400 chars) :", text.slice(0, 400));

      const data = JSON.parse(text);

      if (!res.ok) {
        if (data?.error?.code === "rate_limit_exceeded")
          throw new Error(
            "Trop de requêtes IA, réessayez dans quelques secondes.",
          );
        throw new Error(data?.error || "Erreur serveur lors de la prédiction");
      }

      if (!data?.predictions?.length)
        throw new Error("Aucune prédiction reçue.");

      // ── Log résultats ─────────────────────────────────────────────────────
      console.log("\n✅ PRÉDICTIONS OVER6 REÇUES :", data.predictions.length);
      console.log("   Phase      :", data.phase ?? "STABLE");
      console.log("   AvgGoals   :", data.league_avg_goals);
      console.log(
        "   Jouables   :",
        data.playable_count,
        "/",
        data.total_matches,
      );
      data.predictions.forEach((p: any, i: number) => {
        const fire =
          p.home_dna?.is_on_fire || p.away_dna?.is_on_fire ? " 🔥" : "";
        console.log(
          `  [${i + 1}] ${String(p.home).padEnd(22)} vs ${String(p.away).padEnd(22)}` +
            ` | ${p.final_verdict ?? p.verdict ?? "?"}` +
            ` | ${(p.over6_prob_final * 100).toFixed(1)}%` +
            ` | ${p.dominant_score ?? "?"}` +
            fire,
        );
      });
      console.log("╔══════════════════════════════════════════╗");
      console.log("║         usePredict — FIN ✅              ║");
      console.log("╚══════════════════════════════════════════╝");

      setPredictions(data);
    } catch (e: unknown) {
      console.error("❌ Erreur prédiction :", e);
      setError(e instanceof Error ? e.message : "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  }

  return { runPrediction, loading, error };
}
