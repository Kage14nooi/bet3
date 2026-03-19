// // // "use client";

// // // // import { Card, CardTitle } from "@/components/ui/Card";
// // // // import {
// // // //   confidenceColor,
// // // //   confidenceLabel,
// // // //   formatPct,
// // // //   winnerLabel,
// // // // } from "@/lib/utils";
// // // // import type { MatchPrediction, PredictionResult } from "@/types";

// // // // function MatchItem({ m }: { m: MatchPrediction }) {
// // // //   return (
// // // //     <Card className="flex flex-col gap-3">
// // // //       {/* Équipes */}
// // // //       <div className="flex items-center justify-between gap-2">
// // // //         <span
// // // //           className={`text-sm font-bold truncate flex-1 ${m.predicted_winner === "home" ? "text-accent-green" : "text-white"}`}
// // // //         >
// // // //           {m.home}
// // // //         </span>
// // // //         <span className="text-white/30 text-xs shrink-0 px-1">VS</span>
// // // //         <span
// // // //           className={`text-sm font-bold truncate flex-1 text-right ${m.predicted_winner === "away" ? "text-accent-green" : "text-white"}`}
// // // //         >
// // // //           {m.away}
// // // //         </span>
// // // //       </div>

// // // //       {/* Barre de probabilités */}
// // // //       <div>
// // // //         <div className="flex rounded-full overflow-hidden h-2.5 gap-px">
// // // //           <div
// // // //             className="bg-accent-green h-full transition-all"
// // // //             style={{ width: `${m.home_win_prob}%` }}
// // // //           />
// // // //           <div
// // // //             className="bg-accent-yellow h-full transition-all"
// // // //             style={{ width: `${m.draw_prob}%` }}
// // // //           />
// // // //           <div
// // // //             className="bg-accent-blue h-full transition-all"
// // // //             style={{ width: `${m.away_win_prob}%` }}
// // // //           />
// // // //         </div>
// // // //         <div className="flex justify-between text-xs mt-1 text-white/40">
// // // //           <span className="text-accent-green">
// // // //             {formatPct(m.home_win_prob)}
// // // //           </span>
// // // //           <span className="text-accent-yellow">
// // // //             {formatPct(m.draw_prob)} nul
// // // //           </span>
// // // //           <span className="text-accent-blue">{formatPct(m.away_win_prob)}</span>
// // // //         </div>
// // // //       </div>

// // // //       {/* Top 3 scores */}
// // // //       <div className="flex gap-2">
// // // //         {m.top_scores.map((s, i) => (
// // // //           <div
// // // //             key={s.score}
// // // //             className={`flex-1 text-center rounded-xl py-2 ${i === 0 ? "bg-accent-green/10 border border-accent-green/20" : "bg-bg"}`}
// // // //           >
// // // //             <p
// // // //               className={`font-display text-xl ${i === 0 ? "text-accent-green" : "text-white"}`}
// // // //             >
// // // //               {s.score}
// // // //             </p>
// // // //             <p className="text-xs text-white/30">{formatPct(s.prob)}</p>
// // // //           </div>
// // // //         ))}
// // // //       </div>

// // // //       {/* Footer */}
// // // //       <div className="flex items-center justify-between text-xs">
// // // //         <span className="text-white/30">
// // // //           Favori :{" "}
// // // //           <span className="text-white font-semibold">
// // // //             {winnerLabel(m.predicted_winner, m.home, m.away)}
// // // //           </span>
// // // //         </span>
// // // //         <span className={confidenceColor(m.confidence)}>
// // // //           Confiance : {confidenceLabel(m.confidence)}
// // // //         </span>
// // // //       </div>
// // // //     </Card>
// // // //   );
// // // // }

// // // // export function PredictionCard({ result }: { result: PredictionResult }) {
// // // //   return (
// // // //     <div className="flex flex-col gap-3 animate-fade-up">
// // // //       <div className="flex items-center justify-between px-1">
// // // //         <h2 className="font-display text-2xl text-white">
// // // //           Journée {result.day}
// // // //         </h2>
// // // //         <span className="text-xs text-white/30">
// // // //           {result.predictions.length} matchs
// // // //         </span>
// // // //       </div>
// // // //       {result.predictions.map((m, i) => (
// // // //         <MatchItem key={i} m={m} />
// // // //       ))}
// // // //     </div>
// // // //   );
// // // // }

// // // // "use client";

// // // // import { useState } from "react";
// // // // import { Card } from "@/components/ui/Card";
// // // // import {
// // // //   confidenceColor,
// // // //   confidenceLabel,
// // // //   formatPct,
// // // //   winnerLabel,
// // // // } from "@/lib/utils";
// // // // import type { MatchPrediction, PredictionResult } from "@/types";

// // // // // ─── helpers ─────────────────────────────────────────────────────────────────

// // // // function ConfidenceBadge({ value }: { value: string }) {
// // // //   const map: Record<string, { bg: string; text: string; dot: string }> = {
// // // //     high: {
// // // //       bg: "bg-emerald-500/15",
// // // //       text: "text-emerald-400",
// // // //       dot: "bg-emerald-400",
// // // //     },
// // // //     medium: {
// // // //       bg: "bg-amber-500/15",
// // // //       text: "text-amber-400",
// // // //       dot: "bg-amber-400",
// // // //     },
// // // //     low: { bg: "bg-red-500/15", text: "text-red-400", dot: "bg-red-400" },
// // // //   };
// // // //   const s = map[value] ?? map.low;
// // // //   return (
// // // //     <span
// // // //       className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${s.bg} ${s.text}`}
// // // //     >
// // // //       <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
// // // //       {confidenceLabel(value)}
// // // //     </span>
// // // //   );
// // // // }
// // // // function ProbBar({
// // // //   home,
// // // //   draw,
// // // //   away,
// // // // }: {
// // // //   home: number;
// // // //   draw: number;
// // // //   away: number;
// // // // }) {
// // // //   // Les valeurs sont maintenant toujours 0-100
// // // //   return (
// // // //     <div className="space-y-1.5">
// // // //       <div className="flex rounded-lg overflow-hidden h-3 gap-[2px]">
// // // //         <div
// // // //           className="bg-emerald-500 h-full transition-all rounded-l-lg"
// // // //           style={{ width: `${home}%` }}
// // // //         />
// // // //         <div
// // // //           className="bg-amber-400 h-full transition-all"
// // // //           style={{ width: `${draw}%` }}
// // // //         />
// // // //         <div
// // // //           className="bg-sky-400 h-full transition-all rounded-r-lg"
// // // //           style={{ width: `${away}%` }}
// // // //         />
// // // //       </div>
// // // //       <div className="flex justify-between text-[11px] font-semibold">
// // // //         <span className="text-emerald-400">{home}% ⌂</span>
// // // //         <span className="text-amber-400">{draw}% =</span>
// // // //         <span className="text-sky-400">✈ {away}%</span>
// // // //       </div>
// // // //     </div>
// // // //   );
// // // // }
// // // // function ProbBar({
// // // //   home,
// // // //   draw,
// // // //   away,
// // // // }: {
// // // //   home: number;
// // // //   draw: number;
// // // //   away: number;
// // // // }) {
// // // //   // Normalise si les valeurs sont entre 0-1
// // // //   const scale = home + draw + away <= 1.5 ? 100 : 1;
// // // //   const h = home * scale;
// // // //   const d = draw * scale;
// // // //   const a = away * scale;

// // // //   return (
// // // //     <div className="space-y-1.5">
// // // //       <div className="flex rounded-lg overflow-hidden h-3 gap-[2px]">
// // // //         <div
// // // //           className="bg-emerald-500 h-full transition-all rounded-l-lg"
// // // //           style={{ width: `${h}%` }}
// // // //         />
// // // //         <div
// // // //           className="bg-amber-400 h-full transition-all"
// // // //           style={{ width: `${d}%` }}
// // // //         />
// // // //         <div
// // // //           className="bg-sky-400 h-full transition-all rounded-r-lg"
// // // //           style={{ width: `${a}%` }}
// // // //         />
// // // //       </div>
// // // //       <div className="flex justify-between text-[11px] font-semibold">
// // // //         <span className="text-emerald-400">{formatPct(home)} ⌂</span>
// // // //         <span className="text-amber-400">{formatPct(draw)} =</span>
// // // //         <span className="text-sky-400">✈ {formatPct(away)}</span>
// // // //       </div>
// // // //     </div>
// // // //   );
// // // // }

// // // // function ScorePill({
// // // //   score,
// // // //   prob,
// // // //   top,
// // // // }: {
// // // //   score: string;
// // // //   prob: number;
// // // //   top: boolean;
// // // // }) {
// // // //   return (
// // // //     <div
// // // //       className={`flex flex-col items-center justify-center rounded-xl py-2.5 px-3 border transition-all flex-1
// // // //       ${
// // // //         top
// // // //           ? "bg-emerald-500/10 border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.15)]"
// // // //           : "bg-white/[0.03] border-white/[0.07]"
// // // //       }`}
// // // //     >
// // // //       <span
// // // //         className={`font-mono font-black text-lg leading-none ${top ? "text-emerald-400" : "text-white/70"}`}
// // // //       >
// // // //         {score}
// // // //       </span>
// // // //       <span
// // // //         className={`text-[10px] mt-1 font-semibold ${top ? "text-emerald-500/80" : "text-white/25"}`}
// // // //       >
// // // //         {formatPct(prob)}
// // // //       </span>
// // // //     </div>
// // // //   );
// // // // }

// // // // // ─── MatchItem ────────────────────────────────────────────────────────────────

// // // // function MatchItem({ m, index }: { m: MatchPrediction; index: number }) {
// // // //   const [expanded, setExpanded] = useState(false);

// // // //   const topScores = (m.top_scores ?? []).slice(0, 3);

// // // //   return (
// // // //     <div
// // // //       className="rounded-2xl border border-white/[0.08] bg-gradient-to-br from-white/[0.04] to-white/[0.01]
// // // //         overflow-hidden hover:border-white/[0.14] transition-all duration-300"
// // // //       style={{ animationDelay: `${index * 60}ms` }}
// // // //     >
// // // //       {/* ── Header cliquable ── */}
// // // //       <button
// // // //         onClick={() => setExpanded((e) => !e)}
// // // //         className="w-full text-left p-4 space-y-3"
// // // //       >
// // // //         {/* Teams + scores prédits */}
// // // //         <div className="flex items-center gap-3">
// // // //           <span
// // // //             className={`flex-1 font-bold text-sm sm:text-base truncate
// // // //             ${m.predicted_winner === "home" ? "text-emerald-400" : "text-white/80"}`}
// // // //           >
// // // //             {m.home}
// // // //           </span>

// // // //           {/* 3 scores inline */}
// // // //           <div className="shrink-0 flex flex-col items-center gap-1">
// // // //             <span className="text-[10px] text-white/20 uppercase tracking-widest">
// // // //               prédit
// // // //             </span>
// // // //             <div className="flex items-center gap-1">
// // // //               {topScores.map((s, i) => (
// // // //                 <span
// // // //                   key={`${s.score}-${i}`}
// // // //                   className={`font-mono font-black leading-none
// // // //                     ${i === 0 ? "text-white text-base" : "text-white/30 text-xs"}`}
// // // //                 >
// // // //                   {i > 0 && <span className="text-white/10 mx-0.5">·</span>}
// // // //                   {s.score}
// // // //                 </span>
// // // //               ))}
// // // //             </div>
// // // //           </div>

// // // //           <span
// // // //             className={`flex-1 font-bold text-sm sm:text-base truncate text-right
// // // //             ${m.predicted_winner === "away" ? "text-emerald-400" : "text-white/80"}`}
// // // //           >
// // // //             {m.away}
// // // //           </span>
// // // //         </div>

// // // //         {/* Prob bar */}
// // // //         <ProbBar
// // // //           home={m.home_win_prob}
// // // //           draw={m.draw_prob}
// // // //           away={m.away_win_prob}
// // // //         />

// // // //         {/* Footer row */}
// // // //         <div className="flex items-center justify-between gap-2 flex-wrap">
// // // //           <ConfidenceBadge value={m.confidence} />
// // // //           <div className="flex items-center gap-3 text-[11px] text-white/35 font-medium">
// // // //             <span>
// // // //               BTTS{" "}
// // // //               <span className="text-white/60">{formatPct(m.btts_prob)}</span>
// // // //             </span>
// // // //             <span className="w-px h-3 bg-white/10" />
// // // //             <span>
// // // //               O2.5{" "}
// // // //               <span className="text-white/60">{formatPct(m.over_25_prob)}</span>
// // // //             </span>
// // // //             <span className="w-px h-3 bg-white/10" />
// // // //             <span>
// // // //               U2.5{" "}
// // // //               <span className="text-white/60">
// // // //                 {formatPct(m.under_25_prob)}
// // // //               </span>
// // // //             </span>
// // // //           </div>
// // // //           <span
// // // //             className={`text-white/25 text-sm transition-transform duration-300 ${expanded ? "rotate-180" : ""}`}
// // // //           >
// // // //             ▾
// // // //           </span>
// // // //         </div>
// // // //       </button>

// // // //       {/* ── Détails dépliables ── */}
// // // //       {expanded && (
// // // //         <div className="border-t border-white/[0.06] p-4 space-y-4 bg-black/20">
// // // //           {/* Top 3 scores */}
// // // //           {topScores.length > 0 && (
// // // //             <div>
// // // //               <p className="text-[10px] uppercase tracking-widest text-white/20 mb-2">
// // // //                 Scores les + probables
// // // //               </p>
// // // //               <div className="grid grid-cols-3 gap-2">
// // // //                 {topScores.map((s, i) => (
// // // //                   <ScorePill
// // // //                     key={s.score}
// // // //                     score={s.score}
// // // //                     prob={s.prob}
// // // //                     top={i === 0}
// // // //                   />
// // // //                 ))}
// // // //               </div>
// // // //             </div>
// // // //           )}

// // // //           {/* Marchés détaillés */}
// // // //           <div>
// // // //             <p className="text-[10px] uppercase tracking-widest text-white/20 mb-2">
// // // //               Marchés
// // // //             </p>
// // // //             <div className="grid grid-cols-2 gap-2">
// // // //               {[
// // // //                 {
// // // //                   label: "🏠 Victoire domicile",
// // // //                   value: formatPct(m.home_win_prob),
// // // //                   color: "text-emerald-400",
// // // //                 },
// // // //                 {
// // // //                   label: "🤝 Match nul",
// // // //                   value: formatPct(m.draw_prob),
// // // //                   color: "text-amber-400",
// // // //                 },
// // // //                 {
// // // //                   label: "✈️ Victoire extérieur",
// // // //                   value: formatPct(m.away_win_prob),
// // // //                   color: "text-sky-400",
// // // //                 },
// // // //                 {
// // // //                   label: "⚽ BTTS",
// // // //                   value: formatPct(m.btts_prob),
// // // //                   color: "text-violet-400",
// // // //                 },
// // // //                 {
// // // //                   label: "📈 Over 2.5",
// // // //                   value: formatPct(m.over_25_prob),
// // // //                   color: "text-rose-400",
// // // //                 },
// // // //                 {
// // // //                   label: "📉 Under 2.5",
// // // //                   value: formatPct(m.under_25_prob),
// // // //                   color: "text-slate-400",
// // // //                 },
// // // //               ].map((item) => (
// // // //                 <div
// // // //                   key={item.label}
// // // //                   className="flex items-center justify-between rounded-xl bg-white/[0.03] border border-white/[0.06] px-3 py-2"
// // // //                 >
// // // //                   <span className="text-[11px] text-white/40">
// // // //                     {item.label}
// // // //                   </span>
// // // //                   <span
// // // //                     className={`text-[11px] font-bold tabular-nums ${item.color}`}
// // // //                   >
// // // //                     {item.value}
// // // //                   </span>
// // // //                 </div>
// // // //               ))}
// // // //             </div>
// // // //           </div>

// // // //           {/* Advice */}
// // // //           {m.advice && (
// // // //             <div className="flex gap-2.5 rounded-xl bg-sky-500/5 border border-sky-500/15 px-3 py-2.5">
// // // //               <span className="text-sky-400 text-base shrink-0">💡</span>
// // // //               <p className="text-xs text-white/50 leading-relaxed italic">
// // // //                 {m.advice}
// // // //               </p>
// // // //             </div>
// // // //           )}

// // // //           {/* Favori */}
// // // //           <div className="flex items-center justify-between text-xs pt-1 border-t border-white/[0.05]">
// // // //             <span className="text-white/25">Favori</span>
// // // //             <span className="font-semibold text-white/80">
// // // //               {winnerLabel(m.predicted_winner, m.home, m.away)}
// // // //             </span>
// // // //           </div>
// // // //         </div>
// // // //       )}
// // // //     </div>
// // // //   );
// // // // }

// // // // // ─── Summary strip ────────────────────────────────────────────────────────────

// // // // function DaySummary({ predictions }: { predictions: MatchPrediction[] }) {
// // // //   const highConf = predictions.filter((p) => p.confidence === "high").length;
// // // //   const scale = (predictions[0]?.btts_prob ?? 0) <= 1 ? 100 : 1;
// // // //   const avgBTTS =
// // // //     (predictions.reduce((a, p) => a + p.btts_prob, 0) / predictions.length) *
// // // //     scale;
// // // //   const avgOver =
// // // //     (predictions.reduce((a, p) => a + p.over_25_prob, 0) / predictions.length) *
// // // //     scale;

// // // //   return (
// // // //     <div className="grid grid-cols-4 gap-2">
// // // //       {[
// // // //         { label: "Matchs", value: predictions.length, color: "text-white" },
// // // //         { label: "Haute conf.", value: highConf, color: "text-emerald-400" },
// // // //         {
// // // //           label: "Moy. BTTS",
// // // //           value: `${avgBTTS.toFixed(0)}%`,
// // // //           color: "text-amber-400",
// // // //         },
// // // //         {
// // // //           label: "Moy. O2.5",
// // // //           value: `${avgOver.toFixed(0)}%`,
// // // //           color: "text-sky-400",
// // // //         },
// // // //       ].map((item) => (
// // // //         <div
// // // //           key={item.label}
// // // //           className="rounded-xl bg-white/[0.04] border border-white/[0.07] p-3 text-center"
// // // //         >
// // // //           <p className={`font-mono font-black text-xl ${item.color}`}>
// // // //             {item.value}
// // // //           </p>
// // // //           <p className="text-[10px] text-white/30 mt-0.5">{item.label}</p>
// // // //         </div>
// // // //       ))}
// // // //     </div>
// // // //   );
// // // // }

// // // // // ─── Main export ──────────────────────────────────────────────────────────────

// // // // export function PredictionCard({ result }: { result: PredictionResult }) {
// // // //   if (!result?.predictions?.length) {
// // // //     return (
// // // //       <Card>
// // // //         <p className="text-xs text-white/40 text-center py-8">
// // // //           Aucune prédiction disponible.
// // // //         </p>
// // // //       </Card>
// // // //     );
// // // //   }

// // // //   return (
// // // //     <div className="flex flex-col gap-4 animate-fade-up">
// // // //       {/* Header */}
// // // //       <div className="flex items-end justify-between px-1">
// // // //         <div>
// // // //           <p className="text-[11px] text-white/25 uppercase tracking-widest mb-0.5">
// // // //             Prédictions
// // // //           </p>
// // // //           <h2 className="font-display text-3xl text-white tracking-tight">
// // // //             Journée <span className="text-emerald-400">{result.day}</span>
// // // //           </h2>
// // // //         </div>
// // // //         <span className="text-xs text-white/25 bg-white/[0.04] border border-white/[0.07] rounded-full px-3 py-1">
// // // //           {result.predictions.length} matchs
// // // //         </span>
// // // //       </div>

// // // //       {/* Résumé */}
// // // //       <DaySummary predictions={result.predictions} />

// // // //       {/* Matches */}
// // // //       <div className="flex flex-col gap-3">
// // // //         {result.predictions.map((m, i) => (
// // // //           <MatchItem key={`${m.home}-${m.away}-${i}`} m={m} index={i} />
// // // //         ))}
// // // //       </div>
// // // //     </div>
// // // //   );
// // // // }

// // // import { useState } from "react";
// // // import { Card } from "@/components/ui/Card";
// // // import { confidenceLabel, winnerLabel } from "@/lib/utils";
// // // import type { MatchPrediction, PredictionResult } from "@/types";

// // // // ─── Normalise 0-1 ou 0-100 → toujours entier 0-100 ─────────────────────────
// // // function pct(v: number | undefined | null): number {
// // //   if (v == null || isNaN(v)) return 0;
// // //   const n = v <= 1.5 ? Math.round(v * 100) : Math.round(v);
// // //   return Math.max(0, Math.min(100, n));
// // // }

// // // function fmt(v: number | undefined | null): string {
// // //   return `${pct(v)}%`;
// // // }

// // // // ─── Helpers UI ──────────────────────────────────────────────────────────────

// // // function ConfidenceBadge({ value }: { value: string }) {
// // //   const map: Record<string, { bg: string; text: string; dot: string }> = {
// // //     high: {
// // //       bg: "bg-emerald-500/15",
// // //       text: "text-emerald-400",
// // //       dot: "bg-emerald-400",
// // //     },
// // //     medium: {
// // //       bg: "bg-amber-500/15",
// // //       text: "text-amber-400",
// // //       dot: "bg-amber-400",
// // //     },
// // //     low: { bg: "bg-red-500/15", text: "text-red-400", dot: "bg-red-400" },
// // //   };
// // //   const s = map[value] ?? map.medium;
// // //   return (
// // //     <span
// // //       className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${s.bg} ${s.text}`}
// // //     >
// // //       <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
// // //       {confidenceLabel(value)}
// // //     </span>
// // //   );
// // // }

// // // function ProbBar({
// // //   home,
// // //   draw,
// // //   away,
// // // }: {
// // //   home: number;
// // //   draw: number;
// // //   away: number;
// // // }) {
// // //   const h = pct(home);
// // //   const d = pct(draw);
// // //   const a = pct(away);
// // //   // Normalise pour que la somme = 100
// // //   const total = h + d + a;
// // //   const hN = total > 0 ? Math.round((h / total) * 100) : 33;
// // //   const dN = total > 0 ? Math.round((d / total) * 100) : 34;
// // //   const aN = 100 - hN - dN;

// // //   return (
// // //     <div className="space-y-1.5">
// // //       <div className="flex rounded-lg overflow-hidden h-3 gap-[2px]">
// // //         <div
// // //           className="bg-emerald-500 h-full transition-all rounded-l-lg"
// // //           style={{ width: `${hN}%` }}
// // //         />
// // //         <div
// // //           className="bg-amber-400 h-full transition-all"
// // //           style={{ width: `${dN}%` }}
// // //         />
// // //         <div
// // //           className="bg-sky-400 h-full transition-all rounded-r-lg"
// // //           style={{ width: `${aN}%` }}
// // //         />
// // //       </div>
// // //       <div className="flex justify-between text-[11px] font-semibold">
// // //         <span className="text-emerald-400">{h}% ⌂</span>
// // //         <span className="text-amber-400">{d}% =</span>
// // //         <span className="text-sky-400">✈ {a}%</span>
// // //       </div>
// // //     </div>
// // //   );
// // // }

// // // function ScorePill({
// // //   score,
// // //   prob,
// // //   top,
// // // }: {
// // //   score: string;
// // //   prob: number;
// // //   top: boolean;
// // // }) {
// // //   return (
// // //     <div
// // //       className={`flex flex-col items-center justify-center rounded-xl py-2.5 px-3 border transition-all flex-1
// // //       ${
// // //         top
// // //           ? "bg-emerald-500/10 border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.15)]"
// // //           : "bg-white/[0.03] border-white/[0.07]"
// // //       }`}
// // //     >
// // //       <span
// // //         className={`font-mono font-black text-lg leading-none ${top ? "text-emerald-400" : "text-white/70"}`}
// // //       >
// // //         {score}
// // //       </span>
// // //       <span
// // //         className={`text-[10px] mt-1 font-semibold ${top ? "text-emerald-500/80" : "text-white/25"}`}
// // //       >
// // //         {fmt(prob)}
// // //       </span>
// // //     </div>
// // //   );
// // // }

// // // // ─── MatchItem ────────────────────────────────────────────────────────────────

// // // function MatchItem({ m, index }: { m: MatchPrediction; index: number }) {
// // //   const [expanded, setExpanded] = useState(false);
// // //   const topScores = (m.top_scores ?? []).slice(0, 3);

// // //   return (
// // //     <div
// // //       className="rounded-2xl border border-white/[0.08] bg-gradient-to-br from-white/[0.04] to-white/[0.01]
// // //         overflow-hidden hover:border-white/[0.14] transition-all duration-300"
// // //       style={{ animationDelay: `${index * 60}ms` }}
// // //     >
// // //       <button
// // //         onClick={() => setExpanded((e) => !e)}
// // //         className="w-full text-left p-4 space-y-3"
// // //       >
// // //         {/* Teams + scores */}
// // //         <div className="flex items-center gap-3">
// // //           <span
// // //             className={`flex-1 font-bold text-sm sm:text-base truncate
// // //             ${m.predicted_winner === "home" ? "text-emerald-400" : "text-white/80"}`}
// // //           >
// // //             {m.home}
// // //           </span>

// // //           <div className="shrink-0 flex flex-col items-center gap-1">
// // //             <span className="text-[10px] text-white/20 uppercase tracking-widest">
// // //               prédit
// // //             </span>
// // //             <div className="flex items-center gap-1">
// // //               {topScores.map((s, i) => (
// // //                 <span
// // //                   key={`${s.score}-${i}`}
// // //                   className={`font-mono font-black leading-none
// // //                     ${i === 0 ? "text-white text-base" : "text-white/30 text-xs"}`}
// // //                 >
// // //                   {i > 0 && <span className="text-white/10 mx-0.5">·</span>}
// // //                   {s.score}
// // //                 </span>
// // //               ))}
// // //             </div>
// // //           </div>

// // //           <span
// // //             className={`flex-1 font-bold text-sm sm:text-base truncate text-right
// // //             ${m.predicted_winner === "away" ? "text-emerald-400" : "text-white/80"}`}
// // //           >
// // //             {m.away}
// // //           </span>
// // //         </div>

