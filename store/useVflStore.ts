// // // "use client";

// // // import { create } from "zustand";
// // // import { persist } from "zustand/middleware";
// // // import type {
// // //   Match,
// // //   OcrFixturesPayload,
// // //   AnalysisResult,
// // //   PredictionResult,
// // //   VflStore,
// // // } from "@/types";

// // // export const useVflStore = create<VflStore>()(
// // //   persist(
// // //     (set, get) => ({
// // //       matches: [],
// // //       fixtures: null,
// // //       analysis: null,
// // //       predictions: null,

// // //       addMatches: (newMatches: Match[]) => {
// // //         const existing = get().matches;
// // //         const key = (m: Match) => `${m.day}-${m.home}-${m.away}`;
// // //         const existingKeys = new Set(existing.map(key));
// // //         const unique = newMatches.filter((m) => !existingKeys.has(key(m)));
// // //         set({ matches: [...existing, ...unique] });
// // //       },

// // //       setFixtures: (f: OcrFixturesPayload) => set({ fixtures: f }),
// // //       setAnalysis: (a: AnalysisResult) => set({ analysis: a }),
// // //       setPredictions: (p: PredictionResult) => set({ predictions: p }),
// // //       clearAll: () =>
// // //         set({ matches: [], fixtures: null, analysis: null, predictions: null }),
// // //     }),
// // //     { name: "vfl-storage" }
// // //   )
// // // );

// // "use client";

// // import { create } from "zustand";
// // import { persist } from "zustand/middleware";
// // import type {
// //   Match,
// //   OcrFixturesPayload,
// //   AnalysisResult,
// //   PredictionResult,
// //   VflStore,
// // } from "@/types";

// // export const useVflStore = create<VflStore>()(
// //   persist(
// //     (set, get) => ({
// //       matches: [],
// //       fixtures: null,
// //       analysis: null,
// //       predictions: null,

// //       // 🔹 SAISON ACTIVE
// //       currentSeason: "S1",
// //       setSeason: (season: string) => set({ currentSeason: season }),

// //       addMatches: (newMatches: Match[]) => {
// //         const existing = get().matches;
// //         const key = (m: Match) => `${m.day}-${m.home}-${m.away}`;
// //         const existingKeys = new Set(existing.map(key));
// //         const unique = newMatches.filter((m) => !existingKeys.has(key(m)));
// //         set({ matches: [...existing, ...unique] });
// //       },

// //       setFixtures: (f: OcrFixturesPayload) => set({ fixtures: f }),
// //       setAnalysis: (a: AnalysisResult) => set({ analysis: a }),
// //       setPredictions: (p: PredictionResult) => set({ predictions: p }),

// //       clearAll: () =>
// //         set({
// //           matches: [],
// //           fixtures: null,
// //           analysis: null,
// //           predictions: null,
// //         }),
// //     }),
// //     { name: "vfl-storage" },
// //   ),
// // );

// "use client";
// import type { AIMode } from "@/types/aiMode";
// import { create } from "zustand";
// import { persist } from "zustand/middleware";
// import type {
//   Match,
//   OcrFixturesPayload,
//   AnalysisResult,
//   PredictionResult,
//   VflStore,
// } from "@/types";

// export const useVflStore = create<VflStore>()(
//   persist(
//     (set, get) => ({
//       matches: [],
//       fixtures: null,
//       analysis: null,
//       predictions: null,

//       // 🔹 SAISON ACTIVE
//       currentSeason: "S1",
//       setSeason: (season: string) => set({ currentSeason: season }),

//       // 🔹 MODE IA
//       aiMode: "full" as AIMode,
//       setAiMode: (mode: AIMode) => set({ aiMode: mode }),

//       addMatches: (newMatches: Match[]) => {
//         const existing = get().matches;
//         const key = (m: Match) => `${m.day}-${m.home}-${m.away}`;
//         const existingKeys = new Set(existing.map(key));
//         const unique = newMatches.filter((m) => !existingKeys.has(key(m)));
//         set({ matches: [...existing, ...unique] });
//       },

//       setFixtures: (f: OcrFixturesPayload) => set({ fixtures: f }),
//       setAnalysis: (a: AnalysisResult) => set({ analysis: a }),
//       setPredictions: (p: PredictionResult) => set({ predictions: p }),

//       clearAll: () =>
//         set({
//           matches: [],
//           fixtures: null,
//           analysis: null,
//           predictions: null,
//         }),
//     }),
//     {
//       name: "vfl-storage",
//       partialize: (state) => ({
//         matches: state.matches,
//         fixtures: state.fixtures,
//         analysis: state.analysis,
//         predictions: state.predictions,
//         currentSeason: state.currentSeason,
//         aiMode: state.aiMode,
//       }),
//     },
//   ),
// );

"use client";
import type { AIMode } from "@/types/aiMode";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Match,
  OcrFixturesPayload,
  UpcomingFixture,
  OneXTwoPredictionResult,
  RecordedOneXTwoPrediction,
  PredictedWinner,
  Over6Result,
  AnalysisResult,
  VflStore,
} from "@/types";

