// "use client";

// import { useState } from "react";
// import { useVflStore } from "@/store/useVflStore";

// export interface HistoryStatus {
//   completedRounds: number;
//   totalFixtures: number;
//   nextRoundId: number;
//   nextPhase: "EXPLOSION" | "RESTRICTION" | "STABLE";
//   avgGoalsPerMatch: number;
//   over35Rate: number;
// }

// export function useLoadHistory() {
//   const eventCategoryId = useVflStore((s) => s.eventCategoryId);
//   const setSeasonHistory = useVflStore((s) => s.setSeasonHistory);

//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [status, setStatus] = useState<HistoryStatus | null>(null);

//   async function loadHistory() {
//     if (!eventCategoryId?.trim()) {
//       setError("Renseignez d'abord l'Event Category ID.");
//       return;
//     }

//     setLoading(true);
//     setError(null);
//     setStatus(null);

//     try {
//       console.log("╔══════════════════════════════════════════╗");
//       console.log("║       useLoadHistory — FETCH             ║");
//       console.log("╚══════════════════════════════════════════╝");
//       console.log("📡 eventCategoryId :", eventCategoryId.trim());

//       const params = new URLSearchParams({
//         eventCategoryId: eventCategoryId.trim(),
//         parentEventCategoryId: "8035",
//         fixtures: "true",
//       });

//       const res = await fetch(`/api/season?${params}`);
//       const data = await res.json();

//       if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);

//       // ─── RÉSUMÉ GLOBAL ─────────────────────────────────────────────────
//       console.log("\n✅ SAISON CHARGÉE :");
//       console.log(
//         `   Rounds complétés : ${data.completedRounds} / ${data.totalRounds}`,
//       );
//       console.log(`   Fixtures totales : ${data.fixtures?.length ?? 0}`);
//       console.log(`   Prochain round   : ${data.nextRoundId}`);
//       console.log(`   Phase détectée   : ${data.nextPhase}`);
//       console.log(
//         `   Avg buts/match   : ${data.seasonSummary?.avgGoalsPerMatch}`,
//       );
//       console.log(
//         `   Over 3.5         : ${Math.round((data.seasonSummary?.over35Rate ?? 0) * 100)}%`,
//       );
//       console.log(
//         `   BTTS             : ${Math.round((data.seasonSummary?.bttsRate ?? 0) * 100)}%`,
//       );
//       console.log(
//         `   Dom. win         : ${Math.round((data.seasonSummary?.homeWinRate ?? 0) * 100)}%`,
//       );
//       console.log(
//         `   Nul              : ${Math.round((data.seasonSummary?.drawRate ?? 0) * 100)}%`,
//       );

//       // ─── DÉTAIL MATCH PAR MATCH PAR ROUND ─────────────────────────────
//       if (data.roundsDetail?.length) {
//         console.log(`\n${"═".repeat(60)}`);
//         console.log("  DÉTAIL COMPLET — TOUS LES ROUNDS ET MATCHS");
//         console.log(`${"═".repeat(60)}`);

//         data.roundsDetail.forEach((round: any) => {
//           // Header du round
//           console.log(
//             `\n  ┌─ ROUND ${round.roundId} ` +
//               `│ ${round.totalMatches} matchs ` +
//               `│ avg ${round.avgGoals.toFixed(2)} buts ` +
//               `│ O3.5: ${Math.round(round.over35Rate * 100)}% ` +
//               `│ BTTS: ${Math.round(round.bttsRate * 100)}%`,
//           );

//           // Chaque match
//           round.matches.forEach((m: any) => {
//             const icon = m.over35 ? "🔥" : m.over25 ? "⚽" : "🔒";
//             console.log(
//               `  │  M${String(m.matchIndex).padEnd(2)} ` +
//                 `${String(m.homeGoals).padStart(1)}-${m.awayGoals}  ` +
//                 `${icon}  ` +
//                 `BTTS:${m.btts ? "✓" : "✗"}  ` +
//                 `O2.5:${m.over25 ? "✓" : "✗"}  ` +
//                 `O3.5:${m.over35 ? "✓" : "✗"}  ` +
//                 `O4.5:${m.over45 ? "✓" : "✗"}  ` +
//                 `[${m.totalGoals} buts]`,
//             );
//           });