// // //         {/* Barre de probabilité */}
// // //         <ProbBar
// // //           home={m.home_win_prob}
// // //           draw={m.draw_prob}
// // //           away={m.away_win_prob}
// // //         />
// // //         {/* Advice visible directement */}
// // //         {m.advice && (
// // //           <div className="flex gap-2 rounded-xl bg-sky-500/5 border border-sky-500/15 px-3 py-2">
// // //             <span className="text-sky-400 text-sm shrink-0">💡</span>
// // //             <p className="text-xs text-white/50 leading-relaxed italic">
// // //               {m.advice}
// // //             </p>
// // //           </div>
// // //         )}

// // //         {/* Footer */}
// // //         <div className="flex items-center justify-between gap-2 flex-wrap">
// // //           <ConfidenceBadge value={m.confidence} />

// // //           <div className="flex items-center gap-3 text-[11px] text-white/35 font-medium">
// // //             <span>
// // //               BTTS <span className="text-white/60">{fmt(m.btts_prob)}</span>
// // //             </span>
// // //             <span className="w-px h-3 bg-white/10" />
// // //             <span>
// // //               O2.5 <span className="text-white/60">{fmt(m.over_25_prob)}</span>
// // //             </span>
// // //             <span>
// // //               O3.5 <span className="text-white/60">{fmt(m.over_35_prob)}</span>
// // //             </span>
// // //             <span>
// // //               O4.5 <span className="text-white/60">{fmt(m.over_45_prob)}</span>
// // //             </span>
// // //             <span className="w-px h-3 bg-white/10" />
// // //             <span>
// // //               U2.5 <span className="text-white/60">{fmt(m.under_25_prob)}</span>
// // //             </span>
// // //           </div>

// // //           {/* Badge H2H */}
// // //           {m.h2h_repeat && (
// // //             <span className="text-[10px] bg-violet-500/15 text-violet-400 border border-violet-500/20 px-2 py-0.5 rounded-full font-semibold">
// // //               🔁 H2H {m.h2h_score}
// // //             </span>
// // //           )}

// // //           <span
// // //             className={`text-white/25 text-sm transition-transform duration-300 ${expanded ? "rotate-180" : ""}`}
// // //           >
// // //             ▾
// // //           </span>
// // //         </div>
// // //       </button>

// // //       {/* Détails dépliables */}
// // //       {expanded && (
// // //         <div className="border-t border-white/[0.06] p-4 space-y-4 bg-black/20">
// // //           {/* Top 3 scores */}
// // //           {topScores.length > 0 && (
// // //             <div>
// // //               <p className="text-[10px] uppercase tracking-widest text-white/20 mb-2">
// // //                 Scores les + probables
// // //               </p>
// // //               <div className="grid grid-cols-3 gap-2">
// // //                 {topScores.map((s, i) => (
// // //                   <ScorePill
// // //                     key={s.score}
// // //                     score={s.score}
// // //                     prob={s.prob}
// // //                     top={i === 0}
// // //                   />
// // //                 ))}
// // //               </div>
// // //             </div>
// // //           )}

// // //           {/* Marchés */}
// // //           <div>
// // //             <p className="text-[10px] uppercase tracking-widest text-white/20 mb-2">
// // //               Marchés
// // //             </p>
// // //             <div className="grid grid-cols-2 gap-2">
// // //               {[
// // //                 {
// // //                   label: "🏠 Victoire domicile",
// // //                   value: fmt(m.home_win_prob),
// // //                   color: "text-emerald-400",
// // //                 },
// // //                 {
// // //                   label: "🤝 Match nul",
// // //                   value: fmt(m.draw_prob),
// // //                   color: "text-amber-400",
// // //                 },
// // //                 {
// // //                   label: "✈️ Victoire extérieur",
// // //                   value: fmt(m.away_win_prob),
// // //                   color: "text-sky-400",
// // //                 },
// // //                 {
// // //                   label: "⚽ BTTS",
// // //                   value: fmt(m.btts_prob),
// // //                   color: "text-violet-400",
// // //                 },
// // //                 {
// // //                   label: "📈 Over 2.5",
// // //                   value: fmt(m.over_25_prob),
// // //                   color: "text-rose-400",
// // //                 },
// // //                 {
// // //                   label: "📉 Under 2.5",
// // //                   value: fmt(m.under_25_prob),
// // //                   color: "text-slate-400",
// // //                 },
// // //               ].map((item) => (
// // //                 <div
// // //                   key={item.label}
// // //                   className="flex items-center justify-between rounded-xl bg-white/[0.03] border border-white/[0.06] px-3 py-2"
// // //                 >
// // //                   <span className="text-[11px] text-white/40">
// // //                     {item.label}
// // //                   </span>
// // //                   <span
// // //                     className={`text-[11px] font-bold tabular-nums ${item.color}`}
// // //                   >
// // //                     {item.value}
// // //                   </span>
// // //                 </div>
// // //               ))}
// // //             </div>
// // //           </div>

// // //           {/* Logic applied */}
// // //           {m.logic_applied && (
// // //             <div className="flex gap-2.5 rounded-xl bg-indigo-500/5 border border-indigo-500/15 px-3 py-2.5">
// // //               <span className="text-indigo-400 text-base shrink-0">🧠</span>
// // //               <p className="text-xs text-white/50 leading-relaxed font-mono">
// // //                 {m.logic_applied}
// // //               </p>
// // //             </div>
// // //           )}

// // //           {/* Favori */}
// // //           <div className="flex items-center justify-between text-xs pt-1 border-t border-white/[0.05]">
// // //             <span className="text-white/25">Favori</span>
// // //             <span className="font-semibold text-white/80">
// // //               {winnerLabel(m.predicted_winner, m.home, m.away)}
// // //             </span>
// // //           </div>
// // //         </div>
// // //       )}
// // //     </div>
// // //   );
// // // }

// // // // ─── Summary ──────────────────────────────────────────────────────────────────

// // // function DaySummary({ predictions }: { predictions: MatchPrediction[] }) {
// // //   const highConf = predictions.filter((p) => p.confidence === "high").length;
// // //   const h2hCount = predictions.filter((p) => p.h2h_repeat).length;
// // //   const avgBTTS = Math.round(
// // //     predictions.reduce((a, p) => a + pct(p.btts_prob), 0) / predictions.length,
// // //   );
// // //   const avgOver = Math.round(
// // //     predictions.reduce((a, p) => a + pct(p.over_25_prob), 0) /
// // //       predictions.length,
// // //   );

// // //   return (
// // //     <div className="grid grid-cols-4 gap-2">
// // //       {[
// // //         { label: "Matchs", value: predictions.length, color: "text-white" },
// // //         { label: "Haute conf.", value: highConf, color: "text-emerald-400" },
// // //         { label: "H2H répétés", value: h2hCount, color: "text-violet-400" },
// // //         { label: "Moy. O2.5", value: `${avgOver}%`, color: "text-sky-400" },
// // //       ].map((item) => (
// // //         <div
// // //           key={item.label}
// // //           className="rounded-xl bg-white/[0.04] border border-white/[0.07] p-3 text-center"
// // //         >
// // //           <p className={`font-mono font-black text-xl ${item.color}`}>
// // //             {item.value}
// // //           </p>
// // //           <p className="text-[10px] text-white/30 mt-0.5">{item.label}</p>
// // //         </div>
// // //       ))}
// // //     </div>
// // //   );
// // // }

// // // // ─── Export principal ─────────────────────────────────────────────────────────

// // // export function PredictionCard({ result }: { result: PredictionResult }) {
// // //   if (!result?.predictions?.length) {
// // //     return (
// // //       <Card>
// // //         <p className="text-xs text-white/40 text-center py-8">
// // //           Aucune prédiction disponible.
// // //         </p>
// // //       </Card>
// // //     );
// // //   }

// // //   return (
// // //     <div className="flex flex-col gap-4 animate-fade-up">
// // //       <div className="flex items-end justify-between px-1">
// // //         <div>
// // //           <p className="text-[11px] text-white/25 uppercase tracking-widest mb-0.5">
// // //             Prédictions
// // //           </p>
// // //           <h2 className="font-display text-3xl text-white tracking-tight">
// // //             Journée <span className="text-emerald-400">{result.day}</span>
// // //           </h2>
// // //         </div>
// // //         <span className="text-xs text-white/25 bg-white/[0.04] border border-white/[0.07] rounded-full px-3 py-1">
// // //           {result.predictions.length} matchs
// // //         </span>
// // //       </div>

// // //       <DaySummary predictions={result.predictions} />

// // //       <div className="flex flex-col gap-3">
// // //         {result.predictions.map((m, i) => (
// // //           <MatchItem key={`${m.home}-${m.away}-${i}`} m={m} index={i} />
// // //         ))}
// // //       </div>
// // //     </div>
// // //   );
// // // }

// // "use client";

// // import { useState } from "react";
// // import { Card } from "@/components/ui/Card";
// // import { confidenceLabel, winnerLabel } from "@/lib/utils";
// // import type { MatchPrediction, PredictionResult } from "@/types";

// // function pct(v: number | undefined | null): number {
// //   if (v == null || isNaN(v)) return 0;
// //   const n = v <= 1.5 ? Math.round(v * 100) : Math.round(v);
// //   return Math.max(0, Math.min(100, n));
// // }
// // function fmt(v: number | undefined | null): string {
// //   return `${pct(v)}%`;
// // }

// // // ─── Phase badge ─────────────────────────────────────────────────────────────
// // function PhaseBadge({ phase }: { phase: string }) {
// //   const map: Record<string, { bg: string; text: string; icon: string }> = {
// //     RESTRICTION: { bg: "bg-red-500/15", text: "text-red-400", icon: "🔒" },
// //     EXPLOSION: { bg: "bg-orange-500/15", text: "text-orange-400", icon: "💥" },
// //     STABLE: { bg: "bg-emerald-500/15", text: "text-emerald-400", icon: "⚖️" },
// //   };
// //   const s = map[phase] ?? map.STABLE;
// //   return (
// //     <span
// //       className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold ${s.bg} ${s.text}`}
// //     >
// //       {s.icon} Phase {phase}
// //     </span>
// //   );
// // }

// // // ─── Confidence badge ─────────────────────────────────────────────────────────
// // function ConfidenceBadge({ value }: { value: string }) {
// //   const map: Record<string, { bg: string; text: string; dot: string }> = {
// //     high: {
// //       bg: "bg-emerald-500/15",
// //       text: "text-emerald-400",
// //       dot: "bg-emerald-400",
// //     },
// //     medium: {
// //       bg: "bg-amber-500/15",
// //       text: "text-amber-400",
// //       dot: "bg-amber-400",
// //     },
// //     low: { bg: "bg-red-500/15", text: "text-red-400", dot: "bg-red-400" },
// //   };
// //   const s = map[value] ?? map.medium;
// //   return (
// //     <span
// //       className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${s.bg} ${s.text}`}
// //     >
// //       <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
// //       {confidenceLabel(value)}
// //     </span>
// //   );
// // }

// // // ─── Prob bar ─────────────────────────────────────────────────────────────────
// // function ProbBar({
// //   home,
// //   draw,
// //   away,
// // }: {
// //   home: number;
// //   draw: number;
// //   away: number;
// // }) {
// //   const h = pct(home),
// //     d = pct(draw),
// //     a = pct(away);
// //   const total = h + d + a;
// //   const hN = total > 0 ? Math.round((h / total) * 100) : 33;
// //   const dN = total > 0 ? Math.round((d / total) * 100) : 34;
// //   const aN = 100 - hN - dN;
// //   return (
// //     <div className="space-y-1.5">
// //       <div className="flex rounded-lg overflow-hidden h-3 gap-[2px]">
// //         <div
// //           className="bg-emerald-500 h-full transition-all rounded-l-lg"
// //           style={{ width: `${hN}%` }}
// //         />
// //         <div
// //           className="bg-amber-400 h-full transition-all"
// //           style={{ width: `${dN}%` }}
// //         />
// //         <div
// //           className="bg-sky-400 h-full transition-all rounded-r-lg"
// //           style={{ width: `${aN}%` }}
// //         />
// //       </div>
// //       <div className="flex justify-between text-[11px] font-semibold">
// //         <span className="text-emerald-400">{h}% ⌂</span>
// //         <span className="text-amber-400">{d}% =</span>
// //         <span className="text-sky-400">✈ {a}%</span>
// //       </div>
// //     </div>
// //   );
// // }

// // // ─── Score pill ───────────────────────────────────────────────────────────────
// // function ScorePill({
// //   score,
// //   prob,
// //   top,
// // }: {
// //   score: string;
// //   prob: number;
// //   top: boolean;
// // }) {
// //   return (
// //     <div
// //       className={`flex flex-col items-center justify-center rounded-xl py-2.5 px-3 border transition-all flex-1
// //       ${top ? "bg-emerald-500/10 border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.15)]" : "bg-white/[0.03] border-white/[0.07]"}`}
// //     >
// //       <span
// //         className={`font-mono font-black text-lg leading-none ${top ? "text-emerald-400" : "text-white/70"}`}
// //       >
// //         {score}
// //       </span>
// //       <span
// //         className={`text-[10px] mt-1 font-semibold ${top ? "text-emerald-500/80" : "text-white/25"}`}
// //       >
// //         {fmt(prob)}
// //       </span>
// //     </div>
// //   );
// // }

// // // ─── xG bar ──────────────────────────────────────────────────────────────────
// // function XgBar({
// //   homeXg,
// //   awayXg,
// //   home,
// //   away,
// // }: {
// //   homeXg: number;
// //   awayXg: number;
// //   home: string;
// //   away: string;
// // }) {
// //   const total = homeXg + awayXg;
// //   const hPct = total > 0 ? (homeXg / total) * 100 : 50;
// //   return (
// //     <div className="space-y-1">
// //       <div className="flex justify-between text-[10px] text-white/30 uppercase tracking-widest">
// //         <span>xG Domicile</span>
// //         <span>xG Extérieur</span>
// //       </div>
// //       <div className="flex rounded-lg overflow-hidden h-2 gap-[2px]">
// //         <div
// //           className="bg-emerald-500/60 h-full"
// //           style={{ width: `${hPct}%` }}
// //         />
// //         <div
// //           className="bg-sky-400/60 h-full"
// //           style={{ width: `${100 - hPct}%` }}
// //         />
// //       </div>
// //       <div className="flex justify-between text-[11px] font-bold">
// //         <span className="text-emerald-400">
// //           {homeXg?.toFixed(2) ?? "—"}{" "}
// //           <span className="font-normal text-white/30">{home}</span>
// //         </span>
// //         <span className="text-sky-400">
// //           {away}{" "}
// //           <span className="font-normal text-white/30">
// //             {awayXg?.toFixed(2) ?? "—"}
// //           </span>
// //         </span>
// //       </div>
// //     </div>
// //   );
// // }

// // // ─── MatchItem ────────────────────────────────────────────────────────────────
// // function MatchItem({ m, index }: { m: MatchPrediction; index: number }) {
// //   const [expanded, setExpanded] = useState(false);
// //   const topScores = (m.top_scores ?? []).slice(0, 3);

// //   return (
// //     <div
// //       className={`rounded-2xl border overflow-hidden transition-all duration-300
// //         ${
// //           m.volatility_flag
// //             ? "border-orange-500/30 bg-gradient-to-br from-orange-500/[0.05] to-white/[0.01]"
// //             : "border-white/[0.08] bg-gradient-to-br from-white/[0.04] to-white/[0.01] hover:border-white/[0.14]"
// //         }`}
// //       style={{ animationDelay: `${index * 60}ms` }}
// //     >
// //       <button
// //         onClick={() => setExpanded((e) => !e)}
// //         className="w-full text-left p-4 space-y-3"
// //       >
// //         {/* Teams header */}
// //         <div className="flex items-center gap-3">
// //           <span
// //             className={`flex-1 font-bold text-sm sm:text-base truncate
// //             ${m.predicted_winner === "home" ? "text-emerald-400" : "text-white/80"}`}
// //           >
// //             {m.home}
// //           </span>

// //           <div className="shrink-0 flex flex-col items-center gap-1">
// //             <span className="text-[10px] text-white/20 uppercase tracking-widest">
// //               prédit
// //             </span>
// //             <div className="flex items-center gap-1">
// //               {topScores.map((s, i) => (
// //                 <span
// //                   key={`${s.score}-${i}`}
// //                   className={`font-mono font-black leading-none ${i === 0 ? "text-white text-base" : "text-white/30 text-xs"}`}
// //                 >
// //                   {i > 0 && <span className="text-white/10 mx-0.5">·</span>}
// //                   {s.score}
// //                 </span>
// //               ))}
// //             </div>
// //           </div>

// //           <span
// //             className={`flex-1 font-bold text-sm sm:text-base truncate text-right
// //             ${m.predicted_winner === "away" ? "text-emerald-400" : "text-white/80"}`}
// //           >
// //             {m.away}
// //           </span>
// //         </div>

// //         {/* Prob bar */}
// //         <ProbBar
// //           home={m.home_win_prob}
// //           draw={m.draw_prob}
// //           away={m.away_win_prob}
// //         />

// //         {/* Marchés inline */}
// //         <div className="flex items-center gap-2 flex-wrap text-[11px] text-white/35 font-medium">
// //           <span>
// //             BTTS <span className="text-white/60">{fmt(m.btts_prob)}</span>
// //           </span>
// //           <span className="w-px h-3 bg-white/10" />
// //           <span>
// //             O2.5 <span className="text-white/60">{fmt(m.over_25_prob)}</span>
// //           </span>
// //           <span>
// //             O3.5 <span className="text-white/60">{fmt(m.over_35_prob)}</span>
// //           </span>
// //           <span>
// //             O4.5 <span className="text-white/60">{fmt(m.over_45_prob)}</span>
// //           </span>
// //           <span className="w-px h-3 bg-white/10" />
// //           <span>
// //             U2.5 <span className="text-white/60">{fmt(m.under_25_prob)}</span>
// //           </span>
// //         </div>

// //         {/* Footer badges */}
// //         <div className="flex items-center justify-between gap-2 flex-wrap">
// //           <ConfidenceBadge value={m.confidence} />

// //           <div className="flex items-center gap-2 flex-wrap">
// //             {m.volatility_flag && (
// //               <span className="text-[10px] bg-orange-500/15 text-orange-400 border border-orange-500/20 px-2 py-0.5 rounded-full font-semibold">
// //                 ⚡ Volatile
// //               </span>
// //             )}
// //             {m.h2h_repeat && (
// //               <span className="text-[10px] bg-violet-500/15 text-violet-400 border border-violet-500/20 px-2 py-0.5 rounded-full font-semibold">
// //                 🔁 H2H {m.h2h_score}
// //               </span>
// //             )}
// //           </div>

// //           <span
// //             className={`text-white/25 text-sm transition-transform duration-300 ${expanded ? "rotate-180" : ""}`}
// //           >
// //             ▾
// //           </span>
// //         </div>
// //       </button>

// //       {/* ── Détails dépliables ── */}
// //       {expanded && (
// //         <div className="border-t border-white/[0.06] p-4 space-y-4 bg-black/20">
// //           {/* xG */}
// //           {(m.expected_goals_home != null || m.expected_goals_away != null) && (
// //             <XgBar
// //               homeXg={m.expected_goals_home ?? 0}
// //               awayXg={m.expected_goals_away ?? 0}
// //               home={m.home}
// //               away={m.away}
// //             />
// //           )}

// //           {/* Top 3 scores */}
// //           {topScores.length > 0 && (
// //             <div>
// //               <p className="text-[10px] uppercase tracking-widest text-white/20 mb-2">
// //                 Scores les + probables
// //               </p>
// //               <div className="grid grid-cols-3 gap-2">
// //                 {topScores.map((s, i) => (
// //                   <ScorePill
// //                     key={s.score}
// //                     score={s.score}
// //                     prob={s.prob}
// //                     top={i === 0}
// //                   />
// //                 ))}
// //               </div>
// //             </div>
// //           )}

// //           {/* Marchés détaillés */}
// //           <div>
// //             <p className="text-[10px] uppercase tracking-widest text-white/20 mb-2">
// //               Marchés
// //             </p>
// //             <div className="grid grid-cols-2 gap-2">
// //               {[
// //                 {
// //                   label: "🏠 Victoire domicile",
// //                   value: fmt(m.home_win_prob),
// //                   color: "text-emerald-400",
// //                 },
// //                 {
// //                   label: "🤝 Match nul",
// //                   value: fmt(m.draw_prob),
// //                   color: "text-amber-400",
// //                 },
// //                 {
// //                   label: "✈️ Victoire extérieur",
// //                   value: fmt(m.away_win_prob),
// //                   color: "text-sky-400",
// //                 },
// //                 {
// //                   label: "⚽ BTTS",
// //                   value: fmt(m.btts_prob),
// //                   color: "text-violet-400",
// //                 },
// //                 {
// //                   label: "📈 Over 2.5",
// //                   value: fmt(m.over_25_prob),
// //                   color: "text-rose-400",
// //                 },
// //                 {
// //                   label: "📈 Over 3.5",
// //                   value: fmt(m.over_35_prob),
// //                   color: "text-orange-400",
// //                 },
// //                 {
// //                   label: "📈 Over 4.5",
// //                   value: fmt(m.over_45_prob),
// //                   color: "text-pink-400",
// //                 },
// //                 {
// //                   label: "📉 Under 2.5",
// //                   value: fmt(m.under_25_prob),
// //                   color: "text-slate-400",
// //                 },
// //               ].map((item) => (
// //                 <div
// //                   key={item.label}
// //                   className="flex items-center justify-between rounded-xl bg-white/[0.03] border border-white/[0.06] px-3 py-2"
// //                 >
// //                   <span className="text-[11px] text-white/40">
// //                     {item.label}
// //                   </span>
// //                   <span
// //                     className={`text-[11px] font-bold tabular-nums ${item.color}`}
// //                   >
// //                     {item.value}
// //                   </span>
// //                 </div>
// //               ))}
// //             </div>
// //           </div>

// //           {/* Value bet */}
// //           {m.value_bet_suggestion && (
// //             <div className="flex gap-2.5 rounded-xl bg-emerald-500/5 border border-emerald-500/15 px-3 py-2.5">
// //               <span className="text-emerald-400 text-base shrink-0">💰</span>
// //               <div>
// //                 <p className="text-[10px] uppercase tracking-widest text-white/20 mb-0.5">
// //                   Value Bet
// //                 </p>
// //                 <p className="text-xs text-white/60 leading-relaxed font-semibold">
// //                   {m.value_bet_suggestion}
// //                 </p>
// //               </div>
// //             </div>
// //           )}

// //           {/* Advice */}
// //           {m.advice && (
// //             <div className="flex gap-2.5 rounded-xl bg-sky-500/5 border border-sky-500/15 px-3 py-2.5">
// //               <span className="text-sky-400 text-base shrink-0">💡</span>
// //               <p className="text-xs text-white/50 leading-relaxed italic">
// //                 {m.advice}
// //               </p>
// //             </div>
// //           )}

// //           {/* Logic applied */}
// //           {m.logic_applied && (
// //             <div className="flex gap-2.5 rounded-xl bg-indigo-500/5 border border-indigo-500/15 px-3 py-2.5">
// //               <span className="text-indigo-400 text-base shrink-0">🧠</span>
// //               <p className="text-xs text-white/50 leading-relaxed font-mono">
// //                 {m.logic_applied}
// //               </p>
// //             </div>
// //           )}

// //           {/* Favori */}
// //           <div className="flex items-center justify-between text-xs pt-1 border-t border-white/[0.05]">
// //             <span className="text-white/25">Favori</span>
// //             <span className="font-semibold text-white/80">
// //               {winnerLabel(m.predicted_winner, m.home, m.away)}
// //             </span>
// //           </div>
// //         </div>
// //       )}
// //     </div>
// //   );
// // }

// // // ─── Summary ──────────────────────────────────────────────────────────────────
// // function DaySummary({ result }: { result: PredictionResult }) {
// //   const { predictions, algorithm_phase } = result;
// //   const highConf = predictions.filter((p) => p.confidence === "high").length;
// //   const volatile = predictions.filter((p) => p.volatility_flag).length;
// //   const avgOver35 = Math.round(
// //     predictions.reduce((a, p) => a + pct(p.over_35_prob), 0) /
// //       predictions.length,
// //   );

// //   return (
// //     <div className="space-y-3">
// //       {/* Phase banner */}
// //       {algorithm_phase && (
// //         <div className="flex items-center justify-between rounded-xl bg-white/[0.03] border border-white/[0.07] px-4 py-2.5">
// //           <span className="text-[11px] text-white/30 uppercase tracking-widest">
// //             Algorithme
// //           </span>
// //           <PhaseBadge phase={algorithm_phase} />
// //         </div>
// //       )}

// //       {/* Stats grid */}
// //       <div className="grid grid-cols-4 gap-2">
// //         {[
// //           { label: "Matchs", value: predictions.length, color: "text-white" },
// //           { label: "Haute conf.", value: highConf, color: "text-emerald-400" },
// //           { label: "Volatils", value: volatile, color: "text-orange-400" },
// //           { label: "Moy. O3.5", value: `${avgOver35}%`, color: "text-sky-400" },
// //         ].map((item) => (
// //           <div
// //             key={item.label}
// //             className="rounded-xl bg-white/[0.04] border border-white/[0.07] p-3 text-center"
// //           >
// //             <p className={`font-mono font-black text-xl ${item.color}`}>
// //               {item.value}
// //             </p>
// //             <p className="text-[10px] text-white/30 mt-0.5">{item.label}</p>
// //           </div>
// //         ))}
// //       </div>
// //     </div>
// //   );
// // }

// // // ─── Export principal ─────────────────────────────────────────────────────────
// // export function PredictionCard({ result }: { result: PredictionResult }) {
// //   if (!result?.predictions?.length) {
// //     return (
// //       <Card>
// //         <p className="text-xs text-white/40 text-center py-8">
// //           Aucune prédiction disponible.
// //         </p>
// //       </Card>
// //     );
// //   }

