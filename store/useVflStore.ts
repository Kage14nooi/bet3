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
  AnalysisResult,
  PredictionResult,
  VflStore,
} from "@/types";

export const useVflStore = create<VflStore>()(
  persist(
    (set, get) => ({
      matches: [],
      fixtures: null,
      analysis: null,
      predictions: null,
      seasonHistory: null,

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

      // 🔹 AJOUTE (déduplique)
      addMatches: (newMatches: Match[]) => {
        const existing = get().matches;
        const key = (m: Match) => `${m.day}-${m.home}-${m.away}`;
        const existingKeys = new Set(existing.map(key));
        const unique = newMatches.filter((m) => !existingKeys.has(key(m)));
        set({ matches: [...existing, ...unique] });
      },

      // 🔹 REMPLACE (données fraîches depuis Sporty API)
      replaceMatches: (newMatches: Match[]) => set({ matches: newMatches }),

      setFixtures: (f: OcrFixturesPayload) => set({ fixtures: f }),
      setAnalysis: (a: AnalysisResult) => set({ analysis: a }),
      setPredictions: (p: PredictionResult) => set({ predictions: p }),

      clearAll: () =>
        set({
          matches: [],
          fixtures: null,
          analysis: null,
          predictions: null,
          seasonHistory: null,
        }),
    }),
    {
      name: "vfl-storage",
      partialize: (state) => ({
        matches: state.matches,
        fixtures: state.fixtures,
        analysis: state.analysis,
        predictions: state.predictions,
        currentSeason: state.currentSeason,
        aiMode: state.aiMode,
        eventCategoryId: state.eventCategoryId,
        seasonHistory: state.seasonHistory,
      }),
    },
  ),
);
