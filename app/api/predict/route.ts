// // // import { NextRequest, NextResponse } from "next/server";
// // // import { groqAnalysis, extractJSON } from "@/lib/groq";
// // // import { buildPredictionPrompt } from "@/lib/prompts";
// // // import type { Match, Fixture, PredictionResult } from "@/types";

// // // export async function POST(req: NextRequest) {
// // //   try {
// // //     const { matches, fixtures, day } = (await req.json()) as {
// // //       matches: Match[];
// // //       fixtures: Fixture[];
// // //       day: number;
// // //     };
// // //     if (!matches?.length || !fixtures?.length || !day)
// // //       return NextResponse.json(
// // //         { error: "matches, fixtures et day requis" },
// // //         { status: 400 },
// // //       );

// // //     const raw = await groqAnalysis(
// // //       buildPredictionPrompt(matches, fixtures, day),
// // //     );
// // //     const data = extractJSON<PredictionResult>(raw);
// // //     return NextResponse.json({ success: true, data });
// // //   } catch (e: unknown) {
// // //     return NextResponse.json({ error: (e as Error).message }, { status: 500 });
// // //   }
// // // }

// // import { NextRequest, NextResponse } from "next/server";
// // import { buildStats, simulateFixture } from "@/lib/engine";
// // import { groqAnalysis, extractJSON } from "@/lib/groq";
// // import { buildPredictionPrompt } from "@/lib/prompts";
// // import type {
// //   Match,
// //   Fixture,
// //   MatchPrediction,
// //   PredictionResult,
// // } from "@/types";

// // /* =========================
// //    NORMALIZE
// // ========================= */
// // function normalize(name: string) {
// //   try {
// //     return name?.toLowerCase().replace(/\s+/g, "").replace(/\./g, "").trim();
// //   } catch (err) {
// //     console.warn("Normalization failed for:", name, err);
// //     return name;
// //   }
// // }

// // export async function POST(req: NextRequest) {
// //   console.log("===== START PREDICTION API =====");

// //   try {
// //     const body = await req.json();
// //     console.log("BODY RECEIVED:", JSON.stringify(body, null, 2));

// //     const { matches, fixtures, day } = body ?? {};

// //     /* =========================
// //        VALIDATION
// //     ========================= */
// //     try {
// //       console.log("Validating input...");
// //       if (!Array.isArray(matches) || matches.length === 0) {
// //         throw new Error("matches missing or invalid");
// //       }
// //       if (!Array.isArray(fixtures) || fixtures.length === 0) {
// //         throw new Error("fixtures missing or invalid");
// //       }
// //       if (!day) {
// //         throw new Error("day missing");
// //       }
// //     } catch (validationError) {
// //       console.error("Validation error:", validationError);
// //       return NextResponse.json(
// //         { error: (validationError as Error).message },
// //         { status: 400 },
// //       );
// //     }

// //     /* =========================
// //        LOCAL ENGINE BASELINE
// //     ========================== */
// //     let stats: any = null;
// //     try {
// //       console.log("Building team stats...");
// //       stats = buildStats(matches as Match);
// //       console.log("Stats built:", stats);
// //     } catch (statsError) {
// //       console.error("Failed to build stats:", statsError);
// //       throw statsError;
// //     }

// //     let basePredictions: any[] = [];
// //     try {
// //       console.log("Running baseline simulations...");
// //       basePredictions = fixtures.map((f: Fixture) => {
// //         try {
// //           const result = simulateFixture(f, stats, 2000);
// //           console.log(`Simulation for ${f.home} vs ${f.away}:`, result);
// //           return { home: f.home, away: f.away, ...result };
// //         } catch (simError) {
// //           console.warn("Simulation failed for fixture:", f, simError);
// //           return {
// //             home: f.home,
// //             away: f.away,
// //             home_win_prob: 0,
// //             draw_prob: 0,
// //             away_win_prob: 0,
// //             over_25_prob: 0,
// //             under_25_prob: 0,
// //             btts_prob: 0,
// //             top_scores: [],
// //           };
// //         }
// //       });
// //       console.log("Base predictions generated:", basePredictions);
// //     } catch (baselineError) {
// //       console.error("Baseline simulation error:", baselineError);
// //       throw baselineError;
// //     }

// //     /* =========================
// //        AI ADVANCED ANALYSIS
// //     ========================= */
// //     let aiResult: any = null;
// //     try {
// //       console.log("Building AI prompt...");
// //       const prompt = buildPredictionPrompt(
// //         matches as Match[],
// //         fixtures as Fixture[],
// //         day,
// //       );
// //       console.log("Prompt length:", prompt.length);

// //       try {
// //         console.log("Sending data to AI...");
// //         const raw = await groqAnalysis(prompt);
// //         console.log("Raw AI response:", raw?.slice(0, 500));
// //         aiResult = extractJSON(raw);
// //         console.log("AI JSON parsed:", aiResult);
// //       } catch (aiError) {
// //         console.warn("AI failed, fallback to engine only:", aiError);
// //       }
// //     } catch (promptError) {
// //       console.error("Prompt building failed:", promptError);
// //     }

// //     /* =========================
// //        FORMAT FINAL OUTPUT
// //     ========================== */
// //     let finalPredictions: MatchPrediction[] = [];

// //     try {
// //       console.log("Formatting final predictions...");

// //       if (aiResult?.predictions && Array.isArray(aiResult.predictions)) {
// //         finalPredictions = aiResult.predictions.map((p: any) => {
// //           try {
// //             // Vérification et normalisation des probabilités over 2.5
// //             const over25 =
// //               typeof p.over25_prob === "number"
// //                 ? p.over25_prob
// //                 : typeof p.over_25_prob === "number"
// //                   ? p.over_25_prob
// //                   : null;

// //             const under25 =
// //               over25 !== null ? Math.max(0, Math.min(100, 100 - over25)) : 0;

// //             // Préparation de la prédiction finale
// //             return {
// //               home: p.home,
// //               away: p.away,
// //               home_win_prob: p.home_win_prob ?? 0,
// //               draw_prob: p.draw_prob ?? 0,
// //               away_win_prob: p.away_win_prob ?? 0,
// //               over_25_prob: over25 ?? 0,
// //               under_25_prob: under25,
// //               btts_prob: p.btts_prob ?? 0,
// //               predicted_winner: p.predicted_winner ?? "draw",
// //               top_scores: p.top_scores ?? [],
// //               confidence: p.confidence ?? "medium",
// //               advice: p.volatility_flag
// //                 ? "Match potentiellement instable. Prudence recommandée."
// //                 : "Modèle statistique stable.",
// //             };
// //           } catch (mapError) {
// //             console.warn("Mapping AI prediction failed:", p, mapError);
// //             return {
// //               home: p.home,
// //               away: p.away,
// //               home_win_prob: p.home_win_prob ?? 0,
// //               draw_prob: p.draw_prob ?? 0,
// //               away_win_prob: p.away_win_prob ?? 0,
// //               over_25_prob: 0,
// //               under_25_prob: 0,
// //               btts_prob: 0,
// //               predicted_winner: "draw",
// //               top_scores: [],
// //               confidence: "low",
// //               advice: "Données AI incomplètes.",
// //             };
// //           }
// //         });
// //       } else {
// //         console.log("AI unavailable or invalid, using fallback predictions...");
// //         finalPredictions = basePredictions.map((p: any) => {
// //           const max = Math.max(p.home_win_prob, p.draw_prob, p.away_win_prob);
// //           let predicted: "home" | "draw" | "away" = "draw";
// //           if (p.home_win_prob === max) predicted = "home";
// //           if (p.away_win_prob === max) predicted = "away";

// //           const over25 =
// //             typeof p.over_25_prob === "number" ? p.over_25_prob : 0;
// //           const under25 = Math.max(0, Math.min(100, 100 - over25));

// //           return {
// //             home: p.home,
// //             away: p.away,
// //             home_win_prob: p.home_win_prob,
// //             draw_prob: p.draw_prob,
// //             away_win_prob: p.away_win_prob,
// //             over_25_prob: over25,
// //             under_25_prob: under25,
// //             btts_prob: p.btts_prob,
// //             predicted_winner: predicted,
// //             top_scores: p.top_scores,
// //             confidence: "medium",
// //             advice: "Analyse basée sur moteur Poisson + Elo.",
// //           };
// //         });
// //       }

// //       console.log("Final predictions ready:", finalPredictions);
// //     } catch (formatError) {
// //       console.error("Final formatting error:", formatError);
// //       throw formatError;
// //     }
// //     const response: PredictionResult = { day, predictions: finalPredictions };
// //     console.log("===== END SUCCESS =====");
// //     return NextResponse.json(response);
// //   } catch (e: any) {
// //     console.error("===== ERROR OCCURRED =====");
// //     console.error("Message:", e.message);
// //     console.error("Stack:", e.stack);

