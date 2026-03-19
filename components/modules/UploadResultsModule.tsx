// "use client";

// import { useState } from "react";
// import { useOcrResults } from "@/hooks/useOcrResults";
// import { useVflStore } from "@/store/useVflStore";
// import { ImageUploader } from "@/components/ui/ImageUploader";
// import { Card, CardTitle } from "@/components/ui/Card";
// import { StatusBadge } from "@/components/ui/StatusBadge";
// import { cn } from "@/lib/utils";

// type Mode = "single" | "multi";

// export function UploadResultsModule() {
//   const {
//     processImage,
//     processMultiple,
//     loading,
//     progress,
//     warnings,
//     error,
//     result,
//   } = useOcrResults();
//   const matchCount = useVflStore((s) => s.matches.length);
//   const clearAll = useVflStore((s) => s.clearAll);
//   const [mode, setMode] = useState<Mode>("single");

//   return (
//     <div className="flex flex-col gap-4 animate-fade-up">
//       <Card>
//         <div className="flex items-center justify-between">
//           <div>
//             <p className="text-xs text-white/40">Total matchs en base</p>
//             <p className="text-xs text-white/20 mt-0.5">
//               Sauvegardé localement
//             </p>
//           </div>
//           <div className="text-right">
//             <p className="font-display text-4xl text-accent-green leading-none">
//               {matchCount}
//             </p>
//             {matchCount > 0 && (
//               <button
//                 onClick={clearAll}
//                 className="text-xs text-red-400/60 hover:text-red-400 mt-1 transition-colors"
//               >
//                 Vider
//               </button>
//             )}
//           </div>
//         </div>
//       </Card>

//       <div className="flex rounded-xl bg-bg-elevated border border-border p-1 gap-1">
//         {(["single", "multi"] as Mode[]).map((m) => (
//           <button
//             key={m}
//             onClick={() => setMode(m)}
//             className={cn(
//               "flex-1 py-2 rounded-lg text-xs font-semibold transition-all",
//               mode === m
//                 ? "bg-accent-green text-bg"
//                 : "text-white/40 hover:text-white",
//             )}
//           >
//             {m === "single" ? "📸 1 Photo" : "📚 Multi (max 38)"}
//           </button>
//         ))}
//       </div>

//       <Card>
//         <CardTitle>
//           {mode === "single"
//             ? "📸 Upload Résultats"
//             : "📚 Upload Saison Complète"}
//         </CardTitle>
//         <p className="text-xs text-white/40 mb-4">
//           {mode === "single"
//             ? "1 photo à la fois. L'IA extrait les matchs automatiquement."
//             : "Sélectionne jusqu'à 38 photos d'un coup. Chaque journée = 1 photo."}
//         </p>
//         {mode === "single" ? (
//           <ImageUploader
//             onFile={processImage}
//             loading={loading}
//             progress={progress}
//             label="Photo des résultats"
//             sublabel="JPG, PNG, WEBP"
//           />
//         ) : (
//           <ImageUploader
//             multiple
//             maxFiles={38}
//             onMultiple={processMultiple}
//             loading={loading}
//             progress={progress}
//             label="Sélectionner 1 à 38 photos"
//             sublabel="Toutes les journées d'un coup"
//           />
//         )}
//       </Card>

//       {error && <StatusBadge status="error" message={error} />}
//       {warnings.map((w, i) => (
//         <StatusBadge key={i} status="warning" message={w} />
//       ))}
//       {result && !error && (
//         <StatusBadge
//           status="success"
//           message={`✓ ${result.matches.length} matchs extraits${result.warnings?.length ? ` · ${result.warnings.length} avertissement(s)` : ""}`}
//         />
//       )}

