// // // "use client";

// // // import { useState } from "react";
// // // import { useVflStore } from "@/store/useVflStore";

// // // export function usePredict() {
// // //   const matches = useVflStore((s) => s.matches);
// // //   const fixtures = useVflStore((s) => s.fixtures);
// // //   const setPredictions = useVflStore((s) => s.setPredictions);
// // //   const [loading, setLoading] = useState(false);
// // //   const [error, setError] = useState<string | null>(null);

// // //   async function runPrediction() {
// // //     if (!matches.length) {
// // //       setError("Aucun historique disponible.");
// // //       return;
// // //     }
// // //     if (!fixtures?.fixtures?.length) {
// // //       setError("Aucun fixture chargé. Uploadez les matchs à venir.");
// // //       return;
// // //     }
// // //     setLoading(true);
// // //     setError(null);

// // //     try {
// // //       const res = await fetch("/api/predict", {
// // //         method: "POST",
// // //         headers: { "Content-Type": "application/json" },
// // //         body: JSON.stringify({
// // //           matches,
// // //           fixtures: fixtures.fixtures,
// // //           day: fixtures.day,
// // //         }),
// // //       });
// // //       const data = await res.json();
// // //       if (!data.success) throw new Error(data.error);
// // //       setPredictions(data.data);
// // //     } catch (e: unknown) {
// // //       setError(e instanceof Error ? e.message : "Erreur inconnue");
// // //     } finally {
// // //       setLoading(false);
// // //     }
// // //   }

// // //   return { runPrediction, loading, error };
// // // }

// // // "use client";

// // // import { useState } from "react";
// // // import { useVflStore } from "@/store/useVflStore";

// // // export function usePredict() {
// // //   const matches = useVflStore((s) => s.matches);
// // //   const fixtures = useVflStore((s) => s.fixtures);
// // //   const setPredictions = useVflStore((s) => s.setPredictions);
// // //   const [loading, setLoading] = useState(false);
// // //   const [error, setError] = useState<string | null>(null);

// // //   async function runPrediction() {
// // //     if (!matches.length) {
// // //       setError("Aucun historique disponible.");
// // //       return;
// // //     }
// // //     if (!fixtures?.fixtures?.length) {
// // //       setError("Aucun fixture chargé. Uploadez les matchs à venir.");
// // //       return;
// // //     }

// // //     setLoading(true);
// // //     setError(null);

// // //     try {
// // //       // ✅ Limiter le nombre de matchs pour réduire les tokens
// // //       const matchesToSend = matches
// // //         .slice(-30)
// // //         .filter(
// // //           (m) =>
// // //             m.home && m.away && m.home_goals != null && m.away_goals != null,
// // //         );

// // //       const fixturesToSend = fixtures.fixtures
// // //         .slice(0, 10)
// // //         .filter((f) => f.home && f.away);

// // //       if (matchesToSend.length < 10 || fixturesToSend.length < 1) {
// // //         throw new Error(
// // //           "Au moins 10 matchs historiques et 1 fixture valide sont requis.",
// // //         );
// // //       }

// // //       const res = await fetch("/api/predict", {
// // //         method: "POST",
// // //         headers: { "Content-Type": "application/json" },
// // //         body: JSON.stringify({
// // //           matches: matchesToSend,
// // //           fixtures: fixturesToSend,
// // //           day: fixtures.day,
// // //         }),
// // //       });

// // //       // ⚠️ Lire la réponse brute pour debug
// // //       const text = await res.text();
// // //       console.log("Réponse brute prédiction IA :", text);

// // //       // Parse après avoir vérifié
// // //       const data = JSON.parse(text);

// // //       if (!res.ok || !data.success) {
// // //         // Gestion spéciale du rate limit
// // //         if (data?.error?.code === "rate_limit_exceeded") {
// // //           throw new Error(
// // //             "Trop de requêtes IA envoyées, réessayez dans quelques secondes.",
// // //           );
// // //         }
// // //         throw new Error(
// // //           data?.error?.message || "Erreur inconnue lors de la prédiction",
// // //         );
// // //       }