// //     return NextResponse.json(
// //       {
// //         error: e.message,
// //         stack: process.env.NODE_ENV === "development" ? e.stack : undefined,
// //       },
// //       { status: 500 },
// //     );
// //   }
// // // }
// // import { NextRequest, NextResponse } from "next/server";
// // import { buildStats, simulateFixture } from "@/lib/engine";
// // import { groqAnalysis, extractJSON } from "@/lib/groq";
// // import { buildPredictionPrompt } from "@/lib/predictionPrompts"; // ← nouveau chemin
// // import type {
// //   Match,
// //   Fixture,
// //   MatchPrediction,
// //   PredictionResult,
// // } from "@/types";
// // import type { AIMode } from "@/types/aiMode";

// // export async function POST(req: NextRequest) {
// //   console.log("===== START PREDICTION API =====");

// //   try {
// //     const body = await req.json();
// //     const { matches, fixtures, day, aiMode = "full" } = body ?? {};

// //     /* =========================
// //        VALIDATION
// //     ========================= */
// //     if (!Array.isArray(matches) || matches.length === 0)
// //       return NextResponse.json(
// //         { error: "matches missing or invalid" },
// //         { status: 400 },
// //       );
// //     if (!Array.isArray(fixtures) || fixtures.length === 0)
// //       return NextResponse.json(
// //         { error: "fixtures missing or invalid" },
// //         { status: 400 },
// //       );
// //     if (!day)
// //       return NextResponse.json({ error: "day missing" }, { status: 400 });

// //     console.log(`Mode IA sélectionné : ${aiMode}`);

// //     /* =========================
// //        LOCAL ENGINE BASELINE
// //     ========================= */
// //     const stats = buildStats(matches as Match[]);

// //     const basePredictions = fixtures.map((f: Fixture) => {
// //       try {
// //         return {
// //           home: f.home,
// //           away: f.away,
// //           ...simulateFixture(f, stats, 2000),
// //         };
// //       } catch {
// //         return {
// //           home: f.home,
// //           away: f.away,
// //           home_win_prob: 0,
// //           draw_prob: 0,
// //           away_win_prob: 0,
// //           over_25_prob: 0,
// //           under_25_prob: 0,
// //           btts_prob: 0,
// //           top_scores: [],
// //         };
// //       }
// //     });

// //     /* =========================
// //        AI ADVANCED ANALYSIS
// //     ========================= */
// //     let aiResult: any = null;

// //     try {
// //       // ← buildPredictionPrompt reçoit maintenant aiMode et retourne le bon prompt
// //       const prompt = buildPredictionPrompt(
// //         matches as Match[],
// //         fixtures as Fixture[],
// //         day,
// //         aiMode as AIMode,
// //       );

// //       console.log(`Prompt length (${aiMode}):`, prompt.length);

// //       const raw = await groqAnalysis(prompt);
// //       console.log("Raw AI response:", raw?.slice(0, 500));
// //       aiResult = extractJSON(raw);
// //     } catch (aiError) {
// //       console.warn("AI failed, fallback to engine only:", aiError);
// //     }

// //     /* =========================
// //        FORMAT FINAL OUTPUT
// //     ========================= */
// //     let finalPredictions: MatchPrediction[];

// //     if (aiResult?.predictions && Array.isArray(aiResult.predictions)) {
// //       finalPredictions = aiResult.predictions.map((p: any) => {
// //         const over25 =
// //           typeof p.over25_prob === "number"
// //             ? p.over25_prob
// //             : typeof p.over_25_prob === "number"
// //               ? p.over_25_prob
// //               : 0;

// //         return {
// //           home: p.home,
// //           away: p.away,
// //           home_win_prob: p.home_win_prob ?? 0,
// //           draw_prob: p.draw_prob ?? 0,
// //           away_win_prob: p.away_win_prob ?? 0,
// //           over_25_prob: over25,
// //           under_25_prob: Math.max(0, Math.min(100, 100 - over25)),
// //           btts_prob: p.btts_prob ?? 0,
// //           predicted_winner: p.predicted_winner ?? "draw",
// //           top_scores: p.top_scores ?? [],
// //           confidence: p.confidence ?? "medium",
// //           advice: p.volatility_flag
// //             ? "Match potentiellement instable. Prudence recommandée."
// //             : `Analyse ${aiMode.toUpperCase()} — modèle statistique stable.`,
// //         };
// //       });
// //     } else {
// //       // Fallback moteur local
// //       finalPredictions = basePredictions.map((p: any) => {
// //         const max = Math.max(p.home_win_prob, p.draw_prob, p.away_win_prob);
// //         const predicted: "home" | "draw" | "away" =
// //           p.home_win_prob === max
// //             ? "home"
// //             : p.away_win_prob === max
// //               ? "away"
// //               : "draw";

// //         return {
// //           home: p.home,
// //           away: p.away,
// //           home_win_prob: p.home_win_prob,
// //           draw_prob: p.draw_prob,
// //           away_win_prob: p.away_win_prob,
// //           over_25_prob: p.over_25_prob ?? 0,
// //           under_25_prob: Math.max(
// //             0,
// //             Math.min(100, 100 - (p.over_25_prob ?? 0)),
// //           ),
// //           btts_prob: p.btts_prob,
// //           predicted_winner: predicted,
// //           top_scores: p.top_scores,
// //           confidence: "medium",
// //           advice: "Analyse basée sur moteur Poisson + Elo (fallback).",
// //         };
// //       });
// //     }

// //     const response: PredictionResult = { day, predictions: finalPredictions };
// //     console.log("===== END SUCCESS =====");
// //     return NextResponse.json(response);
// //   } catch (e: any) {
// //     console.error("===== ERROR =====", e.message);
// //     return NextResponse.json(
// //       {
// //         error: e.message,
// //         stack: process.env.NODE_ENV === "development" ? e.stack : undefined,
// //       },
// //       { status: 500 },
// //     );
// //   }
// // // }
// // import { NextRequest, NextResponse } from "next/server";
// // import { buildStats, simulateFixture } from "@/lib/engine";
// // import { groqAnalysis, extractJSON } from "@/lib/groq";
// // import { buildPredictionPrompt } from "@/lib/predictionPrompts";
// // import type {
// //   Match,
// //   Fixture,
// //   MatchPrediction,
// //   PredictionResult,
// // } from "@/types";
// // import type { AIMode } from "@/types/aiMode";

// // export async function POST(req: NextRequest) {
// //   console.log("╔══════════════════════════════════════╗");
// //   console.log("║      START PREDICTION API            ║");
// //   console.log("╚══════════════════════════════════════╝");

// //   try {
// //     const body = await req.json();
// //     const { matches, fixtures, day, aiMode = "full" } = body ?? {};

// //     // ─── LOG 1 : Ce qui arrive dans le body ───────────────────────────────────
// //     console.log("📥 BODY REÇU:");
// //     console.log("  → matches.length :", matches?.length ?? "❌ UNDEFINED");
// //     console.log("  → fixtures.length:", fixtures?.length ?? "❌ UNDEFINED");
// //     console.log("  → day            :", day ?? "❌ UNDEFINED");
// //     console.log(
// //       "  → aiMode         :",
// //       aiMode,
// //       aiMode === "full" ? "(défaut)" : "← MODE CHOISI PAR USER",
// //     );

// //     /* VALIDATION */
// //     if (!Array.isArray(matches) || matches.length === 0)
// //       return NextResponse.json(
// //         { error: "matches missing or invalid" },
// //         { status: 400 },
// //       );
// //     if (!Array.isArray(fixtures) || fixtures.length === 0)
// //       return NextResponse.json(
// //         { error: "fixtures missing or invalid" },
// //         { status: 400 },
// //       );
// //     if (!day)
// //       return NextResponse.json({ error: "day missing" }, { status: 400 });

// //     console.log("✅ VALIDATION OK");

// //     /* ENGINE BASELINE */
// //     console.log("\n📊 ÉTAPE 1 — Moteur local...");
// //     const stats = buildStats(matches as Match[]);
// //     const basePredictions = fixtures.map((f: Fixture) => {
// //       try {
// //         return {
// //           home: f.home,
// //           away: f.away,
// //           ...simulateFixture(f, stats, 2000),
// //         };
// //       } catch {
// //         return {
// //           home: f.home,
// //           away: f.away,
// //           home_win_prob: 0,
// //           draw_prob: 0,
// //           away_win_prob: 0,
// //           over_25_prob: 0,
// //           under_25_prob: 0,
// //           btts_prob: 0,
// //           top_scores: [],
// //         };
// //       }
// //     });
// //     console.log("✅ basePredictions OK:", basePredictions.length, "matchs");

// //     /* PROMPT BUILDING */
// //     console.log("\n🧠 ÉTAPE 2 — Prompt IA...");
// //     console.log("  → Mode utilisé pour le prompt:", aiMode);

// //     const prompt = buildPredictionPrompt(
// //       matches as Match[],
// //       fixtures as Fixture[],
// //       day,
// //       aiMode as AIMode,
// //     );