//       {result && result.matches.length > 0 && (
//         <Card>
//           <CardTitle>Matchs détectés ({result.matches.length})</CardTitle>
//           <div className="flex flex-col max-h-72 overflow-y-auto pr-1">
//             {result.matches.map((m, i) => (
//               <div
//                 key={i}
//                 className="flex items-center justify-between text-xs py-2 border-b border-border last:border-0"
//               >
//                 <span className="text-white/30 w-6 shrink-0">J{m.day}</span>
//                 <span className="text-white font-medium truncate flex-1 ml-1">
//                   {m.home}
//                 </span>
//                 <span className="font-display text-accent-green text-base px-2 shrink-0">
//                   {m.home_goals}–{m.away_goals}
//                 </span>
//                 <span className="text-white font-medium truncate flex-1 text-right mr-1">
//                   {m.away}
//                 </span>
//               </div>
//             ))}
//           </div>
//         </Card>
//       )}
//     </div>
//   );
// // }
// :::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
// "use client";

// import { useState } from "react";
// import { useOcrResults } from "@/hooks/useOcrResults";
// import { useVflStore } from "@/store/useVflStore";
// import { ImageUploader } from "@/components/ui/ImageUploader";
// import { Card, CardTitle } from "@/components/ui/Card";
// import { StatusBadge } from "@/components/ui/StatusBadge";
// import { cn } from "@/lib/utils";

// type Mode = "single" | "multi";

// export function UploadResultsModule() {
//   const {
//     processImage,
//     processMultiple,
//     loading,
//     progress,
//     warnings,
//     error,
//     result,
//   } = useOcrResults();

//   const matchCount = useVflStore((s) => s.matches.length);
//   const clearAll = useVflStore((s) => s.clearAll);

//   // ─── Saison
//   const currentSeason = useVflStore((s) => s.currentSeason);
//   const setSeason = useVflStore((s) => s.setSeason);

//   const [mode, setMode] = useState<Mode>("single");

//   const handleSeasonChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
//     setSeason(e.target.value);
//   };

//   return (
//     <div className="flex flex-col gap-4 animate-fade-up">
//       {/* ─── Carte Total Matchs ───────────────────────────── */}
//       <Card>
//         <div className="flex items-center justify-between">
//           <div>
//             <p className="text-xs text-white/40">Total matchs en base</p>
//             <p className="text-xs text-white/20 mt-0.5">
//               Sauvegardé localement
//             </p>
//           </div>
//           <div className="text-right">
//             <p className="font-display text-4xl text-accent-green leading-none">
//               {matchCount}
//             </p>
//             {matchCount > 0 && (
//               <button
//                 onClick={clearAll}
//                 className="text-xs text-red-400/60 hover:text-red-400 mt-1 transition-colors"
//               >
//                 Vider
//               </button>
//             )}
//           </div>
//         </div>
//       </Card>

//       {/* ─── Choix Saison ───────────────────────────── */}
//       <Card>
//         <CardTitle>Saison</CardTitle>
//         <select
//           value={currentSeason}
//           onChange={handleSeasonChange}
//           className="w-full bg-bg-elevated border border-border rounded-lg p-2 text-white text-sm"
//         >
//           <option value="S1">Saison 1</option>
//           <option value="S2">Saison 2</option>
//           <option value="S3">Saison 3</option>
//         </select>
//       </Card>

//       {/* ─── Mode Single / Multi ───────────────────────────── */}
//       <div className="flex rounded-xl bg-bg-elevated border border-border p-1 gap-1">
//         {(["single", "multi"] as Mode[]).map((m) => (
//           <button
//             key={m}
//             onClick={() => setMode(m)}
//             className={cn(
//               "flex-1 py-2 rounded-lg text-xs font-semibold transition-all",
//               mode === m
//                 ? "bg-accent-green text-bg"
//                 : "text-white/40 hover:text-white",
//             )}
//           >
//             {m === "single" ? "📸 1 Photo" : "📚 Multi (max 38)"}
//           </button>
//         ))}
//       </div>