// //   return (
// //     <div className="flex flex-col gap-4 animate-fade-up">
// //       <div className="flex items-end justify-between px-1">
// //         <div>
// //           <p className="text-[11px] text-white/25 uppercase tracking-widest mb-0.5">
// //             Prédictions
// //           </p>
// //           <h2 className="font-display text-3xl text-white tracking-tight">
// //             Journée <span className="text-emerald-400">{result.day}</span>
// //           </h2>
// //         </div>
// //         <span className="text-xs text-white/25 bg-white/[0.04] border border-white/[0.07] rounded-full px-3 py-1">
// //           {result.predictions.length} matchs
// //         </span>
// //       </div>

// //       <DaySummary result={result} />

// //       <div className="flex flex-col gap-3">
// //         {result.predictions.map((m, i) => (
// //           <MatchItem key={`${m.home}-${m.away}-${i}`} m={m} index={i} />
// //         ))}
// //       </div>
// //     </div>
// //   );
// // }

// "use client";

// import { useState } from "react";
// import { Card } from "@/components/ui/Card";
// import { confidenceLabel, winnerLabel } from "@/lib/utils";
// import type { MatchPrediction, PredictionResult } from "@/types";

// function pct(v: number | undefined | null): number {
//   if (v == null || isNaN(v)) return 0;
//   const n = v <= 1.5 ? Math.round(v * 100) : Math.round(v);
//   return Math.max(0, Math.min(100, n));
// }
// function fmt(v: number | undefined | null): string {
//   return `${pct(v)}%`;
// }

// // ─── Helpers de validation pari ──────────────────────────────────────────────
// function isBetValid(
//   m: MatchPrediction,
//   phase: string,
// ): {
//   confOk: boolean;
//   phaseOk: boolean;
//   probOk: boolean;
//   score: number; // 0-3 critères validés
// } {
//   const confOk = m.confidence === "high";

//   // Phase OK si : victoire → STABLE ou EXPLOSION / over → EXPLOSION
//   const winnerProb = Math.max(pct(m.home_win_prob), pct(m.away_win_prob));
//   const isOverBet = pct(m.over_35_prob) >= 45;
//   const phaseOk = isOverBet
//     ? phase === "EXPLOSION"
//     : phase === "STABLE" || phase === "EXPLOSION";

//   // Prob OK : >65% victoire OU >45% Over 3.5
//   const probOk = winnerProb >= 65 || pct(m.over_35_prob) >= 45;

//   const score = [confOk, phaseOk, probOk].filter(Boolean).length;
//   return { confOk, phaseOk, probOk, score };
// }

// // ─── Phase badge ──────────────────────────────────────────────────────────────
// function PhaseBadge({ phase }: { phase: string }) {
//   const map: Record<string, { bg: string; text: string; icon: string }> = {
//     RESTRICTION: { bg: "bg-red-500/15", text: "text-red-400", icon: "🔒" },
//     EXPLOSION: { bg: "bg-orange-500/15", text: "text-orange-400", icon: "💥" },
//     STABLE: { bg: "bg-emerald-500/15", text: "text-emerald-400", icon: "⚖️" },
//   };
//   const s = map[phase] ?? map.STABLE;
//   return (
//     <span
//       className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold ${s.bg} ${s.text}`}
//     >
//       {s.icon} Phase {phase}
//     </span>
//   );
// }

// // ─── Confidence badge ─────────────────────────────────────────────────────────
// function ConfidenceBadge({ value }: { value: string }) {
//   const map: Record<string, { bg: string; text: string; dot: string }> = {
//     high: {
//       bg: "bg-emerald-500/15",
//       text: "text-emerald-400",
//       dot: "bg-emerald-400",
//     },
//     medium: {
//       bg: "bg-amber-500/15",
//       text: "text-amber-400",
//       dot: "bg-amber-400",
//     },
//     low: { bg: "bg-red-500/15", text: "text-red-400", dot: "bg-red-400" },
//   };
//   const s = map[value] ?? map.medium;
//   return (
//     <span
//       className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${s.bg} ${s.text}`}
//     >
//       <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
//       {confidenceLabel(value)}
//     </span>
//   );
// }

// // ─── Critère de pari ──────────────────────────────────────────────────────────
// function BetCriteria({
//   ok,
//   label,
//   value,
// }: {
//   ok: boolean;
//   label: string;
//   value: string;
// }) {
//   return (
//     <div
//       className={`flex items-center justify-between rounded-lg px-3 py-1.5 border
//       ${
//         ok
//           ? "bg-emerald-500/10 border-emerald-500/25"
//           : "bg-white/[0.03] border-white/[0.07]"
//       }`}
//     >
//       <div className="flex items-center gap-2">
//         <span
//           className={`text-sm ${ok ? "text-emerald-400" : "text-white/20"}`}
//         >
//           {ok ? "✓" : "✗"}
//         </span>
//         <span className="text-[11px] text-white/40">{label}</span>
//       </div>
//       <span
//         className={`text-[11px] font-bold tabular-nums ${ok ? "text-emerald-400" : "text-white/50"}`}
//       >
//         {value}
//       </span>
//     </div>
//   );
// }

// // ─── Score global du pari ─────────────────────────────────────────────────────
// function BetScore({ score }: { score: number }) {
//   const configs = [
//     {
//       label: "Éviter",
//       color: "text-red-400",
//       bg: "bg-red-500/10",
//       border: "border-red-500/20",
//     },
//     {
//       label: "Risqué",
//       color: "text-red-400",
//       bg: "bg-red-500/10",
//       border: "border-red-500/20",
//     },
//     {
//       label: "Moyen",
//       color: "text-amber-400",
//       bg: "bg-amber-500/10",
//       border: "border-amber-500/20",
//     },
//     {
//       label: "Jouable",
//       color: "text-emerald-400",
//       bg: "bg-emerald-500/10",
//       border: "border-emerald-500/20",
//     },
//   ];
//   const c = configs[score] ?? configs[0];
//   return (
//     <div
//       className={`flex items-center gap-2 rounded-xl px-3 py-2 border ${c.bg} ${c.border}`}
//     >
//       <div className="flex gap-1">
//         {[0, 1, 2].map((i) => (
//           <span
//             key={i}
//             className={`w-2 h-2 rounded-full transition-all ${
//               i < score ? c.color.replace("text-", "bg-") : "bg-white/10"
//             }`}
//           />
//         ))}
//       </div>
//       <span
//         className={`text-[11px] font-black uppercase tracking-wider ${c.color}`}
//       >
//         {c.label}
//       </span>
//       <span className="text-[10px] text-white/20 ml-auto">
//         {score}/3 critères
//       </span>
//     </div>
//   );
// }

// // ─── Prob bar ─────────────────────────────────────────────────────────────────
// function ProbBar({
//   home,
//   draw,
//   away,
// }: {
//   home: number;
//   draw: number;
//   away: number;
// }) {
//   const h = pct(home),
//     d = pct(draw),
//     a = pct(away);
//   const total = h + d + a;
//   const hN = total > 0 ? Math.round((h / total) * 100) : 33;
//   const dN = total > 0 ? Math.round((d / total) * 100) : 34;
//   const aN = 100 - hN - dN;
//   return (
//     <div className="space-y-1.5">
//       <div className="flex rounded-lg overflow-hidden h-3 gap-[2px]">
//         <div
//           className="bg-emerald-500 h-full transition-all rounded-l-lg"
//           style={{ width: `${hN}%` }}
//         />
//         <div
//           className="bg-amber-400 h-full transition-all"
//           style={{ width: `${dN}%` }}
//         />
//         <div
//           className="bg-sky-400 h-full transition-all rounded-r-lg"
//           style={{ width: `${aN}%` }}
//         />
//       </div>
//       <div className="flex justify-between text-[11px] font-semibold">
//         <span className="text-emerald-400">{h}% ⌂</span>
//         <span className="text-amber-400">{d}% =</span>
//         <span className="text-sky-400">✈ {a}%</span>
//       </div>
//     </div>
//   );
// }

// // ─── Score pill ───────────────────────────────────────────────────────────────
// function ScorePill({
//   score,
//   prob,
//   top,
// }: {
//   score: string;
//   prob: number;
//   top: boolean;
// }) {
//   return (
//     <div
//       className={`flex flex-col items-center justify-center rounded-xl py-2.5 px-3 border transition-all flex-1
//       ${
//         top
//           ? "bg-emerald-500/10 border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.15)]"
//           : "bg-white/[0.03] border-white/[0.07]"
//       }`}
//     >
//       <span
//         className={`font-mono font-black text-lg leading-none ${top ? "text-emerald-400" : "text-white/70"}`}
//       >
//         {score}
//       </span>
//       <span
//         className={`text-[10px] mt-1 font-semibold ${top ? "text-emerald-500/80" : "text-white/25"}`}
//       >
//         {fmt(prob)}
//       </span>
//     </div>
//   );
// }

// // ─── xG bar ──────────────────────────────────────────────────────────────────
// function XgBar({
//   homeXg,
//   awayXg,
//   home,
//   away,
// }: {
//   homeXg: number;
//   awayXg: number;
//   home: string;
//   away: string;
// }) {
//   const total = homeXg + awayXg;
//   const hPct = total > 0 ? (homeXg / total) * 100 : 50;
//   return (
//     <div className="space-y-1">
//       <div className="flex justify-between text-[10px] text-white/30 uppercase tracking-widest">
//         <span>xG Domicile</span>
//         <span>xG Extérieur</span>
//       </div>
//       <div className="flex rounded-lg overflow-hidden h-2 gap-[2px]">
//         <div
//           className="bg-emerald-500/60 h-full"
//           style={{ width: `${hPct}%` }}
//         />
//         <div
//           className="bg-sky-400/60 h-full"
//           style={{ width: `${100 - hPct}%` }}
//         />
//       </div>
//       <div className="flex justify-between text-[11px] font-bold">
//         <span className="text-emerald-400">
//           {homeXg?.toFixed(2) ?? "—"}{" "}
//           <span className="font-normal text-white/30">{home}</span>
//         </span>
//         <span className="text-sky-400">
//           {away}{" "}
//           <span className="font-normal text-white/30">
//             {awayXg?.toFixed(2) ?? "—"}
//           </span>
//         </span>
//       </div>
//     </div>
//   );
// }

// // ─── MatchItem ────────────────────────────────────────────────────────────────
// function MatchItem({
//   m,
//   index,
//   phase,
// }: {
//   m: MatchPrediction;
//   index: number;
//   phase: string;
// }) {
//   const [expanded, setExpanded] = useState(false);
//   const topScores = (m.top_scores ?? []).slice(0, 3);
//   const { confOk, phaseOk, probOk, score } = isBetValid(m, phase);

//   const winnerProb = Math.max(pct(m.home_win_prob), pct(m.away_win_prob));
//   const probLabel =
//     pct(m.over_35_prob) >= 45
//       ? `O3.5 ${fmt(m.over_35_prob)}`
//       : `Victoire ${winnerProb}%`;
//   const probOkThreshold =
//     pct(m.over_35_prob) >= 45
//       ? `≥45% ✓`
//       : winnerProb >= 65
//         ? `≥65% ✓`
//         : `${winnerProb}% (seuil 65%)`;

//   // Phase compatible avec le type de pari
//   const isOverContext = pct(m.over_35_prob) >= 45;
//   const phaseLabel = isOverContext
//     ? phase === "EXPLOSION"
//       ? "EXPLOSION ✓ pour Over"
//       : `${phase} — Over risqué`
//     : phase === "RESTRICTION"
//       ? "RESTRICTION — prudence"
//       : `${phase} ✓`;

//   return (
//     <div
//       className={`rounded-2xl border overflow-hidden transition-all duration-300
//         ${
//           m.volatility_flag
//             ? "border-orange-500/30 bg-gradient-to-br from-orange-500/[0.05] to-white/[0.01]"
//             : score === 3
//               ? "border-emerald-500/25 bg-gradient-to-br from-emerald-500/[0.04] to-white/[0.01]"
//               : "border-white/[0.08] bg-gradient-to-br from-white/[0.04] to-white/[0.01] hover:border-white/[0.14]"
//         }`}
//       style={{ animationDelay: `${index * 60}ms` }}
//     >
//       <button
//         onClick={() => setExpanded((e) => !e)}
//         className="w-full text-left p-4 space-y-3"
//       >
//         {/* Teams header */}
//         <div className="flex items-center gap-3">
//           <span
//             className={`flex-1 font-bold text-sm sm:text-base truncate
//             ${m.predicted_winner === "home" ? "text-emerald-400" : "text-white/80"}`}
//           >
//             {m.home}
//           </span>

//           <div className="shrink-0 flex flex-col items-center gap-1">
//             <span className="text-[10px] text-white/20 uppercase tracking-widest">
//               prédit
//             </span>
//             <div className="flex items-center gap-1">
//               {topScores.map((s, i) => (
//                 <span
//                   key={`${s.score}-${i}`}
//                   className={`font-mono font-black leading-none ${i === 0 ? "text-white text-base" : "text-white/30 text-xs"}`}
//                 >
//                   {i > 0 && <span className="text-white/10 mx-0.5">·</span>}
//                   {s.score}
//                 </span>
//               ))}
//             </div>
//           </div>

//           <span
//             className={`flex-1 font-bold text-sm sm:text-base truncate text-right
//             ${m.predicted_winner === "away" ? "text-emerald-400" : "text-white/80"}`}
//           >
//             {m.away}
//           </span>
//         </div>

//         {/* Prob bar */}
//         <ProbBar
//           home={m.home_win_prob}
//           draw={m.draw_prob}
//           away={m.away_win_prob}
//         />

//         {/* ═══════════════════════════════════════════
//             CHECKLIST PARI — 3 critères clés toujours visibles
//         ═══════════════════════════════════════════ */}
//         <div className="space-y-1.5 rounded-xl bg-black/20 border border-white/[0.06] p-3">
//           <p className="text-[9px] uppercase tracking-widest text-white/20 mb-2">
//             ✦ Checklist avant de parier
//           </p>

//           {/* Critère 1 — Confiance IA */}
//           <BetCriteria
//             ok={confOk}
//             label="Confiance IA"
//             value={
//               confOk
//                 ? "Élevée ✓"
//                 : `${confidenceLabel(m.confidence)} — attendre`
//             }
//           />

//           {/* Critère 2 — Phase algo */}
//           <BetCriteria
//             ok={phaseOk}
//             label="Phase compatible"
//             value={phaseLabel}
//           />

//           {/* Critère 3 — Probabilité seuil */}
//           <BetCriteria
//             ok={probOk}
//             label={isOverContext ? "Over 3.5 ≥ 45%" : "Victoire ≥ 65%"}
//             value={probOkThreshold}
//           />

//           {/* Score global */}
//           <div className="pt-1">
//             <BetScore score={score} />
//           </div>
//         </div>

//         {/* Marchés rapides */}
//         <div className="grid grid-cols-2 gap-2">
//           {/* Score prédit */}
//           {topScores[0] && (
//             <div className="flex items-center gap-2 rounded-xl bg-white/[0.04] border border-white/[0.07] px-3 py-2">
//               <span className="text-base">🎯</span>
//               <div>
//                 <p className="text-[9px] text-white/25 uppercase tracking-widest">
//                   Score prédit
//                 </p>
//                 <p className="text-xs font-black font-mono text-white/80">
//                   {topScores[0].score}{" "}
//                   <span className="font-normal text-white/35">
//                     {fmt(topScores[0].prob)}
//                   </span>
//                 </p>
//               </div>
//             </div>
//           )}

//           {/* Value bet ou Over 3.5/4.5 */}
//           {m.value_bet_suggestion ? (
//             <div className="flex items-center gap-2 rounded-xl bg-emerald-500/[0.08] border border-emerald-500/20 px-3 py-2">
//               <span className="text-base">💰</span>
//               <div className="min-w-0">
//                 <p className="text-[9px] text-white/25 uppercase tracking-widest">
//                   Value Bet
//                 </p>
//                 <p className="text-[11px] font-semibold text-emerald-400 truncate">
//                   {m.value_bet_suggestion}
//                 </p>
//               </div>
//             </div>
//           ) : (
//             <div className="flex items-center gap-2 rounded-xl bg-white/[0.04] border border-white/[0.07] px-3 py-2">
//               <span className="text-base">📊</span>
//               <div>
//                 <p className="text-[9px] text-white/25 uppercase tracking-widest">
//                   BTTS / O2.5
//                 </p>
//                 <p className="text-xs font-bold">
//                   <span
//                     className={
//                       pct(m.btts_prob) >= 55
//                         ? "text-emerald-400"
//                         : "text-white/50"
//                     }
//                   >
//                     {fmt(m.btts_prob)}
//                   </span>
//                   <span className="text-white/20 mx-1">/</span>
//                   <span
//                     className={
//                       pct(m.over_25_prob) >= 55
//                         ? "text-emerald-400"
//                         : "text-white/50"
//                     }
//                   >
//                     {fmt(m.over_25_prob)}
//                   </span>
//                 </p>
//               </div>
//             </div>
//           )}
//         </div>

//         {/* Footer badges */}
//         <div className="flex items-center justify-between gap-2 flex-wrap">
//           <ConfidenceBadge value={m.confidence} />
//           <div className="flex items-center gap-2 flex-wrap">
//             {m.volatility_flag && (
//               <span className="text-[10px] bg-orange-500/15 text-orange-400 border border-orange-500/20 px-2 py-0.5 rounded-full font-semibold">
//                 ⚡ Volatile
//               </span>
//             )}
//             {m.h2h_repeat && (
//               <span className="text-[10px] bg-violet-500/15 text-violet-400 border border-violet-500/20 px-2 py-0.5 rounded-full font-semibold">
//                 🔁 H2H {m.h2h_score}
//               </span>
//             )}
//           </div>
//           <span
//             className={`text-white/25 text-sm transition-transform duration-300 ${expanded ? "rotate-180" : ""}`}
//           >
//             ▾
//           </span>
//         </div>
//       </button>

//       {/* ── Détails dépliables ── */}
//       {expanded && (
//         <div className="border-t border-white/[0.06] p-4 space-y-4 bg-black/20">
//           {/* xG */}
//           {(m.expected_goals_home != null || m.expected_goals_away != null) && (
//             <XgBar
//               homeXg={m.expected_goals_home ?? 0}
//               awayXg={m.expected_goals_away ?? 0}
//               home={m.home}
//               away={m.away}
//             />
//           )}

//           {/* Top 3 scores */}
//           {topScores.length > 0 && (
//             <div>
//               <p className="text-[10px] uppercase tracking-widest text-white/20 mb-2">
//                 Scores les + probables
//               </p>
//               <div className="grid grid-cols-3 gap-2">
//                 {topScores.map((s, i) => (
//                   <ScorePill
//                     key={s.score}
//                     score={s.score}
//                     prob={s.prob}
//                     top={i === 0}
//                   />
//                 ))}
//               </div>
//             </div>
//           )}

//           {/* Marchés détaillés */}
//           <div>
//             <p className="text-[10px] uppercase tracking-widest text-white/20 mb-2">
//               Marchés
//             </p>
//             <div className="grid grid-cols-2 gap-2">
//               {[
//                 {
//                   label: "🏠 Victoire domicile",
//                   value: fmt(m.home_win_prob),
//                   color: "text-emerald-400",
//                 },
//                 {
//                   label: "🤝 Match nul",
//                   value: fmt(m.draw_prob),
//                   color: "text-amber-400",
//                 },
//                 {
//                   label: "✈️ Victoire extérieur",
//                   value: fmt(m.away_win_prob),
//                   color: "text-sky-400",
//                 },
//                 {
//                   label: "⚽ BTTS",
//                   value: fmt(m.btts_prob),
//                   color: "text-violet-400",
//                 },
//                 {
//                   label: "📈 Over 2.5",
//                   value: fmt(m.over_25_prob),
//                   color: "text-rose-400",
//                 },
//                 {
//                   label: "📈 Over 3.5",
//                   value: fmt(m.over_35_prob),
//                   color: "text-orange-400",
//                 },
//                 {
//                   label: "📈 Over 4.5",
//                   value: fmt(m.over_45_prob),
//                   color: "text-pink-400",
//                 },
//                 {
//                   label: "📉 Under 2.5",
//                   value: fmt(m.under_25_prob),
//                   color: "text-slate-400",
//                 },
//               ].map((item) => (
//                 <div
//                   key={item.label}
//                   className="flex items-center justify-between rounded-xl bg-white/[0.03] border border-white/[0.06] px-3 py-2"
//                 >
//                   <span className="text-[11px] text-white/40">
//                     {item.label}
//                   </span>
//                   <span
//                     className={`text-[11px] font-bold tabular-nums ${item.color}`}
//                   >
//                     {item.value}
//                   </span>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* Value bet détaillé */}
//           {m.value_bet_suggestion && (
//             <div className="flex gap-2.5 rounded-xl bg-emerald-500/5 border border-emerald-500/15 px-3 py-2.5">
//               <span className="text-emerald-400 text-base shrink-0">💰</span>
//               <div>
//                 <p className="text-[10px] uppercase tracking-widest text-white/20 mb-0.5">
//                   Value Bet
//                 </p>
//                 <p className="text-xs text-white/60 leading-relaxed font-semibold">
//                   {m.value_bet_suggestion}
//                 </p>
//               </div>
//             </div>
//           )}

//           {/* Advice */}
//           {m.advice && (
//             <div className="flex gap-2.5 rounded-xl bg-sky-500/5 border border-sky-500/15 px-3 py-2.5">
//               <span className="text-sky-400 text-base shrink-0">💡</span>
//               <p className="text-xs text-white/50 leading-relaxed italic">
//                 {m.advice}
//               </p>
//             </div>
//           )}

//           {/* Logic applied */}
//           {m.logic_applied && (
//             <div className="flex gap-2.5 rounded-xl bg-indigo-500/5 border border-indigo-500/15 px-3 py-2.5">
//               <span className="text-indigo-400 text-base shrink-0">🧠</span>
//               <p className="text-xs text-white/50 leading-relaxed font-mono">
//                 {m.logic_applied}
//               </p>
//             </div>
//           )}

//           {/* Favori */}
//           <div className="flex items-center justify-between text-xs pt-1 border-t border-white/[0.05]">
//             <span className="text-white/25">Favori</span>
//             <span className="font-semibold text-white/80">
//               {winnerLabel(m.predicted_winner, m.home, m.away)}
//             </span>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// // ─── Summary ──────────────────────────────────────────────────────────────────
// function DaySummary({ result }: { result: PredictionResult }) {
//   const { predictions, algorithm_phase } = result;
//   const highConf = predictions.filter((p) => p.confidence === "high").length;
//   const volatile = predictions.filter((p) => p.volatility_flag).length;
//   const avgOver35 = Math.round(
//     predictions.reduce((a, p) => a + pct(p.over_35_prob), 0) /
//       predictions.length,
//   );

//   // Matchs "jouables" : 3/3 critères
//   const betReady = predictions.filter((p) => {
//     const { score } = isBetValid(p, algorithm_phase ?? "STABLE");
//     return score === 3;
//   }).length;

//   return (
//     <div className="space-y-3">
//       {/* Phase banner */}
//       {algorithm_phase && (
//         <div className="flex items-center justify-between rounded-xl bg-white/[0.03] border border-white/[0.07] px-4 py-2.5">
//           <span className="text-[11px] text-white/30 uppercase tracking-widest">
//             Algorithme
//           </span>
//           <PhaseBadge phase={algorithm_phase} />
//         </div>
//       )}

//       {/* Stats grid */}
//       <div className="grid grid-cols-4 gap-2">
//         {[
//           { label: "Matchs", value: predictions.length, color: "text-white" },
//           { label: "Haute conf.", value: highConf, color: "text-emerald-400" },
//           { label: "✦ Jouables", value: betReady, color: "text-emerald-400" },
//           { label: "Volatils", value: volatile, color: "text-orange-400" },
//         ].map((item) => (
//           <div
//             key={item.label}
//             className="rounded-xl bg-white/[0.04] border border-white/[0.07] p-3 text-center"
//           >
//             <p className={`font-mono font-black text-xl ${item.color}`}>
//               {item.value}
//             </p>
//             <p className="text-[10px] text-white/30 mt-0.5">{item.label}</p>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }

// // ─── Export principal ─────────────────────────────────────────────────────────
// export function PredictionCard({ result }: { result: PredictionResult }) {
//   if (!result?.predictions?.length) {
//     return (
//       <Card>
//         <p className="text-xs text-white/40 text-center py-8">
//           Aucune prédiction disponible.
//         </p>
//       </Card>
//     );
//   }

//   return (
//     <div className="flex flex-col gap-4 animate-fade-up">
//       <div className="flex items-end justify-between px-1">
//         <div>
//           <p className="text-[11px] text-white/25 uppercase tracking-widest mb-0.5">
//             Prédictions
//           </p>
//           <h2 className="font-display text-3xl text-white tracking-tight">
//             Journée <span className="text-emerald-400">{result.day}</span>
//           </h2>
//         </div>
//         <span className="text-xs text-white/25 bg-white/[0.04] border border-white/[0.07] rounded-full px-3 py-1">
//           {result.predictions.length} matchs
//         </span>
//       </div>

//       <DaySummary result={result} />

//       <div className="flex flex-col gap-3">
//         {result.predictions.map((m, i) => (
//           <MatchItem
//             key={`${m.home}-${m.away}-${i}`}
//             m={m}
//             index={i}
//             phase={result.algorithm_phase ?? "STABLE"}
//           />
//         ))}
//       </div>
//     </div>
//   );
// }

// "use client";

// import { useState } from "react";
// import { Card } from "@/components/ui/Card";
// import { confidenceLabel, winnerLabel } from "@/lib/utils";
// import type { MatchPrediction, PredictionResult } from "@/types";

// function pct(v: number | undefined | null): number {
//   if (v == null || isNaN(v)) return 0;
//   const n = v <= 1.5 ? Math.round(v * 100) : Math.round(v);
//   return Math.max(0, Math.min(100, n));
// }
// function fmt(v: number | undefined | null): string {
//   return `${pct(v)}%`;
// }