//           console.log(`  └${"─".repeat(55)}`);
//         });

//         // ─── RÉCAP GLOBAL CALCULÉ LOCALEMENT ────────────────────────────
//         const allMatches = data.roundsDetail.flatMap((r: any) => r.matches);
//         const total = allMatches.length;
//         const goals = allMatches.reduce(
//           (s: number, m: any) => s + m.totalGoals,
//           0,
//         );
//         const btts = allMatches.filter((m: any) => m.btts).length;
//         const over35 = allMatches.filter((m: any) => m.over35).length;
//         const homeW = allMatches.filter(
//           (m: any) => m.homeGoals > m.awayGoals,
//         ).length;
//         const draws = allMatches.filter(
//           (m: any) => m.homeGoals === m.awayGoals,
//         ).length;
//         const awayW = allMatches.filter(
//           (m: any) => m.awayGoals > m.homeGoals,
//         ).length;

//         console.log(`\n${"═".repeat(60)}`);
//         console.log(
//           `  RÉCAP — ${total} matchs sur ${data.completedRounds} rounds`,
//         );
//         console.log(`${"═".repeat(60)}`);
//         console.log(`  Avg buts/match : ${(goals / total).toFixed(2)}`);
//         console.log(
//           `  BTTS           : ${btts}/${total} = ${Math.round((btts / total) * 100)}%`,
//         );
//         console.log(
//           `  Over 3.5       : ${over35}/${total} = ${Math.round((over35 / total) * 100)}%`,
//         );
//         console.log(
//           `  Victoire dom.  : ${homeW}/${total} = ${Math.round((homeW / total) * 100)}%`,
//         );
//         console.log(
//           `  Match nul      : ${draws}/${total} = ${Math.round((draws / total) * 100)}%`,
//         );
//         console.log(
//           `  Victoire ext.  : ${awayW}/${total} = ${Math.round((awayW / total) * 100)}%`,
//         );
//         console.log(`${"═".repeat(60)}`);
//       }

//       if (!data.fixtures?.length) {
//         throw new Error(
//           "Aucun fixture récupéré — vérifiez l'Event Category ID.",
//         );
//       }

//       // ─── Sauvegarde store ──────────────────────────────────────────────
//       setSeasonHistory({
//         fixtures: data.fixtures,
//         nextRoundId: data.nextRoundId,
//         nextPhase: data.nextPhase,
//         completedRounds: data.completedRounds,
//         seasonSummary: data.seasonSummary,
//       });

//       setStatus({
//         completedRounds: data.completedRounds,
//         totalFixtures: data.fixtures.length,
//         nextRoundId: data.nextRoundId,
//         nextPhase: data.nextPhase,
//         avgGoalsPerMatch: data.seasonSummary?.avgGoalsPerMatch ?? 0,
//         over35Rate: data.seasonSummary?.over35Rate ?? 0,
//       });

//       console.log("\n╔══════════════════════════════════════════╗");
//       console.log("║       useLoadHistory — FIN ✅            ║");
//       console.log(
//         `║  ${data.completedRounds} rounds · ${data.fixtures.length} fixtures · Phase: ${data.nextPhase}`,
//       );
//       console.log("╚══════════════════════════════════════════╝");
//     } catch (e: unknown) {
//       console.error("❌ Erreur chargement historique :", e);
//       setError(e instanceof Error ? e.message : "Erreur inconnue");
//     } finally {
//       setLoading(false);
//     }
//   }

//   return { loadHistory, loading, error, status };
// }

// "use client";

// import { useState } from "react";
// import { useVflStore } from "@/store/useVflStore";