// //     // ─── LOG 2 : Vérifier que le bon prompt est utilisé ───────────────────────
// //     console.log("✅ Prompt construit");
// //     console.log("  → Longueur:", prompt.length, "caractères");
// //     console.log("  → ---- DÉBUT DU PROMPT (300 premiers chars) ----");
// //     console.log(prompt.slice(0, 300));
// //     console.log("  → ---- FIN EXTRAIT ----");

// //     /* AI CALL */
// //     console.log("\n🤖 ÉTAPE 3 — Appel Groq...");
// //     let aiResult: any = null;

// //     try {
// //       const raw = await groqAnalysis(prompt);
// //       console.log("✅ Réponse brute reçue, longueur:", raw?.length ?? 0);
// //       console.log("  → ---- DÉBUT RÉPONSE BRUTE ----");
// //       console.log(raw?.slice(0, 600));
// //       console.log("  → ---- FIN EXTRAIT ----");

// //       aiResult = extractJSON(raw);

// //       // ─── LOG 3 : Vérifier ce que l'IA a retourné ──────────────────────────
// //       console.log("✅ JSON extrait");
// //       console.log(
// //         "  → algorithm_phase:",
// //         aiResult?.algorithm_phase ?? "❌ NON DÉFINI",
// //       );
// //       console.log("  → goal_flow:", JSON.stringify(aiResult?.goal_flow ?? {}));
// //       console.log(
// //         "  → predictions count:",
// //         aiResult?.predictions?.length ?? "❌ 0",
// //       );

// //       if (aiResult?.predictions?.length) {
// //         const p0 = aiResult.predictions[0];
// //         console.log(
// //           "  → predictions[0]:",
// //           JSON.stringify(
// //             {
// //               home: p0.home,
// //               away: p0.away,
// //               predicted_winner: p0.predicted_winner,
// //               top_scores: p0.top_scores,
// //               h2h_repeat: p0.h2h_repeat,
// //               logic_applied: p0.logic_applied,
// //             },
// //             null,
// //             2,
// //           ),
// //         );
// //       }
// //     } catch (aiErr) {
// //       console.warn("⚠️ IA échouée → fallback. Raison:", aiErr);
// //     }

// //     /* FORMAT FINAL */
// //     console.log("\n📦 ÉTAPE 4 — Formatage...");
// //     let finalPredictions: MatchPrediction[];

// //     if (aiResult?.predictions && Array.isArray(aiResult.predictions)) {
// //       console.log("✅ Source: prédictions IA");
// //       finalPredictions = aiResult.predictions.map((p: any, i: number) => {
// //         const over25 =
// //           typeof p.over25_prob === "number"
// //             ? p.over25_prob
// //             : typeof p.over_25_prob === "number"
// //               ? p.over_25_prob
// //               : 0;

// //         // ─── LOG 4 : Chaque prédiction formatée ───────────────────────────────
// //         console.log(`  [${i}] ${p.home} vs ${p.away}`);
// //         console.log(
// //           `       winner: ${p.predicted_winner} | top: ${p.top_scores?.[0]?.score ?? "?"}`,
// //         );
// //         console.log(
// //           `       h2h: ${p.h2h_repeat} | logic: ${String(p.logic_applied ?? "").slice(0, 80)}`,
// //         );

// //         return {
// //           home: p.home,
// //           away: p.away,
// //           home_win_prob: p.home_win_prob ?? 0,
// //           draw_prob: p.draw_prob ?? 0,
// //           away_win_prob: p.away_win_prob ?? 0,
// //           over_25_prob: over25,
// //           under_25_prob: Math.max(0, Math.min(100, 100 - over25)),
// //           btts_prob: p.btts_prob ?? 0,
// //           predicted_winner: p.predicted_winner ?? "draw",
// //           top_scores: p.top_scores ?? [],
// //           confidence: p.confidence ?? "medium",
// //           advice: p.volatility_flag
// //             ? "Match potentiellement instable. Prudence recommandée."
// //             : `Analyse ${String(aiMode).toUpperCase()} — modèle statistique stable.`,
// //         };
// //       });
// //     } else {
// //       console.warn("⚠️ Source: FALLBACK moteur local (IA vide ou échouée)");
// //       finalPredictions = basePredictions.map((p: any) => {
// //         const max = Math.max(p.home_win_prob, p.draw_prob, p.away_win_prob);
// //         const predicted: "home" | "draw" | "away" =
// //           p.home_win_prob === max
// //             ? "home"
// //             : p.away_win_prob === max
// //               ? "away"
// //               : "draw";
// //         return {
// //           home: p.home,
// //           away: p.away,
// //           home_win_prob: p.home_win_prob,
// //           draw_prob: p.draw_prob,
// //           away_win_prob: p.away_win_prob,
// //           over_25_prob: p.over_25_prob ?? 0,
// //           under_25_prob: Math.max(
// //             0,
// //             Math.min(100, 100 - (p.over_25_prob ?? 0)),
// //           ),
// //           btts_prob: p.btts_prob,
// //           predicted_winner: predicted,
// //           top_scores: p.top_scores,
// //           confidence: "medium",
// //           advice: "Analyse basée sur moteur Poisson + Elo (fallback).",
// //         };
// //       });
// //     }

// //     console.log("╔══════════════════════════════════════╗");
// //     console.log(
// //       `║  ✅ SUCCÈS — ${finalPredictions.length} prédictions retournées`,
// //     );
// //     console.log("╚══════════════════════════════════════╝");

// //     return NextResponse.json({
// //       day,
// //       predictions: finalPredictions,
// //     } as PredictionResult);
// //   } catch (e: any) {
// //     console.error("╔══════════════════════════════════════╗");
// //     console.error("║  ❌ ERREUR FATALE                     ║");
// //     console.error("╚══════════════════════════════════════╝");
// //     console.error("Message:", e.message);
// //     console.error("Stack:", e.stack);
// //     return NextResponse.json(
// //       {
// //         error: e.message,
// //         stack: process.env.NODE_ENV === "development" ? e.stack : undefined,
// //       },
// //       { status: 500 },
// //     );
// //   }
// // }
// // //
// // import { NextRequest, NextResponse } from "next/server";
// // import { groqAnalysis, extractJSON } from "@/lib/groq";
// // import { buildPredictionPrompt } from "@/lib/predictionPrompts";
// // import type {
// //   Match,
// //   Fixture,
// //   MatchPrediction,
// //   PredictionResult,
// // } from "@/types";
// // import type { AIMode } from "@/types/aiMode";

// // export async function POST(req: NextRequest) {
// //   console.log("╔══════════════════════════════════════╗");
// //   console.log("║      START PREDICTION API            ║");
// //   console.log("╚══════════════════════════════════════╝");

// //   try {
// //     const body = await req.json();
// //     const { matches, fixtures, day, aiMode = "full" } = body ?? {};

// //     console.log("📥 BODY REÇU:");
// //     console.log("  → matches.length :", matches?.length ?? "❌ UNDEFINED");
// //     console.log("  → fixtures.length:", fixtures?.length ?? "❌ UNDEFINED");
// //     console.log("  → day            :", day ?? "❌ UNDEFINED");
// //     console.log("  → aiMode         :", aiMode);

// //     /* VALIDATION */
// //     if (!Array.isArray(matches) || matches.length === 0)
// //       return NextResponse.json(
// //         { error: "matches missing or invalid" },
// //         { status: 400 },
// //       );
// //     if (!Array.isArray(fixtures) || fixtures.length === 0)
// //       return NextResponse.json(
// //         { error: "fixtures missing or invalid" },
// //         { status: 400 },
// //       );
// //     if (!day)
// //       return NextResponse.json({ error: "day missing" }, { status: 400 });

// //     console.log("✅ VALIDATION OK");

// //     // ─── ENGINE LOCAL DÉSACTIVÉ ───────────────────────────────────────────
// //     // On utilise UNIQUEMENT l'IA — pas de fallback moteur local
// //     // Pour réactiver : décommenter buildStats/simulateFixture + le bloc else

// //     /* PROMPT BUILDING */
// //     console.log("\n🧠 ÉTAPE 1 — Prompt IA...");
// //     console.log("  → Mode :", aiMode);

// //     const prompt = buildPredictionPrompt(
// //       matches as Match[],
// //       fixtures as Fixture[],
// //       day,
// //       aiMode as AIMode,
// //     );

// //     console.log("✅ Prompt construit");
// //     console.log("  → Longueur:", prompt.length, "caractères");
// //     console.log("  → ---- DÉBUT DU PROMPT (300 premiers chars) ----");
// //     console.log(prompt.slice(0, 300));
// //     console.log("  → ---- FIN EXTRAIT ----");

// //     /* AI CALL */
// //     console.log("\n🤖 ÉTAPE 2 — Appel IA...");

// //     const raw = await groqAnalysis(prompt);
// //     // ↑ Si ça throw ici → l'erreur remonte directement au client
// //     // Plus de fallback silencieux