// function isBetValid(m: MatchPrediction, phase: string) {
//   const confOk = m.confidence === "high";
//   const winnerProb = Math.max(pct(m.home_win_prob), pct(m.away_win_prob));
//   const isOverBet = pct(m.over_35_prob) >= 45;
//   const phaseOk = isOverBet
//     ? phase === "EXPLOSION"
//     : phase === "STABLE" || phase === "EXPLOSION";
//   const probOk = winnerProb >= 65 || pct(m.over_35_prob) >= 45;
//   const score = [confOk, phaseOk, probOk].filter(Boolean).length;
//   return { confOk, phaseOk, probOk, score };
// }

// function PhaseBadge({ phase }: { phase: string }) {
//   const map: Record<string, { bg: string; text: string; icon: string }> = {
//     RESTRICTION: { bg: "bg-red-500/15", text: "text-red-400", icon: "🔒" },
//     EXPLOSION: { bg: "bg-orange-500/15", text: "text-orange-400", icon: "💥" },
//     STABLE: { bg: "bg-emerald-500/15", text: "text-emerald-400", icon: "⚖️" },
//   };
//   const s = map[phase] ?? map.STABLE;
//   return (
//     <span
//       className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold ${s.bg} ${s.text}`}
//     >
//       {s.icon} Phase {phase}
//     </span>
//   );
// }

// function ConfidenceBadge({ value }: { value: string }) {
//   const map: Record<string, { bg: string; text: string; dot: string }> = {
//     high: {
//       bg: "bg-emerald-500/15",
//       text: "text-emerald-400",
//       dot: "bg-emerald-400",
//     },
//     medium: {
//       bg: "bg-amber-500/15",
//       text: "text-amber-400",
//       dot: "bg-amber-400",
//     },
//     low: { bg: "bg-red-500/15", text: "text-red-400", dot: "bg-red-400" },
//   };
//   const s = map[value] ?? map.medium;
//   return (
//     <span
//       className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${s.bg} ${s.text}`}
//     >
//       <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
//       {confidenceLabel(value)}
//     </span>
//   );
// }

// function BetCriteria({
//   ok,
//   label,
//   value,
// }: {
//   ok: boolean;
//   label: string;
//   value: string;
// }) {
//   return (
//     <div
//       className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 border ${ok ? "bg-emerald-500/10 border-emerald-500/25" : "bg-white/[0.03] border-white/[0.07]"}`}
//     >
//       <div className="flex items-center gap-1.5">
//         <span
//           className={`text-sm leading-none ${ok ? "text-emerald-400" : "text-white/20"}`}
//         >
//           {ok ? "✓" : "✗"}
//         </span>
//         <span className="text-[10px] text-white/40">{label}</span>
//       </div>
//       <span
//         className={`text-[10px] font-bold tabular-nums shrink-0 ml-2 ${ok ? "text-emerald-400" : "text-white/50"}`}
//       >
//         {value}
//       </span>
//     </div>
//   );
// }

// function BetScore({ score }: { score: number }) {
//   const configs = [
//     {
//       label: "Éviter",
//       color: "text-red-400",
//       bg: "bg-red-500/10",
//       border: "border-red-500/20",
//     },
//     {
//       label: "Risqué",
//       color: "text-red-400",
//       bg: "bg-red-500/10",
//       border: "border-red-500/20",
//     },
//     {
//       label: "Moyen",
//       color: "text-amber-400",
//       bg: "bg-amber-500/10",
//       border: "border-amber-500/20",
//     },
//     {
//       label: "Jouable",
//       color: "text-emerald-400",
//       bg: "bg-emerald-500/10",
//       border: "border-emerald-500/20",
//     },
//   ];
//   const c = configs[score] ?? configs[0];
//   return (
//     <div
//       className={`flex items-center gap-2 rounded-xl px-3 py-2 border ${c.bg} ${c.border}`}
//     >
//       <div className="flex gap-1">
//         {[0, 1, 2].map((i) => (
//           <span
//             key={i}
//             className={`w-2 h-2 rounded-full transition-all ${i < score ? c.color.replace("text-", "bg-") : "bg-white/10"}`}
//           />
//         ))}
//       </div>
//       <span
//         className={`text-[11px] font-black uppercase tracking-wider ${c.color}`}
//       >
//         {c.label}
//       </span>
//       <span className="text-[10px] text-white/20 ml-auto">{score}/3</span>
//     </div>
//   );
// }

// function ProbBar({
//   home,
//   draw,
//   away,
// }: {
//   home: number;
//   draw: number;
//   away: number;
// }) {
//   const h = pct(home),
//     d = pct(draw),
//     a = pct(away);
//   const total = h + d + a;
//   const hN = total > 0 ? Math.round((h / total) * 100) : 33;
//   const dN = total > 0 ? Math.round((d / total) * 100) : 34;
//   const aN = 100 - hN - dN;
//   return (
//     <div className="space-y-1.5">
//       <div className="flex rounded-lg overflow-hidden h-2.5 gap-[2px]">
//         <div
//           className="bg-emerald-500 h-full transition-all rounded-l-lg"
//           style={{ width: `${hN}%` }}
//         />
//         <div
//           className="bg-amber-400 h-full transition-all"
//           style={{ width: `${dN}%` }}
//         />
//         <div
//           className="bg-sky-400 h-full transition-all rounded-r-lg"
//           style={{ width: `${aN}%` }}
//         />
//       </div>
//       <div className="flex justify-between text-[11px] font-semibold">
//         <span className="text-emerald-400">{h}% ⌂</span>
//         <span className="text-amber-400">{d}% =</span>
//         <span className="text-sky-400">✈ {a}%</span>
//       </div>
//     </div>
//   );
// }

// function ScorePill({
//   score,
//   prob,
//   top,
// }: {
//   score: string;
//   prob: number;
//   top: boolean;
// }) {
//   return (
//     <div
//       className={`flex flex-col items-center justify-center rounded-xl py-2.5 px-2 border transition-all flex-1 ${top ? "bg-emerald-500/10 border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.15)]" : "bg-white/[0.03] border-white/[0.07]"}`}
//     >
//       <span
//         className={`font-mono font-black text-base leading-none ${top ? "text-emerald-400" : "text-white/70"}`}
//       >
//         {score}
//       </span>
//       <span
//         className={`text-[10px] mt-1 font-semibold ${top ? "text-emerald-500/80" : "text-white/25"}`}
//       >
//         {fmt(prob)}
//       </span>
//     </div>
//   );
// }

// function XgBar({
//   homeXg,
//   awayXg,
//   home,
//   away,
// }: {
//   homeXg: number;
//   awayXg: number;
//   home: string;
//   away: string;
// }) {
//   const total = homeXg + awayXg;
//   const hPct = total > 0 ? (homeXg / total) * 100 : 50;
//   return (
//     <div className="space-y-1">
//       <div className="flex justify-between text-[10px] text-white/30 uppercase tracking-widest">
//         <span>xG Dom.</span>
//         <span>xG Ext.</span>
//       </div>
//       <div className="flex rounded-lg overflow-hidden h-2 gap-[2px]">
//         <div
//           className="bg-emerald-500/60 h-full"
//           style={{ width: `${hPct}%` }}
//         />
//         <div
//           className="bg-sky-400/60 h-full"
//           style={{ width: `${100 - hPct}%` }}
//         />
//       </div>
//       <div className="flex justify-between text-[11px] font-bold">
//         <span className="text-emerald-400">
//           {homeXg?.toFixed(2) ?? "—"}{" "}
//           <span className="font-normal text-white/30 truncate">{home}</span>
//         </span>
//         <span className="text-sky-400">
//           {away}{" "}
//           <span className="font-normal text-white/30">
//             {awayXg?.toFixed(2) ?? "—"}
//           </span>
//         </span>
//       </div>
//     </div>
//   );
// }

// // ─── Pattern Icons ────────────────────────────────────────────────────────────
// function PatternIcon({ type }: { type: "win" | "draw" | "loss" | "unknown" }) {
//   if (type === "win")
//     return (
//       <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
//         <circle cx="7" cy="7" r="7" fill="url(#win-g)" />
//         <path
//           d="M4 7 L6.2 9.2 L10 5"
//           stroke="white"
//           strokeWidth="1.6"
//           strokeLinecap="round"
//           strokeLinejoin="round"
//         />
//         <defs>
//           <radialGradient
//             id="win-g"
//             cx="40%"
//             cy="25%"
//             r="75%"
//             gradientUnits="objectBoundingBox"
//           >
//             <stop offset="0%" stopColor="#6ee7b7" />
//             <stop offset="100%" stopColor="#047857" />
//           </radialGradient>
//         </defs>
//       </svg>
//     );
//   if (type === "draw")
//     return (
//       <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
//         <circle cx="7" cy="7" r="7" fill="url(#draw-g)" />
//         <path
//           d="M4 5.5 H10 M4 8.5 H10"
//           stroke="white"
//           strokeWidth="1.5"
//           strokeLinecap="round"
//         />
//         <defs>
//           <radialGradient
//             id="draw-g"
//             cx="40%"
//             cy="25%"
//             r="75%"
//             gradientUnits="objectBoundingBox"
//           >
//             <stop offset="0%" stopColor="#fde68a" />
//             <stop offset="100%" stopColor="#b45309" />
//           </radialGradient>
//         </defs>
//       </svg>
//     );
//   if (type === "loss")
//     return (
//       <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
//         <circle cx="7" cy="7" r="7" fill="url(#loss-g)" />
//         <path
//           d="M4.5 4.5 L9.5 9.5 M9.5 4.5 L4.5 9.5"
//           stroke="white"
//           strokeWidth="1.6"
//           strokeLinecap="round"
//         />
//         <defs>
//           <radialGradient
//             id="loss-g"
//             cx="40%"
//             cy="25%"
//             r="75%"
//             gradientUnits="objectBoundingBox"
//           >
//             <stop offset="0%" stopColor="#fca5a5" />
//             <stop offset="100%" stopColor="#b91c1c" />
//           </radialGradient>
//         </defs>
//       </svg>
//     );
//   return (
//     <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
//       <circle cx="7" cy="7" r="7" fill="rgba(255,255,255,0.07)" />
//       <circle cx="7" cy="7" r="2" fill="rgba(255,255,255,0.15)" />
//     </svg>
//   );
// }

// function parsePattern(raw: string): { results: string[]; pts: string | null } {
//   if (!raw) return { results: [], pts: null };
//   const ptsMatch = raw.match(/\(([^)]+)\)/);
//   const pts = ptsMatch ? ptsMatch[1] : null;
//   const body = raw.replace(/\([^)]*\)/, "").trim();
//   if (body.includes("-")) {
//     const parts = body
//       .split("-")
//       .map((s) => s.trim())
//       .filter((s) => s.length > 0);
//     if (parts.every((p) => p.length <= 2)) return { results: parts, pts };
//   }
//   return { results: body.split(""), pts };
// }

// function charType(c: string): "win" | "draw" | "loss" | "unknown" {
//   const u = c.toUpperCase().trim();
//   if (u === "W" || u === "1" || u === "3" || u === "V") return "win";
//   if (u === "D" || u === "X" || u === "N") return "draw";
//   if (u === "L" || u === "0") return "loss";
//   const n = parseFloat(u);
//   if (!isNaN(n)) {
//     if (n >= 2) return "win";
//     if (n === 1) return "draw";
//     if (n === 0) return "loss";
//   }
//   return "unknown";
// }

// // ─── PatternBadge mobile-optimisé ─────────────────────────────────────────────
// // Sur mobile : max 5 icônes, pts compact
// function PatternBadge({
//   pattern,
//   align = "left",
// }: {
//   pattern?: string;
//   align?: "left" | "right";
// }) {
//   if (!pattern) return null;
//   const { results, pts } = parsePattern(pattern);
//   if (!results.length) return null;

//   // Sur mobile on limite à 5 résultats pour éviter le débordement
//   const displayed = results.slice(0, 5);

//   const titles: Record<string, string> = {
//     win: "Victoire",
//     draw: "Nul",
//     loss: "Défaite",
//     unknown: "?",
//   };

//   const icons = displayed.map((c, i) => {
//     const t = charType(c);
//     return (
//       <span
//         key={i}
//         title={`${titles[t]} (${c})`}
//         style={{
//           filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.6))",
//           flexShrink: 0,
//         }}
//       >
//         <PatternIcon type={t} />
//       </span>
//     );
//   });

//   return (
//     <div
//       className={`flex items-center gap-[2px] overflow-hidden ${align === "right" ? "flex-row-reverse justify-start" : "flex-row"}`}
//     >
//       {icons}
//       {pts && (
//         <span
//           className={`text-[8px] font-bold tabular-nums text-white/40 shrink-0 leading-none ${align === "right" ? "mr-1" : "ml-1"}`}
//         >
//           {/* Affiche juste le nombre de pts sans "pts" pour économiser l'espace */}
//           {pts.replace(/\s*pts?\s*/i, "p")}
//         </span>
//       )}
//     </div>
//   );
// }

// // ─── MatchItem ────────────────────────────────────────────────────────────────
// function MatchItem({
//   m,
//   index,
//   phase,
// }: {
//   m: MatchPrediction;
//   index: number;
//   phase: string;
// }) {
//   const [expanded, setExpanded] = useState(false);
//   const topScores = (m.top_scores ?? []).slice(0, 3);
//   const { confOk, phaseOk, probOk, score } = isBetValid(m, phase);

//   const winnerProb = Math.max(pct(m.home_win_prob), pct(m.away_win_prob));
//   const probOkThreshold =
//     pct(m.over_35_prob) >= 45
//       ? `≥45% ✓`
//       : winnerProb >= 65
//         ? `≥65% ✓`
//         : `${winnerProb}% (seuil 65%)`;
//   const isOverContext = pct(m.over_35_prob) >= 45;
//   const phaseLabel = isOverContext
//     ? phase === "EXPLOSION"
//       ? "EXPLOSION ✓ Over"
//       : `${phase} — risqué`
//     : phase === "RESTRICTION"
//       ? "RESTRICTION"
//       : `${phase} ✓`;

//   return (
//     <div
//       className={`rounded-2xl border overflow-hidden transition-all duration-300 ${
//         m.volatility_flag
//           ? "border-orange-500/30 bg-gradient-to-br from-orange-500/[0.05] to-white/[0.01]"
//           : score === 3
//             ? "border-emerald-500/25 bg-gradient-to-br from-emerald-500/[0.04] to-white/[0.01]"
//             : "border-white/[0.08] bg-gradient-to-br from-white/[0.04] to-white/[0.01]"
//       }`}
//       style={{ animationDelay: `${index * 60}ms` }}
//     >
//       <button
//         onClick={() => setExpanded((e) => !e)}
//         className="w-full text-left p-3 space-y-2.5"
//       >
//         {/* ═══════════════════════════════════════════════════════════════
//             HEADER MOBILE-FIRST
//             Layout :  [pattern+nom dom.] [score prédit] [nom ext.+pattern]
//             Sur très petit écran : pattern au-dessus du nom, score centré
//         ═══════════════════════════════════════════════════════════════ */}
//         <div className="flex items-stretch gap-2">
//           {/* ── Colonne Home ── */}
//           <div className="flex-1 flex flex-col gap-0.5 min-w-0">
//             <PatternBadge pattern={(m as any).home_pattern} align="left" />
//             <span
//               className={`font-bold text-xs leading-tight truncate ${m.predicted_winner === "home" ? "text-emerald-400" : "text-white/80"}`}
//             >
//               {m.home}
//             </span>
//           </div>

//           {/* ── Score prédit — centré, compact ── */}
//           <div className="shrink-0 flex flex-col items-center justify-center gap-0.5 px-1">
//             <span className="text-[8px] text-white/20 uppercase tracking-widest leading-none">
//               prédit
//             </span>
//             <div className="flex items-center gap-0.5">
//               {topScores.map((s, i) => (
//                 <span
//                   key={`${s.score}-${i}`}
//                   className={`font-mono font-black leading-none ${i === 0 ? "text-white text-sm" : "text-white/25 text-[10px]"}`}
//                 >
//                   {i > 0 && <span className="text-white/10 mx-px">·</span>}
//                   {s.score}
//                 </span>
//               ))}
//             </div>
//           </div>

//           {/* ── Colonne Away ── */}
//           <div className="flex-1 flex flex-col items-end gap-0.5 min-w-0">
//             <PatternBadge pattern={(m as any).away_pattern} align="right" />
//             <span
//               className={`font-bold text-xs leading-tight truncate text-right ${m.predicted_winner === "away" ? "text-emerald-400" : "text-white/80"}`}
//             >
//               {m.away}
//             </span>
//           </div>
//         </div>

//         {/* Prob bar */}
//         <ProbBar
//           home={m.home_win_prob}
//           draw={m.draw_prob}
//           away={m.away_win_prob}
//         />

//         {/* ── Checklist pari ── */}
//         <div className="space-y-1 rounded-xl bg-black/20 border border-white/[0.06] p-2.5">
//           <p className="text-[8px] uppercase tracking-widest text-white/20 mb-1.5">
//             ✦ Checklist pari
//           </p>
//           <BetCriteria
//             ok={confOk}
//             label="Confiance IA"
//             value={
//               confOk
//                 ? "Élevée ✓"
//                 : `${confidenceLabel(m.confidence)} — attendre`
//             }
//           />
//           <BetCriteria
//             ok={phaseOk}
//             label="Phase compatible"
//             value={phaseLabel}
//           />
//           <BetCriteria
//             ok={probOk}
//             label={isOverContext ? "Over 3.5 ≥ 45%" : "Victoire ≥ 65%"}
//             value={probOkThreshold}
//           />
//           <div className="pt-0.5">
//             <BetScore score={score} />
//           </div>
//         </div>

//         {/* ── Marchés rapides ── */}
//         <div className="grid grid-cols-2 gap-1.5">
//           {topScores[0] && (
//             <div className="flex items-center gap-1.5 rounded-xl bg-white/[0.04] border border-white/[0.07] px-2.5 py-1.5">
//               <span className="text-sm shrink-0">🎯</span>
//               <div className="min-w-0">
//                 <p className="text-[8px] text-white/25 uppercase tracking-widest leading-none">
//                   Score
//                 </p>
//                 <p className="text-[11px] font-black font-mono text-white/80 leading-tight">
//                   {topScores[0].score}{" "}
//                   <span className="font-normal text-white/35 text-[9px]">
//                     {fmt(topScores[0].prob)}
//                   </span>
//                 </p>
//               </div>
//             </div>
//           )}
//           {m.value_bet_suggestion ? (
//             <div className="flex items-center gap-1.5 rounded-xl bg-emerald-500/[0.08] border border-emerald-500/20 px-2.5 py-1.5">
//               <span className="text-sm shrink-0">💰</span>
//               <div className="min-w-0">
//                 <p className="text-[8px] text-white/25 uppercase tracking-widest leading-none">
//                   Value
//                 </p>
//                 <p className="text-[11px] font-semibold text-emerald-400 truncate leading-tight">
//                   {m.value_bet_suggestion}
//                 </p>
//               </div>
//             </div>
//           ) : (
//             <div className="flex items-center gap-1.5 rounded-xl bg-white/[0.04] border border-white/[0.07] px-2.5 py-1.5">
//               <span className="text-sm shrink-0">📊</span>
//               <div>
//                 <p className="text-[8px] text-white/25 uppercase tracking-widest leading-none">
//                   BTTS/O2.5
//                 </p>
//                 <p className="text-[11px] font-bold leading-tight">
//                   <span
//                     className={
//                       pct(m.btts_prob) >= 55
//                         ? "text-emerald-400"
//                         : "text-white/50"
//                     }
//                   >
//                     {fmt(m.btts_prob)}
//                   </span>
//                   <span className="text-white/20 mx-0.5">/</span>
//                   <span
//                     className={
//                       pct(m.over_25_prob) >= 55
//                         ? "text-emerald-400"
//                         : "text-white/50"
//                     }
//                   >
//                     {fmt(m.over_25_prob)}
//                   </span>
//                 </p>
//               </div>
//             </div>
//           )}
//         </div>

//         {/* Footer badges */}
//         {m.logic_applied && (
//           <div className="flex gap-2 rounded-xl bg-indigo-500/5 border border-indigo-500/15 px-3 py-2">
//             <span className="text-indigo-400 shrink-0">🧠</span>
//             <p className="text-xs text-white/50 font-mono leading-relaxed">
//               {m.logic_applied}
//             </p>
//           </div>
//         )}
//         <div className="flex items-center justify-between gap-1.5 flex-wrap">
//           <ConfidenceBadge value={m.confidence} />
//           <div className="flex items-center gap-1.5 flex-wrap">
//             {m.volatility_flag && (
//               <span className="text-[10px] bg-orange-500/15 text-orange-400 border border-orange-500/20 px-2 py-0.5 rounded-full font-semibold">
//                 ⚡ Volatile
//               </span>
//             )}
//             {m.h2h_repeat && (
//               <span className="text-[10px] bg-violet-500/15 text-violet-400 border border-violet-500/20 px-2 py-0.5 rounded-full font-semibold">
//                 🔁 H2H {m.h2h_score}
//               </span>
//             )}
//           </div>
//           <span
//             className={`text-white/25 text-sm transition-transform duration-300 ${expanded ? "rotate-180" : ""}`}
//           >
//             ▾
//           </span>
//         </div>
//       </button>

//       {/* ── Détails dépliables ── */}
//       {expanded && (
//         <div className="border-t border-white/[0.06] p-3 space-y-3 bg-black/20">
//           {(m.expected_goals_home != null || m.expected_goals_away != null) && (
//             <XgBar
//               homeXg={m.expected_goals_home ?? 0}
//               awayXg={m.expected_goals_away ?? 0}
//               home={m.home}
//               away={m.away}
//             />
//           )}

//           {topScores.length > 0 && (
//             <div>
//               <p className="text-[10px] uppercase tracking-widest text-white/20 mb-2">
//                 Scores probables
//               </p>
//               <div className="grid grid-cols-3 gap-1.5">
//                 {topScores.map((s, i) => (
//                   <ScorePill
//                     key={s.score}
//                     score={s.score}
//                     prob={s.prob}
//                     top={i === 0}
//                   />
//                 ))}
//               </div>
//             </div>
//           )}

//           <div>
//             <p className="text-[10px] uppercase tracking-widest text-white/20 mb-2">
//               Marchés
//             </p>
//             <div className="grid grid-cols-2 gap-1.5">
//               {[
//                 {
//                   label: "🏠 Dom.",
//                   value: fmt(m.home_win_prob),
//                   color: "text-emerald-400",
//                 },
//                 {
//                   label: "🤝 Nul",
//                   value: fmt(m.draw_prob),
//                   color: "text-amber-400",
//                 },
//                 {
//                   label: "✈️ Ext.",
//                   value: fmt(m.away_win_prob),
//                   color: "text-sky-400",
//                 },
//                 {
//                   label: "⚽ BTTS",
//                   value: fmt(m.btts_prob),
//                   color: "text-violet-400",
//                 },
//                 {
//                   label: "📈 O2.5",
//                   value: fmt(m.over_25_prob),
//                   color: "text-rose-400",
//                 },
//                 {
//                   label: "📈 O3.5",
//                   value: fmt(m.over_35_prob),
//                   color: "text-orange-400",
//                 },
//                 {
//                   label: "📈 O4.5",
//                   value: fmt(m.over_45_prob),
//                   color: "text-pink-400",
//                 },
//                 {
//                   label: "📉 U2.5",
//                   value: fmt(m.under_25_prob),
//                   color: "text-slate-400",
//                 },
//               ].map((item) => (
//                 <div
//                   key={item.label}
//                   className="flex items-center justify-between rounded-xl bg-white/[0.03] border border-white/[0.06] px-2.5 py-1.5"
//                 >
//                   <span className="text-[10px] text-white/40">
//                     {item.label}
//                   </span>
//                   <span
//                     className={`text-[10px] font-bold tabular-nums ${item.color}`}
//                   >
//                     {item.value}
//                   </span>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {m.value_bet_suggestion && (
//             <div className="flex gap-2 rounded-xl bg-emerald-500/5 border border-emerald-500/15 px-3 py-2">
//               <span className="text-emerald-400 shrink-0">💰</span>
//               <div>
//                 <p className="text-[9px] uppercase tracking-widest text-white/20 mb-0.5">
//                   Value Bet
//                 </p>
//                 <p className="text-xs text-white/60 font-semibold">
//                   {m.value_bet_suggestion}
//                 </p>
//               </div>
//             </div>
//           )}

//           {m.advice && (
//             <div className="flex gap-2 rounded-xl bg-sky-500/5 border border-sky-500/15 px-3 py-2">
//               <span className="text-sky-400 shrink-0">💡</span>
//               <p className="text-xs text-white/50 italic leading-relaxed">
//                 {m.advice}
//               </p>
//             </div>
//           )}

//           <div className="flex items-center justify-between text-xs pt-1 border-t border-white/[0.05]">
//             <span className="text-white/25">Favori</span>
//             <span className="font-semibold text-white/80">
//               {winnerLabel(m.predicted_winner, m.home, m.away)}
//             </span>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// // ─── Summary ──────────────────────────────────────────────────────────────────
// function DaySummary({ result }: { result: PredictionResult }) {
//   const { predictions, algorithm_phase } = result;
//   const highConf = predictions.filter((p) => p.confidence === "high").length;
//   const volatile = predictions.filter((p) => p.volatility_flag).length;
//   const betReady = predictions.filter(
//     (p) => isBetValid(p, algorithm_phase ?? "STABLE").score === 3,
//   ).length;

//   return (
//     <div className="space-y-2.5">
//       {algorithm_phase && (
//         <div className="flex items-center justify-between rounded-xl bg-white/[0.03] border border-white/[0.07] px-3 py-2">
//           <span className="text-[10px] text-white/30 uppercase tracking-widest">
//             Algorithme
//           </span>
//           <PhaseBadge phase={algorithm_phase} />
//         </div>
//       )}
//       <div className="grid grid-cols-4 gap-1.5">
//         {[
//           { label: "Matchs", value: predictions.length, color: "text-white" },
//           { label: "Conf. ↑", value: highConf, color: "text-emerald-400" },
//           { label: "Jouables", value: betReady, color: "text-emerald-400" },
//           { label: "Volatils", value: volatile, color: "text-orange-400" },
//         ].map((item) => (
//           <div
//             key={item.label}
//             className="rounded-xl bg-white/[0.04] border border-white/[0.07] p-2 text-center"
//           >
//             <p
//               className={`font-mono font-black text-lg leading-tight ${item.color}`}
//             >
//               {item.value}
//             </p>
//             <p className="text-[9px] text-white/30 mt-0.5 leading-tight">
//               {item.label}
//             </p>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }

// // ─── Export principal ─────────────────────────────────────────────────────────
// export function PredictionCard({ result }: { result: PredictionResult }) {
//   if (!result?.predictions?.length) {
//     return (
//       <Card>
//         <p className="text-xs text-white/40 text-center py-8">
//           Aucune prédiction disponible.
//         </p>
//       </Card>
//     );
//   }

//   return (
//     <div className="flex flex-col gap-3 animate-fade-up">
//       <div className="flex items-end justify-between px-1">
//         <div>
//           <p className="text-[10px] text-white/25 uppercase tracking-widest mb-0.5">
//             Prédictions
//           </p>
//           <h2 className="font-display text-2xl text-white tracking-tight">
//             Journée <span className="text-emerald-400">{result.day}</span>
//           </h2>
//         </div>
//         <span className="text-xs text-white/25 bg-white/[0.04] border border-white/[0.07] rounded-full px-3 py-1">
//           {result.predictions.length} matchs
//         </span>
//       </div>

//       <DaySummary result={result} />

//       <div className="flex flex-col gap-2.5">
//         {result.predictions.map((m, i) => (
//           <MatchItem
//             key={`${m.home}-${m.away}-${i}`}
//             m={m}
//             index={i}
//             phase={result.algorithm_phase ?? "STABLE"}
//           />
//         ))}
//       </div>
//     </div>
//   );
// }

// "use client";

// import { useState } from "react";
// import { Card } from "@/components/ui/Card";
// import { confidenceLabel, winnerLabel } from "@/lib/utils";
// import type { MatchPrediction, PredictionResult } from "@/types";

// // ─── Helpers ──────────────────────────────────────────────────────────────────
// function pct(v: number | undefined | null): number {
//   if (v == null || isNaN(v)) return 0;
//   const n = v <= 1.5 ? Math.round(v * 100) : Math.round(v);
//   return Math.max(0, Math.min(100, n));
// }
// function fmt(v: number | undefined | null): string {
//   return `${pct(v)}%`;
// }

// // ─── Score exact verdict ──────────────────────────────────────────────────────
// // >= 18% → OUI fiable   |  >= 12% → POSSIBLE risqué   |  < 12% → NON
// function scoreExactRating(prob: number) {
//   const p = pct(prob);
//   if (p >= 18)
//     return {
//       label: "OUI",
//       sublabel: "Score exact jouable",
//       icon: "✅",
//       bg: "bg-emerald-500/15",
//       border: "border-emerald-500/30",
//       text: "text-emerald-400",
//       bar: "bg-emerald-400",
//     };
//   if (p >= 12)
//     return {
//       label: "POSSIBLE",
//       sublabel: "Risqué mais envisageable",
//       icon: "⚠️",
//       bg: "bg-amber-500/15",
//       border: "border-amber-500/30",
//       text: "text-amber-400",
//       bar: "bg-amber-400",
//     };
//   return {
//     label: "NON",
//     sublabel: "Probabilité trop faible",
//     icon: "❌",
//     bg: "bg-red-500/10",
//     border: "border-red-500/20",
//     text: "text-red-400",
//     bar: "bg-red-400",
//   };
// }

// // ─── Bet validity ─────────────────────────────────────────────────────────────
// function isBetValid(m: MatchPrediction, phase: string) {
//   const confOk = m.confidence === "high";
//   const winnerProb = Math.max(pct(m.home_win_prob), pct(m.away_win_prob));
//   const isOverBet = pct(m.over_35_prob) >= 45;
//   const phaseOk = isOverBet
//     ? phase === "EXPLOSION"
//     : phase === "STABLE" || phase === "EXPLOSION";
//   const probOk = winnerProb >= 65 || pct(m.over_35_prob) >= 45;
//   const score = [confOk, phaseOk, probOk].filter(Boolean).length;
//   return { confOk, phaseOk, probOk, score };
// }

// // ─── Phase badge ──────────────────────────────────────────────────────────────
// function PhaseBadge({ phase }: { phase: string }) {
//   const map: Record<string, { bg: string; text: string; icon: string }> = {
//     RESTRICTION: { bg: "bg-red-500/15", text: "text-red-400", icon: "🔒" },
//     EXPLOSION: { bg: "bg-orange-500/15", text: "text-orange-400", icon: "💥" },
//     STABLE: { bg: "bg-emerald-500/15", text: "text-emerald-400", icon: "⚖️" },
//     CHAOTIC: { bg: "bg-rose-500/15", text: "text-rose-400", icon: "🌀" },
//   };
//   const s = map[phase] ?? map.STABLE;
//   return (
//     <span
//       className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold ${s.bg} ${s.text}`}
//     >
//       {s.icon} Phase {phase}
//     </span>
//   );
// }

// // ─── Confidence badge ─────────────────────────────────────────────────────────
// function ConfidenceBadge({ value }: { value: string }) {
//   const map: Record<
//     string,
//     { bg: string; text: string; dot: string; lbl: string }
//   > = {
//     high: {
//       bg: "bg-emerald-500/15",
//       text: "text-emerald-400",
//       dot: "bg-emerald-400",
//       lbl: "Confiance élevée",
//     },
//     medium: {
//       bg: "bg-amber-500/15",
//       text: "text-amber-400",
//       dot: "bg-amber-400",
//       lbl: "Confiance moyenne",
//     },
//     low: {
//       bg: "bg-red-500/15",
//       text: "text-red-400",
//       dot: "bg-red-400",
//       lbl: "Confiance faible",
//     },
//     skip: {
//       bg: "bg-slate-500/15",
//       text: "text-slate-400",
//       dot: "bg-slate-400",
//       lbl: "À ignorer",
//     },
//     chaotic: {
//       bg: "bg-rose-500/15",
//       text: "text-rose-400",
//       dot: "bg-rose-400",
//       lbl: "Phase chaotique",
//     },
//   };
//   const s = map[value] ?? map.medium;
//   return (
//     <span
//       className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${s.bg} ${s.text}`}
//     >
//       <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
//       {s.lbl}
//     </span>
//   );
// }

// // ─── Chaos bar ────────────────────────────────────────────────────────────────
// function ChaosBar({ value }: { value: number }) {
//   const p = Math.round(value * 100);
//   const color =
//     p >= 65 ? "bg-rose-500" : p >= 40 ? "bg-amber-400" : "bg-emerald-500";
//   const txtCol =
//     p >= 65 ? "text-rose-400" : p >= 40 ? "text-amber-400" : "text-emerald-400";
//   const lbl = p >= 65 ? "CHAOTIQUE" : p >= 40 ? "INSTABLE" : "STABLE";
//   return (
//     <div className="space-y-1">
//       <div className="flex justify-between items-center">
//         <span className="text-[9px] uppercase tracking-widest text-white/25">
//           🌀 Chaos Index
//         </span>
//         <div className="flex items-center gap-1.5">
//           <span
//             className={`text-[9px] font-black uppercase tracking-wider ${txtCol}`}
//           >
//             {lbl}
//           </span>
//           <span className={`text-[10px] font-black tabular-nums ${txtCol}`}>
//             {p}%
//           </span>
//         </div>
//       </div>
//       <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
//         <div
//           className={`h-full rounded-full ${color}`}
//           style={{ width: `${Math.min(p, 100)}%` }}
//         />
//       </div>
//       <div className="flex justify-between text-[8px] text-white/15">
//         <span>0 Stable</span>
//         <span className="text-white/20">⚠ seuil 65%</span>
//         <span>100 Chaos</span>
//       </div>
//     </div>
//   );
// }

// // ─── Score exact panel ────────────────────────────────────────────────────────
// function ScoreExactPanel({
//   topScores,
// }: {
//   topScores: { score: string; prob: number }[];
// }) {
//   if (!topScores.length) return null;
//   const top = topScores[0];
//   const r = scoreExactRating(top.prob);
//   const p = pct(top.prob);
//   return (
//     <div className={`rounded-xl border p-2.5 ${r.bg} ${r.border}`}>
//       <div className="flex items-center justify-between mb-2">
//         <div className="flex items-center gap-1.5">
//           <span className="text-base leading-none">{r.icon}</span>
//           <div>
//             <p className="text-[8px] uppercase tracking-widest text-white/30 leading-none mb-0.5">
//               Score exact
//             </p>
//             <p
//               className={`text-[12px] font-black uppercase tracking-wider ${r.text}`}
//             >
//               {r.label}
//             </p>
//           </div>
//         </div>
//         <div className="text-right">
//           <span
//             className={`font-mono font-black text-xl leading-none ${r.text}`}
//           >
//             {top.score}
//           </span>
//           <p className={`text-[9px] font-bold opacity-70 ${r.text}`}>
//             {p}% prob.
//           </p>
//         </div>
//       </div>
//       <p className="text-[9px] text-white/35 mb-2">{r.sublabel}</p>
//       <div className="h-1 rounded-full bg-white/[0.06] overflow-hidden mb-2">
//         <div
//           className={`h-full rounded-full ${r.bar}`}
//           style={{ width: `${Math.min(p * 5, 100)}%` }}
//         />
//       </div>
//       {topScores.length > 1 && (
//         <div className="flex items-center gap-1 flex-wrap">
//           <span className="text-[8px] text-white/20 mr-0.5">
//             Alternatives :
//           </span>
//           {topScores.slice(1).map((s) => (
//             <span
//               key={s.score}
//               className="text-[9px] font-mono font-bold text-white/40 bg-white/[0.04] border border-white/[0.07] rounded px-1.5 py-0.5"
//             >
//               {s.score}{" "}
//               <span className="text-white/25 font-normal">{pct(s.prob)}%</span>
//             </span>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }

// // ─── Analyse panel — chaos + window + pressure en premier plan ────────────────
// function AnalysePanel({ m }: { m: MatchPrediction }) {
//   const chaosIndex = (m as any).chaos_index as number | undefined;
//   const windowStatus = (m as any).window_status as string | undefined;
//   const pressure = (m as any).day_pressure as
//     | { homePressure: number; drawPressure: number; awayPressure: number }
//     | undefined;
//   const confidenceScore = (m as any).confidence_score as number | undefined;

//   const windowOk = windowStatus === "STABLE_WINDOW";
//   const sigOk = confidenceScore != null && confidenceScore >= 0.15;

//   return (
//     <div className="rounded-xl bg-black/25 border border-white/[0.07] p-2.5 space-y-2">
//       <p className="text-[8px] uppercase tracking-widest text-white/20">
//         📊 Analyse algorithmique
//       </p>

//       {/* Chaos + Window */}
//       <div className="grid grid-cols-2 gap-1.5">
//         {chaosIndex != null && (
//           <div
//             className={`rounded-lg px-2 py-1.5 border text-center ${
//               chaosIndex >= 0.65
//                 ? "bg-rose-500/10 border-rose-500/20"
//                 : chaosIndex >= 0.4
//                   ? "bg-amber-500/10 border-amber-500/20"
//                   : "bg-emerald-500/10 border-emerald-500/20"
//             }`}
//           >
//             <p className="text-[8px] text-white/30 uppercase tracking-widest leading-none mb-0.5">
//               Chaos
//             </p>
//             <p
//               className={`text-[14px] font-black tabular-nums ${
//                 chaosIndex >= 0.65
//                   ? "text-rose-400"
//                   : chaosIndex >= 0.4
//                     ? "text-amber-400"
//                     : "text-emerald-400"
//               }`}
//             >
//               {Math.round(chaosIndex * 100)}%
//             </p>
//             <p
//               className={`text-[8px] font-bold ${
//                 chaosIndex >= 0.65
//                   ? "text-rose-400"
//                   : chaosIndex >= 0.4
//                     ? "text-amber-400"
//                     : "text-emerald-400"
//               }`}
//             >
//               {chaosIndex >= 0.65
//                 ? "⛔ ÉLEVÉ"
//                 : chaosIndex >= 0.4
//                   ? "⚠️ MOYEN"
//                   : "✅ OK"}
//             </p>
//           </div>
//         )}
//         {windowStatus && (
//           <div
//             className={`rounded-lg px-2 py-1.5 border text-center ${
//               windowOk
//                 ? "bg-emerald-500/10 border-emerald-500/20"
//                 : "bg-slate-500/10 border-slate-500/20"
//             }`}
//           >
//             <p className="text-[8px] text-white/30 uppercase tracking-widest leading-none mb-0.5">
//               Fenêtre
//             </p>
//             <p
//               className={`text-[14px] font-black ${windowOk ? "text-emerald-400" : "text-slate-400"}`}
//             >
//               {windowOk ? "🪟" : "⬜"}
//             </p>
//             <p
//               className={`text-[8px] font-bold ${windowOk ? "text-emerald-400" : "text-slate-400"}`}
//             >
//               {windowOk ? "STABLE" : "HORS ZONE"}
//             </p>
//           </div>
//         )}
//       </div>

//       {/* Signal de confiance */}
//       {confidenceScore != null && (
//         <div
//           className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 border ${
//             sigOk
//               ? "bg-emerald-500/10 border-emerald-500/20"
//               : "bg-red-500/10 border-red-500/20"
//           }`}
//         >
//           <span className="text-[9px] text-white/40">Signal algorithmique</span>
//           <div className="flex items-center gap-1.5">
//             <div className="h-1 w-14 rounded-full bg-white/[0.06] overflow-hidden">
//               <div
//                 className={`h-full rounded-full ${sigOk ? "bg-emerald-400" : "bg-red-400"}`}
//                 style={{ width: `${Math.min(confidenceScore * 667, 100)}%` }}
//               />
//             </div>
//             <span
//               className={`text-[10px] font-black tabular-nums ${sigOk ? "text-emerald-400" : "text-red-400"}`}
//             >
//               {Math.round(confidenceScore * 100)}% {sigOk ? "✓" : "✗"}
//             </span>
//           </div>
//         </div>
//       )}

//       {/* Day pressure */}
//       {pressure && (
//         <div className="space-y-1">
//           <p className="text-[8px] text-white/20 uppercase tracking-widest">
//             Pression du jour
//           </p>
//           {[
//             {
//               label: "⌂ Dom.",
//               val: Math.round(pressure.homePressure * 100),
//               color: "bg-emerald-500",
//               text: "text-emerald-400",
//             },
//             {
//               label: "= Nul",
//               val: Math.round(pressure.drawPressure * 100),
//               color: "bg-amber-400",
//               text: "text-amber-400",
//             },
//             {
//               label: "✈ Ext.",
//               val: Math.round(pressure.awayPressure * 100),
//               color: "bg-sky-400",
//               text: "text-sky-400",
//             },
//           ].map((it) => (
//             <div key={it.label} className="flex items-center gap-2">
//               <span
//                 className={`text-[9px] font-semibold w-10 shrink-0 ${it.text}`}
//               >
//                 {it.label}
//               </span>
//               <div className="flex-1 h-1 rounded-full bg-white/[0.06] overflow-hidden">
//                 <div
//                   className={`h-full rounded-full ${it.color}`}
//                   style={{ width: `${it.val}%` }}
//                 />
//               </div>
//               <span
//                 className={`text-[9px] font-black tabular-nums w-7 text-right ${it.val >= 70 ? "text-rose-400" : it.text}`}
//               >
//                 {it.val}%
//               </span>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }

// // ─── Complementarity block ────────────────────────────────────────────────────
// const COMP_MAP: Record<
//   string,
//   { icon: string; color: string; bg: string; border: string }
// > = {
//   MIRROR_COMPENSATION: {
//     icon: "🪞",
//     color: "text-violet-400",
//     bg: "bg-violet-500/10",
//     border: "border-violet-500/20",
//   },
//   SYMMETRY_BREAK: {
//     icon: "⚡",
//     color: "text-amber-400",
//     bg: "bg-amber-500/10",
//     border: "border-amber-500/20",
//   },
//   CLEAN_SHEET_WIPE: {
//     icon: "🧹",
//     color: "text-emerald-400",
//     bg: "bg-emerald-500/10",
//     border: "border-emerald-500/20",
//   },
//   CYCLE_3_1_1: {
//     icon: "🔄",
//     color: "text-sky-400",
//     bg: "bg-sky-500/10",
//     border: "border-sky-500/20",
//   },
//   DOUBLE_X_CONVERGENCE: {
//     icon: "🤝",
//     color: "text-amber-400",
//     bg: "bg-amber-500/10",
//     border: "border-amber-500/20",
//   },
//   OUTSIDER_REBOUND: {
//     icon: "📈",
//     color: "text-rose-400",
//     bg: "bg-rose-500/10",
//     border: "border-rose-500/20",
//   },
//   MOMENTUM_CLASH: {
//     icon: "💥",
//     color: "text-orange-400",
//     bg: "bg-orange-500/10",
//     border: "border-orange-500/20",
//   },
// };

// function ComplementarityBlock({
//   type,
//   details,
// }: {
//   type?: string;
//   details?: string;
// }) {
//   if (!type || type === "NONE" || type === "NO_COMPLEMENTARITY") return null;
//   const cfg = COMP_MAP[type];
//   if (!cfg) return null;
//   return (
//     <div
//       className={`flex gap-2 rounded-xl border px-3 py-2 ${cfg.bg} ${cfg.border}`}
//     >
//       <span className="text-base shrink-0">{cfg.icon}</span>
//       <div className="min-w-0">
//         <p
//           className={`text-[9px] font-black uppercase tracking-wider mb-0.5 ${cfg.color}`}
//         >
//           {type.replace(/_/g, " ")}
//         </p>
//         {details && (
//           <p className="text-[10px] text-white/40 leading-relaxed">{details}</p>
//         )}
//       </div>
//     </div>
//   );
// }

// // ─── Banker / chaos banners ───────────────────────────────────────────────────
// function BankerBanner({ flag }: { flag?: string | null }) {
//   if (!flag) return null;
//   return (
//     <div className="flex items-center gap-2 rounded-xl bg-yellow-500/10 border border-yellow-500/25 px-3 py-2">
//       <span className="text-base">💎</span>
//       <p className="text-[11px] font-black text-yellow-400">
//         {flag.replace("💎 ", "")}
//       </p>
//     </div>
//   );
// }

// function ChaosWarningBanner({ warning }: { warning?: string | null }) {
//   if (!warning) return null;
//   return (
//     <div className="flex items-start gap-2 rounded-xl bg-rose-500/12 border border-rose-500/30 px-3 py-2.5">
//       <span className="text-base shrink-0">🌀</span>
//       <div>
//         <p className="text-[10px] font-black text-rose-400 uppercase tracking-wider mb-0.5">
//           Journée chaotique — info seulement
//         </p>
//         <p className="text-[9px] text-rose-300/60 leading-relaxed">{warning}</p>
//       </div>
//     </div>
//   );
// }

// // ─── Prob bar ─────────────────────────────────────────────────────────────────
// function ProbBar({
//   home,
//   draw,
//   away,
// }: {
//   home: number;
//   draw: number;
//   away: number;
// }) {
//   const h = pct(home),
//     d = pct(draw),
//     a = pct(away);
//   const total = h + d + a;
//   const hN = total > 0 ? Math.round((h / total) * 100) : 33;
//   const dN = total > 0 ? Math.round((d / total) * 100) : 34;
//   const aN = 100 - hN - dN;
//   return (
//     <div className="space-y-1.5">
//       <div className="flex rounded-lg overflow-hidden h-2.5 gap-[2px]">
//         <div
//           className="bg-emerald-500 h-full rounded-l-lg"
//           style={{ width: `${hN}%` }}
//         />
//         <div className="bg-amber-400 h-full" style={{ width: `${dN}%` }} />
//         <div
//           className="bg-sky-400 h-full rounded-r-lg"
//           style={{ width: `${aN}%` }}
//         />
//       </div>
//       <div className="flex justify-between text-[11px] font-semibold">
//         <span className="text-emerald-400">{h}% ⌂</span>
//         <span className="text-amber-400">{d}% =</span>
//         <span className="text-sky-400">✈ {a}%</span>
//       </div>
//     </div>
//   );
// }

// // ─── Bet criteria + score ─────────────────────────────────────────────────────
// function BetCriteria({
//   ok,
//   label,
//   value,
// }: {
//   ok: boolean;
//   label: string;
//   value: string;
// }) {
//   return (
//     <div
//       className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 border ${
//         ok
//           ? "bg-emerald-500/10 border-emerald-500/25"
//           : "bg-white/[0.03] border-white/[0.07]"
//       }`}
//     >
//       <div className="flex items-center gap-1.5">
//         <span
//           className={`text-sm leading-none ${ok ? "text-emerald-400" : "text-white/20"}`}
//         >
//           {ok ? "✓" : "✗"}
//         </span>
//         <span className="text-[10px] text-white/40">{label}</span>
//       </div>
//       <span
//         className={`text-[10px] font-bold tabular-nums ml-2 ${ok ? "text-emerald-400" : "text-white/50"}`}
//       >
//         {value}
//       </span>
//     </div>
//   );
// }

// function BetScore({ score }: { score: number }) {
//   const c = [
//     {
//       label: "Éviter",
//       col: "text-red-400",
//       bg: "bg-red-500/10",
//       br: "border-red-500/20",
//     },
//     {
//       label: "Risqué",
//       col: "text-red-400",
//       bg: "bg-red-500/10",
//       br: "border-red-500/20",
//     },
//     {
//       label: "Moyen",
//       col: "text-amber-400",
//       bg: "bg-amber-500/10",
//       br: "border-amber-500/20",
//     },
//     {
//       label: "Jouable",
//       col: "text-emerald-400",
//       bg: "bg-emerald-500/10",
//       br: "border-emerald-500/20",
//     },
//   ][score] ?? {
//     label: "—",
//     col: "text-white/20",
//     bg: "bg-white/[0.03]",
//     br: "border-white/[0.06]",
//   };
//   return (
//     <div
//       className={`flex items-center gap-2 rounded-xl px-3 py-2 border ${c.bg} ${c.br}`}
//     >
//       <div className="flex gap-1">
//         {[0, 1, 2].map((i) => (
//           <span
//             key={i}
//             className={`w-2 h-2 rounded-full ${i < score ? c.col.replace("text-", "bg-") : "bg-white/10"}`}
//           />
//         ))}
//       </div>
//       <span
//         className={`text-[11px] font-black uppercase tracking-wider ${c.col}`}
//       >
//         {c.label}
//       </span>
//       <span className="text-[10px] text-white/20 ml-auto">{score}/3</span>
//     </div>
//   );
// }

// // ─── Score pill ───────────────────────────────────────────────────────────────
// function ScorePill({
//   score,
//   prob,
//   top,
// }: {
//   score: string;
//   prob: number;
//   top: boolean;
// }) {
//   return (
//     <div
//       className={`flex flex-col items-center justify-center rounded-xl py-2.5 px-2 border flex-1 ${
//         top
//           ? "bg-emerald-500/10 border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.15)]"
//           : "bg-white/[0.03] border-white/[0.07]"
//       }`}
//     >
//       <span
//         className={`font-mono font-black text-base leading-none ${top ? "text-emerald-400" : "text-white/70"}`}
//       >
//         {score}
//       </span>
//       <span
//         className={`text-[10px] mt-1 font-semibold ${top ? "text-emerald-500/80" : "text-white/25"}`}
//       >
//         {fmt(prob)}
//       </span>
//     </div>
//   );
// }

// // ─── xG bar ──────────────────────────────────────────────────────────────────
// function XgBar({
//   homeXg,
//   awayXg,
//   home,
//   away,
// }: {
//   homeXg: number;
//   awayXg: number;
//   home: string;
//   away: string;
// }) {
//   const total = homeXg + awayXg;
//   const hPct = total > 0 ? (homeXg / total) * 100 : 50;
//   return (
//     <div className="space-y-1">
//       <div className="flex justify-between text-[10px] text-white/30 uppercase tracking-widest">
//         <span>xG Dom.</span>
//         <span>xG Ext.</span>
//       </div>
//       <div className="flex rounded-lg overflow-hidden h-2 gap-[2px]">
//         <div
//           className="bg-emerald-500/60 h-full"
//           style={{ width: `${hPct}%` }}
//         />
//         <div
//           className="bg-sky-400/60 h-full"
//           style={{ width: `${100 - hPct}%` }}
//         />
//       </div>
//       <div className="flex justify-between text-[11px] font-bold">
//         <span className="text-emerald-400">
//           {homeXg?.toFixed(2) ?? "—"}{" "}
//           <span className="font-normal text-white/30">{home}</span>
//         </span>
//         <span className="text-sky-400">
//           {away}{" "}
//           <span className="font-normal text-white/30">
//             {awayXg?.toFixed(2) ?? "—"}
//           </span>
//         </span>
//       </div>
//     </div>
//   );
// }