// export interface HistoryStatus {
//   completedRounds: number;
//   totalFixtures: number;
//   nextRoundId: number;
//   nextPhase: "EXPLOSION" | "RESTRICTION" | "STABLE";
//   avgGoalsPerMatch: number;
//   over35Rate: number;
// }

// export function useLoadHistory() {
//   const eventCategoryId = useVflStore((s) => s.eventCategoryId);
//   const setSeasonHistory = useVflStore((s) => s.setSeasonHistory);

//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [status, setStatus] = useState<HistoryStatus | null>(null);

//   async function loadHistory() {
//     if (!eventCategoryId?.trim()) {
//       setError("Renseignez d'abord l'Event Category ID.");
//       return;
//     }

//     setLoading(true);
//     setError(null);
//     setStatus(null);

//     try {
//       console.log("╔══════════════════════════════════════════╗");
//       console.log("║       useLoadHistory — FETCH             ║");
//       console.log("╚══════════════════════════════════════════╝");
//       console.log("📡 eventCategoryId :", eventCategoryId.trim());

//       const params = new URLSearchParams({
//         eventCategoryId: eventCategoryId.trim(),
//         parentEventCategoryId: "8035",
//         fixtures: "true",
//       });

//       const res = await fetch(`/api/season?${params}`);
//       const data = await res.json();

//       if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);

//       // ─── RÉSUMÉ GLOBAL ──────────────────────────────────────────────
//       console.log("\n✅ SAISON CHARGÉE :");
//       console.log(
//         `   Rounds complétés : ${data.completedRounds} / ${data.totalRounds}`,
//       );
//       console.log(`   Fixtures totales : ${data.fixtures?.length ?? 0}`);
//       console.log(`   Prochain round   : ${data.nextRoundId}`);
//       console.log(`   Phase détectée   : ${data.nextPhase}`);
//       console.log(
//         `   Avg buts/match   : ${data.seasonSummary?.avgGoalsPerMatch}`,
//       );
//       console.log(
//         `   Over 3.5         : ${Math.round((data.seasonSummary?.over35Rate ?? 0) * 100)}%`,
//       );
//       console.log(
//         `   BTTS             : ${Math.round((data.seasonSummary?.bttsRate ?? 0) * 100)}%`,
//       );
//       console.log(
//         `   Dom. win         : ${Math.round((data.seasonSummary?.homeWinRate ?? 0) * 100)}%`,
//       );
//       console.log(
//         `   Nul              : ${Math.round((data.seasonSummary?.drawRate ?? 0) * 100)}%`,
//       );

//       // ─── DÉTAIL MATCH PAR MATCH PAR ROUND avec noms d'équipes ──────
//       if (data.roundsDetail?.length) {
//         console.log(`\n${"═".repeat(70)}`);
//         console.log("  DÉTAIL COMPLET — TOUS LES ROUNDS ET MATCHS");
//         console.log(`${"═".repeat(70)}`);

//         data.roundsDetail.forEach((round: any) => {
//           console.log(
//             `\n  ┌─ ROUND ${round.roundId} ` +
//               `│ ${round.totalMatches} matchs ` +
//               `│ avg ${round.avgGoals.toFixed(2)} buts ` +
//               `│ O3.5: ${Math.round(round.over35Rate * 100)}% ` +
//               `│ BTTS: ${Math.round(round.bttsRate * 100)}%`,
//           );

//           round.matches.forEach((m: any) => {
//             const icon = m.over35 ? "🔥" : m.over25 ? "⚽" : "🔒";
//             const home = (m.homeName ?? `Home`).padEnd(20);
//             const away = (m.awayName ?? `Away`).padEnd(20);
//             console.log(
//               `  │  ${icon}  ${home} ${m.homeGoals}-${m.awayGoals}  ${away}` +
//                 `  BTTS:${m.btts ? "✓" : "✗"}` +
//                 `  O2.5:${m.over25 ? "✓" : "✗"}` +
//                 `  O3.5:${m.over35 ? "✓" : "✗"}` +
//                 `  O4.5:${m.over45 ? "✓" : "✗"}` +
//                 `  [${m.totalGoals}G]`,
//             );
//           });