// // //       setPredictions(data.data);
// // //     } catch (e: unknown) {
// // //       setError(e instanceof Error ? e.message : "Erreur inconnue");
// // //     } finally {
// // //       setLoading(false);
// // //     }
// // //   }

// // //   return { runPrediction, loading, error };
// // // }

// // "use client";

// // import { useState } from "react";
// // import { useVflStore } from "@/store/useVflStore";

// // export function usePredict() {
// //   const matches = useVflStore((s) => s.matches);
// //   const fixtures = useVflStore((s) => s.fixtures);
// //   const setPredictions = useVflStore((s) => s.setPredictions);
// //   const [loading, setLoading] = useState(false);
// //   const [error, setError] = useState<string | null>(null);

// //   async function runPrediction() {
// //     if (!matches.length) {
// //       setError("Aucun historique disponible.");
// //       return;
// //     }
// //     if (!fixtures?.fixtures?.length) {
// //       setError("Aucun fixture chargé. Uploadez les matchs à venir.");
// //       return;
// //     }

// //     setLoading(true);
// //     setError(null);

// //     try {
// //       const matchesToSend = matches
// //         .slice(-30)
// //         .filter(
// //           (m) =>
// //             m.home && m.away && m.home_goals != null && m.away_goals != null,
// //         );

// //       const fixturesToSend = fixtures.fixtures
// //         .slice(0, 10)
// //         .filter((f) => f.home && f.away);

// //       if (matchesToSend.length < 10 || fixturesToSend.length < 1) {
// //         throw new Error(
// //           "Au moins 10 matchs historiques et 1 fixture valide sont requis.",
// //         );
// //       }

// //       const res = await fetch("/api/predict", {
// //         method: "POST",
// //         headers: { "Content-Type": "application/json" },
// //         body: JSON.stringify({
// //           matches: matchesToSend,
// //           fixtures: fixturesToSend,
// //           day: fixtures.day,
// //         }),
// //       });

// //       const text = await res.text();
// //       console.log("Réponse brute prédiction IA :", text);

// //       const data = JSON.parse(text);

// //       // ✅ L'API retourne { day, predictions } directement — pas { success, data }
// //       if (!res.ok) {
// //         if (data?.error?.code === "rate_limit_exceeded") {
// //           throw new Error(
// //             "Trop de requêtes IA envoyées, réessayez dans quelques secondes.",
// //           );
// //         }
// //         throw new Error(data?.error || "Erreur serveur lors de la prédiction");
// //       }

// //       // ✅ data est déjà un PredictionResult { day, predictions }
// //       if (!data?.predictions?.length) {
// //         throw new Error("Aucune prédiction reçue.");
// //       }

// //       setPredictions(data); // ← directement data, pas data.data
// //     } catch (e: unknown) {
// //       console.error("❌ Erreur prédiction :", e);
// //       setError(e instanceof Error ? e.message : "Erreur inconnue");
// //     } finally {
// //       setLoading(false);
// //     }
// //   }

// //   return { runPrediction, loading, error };
// // }
// // // ::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// // "use client";

// // import { useState } from "react";
// // import { useVflStore } from "@/store/useVflStore";

// // export function usePredict() {
// //   const matches = useVflStore((s) => s.matches);
// //   const fixtures = useVflStore((s) => s.fixtures);
// //   const setPredictions = useVflStore((s) => s.setPredictions);
// //   const aiMode = useVflStore((s) => s.aiMode); // ← récupère le mode choisi

// //   const [loading, setLoading] = useState(false);
// //   const [error, setError] = useState<string | null>(null);

// //   async function runPrediction() {
// //     if (!matches.length) {
// //       setError("Aucun historique disponible.");
// //       return;
// //     }
// //     if (!fixtures?.fixtures?.length) {
// //       setError("Aucun fixture chargé. Uploadez les matchs à venir.");
// //       return;
// //     }

// //     setLoading(true);
// //     setError(null);

// //     try {
// //       const matchesToSend = matches.filter(
// //         (m) => m.home && m.away && m.home_goals != null && m.away_goals != null,
// //       );