//       {/* ─── Upload d’images ───────────────────────────── */}
//       <Card>
//         <CardTitle>
//           {mode === "single"
//             ? "📸 Upload Résultats"
//             : "📚 Upload Saison Complète"}
//         </CardTitle>
//         <p className="text-xs text-white/40 mb-4">
//           {mode === "single"
//             ? "1 photo à la fois. L'IA extrait les matchs automatiquement."
//             : "Sélectionne jusqu'à 38 photos d'un coup. Chaque journée = 1 photo."}
//         </p>
//         {mode === "single" ? (
//           <ImageUploader
//             onFile={processImage}
//             loading={loading}
//             progress={progress}
//             label="Photo des résultats"
//             sublabel="JPG, PNG, WEBP"
//           />
//         ) : (
//           <ImageUploader
//             multiple
//             maxFiles={38}
//             onMultiple={processMultiple}
//             loading={loading}
//             progress={progress}
//             label="Sélectionner 1 à 38 photos"
//             sublabel="Toutes les journées d'un coup"
//           />
//         )}
//       </Card>

//       {/* ─── Status & Warnings ───────────────────────────── */}
//       {error && <StatusBadge status="error" message={error} />}
//       {warnings.map((w, i) => (
//         <StatusBadge key={i} status="warning" message={w} />
//       ))}
//       {result && !error && (
//         <StatusBadge
//           status="success"
//           message={`✓ ${result.matches.length} matchs extraits${
//             result.warnings?.length
//               ? ` · ${result.warnings.length} avertissement(s)`
//               : ""
//           }`}
//         />
//       )}

//       {/* ─── Liste des Matchs ───────────────────────────── */}
//       {result && result.matches.length > 0 && (
//         <Card>
//           <CardTitle>Matchs détectés ({result.matches.length})</CardTitle>
//           <div className="flex flex-col max-h-72 overflow-y-auto pr-1">
//             {result.matches.map((m, i) => (
//               <div
//                 key={i}
//                 className="flex items-center justify-between text-xs py-2 border-b border-border last:border-0"
//               >
//                 <span className="text-white/30 w-6 shrink-0">J{m.day}</span>
//                 <span className="text-white font-medium truncate flex-1 ml-1">
//                   {m.home}
//                 </span>
//                 <span className="font-display text-accent-green text-base px-2 shrink-0">
//                   {m.home_goals}–{m.away_goals}
//                 </span>
//                 <span className="text-white font-medium truncate flex-1 text-right mr-1">
//                   {m.away}
//                 </span>
//               </div>
//             ))}
//           </div>
//         </Card>
//       )}
//     </div>
//   );
// }
// ::::::::::::::::::::::::::::::::::::::::::::::::::::::::

"use client";

import { useState } from "react";
import { useOcrResults } from "@/hooks/useOcrResults";
import { useVflStore } from "@/store/useVflStore";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { Card, CardTitle } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { cn } from "@/lib/utils";

type Mode = "single" | "multi";

