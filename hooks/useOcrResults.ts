// "use client";

// import { useState } from "react";
// import { fileToBase64 } from "@/lib/utils";
// import { useVflStore } from "@/store/useVflStore";
// import type { Match, OcrResultsPayload } from "@/types";

// export interface ProgressState {
//   current: number;
//   total: number;
//   label: string;
// }

// export function useOcrResults() {
//   const addMatches = useVflStore((s) => s.addMatches);
//   const [loading, setLoading] = useState(false);
//   const [warnings, setWarnings] = useState<string[]>([]);
//   const [error, setError] = useState<string | null>(null);
//   const [result, setResult] = useState<OcrResultsPayload | null>(null);
//   const [progress, setProgress] = useState<ProgressState | null>(null);

//   // ─── 1 seule image ─────────────────────────────────────────────────────────
//   async function processImage(file: File) {
//     setLoading(true);
//     setError(null);
//     setWarnings([]);
//     setResult(null);
//     setProgress(null);

//     try {
//       const matches = await runOcr(file);
//       const payload: OcrResultsPayload = {
//         season_id: "S1",
//         matches,
//         warnings: [],
//       };
//       setResult(payload);
//       addMatches(matches);
//     } catch (e: unknown) {
//       setError(e instanceof Error ? e.message : "Erreur inconnue");
//     } finally {
//       setLoading(false);
//     }
//   }

//   // ─── Jusqu'à 38 images ─────────────────────────────────────────────────────
//   async function processMultiple(files: File[]) {
//     if (!files.length) return;
//     setLoading(true);
//     setError(null);
//     setWarnings([]);
//     setResult(null);

//     const allMatches: Match[] = [];
//     const allWarnings: string[] = [];

//     for (let i = 0; i < files.length; i++) {
//       setProgress({
//         current: i + 1,
//         total: files.length,
//         label: `Photo ${i + 1}/${files.length}`,
//       });
//       try {
//         const matches = await runOcr(files[i]);
//         allMatches.push(...matches);
//       } catch (e: unknown) {
//         allWarnings.push(
//           `Photo ${i + 1} ignorée : ${e instanceof Error ? e.message : "Erreur"}`,
//         );
//       }
//     }

//     const payload: OcrResultsPayload = {
//       season_id: "S1",
//       matches: allMatches,
//       warnings: allWarnings,
//     };
//     setWarnings(allWarnings);
//     setResult(payload);
//     addMatches(allMatches);
//     setProgress(null);
//     setLoading(false);
//   }

//   return {
//     processImage,
//     processMultiple,
//     loading,
//     progress,
//     warnings,
//     error,
//     result,
//   };
// }

// // ─── OCR sans passer par la validation IA (évite double appel instable) ───────
// async function runOcr(file: File): Promise<Match[]> {
//   const imageBase64 = await fileToBase64(file);
//   const mimeType = file.type || "image/jpeg";

//   const res = await fetch("/api/ocr-results", {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ imageBase64, mimeType }),
//   });

//   // Lire en texte brut d'abord pour diagnostiquer si ce n'est pas du JSON
//   const text = await res.text();
//   let data: { success: boolean; data?: OcrResultsPayload; error?: string };
//   try {
//     data = JSON.parse(text);
//   } catch {
//     throw new Error(
//       `Réponse invalide (HTTP ${res.status}). Vérifie que app/api/ocr-results/route.ts existe.`,
//     );
//   }

//   if (!data.success || !data.data) {
//     throw new Error(data.error ?? "OCR échoué sans message");
//   }

//   return data.data.matches ?? [];
// // }
// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// "use client";

// import { useState } from "react";
// import { fileToBase64 } from "@/lib/utils";
// import { useVflStore } from "@/store/useVflStore";
// import type { Match, OcrResultsPayload } from "@/types";

// export interface ProgressState {
//   current: number;
//   total: number;
//   label: string;
// }

// export function useOcrResults() {
//   const addMatches = useVflStore((s) => s.addMatches);
//   const currentSeason = useVflStore((s) => s.currentSeason); // 🔥 IMPORTANT

//   const [loading, setLoading] = useState(false);
//   const [warnings, setWarnings] = useState<string[]>([]);
//   const [error, setError] = useState<string | null>(null);
//   const [result, setResult] = useState<OcrResultsPayload | null>(null);
//   const [progress, setProgress] = useState<ProgressState | null>(null);

//   // ─── 1 IMAGE ─────────────────────────────────────────
//   async function processImage(file: File) {
//     setLoading(true);
//     setError(null);
//     setWarnings([]);
//     setResult(null);
//     setProgress(null);

//     try {
//       const matches = await runOcr(file, currentSeason); // 🔥 on passe la saison

//       const payload: OcrResultsPayload = {
//         season_id: currentSeason, // 🔥 plus hardcodé
//         matches,
//         warnings: [],
//       };

//       setResult(payload);
//       addMatches(matches);
//     } catch (e: unknown) {
//       setError(e instanceof Error ? e.message : "Erreur inconnue");
//     } finally {
//       setLoading(false);
//     }
//   }

//   // ─── MULTI IMAGES ───────────────────────────────────
//   async function processMultiple(files: File[]) {
//     if (!files.length) return;

//     setLoading(true);
//     setError(null);
//     setWarnings([]);
//     setResult(null);

//     const allMatches: Match[] = [];
//     const allWarnings: string[] = [];

//     for (let i = 0; i < files.length; i++) {
//       setProgress({
//         current: i + 1,
//         total: files.length,
//         label: `Photo ${i + 1}/${files.length}`,
//       });