// // ─── Pattern icons ────────────────────────────────────────────────────────────
// function PatternIcon({ type }: { type: "win" | "draw" | "loss" | "unknown" }) {
//   if (type === "win")
//     return (
//       <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
//         <circle cx="7" cy="7" r="7" fill="url(#wg)" />
//         <path
//           d="M4 7 L6.2 9.2 L10 5"
//           stroke="white"
//           strokeWidth="1.6"
//           strokeLinecap="round"
//           strokeLinejoin="round"
//         />
//         <defs>
//           <radialGradient
//             id="wg"
//             cx="40%"
//             cy="25%"
//             r="75%"
//             gradientUnits="objectBoundingBox"
//           >
//             <stop offset="0%" stopColor="#6ee7b7" />
//             <stop offset="100%" stopColor="#047857" />
//           </radialGradient>
//         </defs>
//       </svg>
//     );
//   if (type === "draw")
//     return (
//       <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
//         <circle cx="7" cy="7" r="7" fill="url(#dg)" />
//         <path
//           d="M4 5.5 H10 M4 8.5 H10"
//           stroke="white"
//           strokeWidth="1.5"
//           strokeLinecap="round"
//         />
//         <defs>
//           <radialGradient
//             id="dg"
//             cx="40%"
//             cy="25%"
//             r="75%"
//             gradientUnits="objectBoundingBox"
//           >
//             <stop offset="0%" stopColor="#fde68a" />
//             <stop offset="100%" stopColor="#b45309" />
//           </radialGradient>
//         </defs>
//       </svg>
//     );
//   if (type === "loss")
//     return (
//       <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
//         <circle cx="7" cy="7" r="7" fill="url(#lg)" />
//         <path
//           d="M4.5 4.5 L9.5 9.5 M9.5 4.5 L4.5 9.5"
//           stroke="white"
//           strokeWidth="1.6"
//           strokeLinecap="round"
//         />
//         <defs>
//           <radialGradient
//             id="lg"
//             cx="40%"
//             cy="25%"
//             r="75%"
//             gradientUnits="objectBoundingBox"
//           >
//             <stop offset="0%" stopColor="#fca5a5" />
//             <stop offset="100%" stopColor="#b91c1c" />
//           </radialGradient>
//         </defs>
//       </svg>
//     );
//   return (
//     <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
//       <circle cx="7" cy="7" r="7" fill="rgba(255,255,255,0.07)" />
//       <circle cx="7" cy="7" r="2" fill="rgba(255,255,255,0.15)" />
//     </svg>
//   );
// }

// function parsePattern(raw: string): { results: string[]; pts: string | null } {
//   if (!raw) return { results: [], pts: null };
//   const ptsMatch = raw.match(/\(([^)]+)\)/);
//   const pts = ptsMatch ? ptsMatch[1] : null;
//   const body = raw.replace(/\([^)]*\)/, "").trim();
//   if (body.includes("-")) {
//     const parts = body
//       .split("-")
//       .map((s) => s.trim())
//       .filter((s) => s.length > 0);
//     if (parts.every((p) => p.length <= 2)) return { results: parts, pts };
//   }
//   return { results: body.split(""), pts };
// }

// function charType(c: string): "win" | "draw" | "loss" | "unknown" {
//   const u = c.toUpperCase().trim();
//   if (u === "W" || u === "1" || u === "3" || u === "V") return "win";
//   if (u === "D" || u === "X" || u === "N") return "draw";
//   if (u === "L" || u === "0") return "loss";
//   const n = parseFloat(u);
//   if (!isNaN(n)) {
//     if (n >= 2) return "win";
//     if (n === 1) return "draw";
//     if (n === 0) return "loss";
//   }
//   return "unknown";
// }

// function PatternBadge({
//   pattern,
//   align = "left",
// }: {
//   pattern?: string;
//   align?: "left" | "right";
// }) {
//   if (!pattern) return null;
//   const { results, pts } = parsePattern(pattern);
//   if (!results.length) return null;
//   return (
//     <div
//       className={`flex items-center gap-[2px] overflow-hidden ${align === "right" ? "flex-row-reverse" : ""}`}
//     >
//       {results.slice(0, 5).map((c, i) => (
//         <span
//           key={i}
//           style={{
//             filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.6))",
//             flexShrink: 0,
//           }}
//         >
//           <PatternIcon type={charType(c)} />
//         </span>
//       ))}
//       {pts && (
//         <span
//           className={`text-[8px] font-bold tabular-nums text-white/40 shrink-0 leading-none ${align === "right" ? "mr-1" : "ml-1"}`}
//         >
//           {pts.replace(/\s*pts?\s*/i, "p")}
//         </span>
//       )}
//     </div>
//   );
// }

// // ═══════════════════════════════════════════════════════════════════════════════
// // MATCH ITEM — TOUS les matchs affichés, aucun filtrage
// // ═══════════════════════════════════════════════════════════════════════════════
// function MatchItem({
//   m,
//   index,
//   phase,
// }: {
//   m: MatchPrediction;
//   index: number;
//   phase: string;
// }) {
//   const [expanded, setExpanded] = useState(false);
//   const topScores = (m.top_scores ?? []).slice(0, 3);
//   const { confOk, phaseOk, probOk, score } = isBetValid(m, phase);
//   const isChaotic = m.confidence === "chaotic";
//   const isSkip = m.confidence === "skip";

//   const winnerProb = Math.max(pct(m.home_win_prob), pct(m.away_win_prob));
//   const isOverCtx = pct(m.over_35_prob) >= 45;
//   const phaseLabel = isOverCtx
//     ? phase === "EXPLOSION"
//       ? "EXPLOSION ✓ Over"
//       : `${phase} — risqué`
//     : phase === "RESTRICTION"
//       ? "RESTRICTION"
//       : `${phase} ✓`;
//   const probThreshold = isOverCtx
//     ? "≥45% ✓"
//     : winnerProb >= 65
//       ? "≥65% ✓"
//       : `${winnerProb}% (seuil 65%)`;

//   const cardBorder = isChaotic
//     ? "border-rose-500/25 bg-gradient-to-br from-rose-500/[0.04] to-transparent"
//     : isSkip
//       ? "border-slate-500/15 bg-gradient-to-br from-slate-500/[0.02] to-transparent"
//       : m.volatility_flag
//         ? "border-orange-500/30 bg-gradient-to-br from-orange-500/[0.05] to-transparent"
//         : score === 3
//           ? "border-emerald-500/25 bg-gradient-to-br from-emerald-500/[0.04] to-transparent"
//           : "border-white/[0.08] bg-gradient-to-br from-white/[0.04] to-transparent";

//   return (
//     <div
//       className={`rounded-2xl border overflow-hidden transition-all duration-300 ${cardBorder}`}
//       style={{ animationDelay: `${index * 40}ms` }}
//     >
//       <button
//         onClick={() => setExpanded((e) => !e)}
//         className="w-full text-left p-3 space-y-2.5"
//       >
//         {/* ── 1. ALERTES TOP ───────────────────────────────────────── */}
//         {isChaotic && m.chaos_warning && (
//           <ChaosWarningBanner warning={m.chaos_warning} />
//         )}
//         {m.banker_flag && <BankerBanner flag={m.banker_flag} />}
//         {isSkip && !isChaotic && (
//           <div className="flex items-center gap-2 rounded-xl bg-slate-500/10 border border-slate-500/20 px-3 py-1.5">
//             <span>⛔</span>
//             <p className="text-[10px] text-slate-400 font-semibold">
//               Signal faible — analyse disponible, ne pas jouer
//             </p>
//           </div>
//         )}

//         {/* ── 2. HEADER ÉQUIPES ────────────────────────────────────── */}
//         <div className="flex items-stretch gap-2">
//           <div className="flex-1 flex flex-col gap-0.5 min-w-0">
//             <PatternBadge pattern={(m as any).home_pattern} align="left" />
//             <span
//               className={`font-bold text-xs leading-tight truncate ${m.predicted_winner === "home" ? "text-emerald-400" : "text-white/80"}`}
//             >
//               {m.home}
//             </span>
//           </div>
//           <div className="shrink-0 flex flex-col items-center justify-center gap-0.5 px-1">
//             <span className="text-[8px] text-white/20 uppercase tracking-widest leading-none">
//               prédit
//             </span>
//             <div className="flex items-center gap-0.5">
//               {topScores.map((s, i) => (
//                 <span
//                   key={`${s.score}-${i}`}
//                   className={`font-mono font-black leading-none ${i === 0 ? "text-white text-sm" : "text-white/25 text-[10px]"}`}
//                 >
//                   {i > 0 && <span className="text-white/10 mx-px">·</span>}
//                   {s.score}
//                 </span>
//               ))}
//             </div>
//           </div>
//           <div className="flex-1 flex flex-col items-end gap-0.5 min-w-0">
//             <PatternBadge pattern={(m as any).away_pattern} align="right" />
//             <span
//               className={`font-bold text-xs leading-tight truncate text-right ${m.predicted_winner === "away" ? "text-emerald-400" : "text-white/80"}`}
//             >
//               {m.away}
//             </span>
//           </div>
//         </div>

//         {/* ── 3. PROB BAR ──────────────────────────────────────────── */}
//         <ProbBar
//           home={m.home_win_prob}
//           draw={m.draw_prob}
//           away={m.away_win_prob}
//         />

//         {/* ── 4. SCORE EXACT VERDICT ───────────────────────────────── */}
//         <ScoreExactPanel topScores={topScores} />

//         {/* ── 5. ANALYSE ALGORITHMIQUE (chaos/window/pressure) ─────── */}
//         <AnalysePanel m={m} />

//         {/* ── 6. COMPLÉMENTARITÉ ───────────────────────────────────── */}
//         {(m as any).complementarity_type &&
//           !["NONE", "NO_COMPLEMENTARITY"].includes(
//             (m as any).complementarity_type,
//           ) && (
//             <ComplementarityBlock
//               type={(m as any).complementarity_type}
//               details={(m as any).complementarity_details}
//             />
//           )}

//         {/* ── 7. CHECKLIST PARI ────────────────────────────────────── */}
//         <div className="space-y-1 rounded-xl bg-black/20 border border-white/[0.06] p-2.5">
//           <p className="text-[8px] uppercase tracking-widest text-white/20 mb-1.5">
//             ✦ Checklist pari
//           </p>
//           <BetCriteria
//             ok={confOk}
//             label="Confiance IA"
//             value={confOk ? "Élevée ✓" : `${m.confidence} — attendre`}
//           />
//           <BetCriteria
//             ok={phaseOk}
//             label="Phase compatible"
//             value={phaseLabel}
//           />
//           <BetCriteria
//             ok={probOk}
//             label={isOverCtx ? "Over 3.5 ≥ 45%" : "Victoire ≥ 65%"}
//             value={probThreshold}
//           />
//           <div className="pt-0.5">
//             <BetScore score={score} />
//           </div>
//         </div>

//         {/* ── 8. MARCHÉS RAPIDES ───────────────────────────────────── */}
//         <div className="grid grid-cols-2 gap-1.5">
//           {topScores[0] && (
//             <div className="flex items-center gap-1.5 rounded-xl bg-white/[0.04] border border-white/[0.07] px-2.5 py-1.5">
//               <span className="text-sm shrink-0">🎯</span>
//               <div className="min-w-0">
//                 <p className="text-[8px] text-white/25 uppercase tracking-widest leading-none">
//                   Score #1
//                 </p>
//                 <p className="text-[11px] font-black font-mono text-white/80 leading-tight">
//                   {topScores[0].score}{" "}
//                   <span className="font-normal text-white/35 text-[9px]">
//                     {fmt(topScores[0].prob)}
//                   </span>
//                 </p>
//               </div>
//             </div>
//           )}
//           {m.value_bet_suggestion ? (
//             <div
//               className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 ${
//                 isChaotic
//                   ? "bg-rose-500/[0.08] border-rose-500/20"
//                   : isSkip
//                     ? "bg-slate-500/[0.06] border-slate-500/15"
//                     : "bg-emerald-500/[0.08] border-emerald-500/20"
//               }`}
//             >
//               <span className="text-sm shrink-0">
//                 {isChaotic ? "⚠️" : isSkip ? "⛔" : "💰"}
//               </span>
//               <div className="min-w-0">
//                 <p className="text-[8px] text-white/25 uppercase tracking-widest leading-none">
//                   Value
//                 </p>
//                 <p
//                   className={`text-[11px] font-semibold truncate leading-tight ${isChaotic ? "text-rose-400" : isSkip ? "text-slate-400" : "text-emerald-400"}`}
//                 >
//                   {m.value_bet_suggestion}
//                 </p>
//               </div>
//             </div>
//           ) : (
//             <div className="flex items-center gap-1.5 rounded-xl bg-white/[0.04] border border-white/[0.07] px-2.5 py-1.5">
//               <span className="text-sm shrink-0">📊</span>
//               <div>
//                 <p className="text-[8px] text-white/25 uppercase tracking-widest leading-none">
//                   BTTS/O2.5
//                 </p>
//                 <p className="text-[11px] font-bold leading-tight">
//                   <span
//                     className={
//                       pct(m.btts_prob) >= 55
//                         ? "text-emerald-400"
//                         : "text-white/50"
//                     }
//                   >
//                     {fmt(m.btts_prob)}
//                   </span>
//                   <span className="text-white/20 mx-0.5">/</span>
//                   <span
//                     className={
//                       pct(m.over_25_prob) >= 55
//                         ? "text-emerald-400"
//                         : "text-white/50"
//                     }
//                   >
//                     {fmt(m.over_25_prob)}
//                   </span>
//                 </p>
//               </div>
//             </div>
//           )}
//         </div>

//         {/* ── 9. LOGIC + FOOTER ────────────────────────────────────── */}
//         {m.logic_applied && (
//           <div className="flex gap-2 rounded-xl bg-indigo-500/5 border border-indigo-500/15 px-3 py-2">
//             <span className="text-indigo-400 shrink-0 text-sm">🧠</span>
//             <p className="text-[10px] text-white/40 font-mono leading-relaxed break-all">
//               {m.logic_applied}
//             </p>
//           </div>
//         )}

//         <div className="flex items-center justify-between gap-1.5 flex-wrap">
//           <ConfidenceBadge value={m.confidence} />
//           <div className="flex items-center gap-1.5 flex-wrap">
//             {m.volatility_flag && (
//               <span className="text-[10px] bg-orange-500/15 text-orange-400 border border-orange-500/20 px-2 py-0.5 rounded-full font-semibold">
//                 ⚡ Volatile
//               </span>
//             )}
//             {(m as any).h2h_repeat && (
//               <span className="text-[10px] bg-violet-500/15 text-violet-400 border border-violet-500/20 px-2 py-0.5 rounded-full font-semibold">
//                 🔁 H2H {(m as any).h2h_score}
//               </span>
//             )}
//           </div>
//           <span
//             className={`text-white/25 text-sm transition-transform duration-300 ${expanded ? "rotate-180" : ""}`}
//           >
//             ▾
//           </span>
//         </div>
//       </button>

//       {/* ══ DÉTAILS DÉPLIABLES ══════════════════════════════════════════ */}
//       {expanded && (
//         <div className="border-t border-white/[0.06] p-3 space-y-3 bg-black/20">
//           {(m.expected_goals_home != null || m.expected_goals_away != null) && (
//             <XgBar
//               homeXg={m.expected_goals_home ?? 0}
//               awayXg={m.expected_goals_away ?? 0}
//               home={m.home}
//               away={m.away}
//             />
//           )}

//           {topScores.length > 0 && (
//             <div>
//               <p className="text-[10px] uppercase tracking-widest text-white/20 mb-2">
//                 Scores probables
//               </p>
//               <div className="grid grid-cols-3 gap-1.5">
//                 {topScores.map((s, i) => (
//                   <ScorePill
//                     key={s.score}
//                     score={s.score}
//                     prob={s.prob}
//                     top={i === 0}
//                   />
//                 ))}
//               </div>
//             </div>
//           )}

//           <div>
//             <p className="text-[10px] uppercase tracking-widest text-white/20 mb-2">
//               Tous les marchés
//             </p>
//             <div className="grid grid-cols-2 gap-1.5">
//               {[
//                 {
//                   label: "🏠 Dom.",
//                   value: fmt(m.home_win_prob),
//                   color: "text-emerald-400",
//                 },
//                 {
//                   label: "🤝 Nul",
//                   value: fmt(m.draw_prob),
//                   color: "text-amber-400",
//                 },
//                 {
//                   label: "✈️ Ext.",
//                   value: fmt(m.away_win_prob),
//                   color: "text-sky-400",
//                 },
//                 {
//                   label: "⚽ BTTS",
//                   value: fmt(m.btts_prob),
//                   color: "text-violet-400",
//                 },
//                 {
//                   label: "📈 O2.5",
//                   value: fmt(m.over_25_prob),
//                   color: "text-rose-400",
//                 },
//                 {
//                   label: "📈 O3.5",
//                   value: fmt(m.over_35_prob),
//                   color: "text-orange-400",
//                 },
//                 {
//                   label: "📈 O4.5",
//                   value: fmt(m.over_45_prob),
//                   color: "text-pink-400",
//                 },
//                 {
//                   label: "📉 U2.5",
//                   value: fmt(m.under_25_prob),
//                   color: "text-slate-400",
//                 },
//               ].map((item) => (
//                 <div
//                   key={item.label}
//                   className="flex items-center justify-between rounded-xl bg-white/[0.03] border border-white/[0.06] px-2.5 py-1.5"
//                 >
//                   <span className="text-[10px] text-white/40">
//                     {item.label}
//                   </span>
//                   <span
//                     className={`text-[10px] font-bold tabular-nums ${item.color}`}
//                   >
//                     {item.value}
//                   </span>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {m.value_bet_suggestion && (
//             <div
//               className={`flex gap-2 rounded-xl border px-3 py-2 ${isChaotic ? "bg-rose-500/5 border-rose-500/15" : "bg-emerald-500/5 border-emerald-500/15"}`}
//             >
//               <span
//                 className={`shrink-0 ${isChaotic ? "text-rose-400" : "text-emerald-400"}`}
//               >
//                 {isChaotic ? "⚠️" : "💰"}
//               </span>
//               <div>
//                 <p className="text-[9px] uppercase tracking-widest text-white/20 mb-0.5">
//                   Value Bet
//                 </p>
//                 <p className="text-xs text-white/60 font-semibold">
//                   {m.value_bet_suggestion}
//                 </p>
//               </div>
//             </div>
//           )}

//           {(m as any).advice && (
//             <div className="flex gap-2 rounded-xl bg-sky-500/5 border border-sky-500/15 px-3 py-2">
//               <span className="text-sky-400 shrink-0">💡</span>
//               <p className="text-xs text-white/50 italic leading-relaxed">
//                 {(m as any).advice}
//               </p>
//             </div>
//           )}

//           <div className="flex items-center justify-between text-xs pt-1 border-t border-white/[0.05]">
//             <span className="text-white/25">Favori prédit</span>
//             <span className="font-semibold text-white/80">
//               {winnerLabel(m.predicted_winner, m.home, m.away)}
//             </span>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// // ─── Day Summary ──────────────────────────────────────────────────────────────
// function DaySummary({ result }: { result: PredictionResult }) {
//   const { predictions, algorithm_phase } = result;
//   const chaosIndex = (result as any).chaos_index as number | undefined;
//   const dayPressure = (result as any).day_pressure as
//     | { homePressure: number; drawPressure: number; awayPressure: number }
//     | undefined;
//   const isChaotic = algorithm_phase === "CHAOTIC";
//   const highConf = predictions.filter((p) => p.confidence === "high").length;
//   const betReady = predictions.filter(
//     (p) => isBetValid(p, algorithm_phase ?? "STABLE").score === 3,
//   ).length;
//   const skipped = predictions.filter(
//     (p) => p.confidence === "skip" || p.confidence === "chaotic",
//   ).length;

//   return (
//     <div className="space-y-2.5">
//       {/* Phase row */}
//       {algorithm_phase && (
//         <div
//           className={`flex items-center justify-between rounded-xl border px-3 py-2 ${isChaotic ? "bg-rose-500/10 border-rose-500/25" : "bg-white/[0.03] border-white/[0.07]"}`}
//         >
//           <div>
//             <span className="text-[10px] text-white/30 uppercase tracking-widest block mb-0.5">
//               Algorithme
//             </span>
//             {isChaotic && (
//               <span className="text-[9px] text-rose-300/60">
//                 Analyse disponible — ne pas jouer
//               </span>
//             )}
//           </div>
//           <PhaseBadge phase={algorithm_phase} />
//         </div>
//       )}

//       {/* Chaos bar */}
//       {chaosIndex != null && (
//         <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] px-3 py-2.5">
//           <ChaosBar value={chaosIndex} />
//         </div>
//       )}

//       {/* Day pressure */}
//       {dayPressure && (
//         <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] px-3 py-2.5 space-y-1.5">
//           <p className="text-[9px] uppercase tracking-widest text-white/20">
//             Pression du jour
//           </p>
//           {[
//             {
//               label: "⌂ Dom.",
//               val: Math.round(dayPressure.homePressure * 100),
//               color: "bg-emerald-500",
//               text: "text-emerald-400",
//             },
//             {
//               label: "= Nul",
//               val: Math.round(dayPressure.drawPressure * 100),
//               color: "bg-amber-400",
//               text: "text-amber-400",
//             },
//             {
//               label: "✈ Ext.",
//               val: Math.round(dayPressure.awayPressure * 100),
//               color: "bg-sky-400",
//               text: "text-sky-400",
//             },
//           ].map((it) => (
//             <div key={it.label} className="flex items-center gap-2">
//               <span
//                 className={`text-[10px] font-semibold w-12 shrink-0 ${it.text}`}
//               >
//                 {it.label}
//               </span>
//               <div className="flex-1 h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
//                 <div
//                   className={`h-full rounded-full ${it.color}`}
//                   style={{ width: `${it.val}%` }}
//                 />
//               </div>
//               <span
//                 className={`text-[10px] font-black tabular-nums w-8 text-right ${it.val >= 70 ? "text-rose-400" : it.text}`}
//               >
//                 {it.val}%
//               </span>
//             </div>
//           ))}
//         </div>
//       )}

//       {/* Stats */}
//       <div className="grid grid-cols-4 gap-1.5">
//         {[
//           { label: "Total", value: predictions.length, color: "text-white" },
//           { label: "✅ High", value: highConf, color: "text-emerald-400" },
//           { label: "🎯 Jouable", value: betReady, color: "text-emerald-400" },
//           { label: "⛔ Skip", value: skipped, color: "text-slate-400" },
//         ].map((item) => (
//           <div
//             key={item.label}
//             className="rounded-xl bg-white/[0.04] border border-white/[0.07] p-2 text-center"
//           >
//             <p
//               className={`font-mono font-black text-lg leading-tight ${item.color}`}
//             >
//               {item.value}
//             </p>
//             <p className="text-[9px] text-white/30 mt-0.5 leading-tight">
//               {item.label}
//             </p>
//           </div>
//         ))}
//       </div>

//       {isChaotic && (
//         <p className="text-[9px] text-rose-400/60 text-center px-2">
//           🌀 Phase chaotique — tous les matchs affichés pour analyse, ne pas
//           jouer
//         </p>
//       )}
//     </div>
//   );
// }

// // ─── Export ───────────────────────────────────────────────────────────────────
// // TOUS les matchs sont affichés — aucun filtrage, aucune exception
// export function PredictionCard({ result }: { result: PredictionResult }) {
//   if (!result?.predictions?.length) {
//     return (
//       <Card>
//         <p className="text-xs text-white/40 text-center py-8">
//           Aucune prédiction disponible.
//         </p>
//       </Card>
//     );
//   }

//   return (
//     <div className="flex flex-col gap-3 animate-fade-up">
//       <div className="flex items-end justify-between px-1">
//         <div>
//           <p className="text-[10px] text-white/25 uppercase tracking-widest mb-0.5">
//             Prédictions
//           </p>
//           <h2 className="font-display text-2xl text-white tracking-tight">
//             Journée <span className="text-emerald-400">{result.day}</span>
//           </h2>
//         </div>
//         <span className="text-xs text-white/25 bg-white/[0.04] border border-white/[0.07] rounded-full px-3 py-1">
//           {result.predictions.length} matchs
//         </span>
//       </div>

//       <DaySummary result={result} />

//       <div className="flex flex-col gap-2.5">
//         {result.predictions.map((m, i) => (
//           <MatchItem
//             key={`${m.home}-${m.away}-${i}`}
//             m={m}
//             index={i}
//             phase={result.algorithm_phase ?? "STABLE"}
//           />
//         ))}
//       </div>
//     </div>
//   );
// }
"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { confidenceLabel, winnerLabel } from "@/lib/utils";
import type { MatchPrediction, PredictionResult } from "@/types";

// ─── Helpers ──────────────────────────────────────────────────────────────────
function pct(v: number | undefined | null): number {
  if (v == null || isNaN(v)) return 0;
  const n = v <= 1.5 ? Math.round(v * 100) : Math.round(v);
  return Math.max(0, Math.min(100, n));
}
function fmt(v: number | undefined | null): string {
  return `${pct(v)}%`;
}

// ─── Score exact verdict ──────────────────────────────────────────────────────
// >= 18% → OUI fiable   |  >= 12% → POSSIBLE risqué   |  < 12% → NON
function scoreExactRating(prob: number) {
  const p = pct(prob);
  if (p >= 18)
    return {
      label: "OUI",
      sublabel: "Score exact jouable",
      icon: "✅",
      bg: "bg-emerald-500/15",
      border: "border-emerald-500/30",
      text: "text-emerald-400",
      bar: "bg-emerald-400",
    };
  if (p >= 12)
    return {
      label: "POSSIBLE",
      sublabel: "Risqué mais envisageable",
      icon: "⚠️",
      bg: "bg-amber-500/15",
      border: "border-amber-500/30",
      text: "text-amber-400",
      bar: "bg-amber-400",
    };
  return {
    label: "NON",
    sublabel: "Probabilité trop faible",
    icon: "❌",
    bg: "bg-red-500/10",
    border: "border-red-500/20",
    text: "text-red-400",
    bar: "bg-red-400",
  };
}

// ─── Bet validity ─────────────────────────────────────────────────────────────
function isBetValid(m: MatchPrediction, phase: string) {
  const confOk = m.confidence === "high";
  const winnerProb = Math.max(pct(m.home_win_prob), pct(m.away_win_prob));
  const isOverBet = pct(m.over_35_prob) >= 45;
  const phaseOk = isOverBet
    ? phase === "EXPLOSION"
    : phase === "STABLE" || phase === "EXPLOSION";
  const probOk = winnerProb >= 65 || pct(m.over_35_prob) >= 45;
  const score = [confOk, phaseOk, probOk].filter(Boolean).length;
  return { confOk, phaseOk, probOk, score };
}