// //       const fixturesToSend = fixtures.fixtures
// //         .slice(0, 10)
// //         .filter((f) => f.home && f.away);

// //       if (matchesToSend.length < 10 || fixturesToSend.length < 1) {
// //         throw new Error(
// //           "Au moins 10 matchs historiques et 1 fixture valide sont requis.",
// //         );
// //       }

// //       const res = await fetch("/api/predict", {
// //         method: "POST",
// //         headers: { "Content-Type": "application/json" },
// //         body: JSON.stringify({
// //           matches: matchesToSend,
// //           fixtures: fixturesToSend,
// //           day: fixtures.day,
// //           aiMode, // ← envoyé à l'API pour choisir le bon prompt
// //         }),
// //       });

// //       const text = await res.text();
// //       console.log("Réponse brute prédiction IA :", text);

// //       const data = JSON.parse(text);

// //       if (!res.ok) {
// //         if (data?.error?.code === "rate_limit_exceeded") {
// //           throw new Error(
// //             "Trop de requêtes IA envoyées, réessayez dans quelques secondes.",
// //           );
// //         }
// //         throw new Error(data?.error || "Erreur serveur lors de la prédiction");
// //       }

// //       if (!data?.predictions?.length) {
// //         throw new Error("Aucune prédiction reçue.");
// //       }

// //       setPredictions(data);
// //     } catch (e: unknown) {
// //       console.error("❌ Erreur prédiction :", e);
// //       setError(e instanceof Error ? e.message : "Erreur inconnue");
// //     } finally {
// //       setLoading(false);
// //     }
// //   }

// //   return { runPrediction, loading, error };
// // }

// "use client";

// import { useState } from "react";
// import { useVflStore } from "@/store/useVflStore";

// export function usePredict() {
//   const matches = useVflStore((s) => s.matches);
//   const fixtures = useVflStore((s) => s.fixtures);
//   const setPredictions = useVflStore((s) => s.setPredictions);
//   const aiMode = useVflStore((s) => s.aiMode);

//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);

//   async function runPrediction() {
//     if (!matches.length) {
//       setError("Aucun historique disponible.");
//       return;
//     }
//     if (!fixtures?.fixtures?.length) {
//       setError("Aucun fixture chargé. Uploadez les matchs à venir.");
//       return;
//     }

//     setLoading(true);
//     setError(null);

//     try {
//       // ─── ÉTAPE 1 : Filtrer les matchs valides ────────────────────────────
//       const validMatches = matches.filter(
//         (m) => m.home && m.away && m.home_goals != null && m.away_goals != null,
//       );

//       // ─── ÉTAPE 2 : Déduplication intelligente ────────────────────────────
//       // Un doublon = même equipeA vs equipeB avec même score, peu importe la journée
//       // Exemple : J06 Brentford 3-1 ManBlue == J07 Brentford 3-1 ManBlue → doublon OCR
//       //
//       // STRATÉGIE : garder le match avec le numéro de journée le plus ÉLEVÉ
//       // (la journée la plus récente = la vraie, l'autre = scan en double)
//       //
//       // Clé = home + away + home_goals + away_goals
//       const bestByScore = new Map<string, (typeof validMatches)[0]>();

//       for (const m of validMatches) {
//         const key = `${m.home}|${m.away}|${m.home_goals}|${m.away_goals}`;
//         const existing = bestByScore.get(key);
//         if (!existing || m.day > existing.day) {
//           // garde le plus récent si même score
//           bestByScore.set(key, m);
//         }
//       }

//       const matchesToSend = Array.from(bestByScore.values()).sort(
//         (a, b) => a.day - b.day, // trier par journée croissante
//       );

//       const duplicatesRemoved = validMatches.length - matchesToSend.length;

//       const fixturesToSend = fixtures.fixtures
//         .slice(0, 10)
//         .filter((f) => f.home && f.away);