//           console.log(`  └${"─".repeat(65)}`);
//         });

//         // ─── RÉCAP GLOBAL ──────────────────────────────────────────────
//         const allMatches = data.roundsDetail.flatMap((r: any) => r.matches);
//         const total = allMatches.length;
//         const goals = allMatches.reduce(
//           (s: number, m: any) => s + m.totalGoals,
//           0,
//         );
//         const btts = allMatches.filter((m: any) => m.btts).length;
//         const over35 = allMatches.filter((m: any) => m.over35).length;
//         const homeW = allMatches.filter(
//           (m: any) => m.homeGoals > m.awayGoals,
//         ).length;
//         const draws = allMatches.filter(
//           (m: any) => m.homeGoals === m.awayGoals,
//         ).length;
//         const awayW = allMatches.filter(
//           (m: any) => m.awayGoals > m.homeGoals,
//         ).length;

//         console.log(`\n${"═".repeat(70)}`);
//         console.log(
//           `  RÉCAP — ${total} matchs sur ${data.completedRounds} rounds`,
//         );
//         console.log(`${"═".repeat(70)}`);
//         console.log(`  Avg buts/match : ${(goals / total).toFixed(2)}`);
//         console.log(
//           `  BTTS           : ${btts}/${total} = ${Math.round((btts / total) * 100)}%`,
//         );
//         console.log(
//           `  Over 3.5       : ${over35}/${total} = ${Math.round((over35 / total) * 100)}%`,
//         );
//         console.log(
//           `  Victoire dom.  : ${homeW}/${total} = ${Math.round((homeW / total) * 100)}%`,
//         );
//         console.log(
//           `  Match nul      : ${draws}/${total} = ${Math.round((draws / total) * 100)}%`,
//         );
//         console.log(
//           `  Victoire ext.  : ${awayW}/${total} = ${Math.round((awayW / total) * 100)}%`,
//         );
//         console.log(`${"═".repeat(70)}`);
//       }

//       if (!data.fixtures?.length) {
//         throw new Error(
//           "Aucun fixture récupéré — vérifiez l'Event Category ID.",
//         );
//       }

//       setSeasonHistory({
//         fixtures: data.fixtures,
//         nextRoundId: data.nextRoundId,
//         nextPhase: data.nextPhase,
//         completedRounds: data.completedRounds,
//         seasonSummary: data.seasonSummary,
//       });

//       setStatus({
//         completedRounds: data.completedRounds,
//         totalFixtures: data.fixtures.length,
//         nextRoundId: data.nextRoundId,
//         nextPhase: data.nextPhase,
//         avgGoalsPerMatch: data.seasonSummary?.avgGoalsPerMatch ?? 0,
//         over35Rate: data.seasonSummary?.over35Rate ?? 0,
//       });

//       console.log("\n╔══════════════════════════════════════════╗");
//       console.log("║       useLoadHistory — FIN ✅            ║");
//       console.log(
//         `║  ${data.completedRounds} rounds · ${data.fixtures.length} fixtures · Phase: ${data.nextPhase}`,
//       );
//       console.log("╚══════════════════════════════════════════╝");
//     } catch (e: unknown) {
//       console.error("❌ Erreur chargement historique :", e);
//       setError(e instanceof Error ? e.message : "Erreur inconnue");
//     } finally {
//       setLoading(false);
//     }
//   }

//   return { loadHistory, loading, error, status };
// }
//////////////////////////////:mande////////////////////////////////

"use client";

import { useState } from "react";
import { useVflStore } from "@/store/useVflStore";
import type { Match } from "@/types";