// //     console.log("✅ Réponse brute reçue, longueur:", raw?.length ?? 0);
// //     console.log("  → ---- DÉBUT RÉPONSE BRUTE ----");
// //     console.log(raw?.slice(0, 600));
// //     console.log("  → ---- FIN EXTRAIT ----");

// //     const aiResult = extractJSON<any>(raw);

// //     console.log("✅ JSON extrait");
// //     console.log(
// //       "  → algorithm_phase:",
// //       aiResult?.algorithm_phase ?? "❌ NON DÉFINI",
// //     );
// //     console.log(
// //       "  → predictions count:",
// //       aiResult?.predictions?.length ?? "❌ 0",
// //     );

// //     if (!aiResult?.predictions?.length) {
// //       throw new Error("L'IA n'a retourné aucune prédiction.");
// //     }

// //     const p0 = aiResult.predictions[0];
// //     console.log(
// //       "  → predictions[0]:",
// //       JSON.stringify(
// //         {
// //           home: p0.home,
// //           away: p0.away,
// //           predicted_winner: p0.predicted_winner,
// //           top_scores: p0.top_scores,
// //           h2h_repeat: p0.h2h_repeat,
// //           logic_applied: p0.logic_applied,
// //         },
// //         null,
// //         2,
// //       ),
// //     );

// //     /* FORMAT FINAL */
// //     console.log("\n📦 ÉTAPE 3 — Formatage...");
// //     console.log("✅ Source: prédictions IA");

// //     /* FORMAT FINAL OPTIMISÉ */
// //     const finalPredictions: MatchPrediction[] = aiResult.predictions.map(
// //       (p: any, i: number) => {
// //         // Normalisation des Over/Under (Gestion des noms de clés variables)
// //         const over25 = p.over25_prob ?? p.over_25_prob ?? 0;
// //         const over35 = p.over35_prob ?? p.over_35_prob ?? 0;
// //         const over45 = p.over45_prob ?? p.over_45_prob ?? 0;

// //         // Construction du conseil dynamique basé sur la logique IA
// //         let dynamicAdvice =
// //           p.advice ??
// //           `Analyse ${String(aiMode).toUpperCase()} — modèle stable.`;
// //         if (aiResult.algorithm_phase === "EXPLOSION") {
// //           dynamicAdvice = `🔥 PHASE EXPLOSION : ${p.logic_applied || "Priorité Over"}`;
// //         } else if (aiResult.algorithm_phase === "RESTRICTION") {
// //           dynamicAdvice = `⚠️ PHASE RESTRICTION : ${p.logic_applied || "Prudence Over"}`;
// //         }

// //         return {
// //           home: p.home,
// //           away: p.away,
// //           home_win_prob: p.home_win_prob ?? 0,
// //           draw_prob: p.draw_prob ?? 0,
// //           away_win_prob: p.away_win_prob ?? 0,
// //           over_25_prob: over25,
// //           over_35_prob: over35,
// //           over_45_prob: over45,
// //           under_25_prob: Math.max(0, Math.min(1, 1 - over25)),
// //           btts_prob: p.btts_prob ?? 0,
// //           predicted_winner: p.predicted_winner ?? "draw",
// //           top_scores: p.top_scores ?? [],
// //           confidence: p.confidence ?? "medium",
// //           // AJOUT DES CHAMPS MANQUANTS POUR LE DASHBOARD
// //           logic_applied: p.logic_applied ?? "",
// //           expected_goals_home: p.expected_goals_home ?? 0,
// //           expected_goals_away: p.expected_goals_away ?? 0,
// //           advice: dynamicAdvice,
// //           volatility_flag: p.volatility_flag ?? false,
// //           h2h_repeat: p.h2h_repeat ?? false,
// //           h2h_score: p.h2h_score ?? "",
// //           value_bet_suggestion: p.value_bet_suggestion ?? null,
// //         };
// //       },
// //     );

// //     console.log("╔══════════════════════════════════════╗");
// //     console.log(`║  ✅ SUCCÈS IA — ${finalPredictions.length} prédictions`);
// //     console.log("╚══════════════════════════════════════╝");

// //     return NextResponse.json({
// //       day,
// //       predictions: finalPredictions,
// //     } as PredictionResult);
// //   } catch (e: any) {
// //     console.error("╔══════════════════════════════════════╗");
// //     console.error("║  ❌ ERREUR FATALE                     ║");
// //     console.error("╚══════════════════════════════════════╝");
// //     console.error("Message:", e.message);
// //     return NextResponse.json(
// //       {
// //         error: e.message,
// //         stack: process.env.NODE_ENV === "development" ? e.stack : undefined,
// //       },
// //       { status: 500 },
// //     );
// //   }
// // }

// // import { NextRequest, NextResponse } from "next/server";
// // import { groqAnalysis, extractJSON } from "@/lib/groq";
// // import { buildPredictionPrompt } from "@/lib/predictionPrompts";
// // import {
// //   fetchFullSeason,
// //   detectNextPhase,
// //   seasonToFixtures,
// // } from "@/lib/sportyApi";
// // import type {
// //   Match,
// //   Fixture,
// //   MatchPrediction,
// //   PredictionResult,
// // } from "@/types";
// // import type { AIMode } from "@/types/aiMode";

// // export async function POST(req: NextRequest) {
// //   console.log("╔══════════════════════════════════════╗");
// //   console.log("║      START PREDICTION API            ║");
// //   console.log("╚══════════════════════════════════════╝");

// //   try {
// //     const body = await req.json();
// //     const {
// //       matches,
// //       fixtures: fixturesInput,
// //       day,
// //       aiMode = "full",
// //       eventCategoryId,
// //       parentEventCategoryId = "8035",
// //     } = body ?? {};

// //     console.log("📥 BODY REÇU:");
// //     console.log("  → matches.length      :", matches?.length ?? "❌ UNDEFINED");
// //     console.log("  → fixtures.length     :", fixturesInput?.length ?? "auto");
// //     console.log("  → day                 :", day ?? "❌ UNDEFINED");
// //     console.log("  → aiMode              :", aiMode);
// //     console.log("  → eventCategoryId     :", eventCategoryId ?? "non fourni");
// //     console.log("  → parentEventCategory :", parentEventCategoryId);

// //     /* ── VALIDATION DE BASE ─────────────────────────────────────────────── */
// //     if (!Array.isArray(matches) || matches.length === 0)
// //       return NextResponse.json(
// //         { error: "matches missing or invalid" },
// //         { status: 400 },
// //       );
// //     if (!day)
// //       return NextResponse.json({ error: "day missing" }, { status: 400 });
// //     if (
// //       !eventCategoryId &&
// //       (!Array.isArray(fixturesInput) || fixturesInput.length === 0)
// //     )
// //       return NextResponse.json(
// //         { error: "eventCategoryId ou fixtures[] requis" },
// //         { status: 400 },
// //       );

// //     /* ── AUTO-FETCH FIXTURES DEPUIS SPORTY API ──────────────────────────── */
// //     let fixtures: Fixture[] = fixturesInput ?? [];
// //     let autoPhase: string | undefined;

// //     if (eventCategoryId && fixtures.length === 0) {
// //       console.log(
// //         "\n📡 AUTO-FETCH historique saison complète (rounds 1→38)...",
// //       );
// //       console.log("  → eventCategoryId :", eventCategoryId);
// //       console.log("  → parentId        :", parentEventCategoryId);

// //       try {
// //         const season = await fetchFullSeason(
// //           eventCategoryId,
// //           parentEventCategoryId,
// //         );

// //         fixtures = seasonToFixtures(season);
// //         autoPhase = detectNextPhase(season);

// //         console.log(
// //           `✅ ${fixtures.length} fixtures chargés — ${season.completedRounds} rounds complétés`,
// //         );
// //         console.log(`   → Phase détectée    : ${autoPhase}`);
// //         console.log(
// //           `   → Avg buts/match    : ${season.seasonSummary.avgGoalsPerMatch}`,
// //         );
// //         console.log(
// //           `   → Over 3.5 rate     : ${season.seasonSummary.over35Rate}`,
// //         );
// //         console.log(
// //           `   → Rounds Explosion  : ${season.seasonSummary.explosionRounds}`,
// //         );
// //         console.log(
// //           `   → Rounds Restriction: ${season.seasonSummary.restrictionRounds}`,
// //         );
// //       } catch (e: any) {
// //         console.error("❌ Auto-fetch Sporty échoué:", e.message);
// //         return NextResponse.json(
// //           {
// //             error: `Impossible de récupérer l'historique Sporty: ${e.message}`,
// //           },
// //           { status: 500 },
// //         );
// //       }
// //     }

// //     if (!fixtures.length) {
// //       return NextResponse.json(
// //         { error: "fixtures vides après fetch — vérifier eventCategoryId" },
// //         { status: 400 },
// //       );
// //     }

// //     console.log("\n✅ VALIDATION OK");
// //     console.log(`   → ${fixtures.length} fixtures prêts pour le prompt`);