//       // ─── LOG 1 : Résumé ──────────────────────────────────────────────────
//       console.log("╔══════════════════════════════════════════╗");
//       console.log("║         usePredict — ENVOI API           ║");
//       console.log("╚══════════════════════════════════════════╝");
//       console.log("📦 matches dans le store    :", matches.length);
//       console.log("📦 après filtre validité    :", validMatches.length);
//       console.log(
//         "📦 après déduplication      :",
//         matchesToSend.length,
//         duplicatesRemoved > 0
//           ? `✂️ (${duplicatesRemoved} doublons OCR supprimés)`
//           : "✅ (aucun doublon)",
//       );
//       console.log("📦 fixturesToSend           :", fixturesToSend.length);
//       console.log("📦 day                      :", fixtures.day);
//       console.log("📦 aiMode                   :", aiMode);

//       // ─── LOG 2 : Afficher les doublons détectés ──────────────────────────
//       if (duplicatesRemoved > 0) {
//         console.log(
//           `\n✂️ DOUBLONS OCR DÉTECTÉS ET SUPPRIMÉS (${duplicatesRemoved}) :`,
//         );
//         const seenLog = new Map<string, (typeof validMatches)[0]>();
//         for (const m of validMatches) {
//           const key = `${m.home}|${m.away}|${m.home_goals}|${m.away_goals}`;
//           const existing = seenLog.get(key);
//           if (existing) {
//             const kept = m.day > existing.day ? m : existing;
//             const dropped = m.day > existing.day ? existing : m;
//             console.log(
//               `  ✂️ J${dropped.day} ${dropped.home} ${dropped.home_goals}-${dropped.away_goals} ${dropped.away}` +
//                 ` → supprimé (gardé J${kept.day})`,
//             );
//           } else {
//             seenLog.set(key, m);
//           }
//         }
//       }

//       // ─── LOG 3 : Liste complète des matchs envoyés ──────────────────────
//       console.log("\n📋 MATCHS ENVOYÉS À GROQ (propres) :");
//       matchesToSend.forEach((m, i) => {
//         console.log(
//           `  [${String(i + 1).padStart(3, "0")}] J${String(m.day).padStart(2, "0")} | ${String(m.home).padEnd(22)} ${m.home_goals} - ${m.away_goals}  ${m.away}`,
//         );
//       });

//       // ─── LOG 4 : Fixtures ────────────────────────────────────────────────
//       console.log("\n🔮 FIXTURES À PRÉDIRE :");
//       fixturesToSend.forEach((f, i) => {
//         console.log(`  [${i + 1}] ${f.home} vs ${f.away}`);
//       });

//       // ─── LOG 5 : Taille payload ──────────────────────────────────────────
//       const payload = {
//         matches: matchesToSend,
//         fixtures: fixturesToSend,
//         day: fixtures.day,
//         aiMode,
//       };
//       const payloadSize = JSON.stringify(payload).length;
//       console.log(
//         `\n📏 Taille payload : ${payloadSize} caractères (~${Math.round(payloadSize / 4)} tokens)`,
//       );

//       if (matchesToSend.length < 10 || fixturesToSend.length < 1) {
//         throw new Error(
//           "Au moins 10 matchs historiques et 1 fixture valide sont requis.",
//         );
//       }

//       console.log("\n🚀 Envoi vers /api/predict...\n");

//       const res = await fetch("/api/predict", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });

//       const text = await res.text();

//       // ─── LOG 6 : Réponse brute ───────────────────────────────────────────
//       console.log("📨 Réponse brute API (600 premiers chars) :");
//       console.log(text.slice(0, 600));

//       const data = JSON.parse(text);

//       if (!res.ok) {
//         if (data?.error?.code === "rate_limit_exceeded") {
//           throw new Error(
//             "Trop de requêtes IA envoyées, réessayez dans quelques secondes.",
//           );
//         }
//         throw new Error(data?.error || "Erreur serveur lors de la prédiction");
//       }

//       if (!data?.predictions?.length) {
//         throw new Error("Aucune prédiction reçue.");
//       }