//       try {
//         const matches = await runOcr(files[i], currentSeason); // 🔥 saison
//         allMatches.push(...matches);
//       } catch (e: unknown) {
//         allWarnings.push(
//           `Photo ${i + 1} ignorée : ${
//             e instanceof Error ? e.message : "Erreur"
//           }`,
//         );
//       }
//     }

//     const payload: OcrResultsPayload = {
//       season_id: currentSeason, // 🔥 dynamique
//       matches: allMatches,
//       warnings: allWarnings,
//     };

//     setWarnings(allWarnings);
//     setResult(payload);
//     addMatches(allMatches);
//     setProgress(null);
//     setLoading(false);
//   }

//   return {
//     processImage,
//     processMultiple,
//     loading,
//     progress,
//     warnings,
//     error,
//     result,
//   };
// }

// // ─── OCR ───────────────────────────────────────────────
// async function runOcr(
//   file: File,
//   season_id: string, // 🔥 on reçoit la saison
// ): Promise<Match[]> {
//   const imageBase64 = await fileToBase64(file);
//   const mimeType = file.type || "image/jpeg";

//   const res = await fetch("/api/ocr-results", {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({
//       imageBase64,
//       mimeType,
//       season_id, // 🔥 envoyé à l'API
//     }),
//   });

//   const text = await res.text();
//   let data: { success: boolean; data?: OcrResultsPayload; error?: string };

//   try {
//     data = JSON.parse(text);
//   } catch {
//     throw new Error(
//       `Réponse invalide (HTTP ${res.status}). Vérifie que app/api/ocr-results/route.ts existe.`,
//     );
//   }

//   if (!data.success || !data.data) {
//     throw new Error(data.error ?? "OCR échoué sans message");
//   }

//   return data.data.matches ?? [];
// }
// ::::::::::::::::::::::::::::::::::::::::::

"use client";

import { useState } from "react";
import { fileToBase64 } from "@/lib/utils";
import { useVflStore } from "@/store/useVflStore";
import type { Match, OcrResultsPayload } from "@/types";

export interface ProgressState {
  current: number;
  total: number;
  label: string;
}

export interface ImportSummary {
  added: number;
  duplicates: number;
  total: number;
}

export function useOcrResults() {
  const addMatches = useVflStore((s) => s.addMatches);
  const existingMatches = useVflStore((s) => s.matches);
  const currentSeason = useVflStore((s) => s.currentSeason);

  const [loading, setLoading] = useState(false);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<OcrResultsPayload | null>(null);
  const [progress, setProgress] = useState<ProgressState | null>(null);
  const [summary, setSummary] = useState<ImportSummary | null>(null);

  // ─── Calcule combien seront vraiment ajoutés ──────────────
  function countNew(incoming: Match[]): { added: number; duplicates: number } {
    const key = (m: Match) => `${m.day}-${m.home}-${m.away}`;
    const existingKeys = new Set(existingMatches.map(key));
    const added = incoming.filter((m) => !existingKeys.has(key(m))).length;
    return { added, duplicates: incoming.length - added };
  }

  // ─── 1 IMAGE ─────────────────────────────────────────────
  async function processImage(file: File) {
    setLoading(true);
    setError(null);
    setWarnings([]);
    setResult(null);
    setSummary(null);
    setProgress(null);

    try {
      const matches = await runOcr(file, currentSeason);
      const { added, duplicates } = countNew(matches);

      const payload: OcrResultsPayload = {
        season_id: currentSeason,
        matches,
        warnings: [],
      };

      setResult(payload);
      addMatches(matches);
      setSummary({ added, duplicates, total: matches.length });
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  }

  // ─── MULTI IMAGES ─────────────────────────────────────────
  async function processMultiple(files: File[]) {
    if (!files.length) return;

    setLoading(true);
    setError(null);
    setWarnings([]);
    setResult(null);
    setSummary(null);

    const allMatches: Match[] = [];
    const allWarnings: string[] = [];

    for (let i = 0; i < files.length; i++) {
      setProgress({
        current: i + 1,
        total: files.length,
        label: `Photo ${i + 1}/${files.length}`,
      });

      try {
        const matches = await runOcr(files[i], currentSeason);
        allMatches.push(...matches);
      } catch (e: unknown) {
        allWarnings.push(
          `Photo ${i + 1} ignorée : ${e instanceof Error ? e.message : "Erreur"}`,
        );
      }
    }

    const { added, duplicates } = countNew(allMatches);

    const payload: OcrResultsPayload = {
      season_id: currentSeason,
      matches: allMatches,
      warnings: allWarnings,
    };

    setWarnings(allWarnings);
    setResult(payload);
    addMatches(allMatches);
    setSummary({ added, duplicates, total: allMatches.length });
    setProgress(null);
    setLoading(false);
  }

  return {
    processImage,
    processMultiple,
    loading,
    progress,
    warnings,
    error,
    result,
    summary,
  };
}

// ─── OCR ──────────────────────────────────────────────────
async function runOcr(file: File, season_id: string): Promise<Match[]> {
  const imageBase64 = await fileToBase64(file);
  const mimeType = file.type || "image/jpeg";

  const res = await fetch("/api/ocr-results", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ imageBase64, mimeType, season_id }),
  });

  const text = await res.text();
  let data: { success: boolean; data?: OcrResultsPayload; error?: string };

  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(
      `Réponse invalide (HTTP ${res.status}). Vérifie que app/api/ocr-results/route.ts existe.`,
    );
  }

  if (!data.success || !data.data) {
    throw new Error(data.error ?? "OCR échoué sans message");
  }

  return data.data.matches ?? [];
}