export interface HistoryStatus {
  completedRounds: number;
  totalFixtures: number;
  nextRoundId: number;
  nextPhase: "EXPLOSION" | "RESTRICTION" | "STABLE";
  avgGoalsPerMatch: number;
  over35Rate: number;
}

export function useLoadHistory() {
  const eventCategoryId = useVflStore((s) => s.eventCategoryId);
  const setSeasonHistory = useVflStore((s) => s.setSeasonHistory);
  const replaceMatches = useVflStore((s) => s.replaceMatches); // ← remplace addMatches

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<HistoryStatus | null>(null);

  async function loadHistory() {
    if (!eventCategoryId?.trim()) {
      setError("Renseignez d'abord l'Event Category ID.");
      return;
    }

    setLoading(true);
    setError(null);
    setStatus(null);

    try {
      console.log("╔══════════════════════════════════════════╗");
      console.log("║       useLoadHistory — FETCH             ║");
      console.log("╚══════════════════════════════════════════╝");
      console.log("📡 eventCategoryId :", eventCategoryId.trim());

      const params = new URLSearchParams({
        eventCategoryId: eventCategoryId.trim(),
        parentEventCategoryId: "8035",
        fixtures: "true",
      });

      const res = await fetch(`/api/season?${params}`);
      const data = await res.json();

      if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);

      // ─── RÉSUMÉ GLOBAL ──────────────────────────────────────────────
      console.log("\n✅ SAISON CHARGÉE :");
      console.log(
        `   Rounds complétés : ${data.completedRounds} / ${data.totalRounds}`,
      );
      console.log(`   Fixtures totales : ${data.fixtures?.length ?? 0}`);
      console.log(`   Prochain round   : ${data.nextRoundId}`);
      console.log(`   Phase détectée   : ${data.nextPhase}`);
      console.log(
        `   Avg buts/match   : ${data.seasonSummary?.avgGoalsPerMatch}`,
      );
      console.log(
        `   Over 3.5         : ${Math.round((data.seasonSummary?.over35Rate ?? 0) * 100)}%`,
      );
      console.log(
        `   BTTS             : ${Math.round((data.seasonSummary?.bttsRate ?? 0) * 100)}%`,
      );
      console.log(
        `   Dom. win         : ${Math.round((data.seasonSummary?.homeWinRate ?? 0) * 100)}%`,
      );
      console.log(
        `   Nul              : ${Math.round((data.seasonSummary?.drawRate ?? 0) * 100)}%`,
      );

      // ─── DÉTAIL MATCH PAR MATCH PAR ROUND avec noms d'équipes ──────
      if (data.roundsDetail?.length) {
        console.log(`\n${"═".repeat(70)}`);
        console.log("  DÉTAIL COMPLET — TOUS LES ROUNDS ET MATCHS");
        console.log(`${"═".repeat(70)}`);

        data.roundsDetail.forEach((round: any) => {
          console.log(
            `\n  ┌─ ROUND ${round.roundNumber} ` +
              `│ ${round.totalMatches} matchs ` +
              `│ avg ${round.avgGoals.toFixed(2)} buts ` +
              `│ O3.5: ${Math.round(round.over35Rate * 100)}% ` +
              `│ BTTS: ${Math.round(round.bttsRate * 100)}%`,
          );

          round.matches.forEach((m: any) => {
            const icon = m.over35 ? "🔥" : m.over25 ? "⚽" : "🔒";
            const home = (m.homeName ?? "Home").padEnd(20);
            const away = (m.awayName ?? "Away").padEnd(20);
            const ht = `(MT:${m.halfTimeHome}-${m.halfTimeAway})`;
            console.log(
              `  │  ${icon}  ${home} ${m.homeGoals}-${m.awayGoals}  ${ht}  ${away}` +
                `  BTTS:${m.btts ? "✓" : "✗"}` +
                `  O2.5:${m.over25 ? "✓" : "✗"}` +
                `  O3.5:${m.over35 ? "✓" : "✗"}` +
                `  O4.5:${m.over45 ? "✓" : "✗"}` +
                `  [${m.totalGoals}G]`,
            );
          });

          console.log(`  └${"─".repeat(65)}`);
        });

        // ─── RÉCAP GLOBAL ──────────────────────────────────────────────
        const allMatches = data.roundsDetail.flatMap((r: any) => r.matches);
        const total = allMatches.length;
        const goals = allMatches.reduce(
          (s: number, m: any) => s + m.totalGoals,
          0,
        );
        const btts = allMatches.filter((m: any) => m.btts).length;
        const over35 = allMatches.filter((m: any) => m.over35).length;
        const homeW = allMatches.filter(
          (m: any) => m.homeGoals > m.awayGoals,
        ).length;
        const draws = allMatches.filter(
          (m: any) => m.homeGoals === m.awayGoals,
        ).length;
        const awayW = allMatches.filter(
          (m: any) => m.awayGoals > m.homeGoals,
        ).length;

        console.log(`\n${"═".repeat(70)}`);
        console.log(
          `  RÉCAP — ${total} matchs sur ${data.completedRounds} rounds`,
        );
        console.log(`${"═".repeat(70)}`);
        console.log(`  Avg buts/match : ${(goals / total).toFixed(2)}`);
        console.log(
          `  BTTS           : ${btts}/${total} = ${Math.round((btts / total) * 100)}%`,
        );
        console.log(
          `  Over 3.5       : ${over35}/${total} = ${Math.round((over35 / total) * 100)}%`,
        );
        console.log(
          `  Victoire dom.  : ${homeW}/${total} = ${Math.round((homeW / total) * 100)}%`,
        );
        console.log(
          `  Match nul      : ${draws}/${total} = ${Math.round((draws / total) * 100)}%`,
        );
        console.log(
          `  Victoire ext.  : ${awayW}/${total} = ${Math.round((awayW / total) * 100)}%`,
        );
        console.log(`${"═".repeat(70)}`);
      }

      if (!data.fixtures?.length) {
        throw new Error(
          "Aucun fixture récupéré — vérifiez l'Event Category ID.",
        );
      }

      // ─── Convertit fixtures → Match[] et REMPLACE dans le store ───────
      const matchesFromHistory: Match[] = data.fixtures.map((f: any) => ({
        day: f.round,
        home: f.home,
        away: f.away,
        home_goals: f.home_goals,
        away_goals: f.away_goals,
      }));

      console.log(
        `\n📥 ${matchesFromHistory.length} matches injectés dans le store`,
      );
      console.log("  Exemple:", matchesFromHistory[0]);

      replaceMatches(matchesFromHistory); // ← écrase toujours avec données fraîches

      // ─── Sauvegarde historique saison ─────────────────────────────────
      setSeasonHistory({
        fixtures: data.fixtures,
        nextRoundId: data.nextRoundId,
        nextPhase: data.nextPhase,
        completedRounds: data.completedRounds,
        seasonSummary: data.seasonSummary,
      });

      setStatus({
        completedRounds: data.completedRounds,
        totalFixtures: data.fixtures.length,
        nextRoundId: data.nextRoundId,
        nextPhase: data.nextPhase,
        avgGoalsPerMatch: data.seasonSummary?.avgGoalsPerMatch ?? 0,
        over35Rate: data.seasonSummary?.over35Rate ?? 0,
      });

      console.log("\n╔══════════════════════════════════════════╗");
      console.log("║       useLoadHistory — FIN ✅            ║");
      console.log(
        `║  ${data.completedRounds} rounds · ${data.fixtures.length} fixtures · Phase: ${data.nextPhase}`,
      );
      console.log("╚══════════════════════════════════════════╝");
    } catch (e: unknown) {
      console.error("❌ Erreur chargement historique :", e);
      setError(e instanceof Error ? e.message : "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  }

  return { loadHistory, loading, error, status };
}