// //     /* ── PROMPT BUILDING ────────────────────────────────────────────────── */
// //     console.log("\n🧠 ÉTAPE 1 — Prompt IA...");
// //     console.log("  → Mode :", aiMode);

// //     const prompt = buildPredictionPrompt(
// //       matches as Match[],
// //       fixtures as Fixture[],
// //       day,
// //       aiMode as AIMode,
// //     );

// //     console.log("✅ Prompt construit");
// //     console.log("  → Longueur:", prompt.length, "caractères");
// //     console.log("  → ---- DÉBUT DU PROMPT (300 premiers chars) ----");
// //     console.log(prompt.slice(0, 300));
// //     console.log("  → ---- FIN EXTRAIT ----");

// //     /* ── AI CALL ────────────────────────────────────────────────────────── */
// //     console.log("\n🤖 ÉTAPE 2 — Appel IA...");

// //     const raw = await groqAnalysis(prompt);

// //     console.log("✅ Réponse brute reçue, longueur:", raw?.length ?? 0);
// //     console.log("  → ---- DÉBUT RÉPONSE BRUTE ----");
// //     console.log(raw?.slice(0, 600));
// //     console.log("  → ---- FIN EXTRAIT ----");

// //     const aiResult = extractJSON<any>(raw);

// //     // Phase finale : priorité à l'IA, fallback sur l'auto-détection Sporty
// //     const finalPhase = aiResult?.algorithm_phase ?? autoPhase ?? "STABLE";

// //     console.log("✅ JSON extrait");
// //     console.log(
// //       "  → algorithm_phase (IA)   :",
// //       aiResult?.algorithm_phase ?? "non défini",
// //     );
// //     console.log("  → algorithm_phase (auto) :", autoPhase ?? "non calculé");
// //     console.log("  → algorithm_phase (final):", finalPhase);
// //     console.log(
// //       "  → predictions count      :",
// //       aiResult?.predictions?.length ?? "❌ 0",
// //     );

// //     if (!aiResult?.predictions?.length) {
// //       throw new Error("L'IA n'a retourné aucune prédiction.");
// //     }

// //     const p0 = aiResult.predictions[0];
// //     console.log(
// //       "  → predictions[0]:",
// //       JSON.stringify(
// //         {
// //           home: p0.home,
// //           away: p0.away,
// //           predicted_winner: p0.predicted_winner,
// //           top_scores: p0.top_scores,
// //           h2h_repeat: p0.h2h_repeat,
// //           logic_applied: p0.logic_applied,
// //         },
// //         null,
// //         2,
// //       ),
// //     );

// //     /* ── FORMAT FINAL ───────────────────────────────────────────────────── */
// //     console.log("\n📦 ÉTAPE 3 — Formatage...");
// //     console.log("✅ Source: prédictions IA");

// //     const finalPredictions: MatchPrediction[] = aiResult.predictions.map(
// //       (p: any, i: number) => {
// //         // Normalisation des Over/Under (noms de clés variables selon le modèle)
// //         const over25 = p.over25_prob ?? p.over_25_prob ?? 0;
// //         const over35 = p.over35_prob ?? p.over_35_prob ?? 0;
// //         const over45 = p.over45_prob ?? p.over_45_prob ?? 0;

// //         // Conseil dynamique basé sur la phase finale
// //         let dynamicAdvice =
// //           p.advice ??
// //           `Analyse ${String(aiMode).toUpperCase()} — modèle stable.`;
// //         if (finalPhase === "EXPLOSION") {
// //           dynamicAdvice = `🔥 PHASE EXPLOSION : ${p.logic_applied || "Priorité Over"}`;
// //         } else if (finalPhase === "RESTRICTION") {
// //           dynamicAdvice = `⚠️ PHASE RESTRICTION : ${p.logic_applied || "Prudence Over"}`;
// //         }

// //         return {
// //           home: p.home,
// //           away: p.away,
// //           home_win_prob: p.home_win_prob ?? 0,
// //           draw_prob: p.draw_prob ?? 0,
// //           away_win_prob: p.away_win_prob ?? 0,
// //           over_25_prob: over25,
// //           over_35_prob: over35,
// //           over_45_prob: over45,
// //           under_25_prob: Math.max(0, Math.min(1, 1 - over25)),
// //           btts_prob: p.btts_prob ?? 0,
// //           predicted_winner: p.predicted_winner ?? "draw",
// //           top_scores: p.top_scores ?? [],
// //           confidence: p.confidence ?? "medium",
// //           logic_applied: p.logic_applied ?? "",
// //           expected_goals_home: p.expected_goals_home ?? 0,
// //           expected_goals_away: p.expected_goals_away ?? 0,
// //           advice: dynamicAdvice,
// //           volatility_flag: p.volatility_flag ?? false,
// //           h2h_repeat: p.h2h_repeat ?? false,
// //           h2h_score: p.h2h_score ?? "",
// //           value_bet_suggestion: p.value_bet_suggestion ?? null,
// //         };
// //       },
// //     );

// //     console.log("╔══════════════════════════════════════╗");
// //     console.log(`║  ✅ SUCCÈS IA — ${finalPredictions.length} prédictions`);
// //     console.log(`║  Phase finale : ${finalPhase}`);
// //     console.log("╚══════════════════════════════════════╝");

// //     return NextResponse.json({
// //       day,
// //       algorithm_phase: finalPhase,
// //       predictions: finalPredictions,
// //     } as PredictionResult);
// //   } catch (e: any) {
// //     console.error("╔══════════════════════════════════════╗");
// //     console.error("║  ❌ ERREUR FATALE                     ║");
// //     console.error("╚══════════════════════════════════════╝");
// //     console.error("Message:", e.message);
// //     return NextResponse.json(
// //       {
// //         error: e.message,
// //         stack: process.env.NODE_ENV === "development" ? e.stack : undefined,
// //       },
// //       { status: 500 },
// //     );
// //   }
// // }

// // import { NextRequest, NextResponse } from "next/server";
// // import { groqAnalysis, extractJSON } from "@/lib/groq";
// // import { buildPredictionPrompt } from "@/lib/predictionPrompts";
// // import {
// //   fetchFullSeason,
// //   detectNextPhase,
// //   seasonToFixtures,
// // } from "@/lib/sportyApi";
// // import type {
// //   Match,
// //   Fixture,
// //   MatchPrediction,
// //   PredictionResult,
// // } from "@/types";
// // import type { AIMode } from "@/types/aiMode";

// // // ─── Type minimal pour le prompt IA ──────────────────────────────────────────
// // type MinimalFixture = {
// //   home: string;
// //   away: string;
// //   home_goals: number;
// //   away_goals: number;
// // };

// // function toMinimalFixtures(fixtures: Fixture[]): MinimalFixture[] {
// //   return fixtures.map((f) => ({
// //     home: f.home,
// //     away: f.away,
// //     home_goals: f.home_goals,
// //     away_goals: f.away_goals,
// //   }));
// // }

// // export async function POST(req: NextRequest) {
// //   console.log("╔══════════════════════════════════════╗");
// //   console.log("║      START PREDICTION API            ║");
// //   console.log("╚══════════════════════════════════════╝");

// //   try {
// //     const body = await req.json();
// //     const {
// //       matches,
// //       fixtures: fixturesInput,
// //       day,
// //       aiMode = "full",
// //       eventCategoryId,
// //       parentEventCategoryId = "8035",
// //     } = body ?? {};

// //     console.log("📥 BODY REÇU:");
// //     console.log("  → matches.length      :", matches?.length ?? "❌ UNDEFINED");
// //     console.log("  → fixtures.length     :", fixturesInput?.length ?? "auto");
// //     console.log("  → day                 :", day ?? "❌ UNDEFINED");
// //     console.log("  → aiMode              :", aiMode);
// //     console.log("  → eventCategoryId     :", eventCategoryId ?? "non fourni");
// //     console.log("  → parentEventCategory :", parentEventCategoryId);

// //     /* ── VALIDATION ─────────────────────────────────────────────────────── */
// //     if (!Array.isArray(matches) || matches.length === 0)
// //       return NextResponse.json(
// //         { error: "matches missing or invalid" },
// //         { status: 400 },
// //       );
// //     if (!day)
// //       return NextResponse.json({ error: "day missing" }, { status: 400 });
// //     if (
// //       !eventCategoryId &&
// //       (!Array.isArray(fixturesInput) || fixturesInput.length === 0)
// //     )
// //       return NextResponse.json(
// //         { error: "eventCategoryId ou fixtures[] requis" },
// //         { status: 400 },
// //       );

// //     /* ── FIXTURES ───────────────────────────────────────────────────────── */
// //     let fixtures: Fixture[] = fixturesInput ?? [];
// //     let autoPhase: string | undefined;