//       // ─── LOG 7 : Prédictions reçues ──────────────────────────────────────
//       console.log("\n✅ PRÉDICTIONS REÇUES :", data.predictions.length);
//       data.predictions.forEach((p: any, i: number) => {
//         console.log(
//           `  [${i + 1}] ${String(p.home).padEnd(22)} vs ${String(p.away).padEnd(22)}` +
//             ` → ${String(p.predicted_winner ?? "?")
//               .toUpperCase()
//               .padEnd(4)}` +
//             ` | top: ${p.top_scores?.[0]?.score ?? "?"}` +
//             ` | h2h: ${p.h2h_repeat ?? false}` +
//             ` | logic: ${String(p.logic_applied ?? "").slice(0, 50)}`,
//         );
//       });
//       console.log("╔══════════════════════════════════════════╗");
//       console.log("║         usePredict — FIN ✅              ║");
//       console.log("╚══════════════════════════════════════════╝");

//       setPredictions(data);
//     } catch (e: unknown) {
//       console.error("❌ Erreur prédiction :", e);
//       setError(e instanceof Error ? e.message : "Erreur inconnue");
//     } finally {
//       setLoading(false);
//     }
//   }

//   return { runPrediction, loading, error };
// }

// "use client";

// import { useState } from "react";
// import { useVflStore } from "@/store/useVflStore";

// export function usePredict() {
//   const matches = useVflStore((s) => s.matches);
//   const fixtures = useVflStore((s) => s.fixtures);
//   const seasonHistory = useVflStore((s) => s.seasonHistory);
//   const setPredictions = useVflStore((s) => s.setPredictions);
//   const aiMode = useVflStore((s) => s.aiMode);
//   const eventCategoryId = useVflStore((s) => s.eventCategoryId);

//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);

//   async function runPrediction() {
//     if (!matches.length) {
//       setError("Aucun historique disponible.");
//       return;
//     }
//     if (!fixtures?.day) {
//       setError("Aucune journée définie.");
//       return;
//     }
//     if (!eventCategoryId?.trim()) {
//       setError("Event Category ID manquant.");
//       return;
//     }
//     if (!seasonHistory?.fixtures?.length) {
//       setError(
//         "Historique non chargé — cliquez sur 'Charger l'historique' d'abord.",
//       );
//       return;
//     }

//     setLoading(true);
//     setError(null);

//     try {
//       // ─── Filtrer et dédupliquer les matchs ───────────────────────────────
//       const validMatches = matches.filter(
//         (m) => m.home && m.away && m.home_goals != null && m.away_goals != null,
//       );

//       const bestByScore = new Map<string, (typeof validMatches)[0]>();
//       for (const m of validMatches) {
//         const key = `${m.home}|${m.away}|${m.home_goals}|${m.away_goals}`;
//         const existing = bestByScore.get(key);
//         if (!existing || m.day > existing.day) bestByScore.set(key, m);
//       }

//       const matchesToSend = Array.from(bestByScore.values()).sort(
//         (a, b) => a.day - b.day,
//       );
//       const duplicatesRemoved = validMatches.length - matchesToSend.length;
//       const fixturesFromStore = seasonHistory.fixtures;

//       // ─── LOGS ────────────────────────────────────────────────────────────
//       console.log("╔══════════════════════════════════════════╗");
//       console.log("║         usePredict — ENVOI API           ║");
//       console.log("╚══════════════════════════════════════════╝");
//       console.log(
//         "📦 matches             :",
//         matchesToSend.length,
//         duplicatesRemoved > 0
//           ? `(${duplicatesRemoved} doublons supprimés)`
//           : "",
//       );
//       console.log(
//         "📦 fixtures historique :",
//         fixturesFromStore.length,
//         `(${seasonHistory.completedRounds} rounds)`,
//       );
//       console.log("📦 day                 :", fixtures.day);
//       console.log("📦 aiMode              :", aiMode);
//       console.log("📦 eventCategoryId     :", eventCategoryId);
//       console.log("📦 phase détectée      :", seasonHistory.nextPhase);

//       matchesToSend.forEach((m, i) => {
//         console.log(
//           `  [${String(i + 1).padStart(3, "0")}] J${String(m.day).padStart(2, "0")} | ${String(m.home).padEnd(22)} ${m.home_goals}-${m.away_goals} ${m.away}`,
//         );
//       });

//       if (matchesToSend.length < 10) {
//         throw new Error("Au moins 10 matchs historiques sont requis.");
//       }