export function UploadResultsModule() {
  const {
    processImage,
    processMultiple,
    loading,
    progress,
    warnings,
    error,
    result,
    summary,
  } = useOcrResults();

  const matchCount = useVflStore((s) => s.matches.length);
  const allMatches = useVflStore((s) => s.matches);
  const clearAll = useVflStore((s) => s.clearAll);
  const currentSeason = useVflStore((s) => s.currentSeason);
  const setSeason = useVflStore((s) => s.setSeason);

  const [mode, setMode] = useState<Mode>("single");

  // Stats rapides depuis l'historique complet
  const days = allMatches.length
    ? [...new Set(allMatches.map((m) => m.day))].length
    : 0;
  const teams = allMatches.length
    ? new Set(allMatches.flatMap((m) => [m.home, m.away])).size
    : 0;
  const avgGoals = allMatches.length
    ? (
        allMatches.reduce((a, m) => a + m.home_goals + m.away_goals, 0) /
        allMatches.length
      ).toFixed(1)
    : "—";

  return (
    <div className="flex flex-col gap-4 animate-fade-up">
      {/* ── Header stats ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          {
            label: "Matchs en base",
            value: matchCount,
            color: "text-emerald-400",
          },
          { label: "Journées", value: days, color: "text-sky-400" },
          { label: "Équipes", value: teams, color: "text-amber-400" },
          { label: "Buts / match", value: avgGoals, color: "text-violet-400" },
        ].map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-white/[0.07] bg-gradient-to-br from-white/[0.04] to-transparent p-4"
          >
            <p
              className={`font-mono font-black text-3xl leading-none ${s.color}`}
            >
              {s.value}
            </p>
            <p className="text-[10px] text-white/30 mt-1 uppercase tracking-widest">
              {s.label}
            </p>
          </div>
        ))}
      </div>

      {/* ── Saison + Reset ── */}
      <div className="flex items-center gap-3">
        <div className="flex-1 rounded-2xl border border-white/[0.07] bg-white/[0.03] px-4 py-3 flex items-center gap-3">
          <span className="text-white/30 text-xs uppercase tracking-widest shrink-0">
            Saison
          </span>
          <select
            value={currentSeason}
            onChange={(e) => setSeason(e.target.value)}
            className="flex-1 bg-transparent text-white text-sm font-semibold outline-none cursor-pointer"
          >
            <option value="S1" className="bg-neutral-900">
              Saison 1
            </option>
            <option value="S2" className="bg-neutral-900">
              Saison 2
            </option>
            <option value="S3" className="bg-neutral-900">
              Saison 3
            </option>
          </select>
        </div>

        {matchCount > 0 && (
          <button
            onClick={clearAll}
            className="rounded-2xl border border-red-500/20 bg-red-500/5 hover:bg-red-500/10
              text-red-400 text-xs font-semibold px-4 py-3 transition-all shrink-0"
          >
            🗑 Vider
          </button>
        )}
      </div>

      {/* ── Mode toggle ── */}
      <div className="flex rounded-2xl bg-white/[0.03] border border-white/[0.07] p-1 gap-1">
        {(["single", "multi"] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={cn(
              "flex-1 py-2.5 rounded-xl text-xs font-bold transition-all",
              mode === m
                ? "bg-emerald-500 text-black shadow-[0_0_12px_rgba(16,185,129,0.3)]"
                : "text-white/35 hover:text-white/70",
            )}
          >
            {m === "single" ? "📸 1 Photo" : "📚 Multi (max 38)"}
          </button>
        ))}
      </div>

      {/* ── Upload zone ── */}
      <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4 space-y-3">
        <div>
          <p className="text-sm font-bold text-white/80">
            {mode === "single"
              ? "📸 Importer une journée"
              : "📚 Importer une saison complète"}
          </p>
          <p className="text-[11px] text-white/30 mt-0.5">
            {mode === "single"
              ? "1 photo à la fois — l'IA extrait les matchs automatiquement."
              : "Jusqu'à 38 photos. Chaque journée = 1 photo. Les doublons sont ignorés."}
          </p>
        </div>

        {mode === "single" ? (
          <ImageUploader
            onFile={processImage}
            loading={loading}
            progress={progress}
            label="Déposer ou cliquer"
            sublabel="JPG, PNG, WEBP"
          />
        ) : (
          <ImageUploader
            multiple
            maxFiles={38}
            onMultiple={processMultiple}
            loading={loading}
            progress={progress}
            label="Sélectionner 1 à 38 photos"
            sublabel="Toutes les journées d'un coup"
          />
        )}
      </div>

      {/* ── Feedback import ── */}
      {error && <StatusBadge status="error" message={error} />}
      {warnings.map((w, i) => (
        <StatusBadge key={i} status="warning" message={w} />
      ))}

      {/* ── Summary ajoutés / doublons ── */}
      {summary && !error && (
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4 space-y-3">
          <p className="text-[10px] uppercase tracking-widest text-white/25">
            Résultat import
          </p>
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 text-center">
              <p className="font-mono font-black text-2xl text-emerald-400">
                {summary.added}
              </p>
              <p className="text-[10px] text-emerald-500/60 mt-0.5">ajoutés</p>
            </div>
            <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 p-3 text-center">
              <p className="font-mono font-black text-2xl text-amber-400">
                {summary.duplicates}
              </p>
              <p className="text-[10px] text-amber-500/60 mt-0.5">
                doublons ignorés
              </p>
            </div>
            <div className="rounded-xl bg-white/[0.04] border border-white/[0.07] p-3 text-center">
              <p className="font-mono font-black text-2xl text-white/60">
                {summary.total}
              </p>
              <p className="text-[10px] text-white/30 mt-0.5">détectés</p>
            </div>
          </div>
        </div>
      )}

      {/* ── Liste matchs détectés (dernier import) ── */}
      {result && result.matches.length > 0 && (
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] overflow-hidden">
          <div className="px-4 py-3 border-b border-white/[0.05] flex items-center justify-between">
            <p className="text-xs font-bold text-white/60 uppercase tracking-widest">
              Dernier import
            </p>
            <span className="text-[11px] text-white/25 bg-white/[0.04] rounded-full px-2.5 py-0.5">
              {result.matches.length} matchs
            </span>
          </div>
          <div className="flex flex-col max-h-72 overflow-y-auto">
            {result.matches.map((m, i) => (
              <div
                key={i}
                className="flex items-center gap-2 px-4 py-2.5 border-b border-white/[0.04]
                  last:border-0 hover:bg-white/[0.02] transition-colors"
              >
                <span className="text-[10px] text-white/20 font-mono w-6 shrink-0">
                  J{m.day}
                </span>
                <span className="text-xs text-white/70 font-semibold truncate flex-1">
                  {m.home}
                </span>
                <span className="font-mono font-black text-emerald-400 text-sm px-2 shrink-0">
                  {m.home_goals}–{m.away_goals}
                </span>
                <span className="text-xs text-white/70 font-semibold truncate flex-1 text-right">
                  {m.away}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Historique complet (preview 5 derniers) ── */}
      {matchCount > 0 && (
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] overflow-hidden">
          <div className="px-4 py-3 border-b border-white/[0.05] flex items-center justify-between">
            <p className="text-xs font-bold text-white/60 uppercase tracking-widest">
              Historique complet
            </p>
            <span className="text-[11px] text-white/25 bg-white/[0.04] rounded-full px-2.5 py-0.5">
              {matchCount} matchs · {days} journées
            </span>
          </div>

          {/* Répartition par journée */}
          <div className="px-4 py-3 border-b border-white/[0.05]">
            <p className="text-[10px] text-white/20 uppercase tracking-widest mb-2">
              Journées importées
            </p>
            <div className="flex flex-wrap gap-1.5">
              {[...new Set(allMatches.map((m) => m.day))]
                .sort((a, b) => a - b)
                .map((d) => {
                  const count = allMatches.filter((m) => m.day === d).length;
                  return (
                    <span
                      key={d}
                      className="inline-flex items-center gap-1 bg-white/[0.04] border border-white/[0.07]
                        rounded-lg px-2 py-1 text-[10px] font-mono"
                    >
                      <span className="text-white/40">J{d}</span>
                      <span className="text-emerald-400/70">{count}m</span>
                    </span>
                  );
                })}
            </div>
          </div>

          {/* 5 derniers matchs */}
          <div className="flex flex-col">
            {[...allMatches]
              .sort((a, b) => b.day - a.day || 0)
              .slice(0, 5)
              .map((m, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 px-4 py-2.5 border-b border-white/[0.04]
                    last:border-0 opacity-60"
                >
                  <span className="text-[10px] text-white/20 font-mono w-6 shrink-0">
                    J{m.day}
                  </span>
                  <span className="text-xs text-white/60 truncate flex-1">
                    {m.home}
                  </span>
                  <span className="font-mono font-black text-white/40 text-sm px-2 shrink-0">
                    {m.home_goals}–{m.away_goals}
                  </span>
                  <span className="text-xs text-white/60 truncate flex-1 text-right">
                    {m.away}
                  </span>
                </div>
              ))}
            {matchCount > 5 && (
              <p className="text-center text-[10px] text-white/15 py-2">
                + {matchCount - 5} matchs supplémentaires
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