// //     if (eventCategoryId && fixtures.length === 0) {
// //       console.log("\n📡 AUTO-FETCH historique saison...");
// //       try {
// //         const season = await fetchFullSeason(
// //           eventCategoryId,
// //           parentEventCategoryId,
// //         );
// //         fixtures = seasonToFixtures(season);
// //         autoPhase = detectNextPhase(season);
// //         console.log(
// //           `✅ ${fixtures.length} fixtures chargés — phase: ${autoPhase}`,
// //         );
// //       } catch (e: any) {
// //         console.error("❌ Auto-fetch Sporty échoué:", e.message);
// //         return NextResponse.json(
// //           {
// //             error: `Impossible de récupérer l'historique Sporty: ${e.message}`,
// //           },
// //           { status: 500 },
// //         );
// //       }
// //     }

// //     if (!fixtures.length)
// //       return NextResponse.json(
// //         { error: "fixtures vides — vérifier eventCategoryId" },
// //         { status: 400 },
// //       );

// //     // ─── Réduit les fixtures au minimum pour le prompt ────────────────────
// //     const minFixtures = toMinimalFixtures(fixtures);

// //     console.log("\n✅ VALIDATION OK");
// //     console.log(
// //       `   → ${fixtures.length} fixtures → ${minFixtures.length} fixtures minimaux`,
// //     );
// //     console.log(
// //       `   → Payload estimé avant réduction : ~${JSON.stringify(fixtures).length} chars`,
// //     );
// //     console.log(
// //       `   → Payload estimé après réduction : ~${JSON.stringify(minFixtures).length} chars`,
// //     );

// //     /* ── PROMPT ─────────────────────────────────────────────────────────── */
// //     console.log("\n🧠 ÉTAPE 1 — Prompt IA...");

// //     const prompt = buildPredictionPrompt(
// //       matches as Match[],
// //       minFixtures, // ← fixtures minimaux
// //       day,
// //       aiMode as AIMode,
// //     );

// //     console.log("✅ Prompt construit");
// //     console.log("  → Longueur:", prompt.length, "caractères");
// //     console.log("  → DÉBUT DU PROMPT (300 chars) :", prompt.slice(0, 300));

// //     /* ── APPEL IA ───────────────────────────────────────────────────────── */
// //     console.log("\n🤖 ÉTAPE 2 — Appel IA...");

// //     const raw = await groqAnalysis(prompt);

// //     console.log("✅ Réponse brute reçue, longueur:", raw?.length ?? 0);
// //     console.log("  → DÉBUT RÉPONSE :", raw?.slice(0, 600));

// //     const aiResult = extractJSON<any>(raw);

// //     const finalPhase = aiResult?.algorithm_phase ?? autoPhase ?? "STABLE";

// //     console.log("✅ JSON extrait");
// //     console.log("  → algorithm_phase :", finalPhase);
// //     console.log(
// //       "  → predictions     :",
// //       aiResult?.predictions?.length ?? "❌ 0",
// //     );

// //     if (!aiResult?.predictions?.length)
// //       throw new Error("L'IA n'a retourné aucune prédiction.");

// //     /* ── FORMAT FINAL ───────────────────────────────────────────────────── */
// //     console.log("\n📦 ÉTAPE 3 — Formatage...");

// //     const finalPredictions: MatchPrediction[] = aiResult.predictions.map(
// //       (p: any) => {
// //         const over25 = p.over25_prob ?? p.over_25_prob ?? 0;
// //         const over35 = p.over35_prob ?? p.over_35_prob ?? 0;
// //         const over45 = p.over45_prob ?? p.over_45_prob ?? 0;

// //         let dynamicAdvice =
// //           p.advice ??
// //           `Analyse ${String(aiMode).toUpperCase()} — modèle stable.`;
// //         if (finalPhase === "EXPLOSION")
// //           dynamicAdvice = `🔥 PHASE EXPLOSION : ${p.logic_applied || "Priorité Over"}`;
// //         else if (finalPhase === "RESTRICTION")
// //           dynamicAdvice = `⚠️ PHASE RESTRICTION : ${p.logic_applied || "Prudence Over"}`;

// //         return {
// //           home: p.home,
// //           away: p.away,
// //           home_win_prob: p.home_win_prob ?? 0,
// //           draw_prob: p.draw_prob ?? 0,
// //           away_win_prob: p.away_win_prob ?? 0,
// //           over_25_prob: over25,
// //           over_35_prob: over35,
// //           over_45_prob: over45,
// //           under_25_prob: Math.max(0, Math.min(1, 1 - over25)),
// //           btts_prob: p.btts_prob ?? 0,
// //           predicted_winner: p.predicted_winner ?? "draw",
// //           top_scores: p.top_scores ?? [],
// //           confidence: p.confidence ?? "medium",
// //           logic_applied: p.logic_applied ?? "",
// //           expected_goals_home: p.expected_goals_home ?? 0,
// //           expected_goals_away: p.expected_goals_away ?? 0,
// //           advice: dynamicAdvice,
// //           volatility_flag: p.volatility_flag ?? false,
// //           h2h_repeat: p.h2h_repeat ?? false,
// //           h2h_score: p.h2h_score ?? "",
// //           value_bet_suggestion: p.value_bet_suggestion ?? null,
// //         };
// //       },
// //     );

// //     console.log("╔══════════════════════════════════════╗");
// //     console.log(`║  ✅ SUCCÈS — ${finalPredictions.length} prédictions`);
// //     console.log(`║  Phase : ${finalPhase}`);
// //     console.log("╚══════════════════════════════════════╝");

// //     return NextResponse.json({
// //       day,
// //       algorithm_phase: finalPhase,
// //       predictions: finalPredictions,
// //     } as PredictionResult);
// //   } catch (e: any) {
// //     console.error("╔══════════════════════════════════════╗");
// //     console.error("║  ❌ ERREUR FATALE                     ║");
// //     console.error("╚══════════════════════════════════════╝");
// //     console.error("Message:", e.message);
// //     return NextResponse.json(
// //       {
// //         error: e.message,
// //         stack: process.env.NODE_ENV === "development" ? e.stack : undefined,
// //       },
// //       { status: 500 },
// //     );
// //   }
// // }

// import { NextRequest, NextResponse } from "next/server";
// import { groqAnalysis, extractJSON } from "@/lib/groq";
// import { buildPredictionPrompt } from "@/lib/preprompte";
// import {
//   fetchFullSeason,
//   detectNextPhase,
//   seasonToFixtures,
// } from "@/lib/sportyApi";
// import type {
//   Match,
//   Fixture,
//   MatchPrediction,
//   PredictionResult,
// } from "@/types";
// import type { AIMode } from "@/types/aiMode";

// type MinimalFixture = {
//   home: string;
//   away: string;
//   home_goals: number;
//   away_goals: number;
// };

// function toMinimalFixtures(fixtures: Fixture[]): MinimalFixture[] {
//   return fixtures.map((f) => ({
//     home: f.home,
//     away: f.away,
//     home_goals: f.home_goals,
//     away_goals: f.away_goals,
//   }));
// }

// export async function POST(req: NextRequest) {
//   console.log("╔══════════════════════════════════════╗");
//   console.log("║      START PREDICTION API            ║");
//   console.log("╚══════════════════════════════════════╝");

//   try {
//     const body = await req.json();
//     const {
//       matches,
//       fixtures: fixturesInput,
//       day,
//       aiMode = "full",
//       eventCategoryId,
//       parentEventCategoryId = "8035",
//     } = body ?? {};

//     console.log("📥 BODY REÇU:");
//     console.log("  → matches.length      :", matches?.length ?? "❌ UNDEFINED");
//     console.log("  → fixtures.length     :", fixturesInput?.length ?? "auto");
//     console.log("  → day                 :", day ?? "❌ UNDEFINED");
//     console.log("  → aiMode              :", aiMode);
//     console.log("  → eventCategoryId     :", eventCategoryId ?? "non fourni");
//     console.log("  → parentEventCategory :", parentEventCategoryId);

//     /* ── VALIDATION ─────────────────────────────────────────────────────── */
//     if (!Array.isArray(matches) || matches.length === 0)
//       return NextResponse.json(
//         { error: "matches missing or invalid" },
//         { status: 400 },
//       );
//     if (!day)
//       return NextResponse.json({ error: "day missing" }, { status: 400 });
//     if (
//       !eventCategoryId &&
//       (!Array.isArray(fixturesInput) || fixturesInput.length === 0)
//     )
//       return NextResponse.json(
//         { error: "eventCategoryId ou fixtures[] requis" },
//         { status: 400 },
//       );

//     /* ── FIXTURES ───────────────────────────────────────────────────────── */
//     let fixtures: Fixture[] = fixturesInput ?? [];
//     let autoPhase: string | undefined;