//       // ─── Payload — fixtures viennent du store (déjà chargés) ─────────────
//       const payload = {
//         matches: matchesToSend,
//         fixtures: fixturesFromStore, // ← fixtures du store, pas de re-fetch
//         day: fixtures.day,
//         aiMode,
//         eventCategoryId: eventCategoryId.trim(),
//         parentEventCategoryId: "8035",
//       };

//       console.log(`\n📏 Payload : ${JSON.stringify(payload).length} chars`);
//       console.log("🚀 Envoi vers /api/predict...\n");

//       const res = await fetch("/api/predict", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });

//       const text = await res.text();
//       console.log("📨 Réponse brute (600 chars) :", text.slice(0, 600));

//       const data = JSON.parse(text);

//       if (!res.ok) {
//         if (data?.error?.code === "rate_limit_exceeded")
//           throw new Error(
//             "Trop de requêtes IA, réessayez dans quelques secondes.",
//           );
//         throw new Error(data?.error || "Erreur serveur lors de la prédiction");
//       }

//       if (!data?.predictions?.length)
//         throw new Error("Aucune prédiction reçue.");

//       console.log("\n✅ PRÉDICTIONS REÇUES :", data.predictions.length);
//       console.log("   Phase :", data.algorithm_phase ?? "STABLE");
//       data.predictions.forEach((p: any, i: number) => {
//         console.log(
//           `  [${i + 1}] ${String(p.home).padEnd(22)} vs ${String(p.away).padEnd(22)} → ${String(p.predicted_winner ?? "?").toUpperCase()} | top: ${p.top_scores?.[0]?.score ?? "?"} | conf: ${p.confidence ?? "?"}`,
//         );
//       });
//       console.log("╔══════════════════════════════════════════╗");
//       console.log("║         usePredict — FIN ✅              ║");
//       console.log("╚══════════════════════════════════════════╝");

//       setPredictions(data);
//     } catch (e: unknown) {
//       console.error("❌ Erreur prédiction :", e);
//       setError(e instanceof Error ? e.message : "Erreur inconnue");
//     } finally {
//       setLoading(false);
//     }
//   }

//   return { runPrediction, loading, error };
// }
"use client";

import { useState } from "react";
import { useVflStore } from "@/store/useVflStore";