// ─── Phase badge ──────────────────────────────────────────────────────────────
function PhaseBadge({ phase }: { phase: string }) {
  const map: Record<string, { bg: string; text: string; icon: string }> = {
    RESTRICTION: { bg: "bg-red-500/15", text: "text-red-400", icon: "🔒" },
    EXPLOSION: { bg: "bg-orange-500/15", text: "text-orange-400", icon: "💥" },
    STABLE: { bg: "bg-emerald-500/15", text: "text-emerald-400", icon: "⚖️" },
    CHAOTIC: { bg: "bg-rose-500/15", text: "text-rose-400", icon: "🌀" },
  };
  const s = map[phase] ?? map.STABLE;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold ${s.bg} ${s.text}`}
    >
      {s.icon} Phase {phase}
    </span>
  );
}

// ─── Confidence badge ─────────────────────────────────────────────────────────
function ConfidenceBadge({ value }: { value: string }) {
  const map: Record<
    string,
    { bg: string; text: string; dot: string; lbl: string }
  > = {
    high: {
      bg: "bg-emerald-500/15",
      text: "text-emerald-400",
      dot: "bg-emerald-400",
      lbl: "Confiance élevée",
    },
    medium: {
      bg: "bg-amber-500/15",
      text: "text-amber-400",
      dot: "bg-amber-400",
      lbl: "Confiance moyenne",
    },
    low: {
      bg: "bg-red-500/15",
      text: "text-red-400",
      dot: "bg-red-400",
      lbl: "Confiance faible",
    },
    skip: {
      bg: "bg-slate-500/15",
      text: "text-slate-400",
      dot: "bg-slate-400",
      lbl: "À ignorer",
    },
    chaotic: {
      bg: "bg-rose-500/15",
      text: "text-rose-400",
      dot: "bg-rose-400",
      lbl: "Phase chaotique",
    },
  };
  const s = map[value] ?? map.medium;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${s.bg} ${s.text}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
      {s.lbl}
    </span>
  );
}

// ─── Chaos bar ────────────────────────────────────────────────────────────────
function ChaosBar({ value }: { value: number }) {
  const p = Math.round(value * 100);
  const color =
    p >= 65 ? "bg-rose-500" : p >= 40 ? "bg-amber-400" : "bg-emerald-500";
  const txtCol =
    p >= 65 ? "text-rose-400" : p >= 40 ? "text-amber-400" : "text-emerald-400";
  const lbl = p >= 65 ? "CHAOTIQUE" : p >= 40 ? "INSTABLE" : "STABLE";
  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        <span className="text-[9px] uppercase tracking-widest text-white/25">
          🌀 Chaos Index
        </span>
        <div className="flex items-center gap-1.5">
          <span
            className={`text-[9px] font-black uppercase tracking-wider ${txtCol}`}
          >
            {lbl}
          </span>
          <span className={`text-[10px] font-black tabular-nums ${txtCol}`}>
            {p}%
          </span>
        </div>
      </div>
      <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${Math.min(p, 100)}%` }}
        />
      </div>
      <div className="flex justify-between text-[8px] text-white/15">
        <span>0 Stable</span>
        <span className="text-white/20">⚠ seuil 65%</span>
        <span>100 Chaos</span>
      </div>
    </div>
  );
}

// ─── Score exact panel ────────────────────────────────────────────────────────
// ─── AI Double Validation Panel ─────────────────────────────────────────────
const FINAL_CONF_MAP: Record<
  string,
  { icon: string; label: string; bg: string; border: string; text: string }
> = {
  HIGH_CONFIRMED: {
    icon: "🔒",
    label: "CONFIRME HIGH",
    bg: "bg-emerald-500/15",
    border: "border-emerald-500/30",
    text: "text-emerald-400",
  },
  MEDIUM_CONFIRMED: {
    icon: "✅",
    label: "CONFIRME MEDIUM",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
    text: "text-emerald-400",
  },
  AI_OVERRIDE: {
    icon: "⚡",
    label: "CORRECTION IA",
    bg: "bg-amber-500/15",
    border: "border-amber-500/30",
    text: "text-amber-400",
  },
  AI_SIGNAL: {
    icon: "📡",
    label: "SIGNAL IA",
    bg: "bg-sky-500/15",
    border: "border-sky-500/25",
    text: "text-sky-400",
  },
  SKIP_CONFIRMED: {
    icon: "⛔",
    label: "SKIP CONFIRME",
    bg: "bg-slate-500/10",
    border: "border-slate-500/20",
    text: "text-slate-400",
  },
  CHAOTIC_INFO: {
    icon: "🌀",
    label: "INFO CHAOTIQUE",
    bg: "bg-rose-500/10",
    border: "border-rose-500/20",
    text: "text-rose-400",
  },
};
const AI_CONF_MAP: Record<string, { icon: string; text: string }> = {
  CONFIRME: { icon: "✅", text: "text-emerald-400" },
  CORRIGE: { icon: "⚡", text: "text-amber-400" },
  NEUTRE: { icon: "~", text: "text-white/40" },
};
function AIValidationPanel({ m }: { m: MatchPrediction }) {
  const aiConf = (m as any).ai_confidence as string | undefined;
  const aiWinner = (m as any).ai_predicted_winner as string | undefined;
  const aiAdvice = (m as any).ai_advice as string | undefined;
  const finalConf = (m as any).final_confidence as string | undefined;
  if (!aiConf && !aiAdvice && !finalConf) return null;
  const fc = finalConf ? FINAL_CONF_MAP[finalConf] : null;
  const aic = aiConf ? AI_CONF_MAP[aiConf] : null;
  const wlbl = (w?: string) =>
    w === "home" ? "Dom." : w === "away" ? "Ext." : "Nul";
  return (
    <div className="rounded-xl bg-indigo-500/5 border border-indigo-500/20 p-2.5 space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="text-sm">🤖</span>
          <span className="text-[9px] uppercase tracking-widest text-indigo-400 font-bold">
            Double validation IA
          </span>
        </div>
        {fc && (
          <span
            className={`inline-flex items-center gap-1 text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${fc.bg} ${fc.border} ${fc.text}`}
          >
            {fc.icon} {fc.label}
          </span>
        )}
      </div>
      {(aiConf || aiWinner) && (
        <div className="flex items-center gap-2 flex-wrap">
          {aic && (
            <span className={`text-[10px] font-bold ${aic.text}`}>
              {aic.icon} {aiConf}
            </span>
          )}
          {aiWinner && (
            <span className="text-[10px] text-white/40">
              Pronostic IA :{" "}
              <span className="font-black text-white/70">{wlbl(aiWinner)}</span>
            </span>
          )}
        </div>
      )}
      {aiAdvice && (
        <div className="flex gap-1.5">
          <span className="text-indigo-400 shrink-0 text-sm">💡</span>
          <p className="text-[10px] text-white/55 italic leading-relaxed">
            {aiAdvice}
          </p>
        </div>
      )}
    </div>
  );
}