//     if (eventCategoryId && fixtures.length === 0) {
//       console.log("\n📡 AUTO-FETCH historique saison...");
//       try {
//         const season = await fetchFullSeason(
//           eventCategoryId,
//           parentEventCategoryId,
//         );
//         fixtures = seasonToFixtures(season);
//         autoPhase = detectNextPhase(season);
//         console.log(
//           `✅ ${fixtures.length} fixtures chargés — phase: ${autoPhase}`,
//         );
//       } catch (e: any) {
//         console.error("❌ Auto-fetch Sporty échoué:", e.message);
//         return NextResponse.json(
//           {
//             error: `Impossible de récupérer l'historique Sporty: ${e.message}`,
//           },
//           { status: 500 },
//         );
//       }
//     }

//     if (!fixtures.length)
//       return NextResponse.json(
//         { error: "fixtures vides — vérifier eventCategoryId" },
//         { status: 400 },
//       );

//     // ─── Réduit les fixtures au minimum pour le prompt ────────────────────
//     const minFixtures = toMinimalFixtures(fixtures);

//     // ─── LOG COMPLET DES FIXTURES AVANT ENVOI ────────────────────────────
//     console.log(`\n${"═".repeat(70)}`);
//     console.log(`  FIXTURES ENVOYÉES À L'IA — ${minFixtures.length} matchs`);
//     console.log(`${"═".repeat(70)}`);
//     minFixtures.forEach((f, i) => {
//       console.log(
//         `  [${String(i + 1).padStart(3, "0")}] ` +
//           `${String(f.home).padEnd(22)} ${f.home_goals}-${f.away_goals}  ${f.away}`,
//       );
//     });
//     console.log(`${"═".repeat(70)}`);

//     console.log("\n✅ VALIDATION OK");
//     console.log(
//       `   → ${fixtures.length} fixtures → ${minFixtures.length} fixtures minimaux`,
//     );
//     console.log(
//       `   → Payload avant réduction : ~${JSON.stringify(fixtures).length} chars`,
//     );
//     console.log(
//       `   → Payload après réduction : ~${JSON.stringify(minFixtures).length} chars`,
//     );

//     /* ── PROMPT ─────────────────────────────────────────────────────────── */
//     console.log("\n🧠 ÉTAPE 1 — Prompt IA...");

//     const prompt = buildPredictionPrompt(
//       matches as Match[],
//       minFixtures,
//       day,
//       aiMode as AIMode,
//     );

//     console.log("✅ Prompt construit");
//     console.log("  → Longueur:", prompt.length, "caractères");
//     console.log("  → DÉBUT DU PROMPT (300 chars) :", prompt.slice(0, 300));

//     /* ── APPEL IA ───────────────────────────────────────────────────────── */
//     console.log("\n🤖 ÉTAPE 2 — Appel IA...");

//     const raw = await groqAnalysis(prompt);

//     console.log("✅ Réponse brute reçue, longueur:", raw?.length ?? 0);
//     console.log("  → DÉBUT RÉPONSE :", raw?.slice(0, 600));

//     const aiResult = extractJSON<any>(raw);
//     const finalPhase = aiResult?.algorithm_phase ?? autoPhase ?? "STABLE";

//     console.log("✅ JSON extrait");
//     console.log("  → algorithm_phase :", finalPhase);
//     console.log(
//       "  → predictions     :",
//       aiResult?.predictions?.length ?? "❌ 0",
//     );

//     if (!aiResult?.predictions?.length)
//       throw new Error("L'IA n'a retourné aucune prédiction.");

//     /* ── FORMAT FINAL ───────────────────────────────────────────────────── */
//     console.log("\n📦 ÉTAPE 3 — Formatage...");

//     const finalPredictions: MatchPrediction[] = aiResult.predictions.map(
//       (p: any) => {
//         const over25 = p.over25_prob ?? p.over_25_prob ?? 0;
//         const over35 = p.over35_prob ?? p.over_35_prob ?? 0;
//         const over45 = p.over45_prob ?? p.over_45_prob ?? 0;

//         let dynamicAdvice =
//           p.advice ??
//           `Analyse ${String(aiMode).toUpperCase()} — modèle stable.`;
//         if (finalPhase === "EXPLOSION")
//           dynamicAdvice = `🔥 PHASE EXPLOSION : ${p.logic_applied || "Priorité Over"}`;
//         else if (finalPhase === "RESTRICTION")
//           dynamicAdvice = `⚠️ PHASE RESTRICTION : ${p.logic_applied || "Prudence Over"}`;

//         return {
//           home: p.home,
//           away: p.away,
//           home_pattern: p.home_pattern,
//           away_pattern: p.away_pattern,
//           home_win_prob: p.home_win_prob ?? 0,
//           draw_prob: p.draw_prob ?? 0,
//           away_win_prob: p.away_win_prob ?? 0,
//           over_25_prob: over25,
//           over_35_prob: over35,
//           over_45_prob: over45,
//           under_25_prob: Math.max(0, Math.min(1, 1 - over25)),
//           btts_prob: p.btts_prob ?? 0,
//           predicted_winner: p.predicted_winner ?? "draw",
//           top_scores: p.top_scores ?? [],
//           confidence: p.confidence ?? "medium",
//           logic_applied: p.logic_applied ?? "",
//           expected_goals_home: p.expected_goals_home ?? 0,
//           expected_goals_away: p.expected_goals_away ?? 0,
//           advice: dynamicAdvice,
//           volatility_flag: p.volatility_flag ?? false,
//           h2h_repeat: p.h2h_repeat ?? false,
//           h2h_score: p.h2h_score ?? "",
//           value_bet_suggestion: p.value_bet_suggestion ?? null,
//         };
//       },
//     );

//     console.log("╔══════════════════════════════════════╗");
//     console.log(`║  ✅ SUCCÈS — ${finalPredictions.length} prédictions`);
//     console.log(`║  Phase : ${finalPhase}`);
//     console.log("╚══════════════════════════════════════╝");

//     return NextResponse.json({
//       day,
//       algorithm_phase: finalPhase,
//       predictions: finalPredictions,
//     } as PredictionResult);
//   } catch (e: any) {
//     console.error("╔══════════════════════════════════════╗");
//     console.error("║  ❌ ERREUR FATALE                     ║");
//     console.error("╚══════════════════════════════════════╝");
//     console.error("Message:", e.message);
//     return NextResponse.json(
//       {
//         error: e.message,
//         stack: process.env.NODE_ENV === "development" ? e.stack : undefined,
//       },
//       { status: 500 },
//     );
//   }
// }

import { NextRequest, NextResponse } from "next/server";
import { groqAnalysis, extractJSON } from "@/lib/groq";
import { buildPredictionPrompt } from "@/lib/preprompte";
import {
  fetchFullSeason,
  detectNextPhase,
  seasonToFixtures,
} from "@/lib/sportyApi";
import type {
  Match,
  Fixture,
  MatchPrediction,
  PredictionResult,
} from "@/types";
import type { AIMode } from "@/types/aiMode";

type MinimalFixture = {
  home: string;
  away: string;
  home_goals: number;
  away_goals: number;
};

function toMinimalFixtures(fixtures: Fixture[]): MinimalFixture[] {
  return fixtures.map((f) => ({
    home: f.home,
    away: f.away,
    home_goals: f.home_goals,
    away_goals: f.away_goals,
  }));
}