export function usePredict() {
  const matches = useVflStore((s) => s.matches);
  const fixtures = useVflStore((s) => s.fixtures);
  const seasonHistory = useVflStore((s) => s.seasonHistory);
  const setPredictions = useVflStore((s) => s.setPredictions);
  const aiMode = useVflStore((s) => s.aiMode);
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
      // ─── Filtrer et dédupliquer les matchs ───────────────────────────────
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

      // ─── Fixtures à prédire (OCR) — minimal ──────────────────────────────
      const fixturesOCR = (fixtures?.fixtures ?? []).map((f) => ({
        home: f.home,
        away: f.away,
      }));

      // ─── Stats agrégées sur TOUT l'historique ────────────────────────────
      const totalGoals = matchesToSend.reduce(
        (s, m) => s + m.home_goals + m.away_goals,
        0,
      );
      const seasonStats = {
        totalMatches: matchesToSend.length,
        completedRounds: seasonHistory.completedRounds,
        avgGoals:
          matchesToSend.length > 0
            ? (totalGoals / matchesToSend.length).toFixed(2)
            : "0.00",
        bttsRate: Math.round(
          (matchesToSend.filter((m) => m.home_goals >= 1 && m.away_goals >= 1)
            .length /
            matchesToSend.length) *
            100,
        ),
        over35Rate: Math.round(
          (matchesToSend.filter((m) => m.home_goals + m.away_goals > 3).length /
            matchesToSend.length) *
            100,
        ),
        homeWinRate: Math.round(
          (matchesToSend.filter((m) => m.home_goals > m.away_goals).length /
            matchesToSend.length) *
            100,
        ),
        drawRate: Math.round(
          (matchesToSend.filter((m) => m.home_goals === m.away_goals).length /
            matchesToSend.length) *
            100,
        ),
        awayWinRate: Math.round(
          (matchesToSend.filter((m) => m.away_goals > m.home_goals).length /
            matchesToSend.length) *
            100,
        ),
        phase: seasonHistory.nextPhase ?? "STABLE",
      };

      // ─── LOGS ────────────────────────────────────────────────────────────
      console.log("╔══════════════════════════════════════════╗");
      console.log("║         usePredict — ENVOI API           ║");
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
        `(matchs à prédire)`,
      );
      console.log("📦 day                 :", fixtures.day);
      console.log("📦 aiMode              :", aiMode);
      console.log("📦 eventCategoryId     :", eventCategoryId);
      console.log("📦 phase détectée      :", seasonHistory.nextPhase);

      // ─── Log stats saison ─────────────────────────────────────────────
      console.log(`\n${"═".repeat(70)}`);
      console.log(
        `  STATS SAISON — ${seasonStats.totalMatches} matchs / ${seasonStats.completedRounds} rounds`,
      );
      console.log(`${"═".repeat(70)}`);
      console.log(`  Avg buts  : ${seasonStats.avgGoals}`);
      console.log(`  BTTS      : ${seasonStats.bttsRate}%`);
      console.log(`  Over 3.5  : ${seasonStats.over35Rate}%`);
      console.log(
        `  Dom.win   : ${seasonStats.homeWinRate}% | Nul: ${seasonStats.drawRate}% | Ext: ${seasonStats.awayWinRate}%`,
      );
      console.log(`  Phase     : ${seasonStats.phase}`);
      console.log(`${"═".repeat(70)}`);

      // ─── Log historique complet ───────────────────────────────────────
      console.log(`\n${"═".repeat(70)}`);
      console.log(
        `  HISTORIQUE COMPLET ENVOYÉ — ${matchesToSend.length} matchs`,
      );
      console.log(`${"═".repeat(70)}`);
      matchesToSend.forEach((m, i) => {
        console.log(
          `  [${String(i + 1).padStart(3, "0")}] J${String(m.day).padStart(2, "0")} | ` +
            `${String(m.home).padEnd(22)} ${m.home_goals}-${m.away_goals}  ${m.away}`,
        );
      });
      console.log(`${"═".repeat(70)}`);

      // ─── Log matchs à prédire ─────────────────────────────────────────
      console.log(`\n${"═".repeat(70)}`);
      console.log(
        `  MATCHS À PRÉDIRE — J${fixtures.day} — ${fixturesOCR.length} matchs`,
      );
      console.log(`${"═".repeat(70)}`);
      fixturesOCR.forEach((f, i) => {
        console.log(
          `  [${String(i + 1).padStart(2, "0")}] ${String(f.home).padEnd(22)} vs  ${f.away}`,
        );
      });
      console.log(`${"═".repeat(70)}`);

      if (matchesToSend.length < 10) {
        throw new Error("Au moins 10 matchs historiques sont requis.");
      }

      // ─── Payload ─────────────────────────────────────────────────────────
      const payload = {
        matches: matchesToSend, // ← historique complet
        fixtures: fixturesOCR, // ← matchs à prédire (OCR)
        seasonStats, // ← stats agrégées
        day: fixtures.day,
        aiMode,
        eventCategoryId: eventCategoryId.trim(),
        parentEventCategoryId: "8035",
      };

      console.log(`\n📏 Payload : ${JSON.stringify(payload).length} chars`);
      console.log("🚀 Envoi vers /api/predict...\n");

      const res = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const text = await res.text();
      console.log("📨 Réponse brute (600 chars) :", text.slice(0, 600));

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

      console.log("\n✅ PRÉDICTIONS REÇUES :", data.predictions.length);
      console.log("   Phase :", data.algorithm_phase ?? "STABLE");
      data.predictions.forEach((p: any, i: number) => {
        console.log(
          `  [${i + 1}] ${String(p.home).padEnd(22)} vs ${String(p.away).padEnd(22)} → ${String(p.predicted_winner ?? "?").toUpperCase()} | top: ${p.top_scores?.[0]?.score ?? "?"} | conf: ${p.confidence ?? "?"}`,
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