function normalizeTeamName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, "").replace(/\./g, "");
}

function resultKey(day: number, home: string, away: string): string {
  return `${day}|${normalizeTeamName(home)}|${normalizeTeamName(away)}`;
}

export const useVflStore = create<VflStore>()(
  persist(
    (set, get) => ({
      matches: [],
      fixtures: null,
      analysis: null,
      predictions: null,
      predictions1X2: null,
      predictionArchive: [],
      seasonHistory: null,
      upcomingFixtures: [],

      // 🔹 SAISON ACTIVE
      currentSeason: "S1",
      setSeason: (season: string) => set({ currentSeason: season }),

      // 🔹 MODE IA
      aiMode: "full" as AIMode,
      setAiMode: (mode: AIMode) => set({ aiMode: mode }),

      // 🔹 EVENT CATEGORY ID
      eventCategoryId: "",
      setEventCategoryId: (id: string) => set({ eventCategoryId: id }),

      // 🔹 HISTORIQUE SAISON
      setSeasonHistory: (h) => set({ seasonHistory: h }),

      setUpcomingFixtures: (fixtures: UpcomingFixture[]) =>
        set((state) => {
          const currentIds = state.upcomingFixtures
            .map((fixture) => fixture.matchId)
            .join(",");
          const nextIds = fixtures.map((fixture) => fixture.matchId).join(",");

          return {
            upcomingFixtures: fixtures,
            ...(currentIds === nextIds
              ? {}
              : { predictions: null, predictions1X2: null }),
          };
        }),

      // 🔹 AJOUTE (déduplique)
      addMatches: (newMatches: Match[]) => {
        const existing = get().matches;
        const key = (m: Match) => `${m.day}-${m.home}-${m.away}`;
        const existingKeys = new Set(existing.map(key));
        const unique = newMatches.filter((m) => !existingKeys.has(key(m)));
        set({ matches: [...existing, ...unique] });
      },

      // 🔹 REMPLACE (données fraîches depuis Sporty API)
      replaceMatches: (newMatches: Match[]) =>
        set((state) => {
          const currentSeasonId = state.upcomingFixtures[0]?.seasonId;
          const actualResults = new Map(
            newMatches.map((match) => [
              resultKey(match.day, match.home, match.away),
              match,
            ]),
          );

          const predictionArchive = state.predictionArchive.map((forecast) => {
            if (forecast.actualOutcome || forecast.seasonId !== currentSeasonId) {
              return forecast;
            }

            const actual = actualResults.get(
              resultKey(forecast.round, forecast.home, forecast.away),
            );
            if (!actual) return forecast;

            const actualOutcome: PredictedWinner =
              actual.home_goals > actual.away_goals
                ? "home"
                : actual.home_goals < actual.away_goals
                  ? "away"
                  : "draw";

            return {
              ...forecast,
              actualOutcome,
              actualScore: `${actual.home_goals}-${actual.away_goals}`,
              settledAt: new Date().toISOString(),
            };
          });

          return { matches: newMatches, predictionArchive };
        }),

      setFixtures: (f: OcrFixturesPayload) => set({ fixtures: f }),
      setAnalysis: (a: AnalysisResult) => set({ analysis: a }),
      setPredictions: (p: Over6Result) => set({ predictions: p }),
      setPredictions1X2: (p: OneXTwoPredictionResult | null) =>
        set((state) => {
          if (!p) return { predictions1X2: null };

          const forecasts = new Map(
            state.predictionArchive.map((forecast) => [
              `${forecast.seasonId}|${forecast.matchId}`,
              forecast,
            ]),
          );

          for (const prediction of p.predictions) {
            const key = `${prediction.seasonId}|${prediction.matchId}`;
            const previous = forecasts.get(key);
            if (previous?.actualOutcome) continue;

            forecasts.set(key, {
              ...prediction,
              generatedAt: p.generatedAt,
              actualOutcome: null,
              actualScore: null,
              settledAt: null,
            });
          }

          return {
            predictions1X2: p,
            predictionArchive: Array.from(forecasts.values()).slice(-1000),
          };
        }),

      clearAll: () =>
        set({
          matches: [],
          fixtures: null,
          analysis: null,
          predictions: null,
          predictions1X2: null,
          predictionArchive: [],
          seasonHistory: null,
          upcomingFixtures: [],
        }),
    }),
    {
      name: "vfl-storage",
      partialize: (state) => ({
        matches: state.matches,
        fixtures: state.fixtures,
        analysis: state.analysis,
        predictions: state.predictions,
        predictions1X2: state.predictions1X2,
        predictionArchive: state.predictionArchive,
        currentSeason: state.currentSeason,
        aiMode: state.aiMode,
        eventCategoryId: state.eventCategoryId,
        seasonHistory: state.seasonHistory,
        upcomingFixtures: state.upcomingFixtures,
      }),
    },
  ),
);