export async function POST(req: NextRequest) {
  console.log("╔══════════════════════════════════════╗");
  console.log("║      START PREDICTION API            ║");
  console.log("╚══════════════════════════════════════╝");

  try {
    const body = await req.json();
    const {
      matches,
      fixtures: fixturesInput,
      day,
      aiMode = "full",
      eventCategoryId,
      parentEventCategoryId = "8035",
    } = body ?? {};

    console.log("📥 BODY REÇU:");
    console.log("  → matches.length      :", matches?.length ?? "❌ UNDEFINED");
    console.log("  → fixtures.length     :", fixturesInput?.length ?? "auto");
    console.log("  → day                 :", day ?? "❌ UNDEFINED");
    console.log("  → aiMode              :", aiMode);
    console.log("  → eventCategoryId     :", eventCategoryId ?? "non fourni");
    console.log("  → parentEventCategory :", parentEventCategoryId);

    /* ── VALIDATION ─────────────────────────────────────────────────────── */
    if (!Array.isArray(matches) || matches.length === 0)
      return NextResponse.json(
        { error: "matches missing or invalid" },
        { status: 400 },
      );
    if (!day)
      return NextResponse.json({ error: "day missing" }, { status: 400 });
    if (
      !eventCategoryId &&
      (!Array.isArray(fixturesInput) || fixturesInput.length === 0)
    )
      return NextResponse.json(
        { error: "eventCategoryId ou fixtures[] requis" },
        { status: 400 },
      );

    /* ── FIXTURES ───────────────────────────────────────────────────────── */
    let fixtures: Fixture[] = fixturesInput ?? [];
    let autoPhase: string | undefined;

    if (eventCategoryId && fixtures.length === 0) {
      console.log("\n📡 AUTO-FETCH historique saison...");
      try {
        const season = await fetchFullSeason(
          eventCategoryId,
          parentEventCategoryId,
        );
        fixtures = seasonToFixtures(season);
        autoPhase = detectNextPhase(season);
        console.log(
          `✅ ${fixtures.length} fixtures chargés — phase: ${autoPhase}`,
        );
      } catch (e: any) {
        console.error("❌ Auto-fetch Sporty échoué:", e.message);
        return NextResponse.json(
          {
            error: `Impossible de récupérer l'historique Sporty: ${e.message}`,
          },
          { status: 500 },
        );
      }
    }

    if (!fixtures.length)
      return NextResponse.json(
        { error: "fixtures vides — vérifier eventCategoryId" },
        { status: 400 },
      );

    // ─── Réduit les fixtures au minimum pour le prompt ────────────────────
    const minFixtures = toMinimalFixtures(fixtures);

    // ─── LOG COMPLET DES FIXTURES AVANT ENVOI ────────────────────────────
    console.log(`\n${"═".repeat(70)}`);
    console.log(`  FIXTURES ENVOYÉES À L'IA — ${minFixtures.length} matchs`);
    console.log(`${"═".repeat(70)}`);
    minFixtures.forEach((f, i) => {
      console.log(
        `  [${String(i + 1).padStart(3, "0")}] ` +
          `${String(f.home).padEnd(22)} ${f.home_goals}-${f.away_goals}  ${f.away}`,
      );
    });
    console.log(`${"═".repeat(70)}`);

    console.log("\n✅ VALIDATION OK");
    console.log(
      `   → ${fixtures.length} fixtures → ${minFixtures.length} fixtures minimaux`,
    );
    console.log(
      `   → Payload avant réduction : ~${JSON.stringify(fixtures).length} chars`,
    );
    console.log(
      `   → Payload après réduction : ~${JSON.stringify(minFixtures).length} chars`,
    );

    /* ── PROMPT ─────────────────────────────────────────────────────────── */
    console.log("\n🧠 ÉTAPE 1 — Prompt IA...");

    const prompt = buildPredictionPrompt(
      matches as Match[],
      minFixtures,
      day,
      aiMode as AIMode,
    );

    console.log("✅ Prompt construit");
    console.log("  → Longueur:", prompt.length, "caractères");
    console.log("  → DÉBUT DU PROMPT (300 chars) :", prompt.slice(0, 300));

    /* ── APPEL IA ───────────────────────────────────────────────────────── */
    console.log("\n🤖 ÉTAPE 2 — Appel IA...");

    const raw = await groqAnalysis(prompt);

    console.log("✅ Réponse brute reçue, longueur:", raw?.length ?? 0);
    console.log("  → DÉBUT RÉPONSE :", raw?.slice(0, 600));

    const aiResult = extractJSON<any>(raw);
    const finalPhase = aiResult?.algorithm_phase ?? autoPhase ?? "STABLE";

    console.log("✅ JSON extrait");
    console.log("  → algorithm_phase :", finalPhase);
    console.log(
      "  → predictions     :",
      aiResult?.predictions?.length ?? "❌ 0",
    );
    console.log("  → chaos_index     :", aiResult?.chaos_index ?? "absent");
    console.log(
      "  → day_pressure    :",
      JSON.stringify(aiResult?.day_pressure ?? "absent"),
    );

    // ── LOG DIAGNOSTIC — Champs IA par match ─────────────────────────────
    console.log("\n🔍 DIAGNOSTIC CHAMPS IA PAR MATCH :");
    if (Array.isArray(aiResult?.predictions)) {
      aiResult.predictions.forEach((p: any, i: number) => {
        console.log(
          `  [${String(i + 1).padStart(2, "0")}] ${String(p.home ?? "?").padEnd(18)} vs ${String(p.away ?? "?").padEnd(18)}` +
            ` | conf=${p.confidence ?? "?"}` +
            ` | ai_confidence=${p.ai_confidence ?? "❌"}` +
            ` | final_conf=${p.final_confidence ?? "❌"}` +
            ` | ai_advice=${p.ai_advice ? "✅" : "❌"}`,
        );
      });
    }

    if (!aiResult?.predictions?.length)
      throw new Error("L'IA n'a retourné aucune prédiction.");

    /* ── FORMAT FINAL ───────────────────────────────────────────────────── */
    console.log("\n📦 ÉTAPE 3 — Formatage...");

    const finalPredictions: MatchPrediction[] = aiResult.predictions.map(
      (p: any) => {
        const over25 = p.over25_prob ?? p.over_25_prob ?? 0;
        const over35 = p.over35_prob ?? p.over_35_prob ?? 0;
        const over45 = p.over45_prob ?? p.over_45_prob ?? 0;

        let dynamicAdvice =
          p.ai_advice ??
          p.advice ??
          `Analyse ${String(aiMode).toUpperCase()} — modèle stable.`;
        if (finalPhase === "EXPLOSION")
          dynamicAdvice = `🔥 PHASE EXPLOSION : ${p.ai_advice ?? p.logic_applied ?? "Priorité Over"}`;
        else if (finalPhase === "RESTRICTION")
          dynamicAdvice = `⚠️ PHASE RESTRICTION : ${p.ai_advice ?? p.logic_applied ?? "Prudence Over"}`;

        // Calcul du final_confidence de fallback si l'IA ne l'a pas fourni
        const fallbackFinalConf =
          p.confidence === "high"
            ? "HIGH_CONFIRMED"
            : p.confidence === "medium"
              ? "MEDIUM_CONFIRMED"
              : p.confidence === "chaotic"
                ? "CHAOTIC_INFO"
                : "SKIP_CONFIRMED";

        return {
          // ── Champs existants (inchangés) ─────────────────────────────────
          home: p.home,
          away: p.away,
          home_pattern: p.home_pattern,
          away_pattern: p.away_pattern,
          home_win_prob: p.home_win_prob ?? 0,
          draw_prob: p.draw_prob ?? 0,
          away_win_prob: p.away_win_prob ?? 0,
          over_25_prob: over25,
          over_35_prob: over35,
          over_45_prob: over45,
          under_25_prob: Math.max(0, Math.min(1, 1 - over25)),
          btts_prob: p.btts_prob ?? 0,
          predicted_winner: p.predicted_winner ?? "draw",
          top_scores: p.top_scores ?? [],
          confidence: p.confidence ?? "medium",
          logic_applied: p.logic_applied ?? "",
          expected_goals_home: p.expected_goals_home ?? 0,
          expected_goals_away: p.expected_goals_away ?? 0,
          advice: dynamicAdvice,
          volatility_flag: p.volatility_flag ?? false,
          h2h_repeat: p.h2h_repeat ?? false,
          h2h_score: p.h2h_score ?? "",
          value_bet_suggestion: p.value_bet_suggestion ?? null,
          // ── Nouveaux champs moteur enrichi ───────────────────────────────
          home_last5: p.home_last5 ?? [],
          away_last5: p.away_last5 ?? [],
          complementarity_type: p.complementarity_type ?? null,
          complementarity_details: p.complementarity_details ?? null,
          banker_flag: p.banker_flag ?? null,
          window_status: p.window_status ?? null,
          chaos_index: p.chaos_index ?? null,
          chaos_warning: p.chaos_warning ?? null,
          day_pressure: p.day_pressure ?? null,
          confidence_score: p.confidence_score ?? null,
          // ── Champs IA double validation ──────────────────────────────────
          ai_confidence: p.ai_confidence ?? "NEUTRE",
          ai_predicted_winner:
            p.ai_predicted_winner ?? p.predicted_winner ?? "draw",
          ai_advice: p.ai_advice ?? null,
          final_confidence: p.final_confidence ?? fallbackFinalConf,
        };
      },
    );

    // ── LOG FINAL ─────────────────────────────────────────────────────────
    const iaEnriched = finalPredictions.filter(
      (p) => (p as any).ai_advice !== null,
    ).length;

    console.log("╔══════════════════════════════════════╗");
    console.log(`║  ✅ SUCCÈS — ${finalPredictions.length} prédictions`);
    console.log(`║  Phase      : ${finalPhase}`);
    console.log(`║  Chaos      : ${aiResult?.chaos_index ?? "N/A"}`);
    console.log(`║  IA enrichis: ${iaEnriched}/${finalPredictions.length}`);
    console.log("╚══════════════════════════════════════╝");

    return NextResponse.json({
      day,
      algorithm_phase: finalPhase,
      chaos_index: aiResult?.chaos_index ?? null,
      day_pressure: aiResult?.day_pressure ?? null,
      total_matches: finalPredictions.length,
      predictions: finalPredictions,
    } as PredictionResult);
  } catch (e: any) {
    console.error("╔══════════════════════════════════════╗");
    console.error("║  ❌ ERREUR FATALE                     ║");
    console.error("╚══════════════════════════════════════╝");
    console.error("Message:", e.message);
    return NextResponse.json(
      {
        error: e.message,
        stack: process.env.NODE_ENV === "development" ? e.stack : undefined,
      },
      { status: 500 },
    );
  }
}