function ScoreExactPanel({
  topScores,
}: {
  topScores: { score: string; prob: number }[];
}) {
  if (!topScores.length) return null;
  const top = topScores[0];
  const r = scoreExactRating(top.prob);
  const p = pct(top.prob);
  return (
    <div className={`rounded-xl border p-2.5 ${r.bg} ${r.border}`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <span className="text-base leading-none">{r.icon}</span>
          <div>
            <p className="text-[8px] uppercase tracking-widest text-white/30 leading-none mb-0.5">
              Score exact
            </p>
            <p
              className={`text-[12px] font-black uppercase tracking-wider ${r.text}`}
            >
              {r.label}
            </p>
          </div>
        </div>
        <div className="text-right">
          <span
            className={`font-mono font-black text-xl leading-none ${r.text}`}
          >
            {top.score}
          </span>
          <p className={`text-[9px] font-bold opacity-70 ${r.text}`}>
            {p}% prob.
          </p>
        </div>
      </div>
      <p className="text-[9px] text-white/35 mb-2">{r.sublabel}</p>
      <div className="h-1 rounded-full bg-white/[0.06] overflow-hidden mb-2">
        <div
          className={`h-full rounded-full ${r.bar}`}
          style={{ width: `${Math.min(p * 5, 100)}%` }}
        />
      </div>
      {topScores.length > 1 && (
        <div className="flex items-center gap-1 flex-wrap">
          <span className="text-[8px] text-white/20 mr-0.5">
            Alternatives :
          </span>
          {topScores.slice(1).map((s) => (
            <span
              key={s.score}
              className="text-[9px] font-mono font-bold text-white/40 bg-white/[0.04] border border-white/[0.07] rounded px-1.5 py-0.5"
            >
              {s.score}{" "}
              <span className="text-white/25 font-normal">{pct(s.prob)}%</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Analyse panel — chaos + window + pressure en premier plan ────────────────
function AnalysePanel({ m }: { m: MatchPrediction }) {
  const chaosIndex = (m as any).chaos_index as number | undefined;
  const windowStatus = (m as any).window_status as string | undefined;
  const pressure = (m as any).day_pressure as
    | { homePressure: number; drawPressure: number; awayPressure: number }
    | undefined;
  const confidenceScore = (m as any).confidence_score as number | undefined;

  const windowOk = windowStatus === "STABLE_WINDOW";
  const sigOk = confidenceScore != null && confidenceScore >= 0.15;

  return (
    <div className="rounded-xl bg-black/25 border border-white/[0.07] p-2.5 space-y-2">
      <p className="text-[8px] uppercase tracking-widest text-white/20">
        📊 Analyse algorithmique
      </p>

      {/* Chaos + Window */}
      <div className="grid grid-cols-2 gap-1.5">
        {chaosIndex != null && (
          <div
            className={`rounded-lg px-2 py-1.5 border text-center ${
              chaosIndex >= 0.65
                ? "bg-rose-500/10 border-rose-500/20"
                : chaosIndex >= 0.4
                  ? "bg-amber-500/10 border-amber-500/20"
                  : "bg-emerald-500/10 border-emerald-500/20"
            }`}
          >
            <p className="text-[8px] text-white/30 uppercase tracking-widest leading-none mb-0.5">
              Chaos
            </p>
            <p
              className={`text-[14px] font-black tabular-nums ${
                chaosIndex >= 0.65
                  ? "text-rose-400"
                  : chaosIndex >= 0.4
                    ? "text-amber-400"
                    : "text-emerald-400"
              }`}
            >
              {Math.round(chaosIndex * 100)}%
            </p>
            <p
              className={`text-[8px] font-bold ${
                chaosIndex >= 0.65
                  ? "text-rose-400"
                  : chaosIndex >= 0.4
                    ? "text-amber-400"
                    : "text-emerald-400"
              }`}
            >
              {chaosIndex >= 0.65
                ? "⛔ ÉLEVÉ"
                : chaosIndex >= 0.4
                  ? "⚠️ MOYEN"
                  : "✅ OK"}
            </p>
          </div>
        )}
        {windowStatus && (
          <div
            className={`rounded-lg px-2 py-1.5 border text-center ${
              windowOk
                ? "bg-emerald-500/10 border-emerald-500/20"
                : "bg-slate-500/10 border-slate-500/20"
            }`}
          >
            <p className="text-[8px] text-white/30 uppercase tracking-widest leading-none mb-0.5">
              Fenêtre
            </p>
            <p
              className={`text-[14px] font-black ${windowOk ? "text-emerald-400" : "text-slate-400"}`}
            >
              {windowOk ? "🪟" : "⬜"}
            </p>
            <p
              className={`text-[8px] font-bold ${windowOk ? "text-emerald-400" : "text-slate-400"}`}
            >
              {windowOk ? "STABLE" : "HORS ZONE"}
            </p>
          </div>
        )}
      </div>

      {/* Signal de confiance */}
      {confidenceScore != null && (
        <div
          className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 border ${
            sigOk
              ? "bg-emerald-500/10 border-emerald-500/20"
              : "bg-red-500/10 border-red-500/20"
          }`}
        >
          <span className="text-[9px] text-white/40">Signal algorithmique</span>
          <div className="flex items-center gap-1.5">
            <div className="h-1 w-14 rounded-full bg-white/[0.06] overflow-hidden">
              <div
                className={`h-full rounded-full ${sigOk ? "bg-emerald-400" : "bg-red-400"}`}
                style={{ width: `${Math.min(confidenceScore * 667, 100)}%` }}
              />
            </div>
            <span
              className={`text-[10px] font-black tabular-nums ${sigOk ? "text-emerald-400" : "text-red-400"}`}
            >
              {Math.round(confidenceScore * 100)}% {sigOk ? "✓" : "✗"}
            </span>
          </div>
        </div>
      )}

      {/* Day pressure */}
      {pressure && (
        <div className="space-y-1">
          <p className="text-[8px] text-white/20 uppercase tracking-widest">
            Pression du jour
          </p>
          {[
            {
              label: "⌂ Dom.",
              val: Math.round(pressure.homePressure * 100),
              color: "bg-emerald-500",
              text: "text-emerald-400",
            },
            {
              label: "= Nul",
              val: Math.round(pressure.drawPressure * 100),
              color: "bg-amber-400",
              text: "text-amber-400",
            },
            {
              label: "✈ Ext.",
              val: Math.round(pressure.awayPressure * 100),
              color: "bg-sky-400",
              text: "text-sky-400",
            },
          ].map((it) => (
            <div key={it.label} className="flex items-center gap-2">
              <span
                className={`text-[9px] font-semibold w-10 shrink-0 ${it.text}`}
              >
                {it.label}
              </span>
              <div className="flex-1 h-1 rounded-full bg-white/[0.06] overflow-hidden">
                <div
                  className={`h-full rounded-full ${it.color}`}
                  style={{ width: `${it.val}%` }}
                />
              </div>
              <span
                className={`text-[9px] font-black tabular-nums w-7 text-right ${it.val >= 70 ? "text-rose-400" : it.text}`}
              >
                {it.val}%
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Complementarity block ────────────────────────────────────────────────────
const COMP_MAP: Record<
  string,
  { icon: string; color: string; bg: string; border: string }
> = {
  MIRROR_COMPENSATION: {
    icon: "🪞",
    color: "text-violet-400",
    bg: "bg-violet-500/10",
    border: "border-violet-500/20",
  },
  SYMMETRY_BREAK: {
    icon: "⚡",
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/20",
  },
  CLEAN_SHEET_WIPE: {
    icon: "🧹",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
  },
  CYCLE_3_1_1: {
    icon: "🔄",
    color: "text-sky-400",
    bg: "bg-sky-500/10",
    border: "border-sky-500/20",
  },
  DOUBLE_X_CONVERGENCE: {
    icon: "🤝",
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/20",
  },
  OUTSIDER_REBOUND: {
    icon: "📈",
    color: "text-rose-400",
    bg: "bg-rose-500/10",
    border: "border-rose-500/20",
  },
  MOMENTUM_CLASH: {
    icon: "💥",
    color: "text-orange-400",
    bg: "bg-orange-500/10",
    border: "border-orange-500/20",
  },
};

function ComplementarityBlock({
  type,
  details,
}: {
  type?: string;
  details?: string;
}) {
  if (!type || type === "NONE" || type === "NO_COMPLEMENTARITY") return null;
  const cfg = COMP_MAP[type];
  if (!cfg) return null;
  return (
    <div
      className={`flex gap-2 rounded-xl border px-3 py-2 ${cfg.bg} ${cfg.border}`}
    >
      <span className="text-base shrink-0">{cfg.icon}</span>
      <div className="min-w-0">
        <p
          className={`text-[9px] font-black uppercase tracking-wider mb-0.5 ${cfg.color}`}
        >
          {type.replace(/_/g, " ")}
        </p>
        {details && (
          <p className="text-[10px] text-white/40 leading-relaxed">{details}</p>
        )}
      </div>
    </div>
  );
}

// ─── Banker / chaos banners ───────────────────────────────────────────────────
function BankerBanner({ flag }: { flag?: string | null }) {
  if (!flag) return null;
  return (
    <div className="flex items-center gap-2 rounded-xl bg-yellow-500/10 border border-yellow-500/25 px-3 py-2">
      <span className="text-base">💎</span>
      <p className="text-[11px] font-black text-yellow-400">
        {flag.replace("💎 ", "")}
      </p>
    </div>
  );
}

function ChaosWarningBanner({ warning }: { warning?: string | null }) {
  if (!warning) return null;
  return (
    <div className="flex items-start gap-2 rounded-xl bg-rose-500/12 border border-rose-500/30 px-3 py-2.5">
      <span className="text-base shrink-0">🌀</span>
      <div>
        <p className="text-[10px] font-black text-rose-400 uppercase tracking-wider mb-0.5">
          Journée chaotique — info seulement
        </p>
        <p className="text-[9px] text-rose-300/60 leading-relaxed">{warning}</p>
      </div>
    </div>
  );
}

// ─── Prob bar ─────────────────────────────────────────────────────────────────
function ProbBar({
  home,
  draw,
  away,
}: {
  home: number;
  draw: number;
  away: number;
}) {
  const h = pct(home),
    d = pct(draw),
    a = pct(away);
  const total = h + d + a;
  const hN = total > 0 ? Math.round((h / total) * 100) : 33;
  const dN = total > 0 ? Math.round((d / total) * 100) : 34;
  const aN = 100 - hN - dN;
  return (
    <div className="space-y-1.5">
      <div className="flex rounded-lg overflow-hidden h-2.5 gap-[2px]">
        <div
          className="bg-emerald-500 h-full rounded-l-lg"
          style={{ width: `${hN}%` }}
        />
        <div className="bg-amber-400 h-full" style={{ width: `${dN}%` }} />
        <div
          className="bg-sky-400 h-full rounded-r-lg"
          style={{ width: `${aN}%` }}
        />
      </div>
      <div className="flex justify-between text-[11px] font-semibold">
        <span className="text-emerald-400">{h}% ⌂</span>
        <span className="text-amber-400">{d}% =</span>
        <span className="text-sky-400">✈ {a}%</span>
      </div>
    </div>
  );
}

// ─── Bet criteria + score ─────────────────────────────────────────────────────
function BetCriteria({
  ok,
  label,
  value,
}: {
  ok: boolean;
  label: string;
  value: string;
}) {
  return (
    <div
      className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 border ${
        ok
          ? "bg-emerald-500/10 border-emerald-500/25"
          : "bg-white/[0.03] border-white/[0.07]"
      }`}
    >
      <div className="flex items-center gap-1.5">
        <span
          className={`text-sm leading-none ${ok ? "text-emerald-400" : "text-white/20"}`}
        >
          {ok ? "✓" : "✗"}
        </span>
        <span className="text-[10px] text-white/40">{label}</span>
      </div>
      <span
        className={`text-[10px] font-bold tabular-nums ml-2 ${ok ? "text-emerald-400" : "text-white/50"}`}
      >
        {value}
      </span>
    </div>
  );
}

function BetScore({ score }: { score: number }) {
  const c = [
    {
      label: "Éviter",
      col: "text-red-400",
      bg: "bg-red-500/10",
      br: "border-red-500/20",
    },
    {
      label: "Risqué",
      col: "text-red-400",
      bg: "bg-red-500/10",
      br: "border-red-500/20",
    },
    {
      label: "Moyen",
      col: "text-amber-400",
      bg: "bg-amber-500/10",
      br: "border-amber-500/20",
    },
    {
      label: "Jouable",
      col: "text-emerald-400",
      bg: "bg-emerald-500/10",
      br: "border-emerald-500/20",
    },
  ][score] ?? {
    label: "—",
    col: "text-white/20",
    bg: "bg-white/[0.03]",
    br: "border-white/[0.06]",
  };
  return (
    <div
      className={`flex items-center gap-2 rounded-xl px-3 py-2 border ${c.bg} ${c.br}`}
    >
      <div className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={`w-2 h-2 rounded-full ${i < score ? c.col.replace("text-", "bg-") : "bg-white/10"}`}
          />
        ))}
      </div>
      <span
        className={`text-[11px] font-black uppercase tracking-wider ${c.col}`}
      >
        {c.label}
      </span>
      <span className="text-[10px] text-white/20 ml-auto">{score}/3</span>
    </div>
  );
}

// ─── Score pill ───────────────────────────────────────────────────────────────
function ScorePill({
  score,
  prob,
  top,
}: {
  score: string;
  prob: number;
  top: boolean;
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-xl py-2.5 px-2 border flex-1 ${
        top
          ? "bg-emerald-500/10 border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.15)]"
          : "bg-white/[0.03] border-white/[0.07]"
      }`}
    >
      <span
        className={`font-mono font-black text-base leading-none ${top ? "text-emerald-400" : "text-white/70"}`}
      >
        {score}
      </span>
      <span
        className={`text-[10px] mt-1 font-semibold ${top ? "text-emerald-500/80" : "text-white/25"}`}
      >
        {fmt(prob)}
      </span>
    </div>
  );
}

// ─── xG bar ──────────────────────────────────────────────────────────────────
function XgBar({
  homeXg,
  awayXg,
  home,
  away,
}: {
  homeXg: number;
  awayXg: number;
  home: string;
  away: string;
}) {
  const total = homeXg + awayXg;
  const hPct = total > 0 ? (homeXg / total) * 100 : 50;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-[10px] text-white/30 uppercase tracking-widest">
        <span>xG Dom.</span>
        <span>xG Ext.</span>
      </div>
      <div className="flex rounded-lg overflow-hidden h-2 gap-[2px]">
        <div
          className="bg-emerald-500/60 h-full"
          style={{ width: `${hPct}%` }}
        />
        <div
          className="bg-sky-400/60 h-full"
          style={{ width: `${100 - hPct}%` }}
        />
      </div>
      <div className="flex justify-between text-[11px] font-bold">
        <span className="text-emerald-400">
          {homeXg?.toFixed(2) ?? "—"}{" "}
          <span className="font-normal text-white/30">{home}</span>
        </span>
        <span className="text-sky-400">
          {away}{" "}
          <span className="font-normal text-white/30">
            {awayXg?.toFixed(2) ?? "—"}
          </span>
        </span>
      </div>
    </div>
  );
}

// ─── Pattern icons ────────────────────────────────────────────────────────────
function PatternIcon({ type }: { type: "win" | "draw" | "loss" | "unknown" }) {
  if (type === "win")
    return (
      <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
        <circle cx="7" cy="7" r="7" fill="url(#wg)" />
        <path
          d="M4 7 L6.2 9.2 L10 5"
          stroke="white"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <defs>
          <radialGradient
            id="wg"
            cx="40%"
            cy="25%"
            r="75%"
            gradientUnits="objectBoundingBox"
          >
            <stop offset="0%" stopColor="#6ee7b7" />
            <stop offset="100%" stopColor="#047857" />
          </radialGradient>
        </defs>
      </svg>
    );
  if (type === "draw")
    return (
      <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
        <circle cx="7" cy="7" r="7" fill="url(#dg)" />
        <path
          d="M4 5.5 H10 M4 8.5 H10"
          stroke="white"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <defs>
          <radialGradient
            id="dg"
            cx="40%"
            cy="25%"
            r="75%"
            gradientUnits="objectBoundingBox"
          >
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#b45309" />
          </radialGradient>
        </defs>
      </svg>
    );
  if (type === "loss")
    return (
      <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
        <circle cx="7" cy="7" r="7" fill="url(#lg)" />
        <path
          d="M4.5 4.5 L9.5 9.5 M9.5 4.5 L4.5 9.5"
          stroke="white"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <defs>
          <radialGradient
            id="lg"
            cx="40%"
            cy="25%"
            r="75%"
            gradientUnits="objectBoundingBox"
          >
            <stop offset="0%" stopColor="#fca5a5" />
            <stop offset="100%" stopColor="#b91c1c" />
          </radialGradient>
        </defs>
      </svg>
    );
  return (
    <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
      <circle cx="7" cy="7" r="7" fill="rgba(255,255,255,0.07)" />
      <circle cx="7" cy="7" r="2" fill="rgba(255,255,255,0.15)" />
    </svg>
  );
}

function parsePattern(raw: string): { results: string[]; pts: string | null } {
  if (!raw) return { results: [], pts: null };
  const ptsMatch = raw.match(/\(([^)]+)\)/);
  const pts = ptsMatch ? ptsMatch[1] : null;
  const body = raw.replace(/\([^)]*\)/, "").trim();
  if (body.includes("-")) {
    const parts = body
      .split("-")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    if (parts.every((p) => p.length <= 2)) return { results: parts, pts };
  }
  return { results: body.split(""), pts };
}

function charType(c: string): "win" | "draw" | "loss" | "unknown" {
  const u = c.toUpperCase().trim();
  if (u === "W" || u === "1" || u === "3" || u === "V") return "win";
  if (u === "D" || u === "X" || u === "N") return "draw";
  if (u === "L" || u === "0") return "loss";
  const n = parseFloat(u);
  if (!isNaN(n)) {
    if (n >= 2) return "win";
    if (n === 1) return "draw";
    if (n === 0) return "loss";
  }
  return "unknown";
}

function PatternBadge({
  pattern,
  align = "left",
}: {
  pattern?: string;
  align?: "left" | "right";
}) {
  if (!pattern) return null;
  const { results, pts } = parsePattern(pattern);
  if (!results.length) return null;
  return (
    <div
      className={`flex items-center gap-[2px] overflow-hidden ${align === "right" ? "flex-row-reverse" : ""}`}
    >
      {results.slice(0, 5).map((c, i) => (
        <span
          key={i}
          style={{
            filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.6))",
            flexShrink: 0,
          }}
        >
          <PatternIcon type={charType(c)} />
        </span>
      ))}
      {pts && (
        <span
          className={`text-[8px] font-bold tabular-nums text-white/40 shrink-0 leading-none ${align === "right" ? "mr-1" : "ml-1"}`}
        >
          {pts.replace(/\s*pts?\s*/i, "p")}
        </span>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MATCH ITEM — TOUS les matchs affichés, aucun filtrage
// ═══════════════════════════════════════════════════════════════════════════════
function MatchItem({
  m,
  index,
  phase,
}: {
  m: MatchPrediction;
  index: number;
  phase: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const topScores = (m.top_scores ?? []).slice(0, 3);
  const { confOk, phaseOk, probOk, score } = isBetValid(m, phase);
  const isChaotic = m.confidence === "chaotic";
  const isSkip = m.confidence === "skip";

  const winnerProb = Math.max(pct(m.home_win_prob), pct(m.away_win_prob));
  const isOverCtx = pct(m.over_35_prob) >= 45;
  const phaseLabel = isOverCtx
    ? phase === "EXPLOSION"
      ? "EXPLOSION ✓ Over"
      : `${phase} — risqué`
    : phase === "RESTRICTION"
      ? "RESTRICTION"
      : `${phase} ✓`;
  const probThreshold = isOverCtx
    ? "≥45% ✓"
    : winnerProb >= 65
      ? "≥65% ✓"
      : `${winnerProb}% (seuil 65%)`;

  const cardBorder = isChaotic
    ? "border-rose-500/25 bg-gradient-to-br from-rose-500/[0.04] to-transparent"
    : isSkip
      ? "border-slate-500/15 bg-gradient-to-br from-slate-500/[0.02] to-transparent"
      : m.volatility_flag
        ? "border-orange-500/30 bg-gradient-to-br from-orange-500/[0.05] to-transparent"
        : score === 3
          ? "border-emerald-500/25 bg-gradient-to-br from-emerald-500/[0.04] to-transparent"
          : "border-white/[0.08] bg-gradient-to-br from-white/[0.04] to-transparent";

  return (
    <div
      className={`rounded-2xl border overflow-hidden transition-all duration-300 ${cardBorder}`}
      style={{ animationDelay: `${index * 40}ms` }}
    >
      <button
        onClick={() => setExpanded((e) => !e)}
        className="w-full text-left p-3 space-y-2.5"
      >
        {/* ── 1. ALERTES TOP ───────────────────────────────────────── */}
        {isChaotic && m.chaos_warning && (
          <ChaosWarningBanner warning={m.chaos_warning} />
        )}
        {m.banker_flag && <BankerBanner flag={m.banker_flag} />}
        {isSkip && !isChaotic && (
          <div className="flex items-center gap-2 rounded-xl bg-slate-500/10 border border-slate-500/20 px-3 py-1.5">
            <span>⛔</span>
            <p className="text-[10px] text-slate-400 font-semibold">
              Signal faible — analyse disponible, ne pas jouer
            </p>
          </div>
        )}

        {/* ── 2. HEADER ÉQUIPES ────────────────────────────────────── */}
        <div className="flex items-stretch gap-2">
          <div className="flex-1 flex flex-col gap-0.5 min-w-0">
            <PatternBadge pattern={(m as any).home_pattern} align="left" />
            <span
              className={`font-bold text-xs leading-tight truncate ${m.predicted_winner === "home" ? "text-emerald-400" : "text-white/80"}`}
            >
              {m.home}
            </span>
          </div>
          <div className="shrink-0 flex flex-col items-center justify-center gap-0.5 px-1">
            <span className="text-[8px] text-white/20 uppercase tracking-widest leading-none">
              prédit
            </span>
            <div className="flex items-center gap-0.5">
              {topScores.map((s, i) => (
                <span
                  key={`${s.score}-${i}`}
                  className={`font-mono font-black leading-none ${i === 0 ? "text-white text-sm" : "text-white/25 text-[10px]"}`}
                >
                  {i > 0 && <span className="text-white/10 mx-px">·</span>}
                  {s.score}
                </span>
              ))}
            </div>
          </div>
          <div className="flex-1 flex flex-col items-end gap-0.5 min-w-0">
            <PatternBadge pattern={(m as any).away_pattern} align="right" />
            <span
              className={`font-bold text-xs leading-tight truncate text-right ${m.predicted_winner === "away" ? "text-emerald-400" : "text-white/80"}`}
            >
              {m.away}
            </span>
          </div>
        </div>

        {/* ── 3. PROB BAR ──────────────────────────────────────────── */}
        <ProbBar
          home={m.home_win_prob}
          draw={m.draw_prob}
          away={m.away_win_prob}
        />

        {/* ── 4. SCORE EXACT VERDICT ───────────────────────────────── */}
        <ScoreExactPanel topScores={topScores} />

        {/* ── 5. ANALYSE ALGORITHMIQUE (chaos/window/pressure) ─────── */}
        <AnalysePanel m={m} />

        {/* ── 5b. DOUBLE VALIDATION IA ──────────────────────────── */}
        <AIValidationPanel m={m} />

        {/* ── 6. COMPLÉMENTARITÉ ───────────────────────────────────── */}
        {(m as any).complementarity_type &&
          !["NONE", "NO_COMPLEMENTARITY"].includes(
            (m as any).complementarity_type,
          ) && (
            <ComplementarityBlock
              type={(m as any).complementarity_type}
              details={(m as any).complementarity_details}
            />
          )}

        {/* ── 7. CHECKLIST PARI ────────────────────────────────────── */}
        <div className="space-y-1 rounded-xl bg-black/20 border border-white/[0.06] p-2.5">
          <p className="text-[8px] uppercase tracking-widest text-white/20 mb-1.5">
            ✦ Checklist pari
          </p>
          <BetCriteria
            ok={confOk}
            label="Confiance IA"
            value={confOk ? "Élevée ✓" : `${m.confidence} — attendre`}
          />
          <BetCriteria
            ok={phaseOk}
            label="Phase compatible"
            value={phaseLabel}
          />
          <BetCriteria
            ok={probOk}
            label={isOverCtx ? "Over 3.5 ≥ 45%" : "Victoire ≥ 65%"}
            value={probThreshold}
          />
          <div className="pt-0.5">
            <BetScore score={score} />
          </div>
        </div>

        {/* ── 8. MARCHÉS RAPIDES ───────────────────────────────────── */}
        <div className="grid grid-cols-2 gap-1.5">
          {topScores[0] && (
            <div className="flex items-center gap-1.5 rounded-xl bg-white/[0.04] border border-white/[0.07] px-2.5 py-1.5">
              <span className="text-sm shrink-0">🎯</span>
              <div className="min-w-0">
                <p className="text-[8px] text-white/25 uppercase tracking-widest leading-none">
                  Score #1
                </p>
                <p className="text-[11px] font-black font-mono text-white/80 leading-tight">
                  {topScores[0].score}{" "}
                  <span className="font-normal text-white/35 text-[9px]">
                    {fmt(topScores[0].prob)}
                  </span>
                </p>
              </div>
            </div>
          )}
          {m.value_bet_suggestion ? (
            <div
              className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 ${
                isChaotic
                  ? "bg-rose-500/[0.08] border-rose-500/20"
                  : isSkip
                    ? "bg-slate-500/[0.06] border-slate-500/15"
                    : "bg-emerald-500/[0.08] border-emerald-500/20"
              }`}
            >
              <span className="text-sm shrink-0">
                {isChaotic ? "⚠️" : isSkip ? "⛔" : "💰"}
              </span>
              <div className="min-w-0">
                <p className="text-[8px] text-white/25 uppercase tracking-widest leading-none">
                  Value
                </p>
                <p
                  className={`text-[11px] font-semibold truncate leading-tight ${isChaotic ? "text-rose-400" : isSkip ? "text-slate-400" : "text-emerald-400"}`}
                >
                  {m.value_bet_suggestion}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 rounded-xl bg-white/[0.04] border border-white/[0.07] px-2.5 py-1.5">
              <span className="text-sm shrink-0">📊</span>
              <div>
                <p className="text-[8px] text-white/25 uppercase tracking-widest leading-none">
                  BTTS/O2.5
                </p>
                <p className="text-[11px] font-bold leading-tight">
                  <span
                    className={
                      pct(m.btts_prob) >= 55
                        ? "text-emerald-400"
                        : "text-white/50"
                    }
                  >
                    {fmt(m.btts_prob)}
                  </span>
                  <span className="text-white/20 mx-0.5">/</span>
                  <span
                    className={
                      pct(m.over_25_prob) >= 55
                        ? "text-emerald-400"
                        : "text-white/50"
                    }
                  >
                    {fmt(m.over_25_prob)}
                  </span>
                </p>
              </div>
            </div>
          )}
        </div>

        {/* ── 9. LOGIC + FOOTER ────────────────────────────────────── */}
        {m.logic_applied && (
          <div className="flex gap-2 rounded-xl bg-indigo-500/5 border border-indigo-500/15 px-3 py-2">
            <span className="text-indigo-400 shrink-0 text-sm">🧠</span>
            <p className="text-[10px] text-white/40 font-mono leading-relaxed break-all">
              {m.logic_applied}
            </p>
          </div>
        )}

        <div className="flex items-center justify-between gap-1.5 flex-wrap">
          <ConfidenceBadge value={m.confidence} />
          <div className="flex items-center gap-1.5 flex-wrap">
            {m.volatility_flag && (
              <span className="text-[10px] bg-orange-500/15 text-orange-400 border border-orange-500/20 px-2 py-0.5 rounded-full font-semibold">
                ⚡ Volatile
              </span>
            )}
            {(m as any).h2h_repeat && (
              <span className="text-[10px] bg-violet-500/15 text-violet-400 border border-violet-500/20 px-2 py-0.5 rounded-full font-semibold">
                🔁 H2H {(m as any).h2h_score}
              </span>
            )}
          </div>
          <span
            className={`text-white/25 text-sm transition-transform duration-300 ${expanded ? "rotate-180" : ""}`}
          >
            ▾
          </span>
        </div>
      </button>

      {/* ══ DÉTAILS DÉPLIABLES ══════════════════════════════════════════ */}
      {expanded && (
        <div className="border-t border-white/[0.06] p-3 space-y-3 bg-black/20">
          {(m.expected_goals_home != null || m.expected_goals_away != null) && (
            <XgBar
              homeXg={m.expected_goals_home ?? 0}
              awayXg={m.expected_goals_away ?? 0}
              home={m.home}
              away={m.away}
            />
          )}

          {topScores.length > 0 && (
            <div>
              <p className="text-[10px] uppercase tracking-widest text-white/20 mb-2">
                Scores probables
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {topScores.map((s, i) => (
                  <ScorePill
                    key={s.score}
                    score={s.score}
                    prob={s.prob}
                    top={i === 0}
                  />
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="text-[10px] uppercase tracking-widest text-white/20 mb-2">
              Tous les marchés
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                {
                  label: "🏠 Dom.",
                  value: fmt(m.home_win_prob),
                  color: "text-emerald-400",
                },
                {
                  label: "🤝 Nul",
                  value: fmt(m.draw_prob),
                  color: "text-amber-400",
                },
                {
                  label: "✈️ Ext.",
                  value: fmt(m.away_win_prob),
                  color: "text-sky-400",
                },
                {
                  label: "⚽ BTTS",
                  value: fmt(m.btts_prob),
                  color: "text-violet-400",
                },
                {
                  label: "📈 O2.5",
                  value: fmt(m.over_25_prob),
                  color: "text-rose-400",
                },
                {
                  label: "📈 O3.5",
                  value: fmt(m.over_35_prob),
                  color: "text-orange-400",
                },
                {
                  label: "📈 O4.5",
                  value: fmt(m.over_45_prob),
                  color: "text-pink-400",
                },
                {
                  label: "📉 U2.5",
                  value: fmt(m.under_25_prob),
                  color: "text-slate-400",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between rounded-xl bg-white/[0.03] border border-white/[0.06] px-2.5 py-1.5"
                >
                  <span className="text-[10px] text-white/40">
                    {item.label}
                  </span>
                  <span
                    className={`text-[10px] font-bold tabular-nums ${item.color}`}
                  >
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {m.value_bet_suggestion && (
            <div
              className={`flex gap-2 rounded-xl border px-3 py-2 ${isChaotic ? "bg-rose-500/5 border-rose-500/15" : "bg-emerald-500/5 border-emerald-500/15"}`}
            >
              <span
                className={`shrink-0 ${isChaotic ? "text-rose-400" : "text-emerald-400"}`}
              >
                {isChaotic ? "⚠️" : "💰"}
              </span>
              <div>
                <p className="text-[9px] uppercase tracking-widest text-white/20 mb-0.5">
                  Value Bet
                </p>
                <p className="text-xs text-white/60 font-semibold">
                  {m.value_bet_suggestion}
                </p>
              </div>
            </div>
          )}

          {(m as any).advice && (
            <div className="flex gap-2 rounded-xl bg-sky-500/5 border border-sky-500/15 px-3 py-2">
              <span className="text-sky-400 shrink-0">💡</span>
              <p className="text-xs text-white/50 italic leading-relaxed">
                {(m as any).advice}
              </p>
            </div>
          )}

          <div className="flex items-center justify-between text-xs pt-1 border-t border-white/[0.05]">
            <span className="text-white/25">Favori prédit</span>
            <span className="font-semibold text-white/80">
              {winnerLabel(m.predicted_winner, m.home, m.away)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Day Summary ──────────────────────────────────────────────────────────────
function DaySummary({ result }: { result: PredictionResult }) {
  const { predictions, algorithm_phase } = result;
  const chaosIndex = (result as any).chaos_index as number | undefined;
  const dayPressure = (result as any).day_pressure as
    | { homePressure: number; drawPressure: number; awayPressure: number }
    | undefined;
  const isChaotic = algorithm_phase === "CHAOTIC";
  const highConf = predictions.filter((p) => p.confidence === "high").length;
  const betReady = predictions.filter(
    (p) => isBetValid(p, algorithm_phase ?? "STABLE").score === 3,
  ).length;
  const skipped = predictions.filter(
    (p) => p.confidence === "skip" || p.confidence === "chaotic",
  ).length;
  const aiHighConf = predictions.filter(
    (p) => (p as any).final_confidence === "HIGH_CONFIRMED",
  ).length;
  const aiOverride = predictions.filter(
    (p) => (p as any).final_confidence === "AI_OVERRIDE",
  ).length;
  const aiSignal = predictions.filter(
    (p) => (p as any).final_confidence === "AI_SIGNAL",
  ).length;

  return (
    <div className="space-y-2.5">
      {/* Phase row */}
      {algorithm_phase && (
        <div
          className={`flex items-center justify-between rounded-xl border px-3 py-2 ${isChaotic ? "bg-rose-500/10 border-rose-500/25" : "bg-white/[0.03] border-white/[0.07]"}`}
        >
          <div>
            <span className="text-[10px] text-white/30 uppercase tracking-widest block mb-0.5">
              Algorithme
            </span>
            {isChaotic && (
              <span className="text-[9px] text-rose-300/60">
                Analyse disponible — ne pas jouer
              </span>
            )}
          </div>
          <PhaseBadge phase={algorithm_phase} />
        </div>
      )}

      {/* Chaos bar */}
      {chaosIndex != null && (
        <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] px-3 py-2.5">
          <ChaosBar value={chaosIndex} />
        </div>
      )}

      {/* Day pressure */}
      {dayPressure && (
        <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] px-3 py-2.5 space-y-1.5">
          <p className="text-[9px] uppercase tracking-widest text-white/20">
            Pression du jour
          </p>
          {[
            {
              label: "⌂ Dom.",
              val: Math.round(dayPressure.homePressure * 100),
              color: "bg-emerald-500",
              text: "text-emerald-400",
            },
            {
              label: "= Nul",
              val: Math.round(dayPressure.drawPressure * 100),
              color: "bg-amber-400",
              text: "text-amber-400",
            },
            {
              label: "✈ Ext.",
              val: Math.round(dayPressure.awayPressure * 100),
              color: "bg-sky-400",
              text: "text-sky-400",
            },
          ].map((it) => (
            <div key={it.label} className="flex items-center gap-2">
              <span
                className={`text-[10px] font-semibold w-12 shrink-0 ${it.text}`}
              >
                {it.label}
              </span>
              <div className="flex-1 h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                <div
                  className={`h-full rounded-full ${it.color}`}
                  style={{ width: `${it.val}%` }}
                />
              </div>
              <span
                className={`text-[10px] font-black tabular-nums w-8 text-right ${it.val >= 70 ? "text-rose-400" : it.text}`}
              >
                {it.val}%
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-1.5">
        {[
          { label: "Total", value: predictions.length, color: "text-white" },
          { label: "✅ High", value: highConf, color: "text-emerald-400" },
          { label: "⛔ Skip", value: skipped, color: "text-slate-400" },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl bg-white/[0.04] border border-white/[0.07] p-2 text-center"
          >
            <p
              className={`font-mono font-black text-lg leading-tight ${item.color}`}
            >
              {item.value}
            </p>
            <p className="text-[9px] text-white/30 mt-0.5 leading-tight">
              {item.label}
            </p>
          </div>
        ))}
      </div>

      {/* AI stats row */}
      {(aiHighConf > 0 || aiOverride > 0 || aiSignal > 0) && (
        <div className="grid grid-cols-3 gap-1.5">
          {[
            {
              label: "🔒 Confirmés",
              value: aiHighConf,
              color: "text-emerald-400",
            },
            {
              label: "⚡ Corrigés",
              value: aiOverride,
              color: "text-amber-400",
            },
            { label: "📡 Signaux", value: aiSignal, color: "text-sky-400" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl bg-indigo-500/5 border border-indigo-500/15 p-2 text-center"
            >
              <p
                className={`font-mono font-black text-lg leading-tight ${item.color}`}
              >
                {item.value}
              </p>
              <p className="text-[9px] text-white/30 mt-0.5 leading-tight">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      )}

      {isChaotic && (
        <p className="text-[9px] text-rose-400/60 text-center px-2">
          🌀 Phase chaotique — tous les matchs affichés pour analyse, ne pas
          jouer
        </p>
      )}
    </div>
  );
}

// ─── BetGuide — apprends à parier ────────────────────────────────────────────
function BetGuide({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const guides = [
    {
      title: "1 Domicile / 2 Extérieur",
      color: "border-emerald-500/20 bg-emerald-500/5",
      tags: [
        { label: "conf HIGH", cls: "bg-emerald-500/15 text-emerald-400" },
        { label: "prob ≥ 65%", cls: "bg-emerald-500/15 text-emerald-400" },
        { label: "STABLE / EXPLOSION", cls: "bg-sky-500/15 text-sky-400" },
        { label: "STABLE_WINDOW", cls: "bg-white/10 text-white/50" },
      ],
      desc: "Combine avec banker_flag ou MIRROR / CLEAN_SHEET. Évite si volatile ou chaos > 40%.",
    },
    {
      title: "X Nul",
      color: "border-amber-500/20 bg-amber-500/5",
      tags: [
        { label: "SYMMETRY_BREAK", cls: "bg-amber-500/15 text-amber-400" },
        { label: "DOUBLE_X_CONV.", cls: "bg-amber-500/15 text-amber-400" },
        { label: "draw ≥ 25%", cls: "bg-sky-500/15 text-sky-400" },
      ],
      desc: "Joue le nul quand même nb de victoires sur 5 ou ≥2 nuls chacune. Évite phase EXPLOSION.",
    },
    {
      title: "Score exact",
      color: "border-violet-500/20 bg-violet-500/5",
      tags: [
        {
          label: "prob ≥ 18% = OUI",
          cls: "bg-emerald-500/15 text-emerald-400",
        },
        { label: "12-17% = POSSIBLE", cls: "bg-amber-500/15 text-amber-400" },
        { label: "< 12% = NON", cls: "bg-red-500/15 text-red-400" },
      ],
      desc: "Ne joue le score exact que si panneau vert OUI ET conf HIGH. En dessous de 12% : injouable.",
    },
    {
      title: "Over 3.5",
      color: "border-orange-500/20 bg-orange-500/5",
      tags: [
        { label: "Phase EXPLOSION", cls: "bg-orange-500/15 text-orange-400" },
        { label: "over_35 ≥ 45%", cls: "bg-orange-500/15 text-orange-400" },
        { label: "BTTS ≥ 55%", cls: "bg-sky-500/15 text-sky-400" },
      ],
      desc: "Les 3 critères doivent être réunis. Évite en RESTRICTION ou chaos > 50%.",
    },
    {
      title: "Over 2.5",
      color: "border-sky-500/20 bg-sky-500/5",
      tags: [
        { label: "over_25 ≥ 55%", cls: "bg-sky-500/15 text-sky-400" },
        { label: "BTTS ≥ 50%", cls: "bg-sky-500/15 text-sky-400" },
        {
          label: "STABLE / EXPLOSION",
          cls: "bg-emerald-500/15 text-emerald-400",
        },
      ],
      desc: "Plus permissif que Over 3.5. Idéal combiné avec une victoire probable.",
    },
    {
      title: "Combinés / Accus",
      color: "border-rose-500/20 bg-rose-500/5",
      tags: [
        {
          label: "3x HIGH_CONFIRMED",
          cls: "bg-emerald-500/15 text-emerald-400",
        },
        { label: "prob ≥ 70%", cls: "bg-emerald-500/15 text-emerald-400" },
        { label: "chaos < 30%", cls: "bg-rose-500/15 text-rose-400" },
      ],
      desc: "Max 3 sélections, uniquement HIGH_CONFIRMED. Un seul Skip = accu perdu.",
    },
  ];

  return (
    <div className="space-y-2">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between rounded-xl bg-white/[0.03] border border-white/[0.07] px-3 py-2 text-left"
      >
        <div className="flex items-center gap-2">
          <span className="text-sm">📚</span>
          <span className="text-[11px] font-bold text-white/60 uppercase tracking-wider">
            Guide — quoi combiner ?
          </span>
        </div>
        <span
          className={`text-white/30 text-sm transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        >
          ▾
        </span>
      </button>

      {open && (
        <div className="grid grid-cols-1 gap-2">
          {guides.map((g) => (
            <div key={g.title} className={`rounded-xl border p-2.5 ${g.color}`}>
              <p className="text-[11px] font-black text-white/80 mb-1.5">
                {g.title}
              </p>
              <div className="flex flex-wrap gap-1 mb-1.5">
                {g.tags.map((t) => (
                  <span
                    key={t.label}
                    className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${t.cls}`}
                  >
                    {t.label}
                  </span>
                ))}
              </div>
              <p className="text-[10px] text-white/40 leading-relaxed">
                {g.desc}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── BetFilterTabs ────────────────────────────────────────────────────────────
type BetFilter =
  | "all"
  | "home"
  | "away"
  | "draw"
  | "score"
  | "over35"
  | "over25";

function matchesBetFilter(m: MatchPrediction, f: BetFilter): boolean {
  if (f === "all") return true;
  if (f === "home")
    return pct(m.home_win_prob) >= 60 && m.predicted_winner === "home";
  if (f === "away")
    return pct(m.away_win_prob) >= 60 && m.predicted_winner === "away";
  if (f === "draw")
    return (
      pct(m.draw_prob) >= 22 &&
      ((m as any).complementarity_type === "SYMMETRY_BREAK" ||
        (m as any).complementarity_type === "DOUBLE_X_CONVERGENCE" ||
        pct(m.draw_prob) >= 28)
    );
  if (f === "score") return pct((m.top_scores ?? [])[0]?.prob) >= 12;
  if (f === "over35") return pct(m.over_35_prob) >= 35;
  if (f === "over25") return pct(m.over_25_prob) >= 50;
  return true;
}

const FILTER_TABS: { id: BetFilter; label: string }[] = [
  { id: "all", label: "Tous" },
  { id: "home", label: "1 Dom." },
  { id: "away", label: "2 Ext." },
  { id: "draw", label: "X Nul" },
  { id: "score", label: "Score exact" },
  { id: "over35", label: "Over 3.5" },
  { id: "over25", label: "Over 2.5" },
];

// ─── Export ───────────────────────────────────────────────────────────────────
// TOUS les matchs sont affichés — filtrés par onglet, jamais supprimés
export function PredictionCard({ result }: { result: PredictionResult }) {
  const [filter, setFilter] = useState<BetFilter>("all");
  const [guideOpen, setGuideOpen] = useState(false);

  if (!result?.predictions?.length) {
    return (
      <Card>
        <p className="text-xs text-white/40 text-center py-8">
          Aucune prédiction disponible.
        </p>
      </Card>
    );
  }

  const filtered = result.predictions.filter((m) =>
    matchesBetFilter(m, filter),
  );
  const phase = result.algorithm_phase ?? "STABLE";

  return (
    <div className="flex flex-col gap-3 animate-fade-up">
      {/* ── Header ── */}
      <div className="flex items-end justify-between px-1">
        <div>
          <p className="text-[10px] text-white/25 uppercase tracking-widest mb-0.5">
            Prédictions
          </p>
          <h2 className="font-display text-2xl text-white tracking-tight">
            Journée <span className="text-emerald-400">{result.day}</span>
          </h2>
        </div>
        <span className="text-xs text-white/25 bg-white/[0.04] border border-white/[0.07] rounded-full px-3 py-1">
          {result.predictions.length} matchs
        </span>
      </div>

      {/* ── Résumé journée ── */}
      <DaySummary result={result} />

      {/* ── Onglets de filtrage ── */}
      <div className="flex gap-1.5 flex-wrap">
        {FILTER_TABS.map((tab) => {
          const count =
            tab.id === "all"
              ? result.predictions.length
              : result.predictions.filter((m) => matchesBetFilter(m, tab.id))
                  .length;
          const isActive = filter === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all ${
                isActive
                  ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400"
                  : "bg-white/[0.04] border-white/[0.08] text-white/40"
              }`}
            >
              {tab.label}
              <span
                className={`text-[9px] font-black tabular-nums rounded-full px-1 ${
                  isActive
                    ? "bg-emerald-500/20 text-emerald-400"
                    : "text-white/25"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Indicateur filtre actif */}
      {filter !== "all" && (
        <div className="flex items-center justify-between rounded-xl bg-emerald-500/5 border border-emerald-500/15 px-3 py-1.5">
          <span className="text-[10px] text-emerald-400/70">
            {filtered.length} match{filtered.length > 1 ? "s" : ""}{" "}
            correspondent au filtre «
            {FILTER_TABS.find((t) => t.id === filter)?.label}»
          </span>
          <button
            onClick={() => setFilter("all")}
            className="text-[10px] text-white/30 hover:text-white/60"
          >
            ✕ Tout afficher
          </button>
        </div>
      )}

      {/* ── Guide paris ── */}
      <BetGuide open={guideOpen} onToggle={() => setGuideOpen((o) => !o)} />

      {/* ── Liste des matchs ── */}
      {filtered.length === 0 ? (
        <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] px-4 py-8 text-center">
          <p className="text-[12px] text-white/30">
            Aucun match ne correspond à ce critère.
          </p>
          <button
            onClick={() => setFilter("all")}
            className="mt-2 text-[11px] text-emerald-400/70 underline"
          >
            Voir tous les matchs
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {filtered.map((m, i) => (
            <MatchItem
              key={`${m.home}-${m.away}-${i}`}
              m={m}
              index={i}
              phase={phase}
            />
          ))}
        </div>
      )}
    </div>
  );
}
