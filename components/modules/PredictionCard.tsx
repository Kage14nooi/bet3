// "use client";

// import { useState } from "react";
// import { Card } from "@/components/ui/Card";
// import type { MatchOver6WithAI, ContextBreakdown } from "@/lib/preprompte";

// interface Over6Result {
//   day: number;
//   phase: string;
//   league_avg_goals: number;
//   total_matches: number;
//   playable_count: number;
//   predictions: MatchOver6WithAI[];
// }

// function pct(v: number | undefined | null): number {
//   if (v == null || isNaN(v) || !isFinite(v)) return 0;
//   const n = v <= 1.5 ? Math.round(v * 100) : Math.round(v);
//   return Math.max(0, Math.min(100, n));
// }
// function fmt(v: number | undefined | null): string {
//   return `${pct(v)}%`;
// }
// function safe(v: number | undefined | null, d = 1): string {
//   if (v == null || isNaN(v) || !isFinite(v)) return "0." + "0".repeat(d);
//   return v.toFixed(d);
// }

// const VERDICT_CFG = {
//   BANKER: {
//     label: "BANKER",
//     sublabel: "Signal très fort",
//     bg: "bg-orange-500/20",
//     border: "border-orange-500/40",
//     text: "text-orange-300",
//     bar: "bg-orange-400",
//     glow: "shadow-[0_0_24px_rgba(251,146,60,0.25)]",
//     icon: "💎",
//   },
//   PLAY: {
//     label: "PLAY",
//     sublabel: "Jouable",
//     bg: "bg-amber-500/15",
//     border: "border-amber-500/30",
//     text: "text-amber-300",
//     bar: "bg-amber-400",
//     glow: "shadow-[0_0_16px_rgba(251,191,36,0.15)]",
//     icon: "✅",
//   },
//   RISKY: {
//     label: "RISQUÉ",
//     sublabel: "Mise réduite",
//     bg: "bg-red-500/10",
//     border: "border-red-500/20",
//     text: "text-red-400",
//     bar: "bg-red-400",
//     glow: "",
//     icon: "⚠️",
//   },
//   SKIP: {
//     label: "SKIP",
//     sublabel: "Prob insuffisante",
//     bg: "bg-slate-500/8",
//     border: "border-slate-500/15",
//     text: "text-slate-500",
//     bar: "bg-slate-600",
//     glow: "",
//     icon: "⛔",
//   },
// } as const;
// type VK = keyof typeof VERDICT_CFG;
// function vcfg(v: string | undefined) {
//   return VERDICT_CFG[(v ?? "SKIP") as VK] ?? VERDICT_CFG.SKIP;
// }

// const DNA_CFG = {
//   CANNON: {
//     label: "CANNON",
//     icon: "💥",
//     text: "text-orange-400",
//     bg: "bg-orange-500/15",
//     border: "border-orange-500/25",
//   },
//   SIEVE: {
//     label: "SIEVE",
//     icon: "🕳️",
//     text: "text-red-400",
//     bg: "bg-red-500/10",
//     border: "border-red-500/20",
//   },
//   CHAOS: {
//     label: "CHAOS",
//     icon: "🌀",
//     text: "text-violet-400",
//     bg: "bg-violet-500/10",
//     border: "border-violet-500/20",
//   },
//   NEUTRAL: {
//     label: "NEUTRE",
//     icon: "—",
//     text: "text-slate-500",
//     bg: "bg-slate-500/8",
//     border: "border-slate-500/12",
//   },
// } as const;

// const PHASE_CFG: Record<string, { bg: string; text: string; icon: string }> = {
//   EXPLOSION: { bg: "bg-orange-500/15", text: "text-orange-400", icon: "💥" },
//   STABLE: { bg: "bg-emerald-500/12", text: "text-emerald-400", icon: "⚖️" },
//   RESTRICTION: { bg: "bg-red-500/12", text: "text-red-400", icon: "🔒" },
//   CHAOTIC: { bg: "bg-rose-500/12", text: "text-rose-400", icon: "🌀" },
// };

// const SIGNAL_CFG = {
//   FORT: { text: "text-orange-400", dot: "bg-orange-400", label: "FORT" },
//   POSSIBLE: { text: "text-amber-400", dot: "bg-amber-400", label: "POSSIBLE" },
//   FAIBLE: { text: "text-slate-500", dot: "bg-slate-600", label: "FAIBLE" },
// } as const;
// function scfg(s: string | undefined) {
//   return (
//     SIGNAL_CFG[(s ?? "FAIBLE") as keyof typeof SIGNAL_CFG] ?? SIGNAL_CFG.FAIBLE
//   );
// }

// function DnaBadge({ profile, onFire }: { profile?: string; onFire?: boolean }) {
//   if (!profile || profile === "NEUTRAL") return null;
//   const c = DNA_CFG[profile as keyof typeof DNA_CFG] ?? DNA_CFG.NEUTRAL;
//   return (
//     <span
//       className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[8px] font-black border ${c.bg} ${c.text} ${c.border}`}
//     >
//       {c.icon} {c.label}
//       {onFire ? " 🔥" : ""}
//     </span>
//   );
// }

// function Over6Bar({ prob, verdict }: { prob: number; verdict: string }) {
//   const c = vcfg(verdict);
//   const p = pct(prob);
//   return (
//     <div className="space-y-1">
//       <div className="relative h-3 rounded-full bg-white/[0.06] overflow-hidden">
//         <div
//           className={`h-full rounded-full ${c.bar}`}
//           style={{ width: `${Math.min(p * 3.33, 100)}%` }}
//         />
//         <div
//           className="absolute top-0 bottom-0 w-px bg-white/20"
//           style={{ left: "50%" }}
//         />
//         <div
//           className="absolute top-0 bottom-0 w-px bg-white/10"
//           style={{ left: "33%" }}
//         />
//         <div
//           className="absolute top-0 bottom-0 w-px bg-white/10"
//           style={{ left: "25%" }}
//         />
//       </div>
//       <div className="flex justify-between text-[7px] text-white/15">
//         <span>0%</span>
//         <span>15·20·30%</span>
//         <span>30%+</span>
//       </div>
//     </div>
//   );
// }

// function ScoresGrid({
//   scores,
//   aiScore,
//   verdict,
// }: {
//   scores?: { score: string; prob: number }[];
//   aiScore?: string;
//   verdict: string;
// }) {
//   const c = vcfg(verdict);
//   const list = (scores ?? []).slice().sort((a, b) => b.prob - a.prob);
//   if (!list.length) return null;
//   return (
//     <div className="grid grid-cols-7 gap-1">
//       {list.map((s, i) => {
//         const isAi = s.score === aiScore,
//           isTop = i === 0;
//         return (
//           <div
//             key={s.score}
//             className={`flex flex-col items-center rounded-lg py-1.5 border ${isAi ? `${c.bg} ${c.border} ${c.glow}` : isTop ? "bg-white/[0.06] border-white/[0.12]" : "bg-white/[0.02] border-white/[0.05]"}`}
//           >
//             <span
//               className={`font-mono font-black text-[10px] leading-none ${isAi ? c.text : isTop ? "text-white/80" : "text-white/30"}`}
//             >
//               {s.score}
//             </span>
//             <span
//               className={`text-[7px] mt-0.5 ${isAi ? c.text + " opacity-80" : "text-white/20"}`}
//             >
//               {safe(s.prob * 100)}%
//             </span>
//             {isAi && (
//               <span
//                 className={`text-[6px] font-black uppercase mt-0.5 ${c.text}`}
//               >
//                 IA
//               </span>
//             )}
//           </div>
//         );
//       })}
//     </div>
//   );
// }

// function CtxPanel({ bd, score }: { bd?: ContextBreakdown; score?: number }) {
//   const b = bd ?? {
//     h2h: 0,
//     home_dna: 0,
//     away_dna: 0,
//     streak_bonus: 0,
//     league_phase: 0,
//   };
//   const items = [
//     { label: "H2H direct", val: b.h2h, max: 3.0, color: "bg-sky-400" },
//     { label: "ADN dom.", val: b.home_dna, max: 2.5, color: "bg-emerald-400" },
//     { label: "ADN ext.", val: b.away_dna, max: 2.5, color: "bg-blue-400" },
//     {
//       label: "Streak 🔥",
//       val: b.streak_bonus,
//       max: 1.5,
//       color: "bg-orange-400",
//     },
//     { label: "Phase", val: b.league_phase, max: 0.5, color: "bg-violet-400" },
//   ];
//   return (
//     <div className="space-y-1.5">
//       <div className="flex items-center justify-between">
//         <p className="text-[8px] uppercase tracking-widest text-white/20">
//           Signaux contextuels
//         </p>
//         <span className="text-[9px] font-black text-white/40">
//           {safe(score ?? 0)}
//           <span className="text-white/15">/10</span>
//         </span>
//       </div>
//       {items.map((it) => {
//         const p = Math.round(((it.val ?? 0) / it.max) * 100);
//         return (
//           <div key={it.label} className="flex items-center gap-2">
//             <span className="text-[8px] text-white/25 w-20 shrink-0">
//               {it.label}
//             </span>
//             <div className="flex-1 h-1 rounded-full bg-white/[0.05] overflow-hidden">
//               <div
//                 className={`h-full rounded-full ${p > 0 ? it.color : "bg-white/5"}`}
//                 style={{ width: `${Math.min(p, 100)}%` }}
//               />
//             </div>
//             <span
//               className={`text-[8px] font-black w-6 text-right ${p > 0 ? "text-white/50" : "text-white/15"}`}
//             >
//               {safe(it.val ?? 0)}
//             </span>
//           </div>
//         );
//       })}
//     </div>
//   );
// }

// function DnaPanel({ m }: { m: MatchOver6WithAI }) {
//   const h = m.home_dna,
//     a = m.away_dna;
//   if (!h || !a) return null;
//   if (
//     h.profile === "NEUTRAL" &&
//     a.profile === "NEUTRAL" &&
//     !h.is_on_fire &&
//     !a.is_on_fire
//   )
//     return null;
//   const sig = scfg(m.dna_signal);
//   const DnaBox = ({
//     dna,
//     name,
//     right,
//   }: {
//     dna: typeof h;
//     name: string;
//     right?: boolean;
//   }) => (
//     <div className="space-y-1">
//       <div
//         className={`flex items-center gap-1 flex-wrap ${right ? "justify-end" : ""}`}
//       >
//         {!right && (
//           <span className="text-[8px] font-bold text-white/50 truncate">
//             {name}
//           </span>
//         )}
//         <DnaBadge profile={dna.profile} onFire={dna.is_on_fire} />
//         {right && (
//           <span className="text-[8px] font-bold text-white/50 truncate">
//             {name}
//           </span>
//         )}
//       </div>
//       <div className="rounded-lg bg-black/20 p-1.5 space-y-0.5">
//         <div className="flex justify-between">
//           <span className="text-[7px] text-white/20">Matchs à 6</span>
//           <span className="text-[7px] font-black text-white/50">
//             {dna.total6_count ?? 0} ({pct(dna.total6_rate)}%)
//           </span>
//         </div>
//         <div className="flex justify-between">
//           <span className="text-[7px] text-white/20">W/D/L</span>
//           <span className="text-[7px] font-black text-white/40">
//             {dna.win_count ?? 0}/{dna.draw_count ?? 0}/{dna.loss_count ?? 0}
//           </span>
//         </div>
//         {(dna.streak_last5 ?? 0) > 0 && (
//           <div className="flex justify-between">
//             <span className="text-[7px] text-white/20">5 derniers</span>
//             <span
//               className={`text-[7px] font-black ${dna.is_on_fire ? "text-orange-400" : "text-amber-400"}`}
//             >
//               {dna.streak_last5}/5{dna.is_on_fire ? " 🔥" : ""}
//             </span>
//           </div>
//         )}
//         {(dna.top_scores_win?.length ?? 0) > 0 && (
//           <div
//             className={`flex gap-0.5 flex-wrap pt-0.5 ${right ? "justify-end" : ""}`}
//           >
//             {dna.top_scores_win.slice(0, 3).map((s) => (
//               <span
//                 key={s}
//                 className="font-mono text-[7px] font-black text-white/30 bg-white/[0.03] rounded px-1"
//               >
//                 {s}
//               </span>
//             ))}
//           </div>
//         )}
//       </div>
//     </div>
//   );
//   return (
//     <div className="rounded-xl bg-black/20 border border-white/[0.06] p-2.5 space-y-2">
//       <div className="flex items-center justify-between">
//         <p className="text-[8px] uppercase tracking-widest text-white/20">
//           🧬 ADN Total = 6
//         </p>
//         <span
//           className={`inline-flex items-center gap-1 text-[8px] font-black ${sig.text}`}
//         >
//           <span className={`w-1.5 h-1.5 rounded-full ${sig.dot}`} /> Signal{" "}
//           {sig.label}
//         </span>
//       </div>
//       <div className="grid grid-cols-2 gap-2">
//         <DnaBox dna={h} name={m.home} />
//         <DnaBox dna={a} name={m.away} right />
//       </div>
//       <div className="flex items-center justify-between rounded-lg bg-white/[0.03] px-2 py-1">
//         <span className="text-[8px] text-white/20">Combinaison</span>
//         <span className="text-[8px] font-black text-white/50 font-mono">
//           {m.combined_profile ?? "—"}
//         </span>
//       </div>
//     </div>
//   );
// }

// function MatchCard({ m, index }: { m: MatchOver6WithAI; index: number }) {
//   const [expanded, setExpanded] = useState(false);
//   const verdict = (m.final_verdict ?? m.verdict ?? "SKIP") as VK;
//   const cfg = vcfg(verdict);
//   const isSkip = verdict === "SKIP";
//   const onFire = !!(m.home_dna?.is_on_fire || m.away_dna?.is_on_fire);
//   const pF = pct(m.over6_prob_final);
//   const pP = pct(m.over6_prob_poisson);
//   const border = isSkip
//     ? "border-white/[0.05] bg-black/10"
//     : onFire
//       ? `border-orange-500/30 ${cfg.bg} ${cfg.glow}`
//       : `${cfg.border} ${cfg.bg} ${cfg.glow}`;

//   return (
//     <div
//       className={`rounded-2xl border overflow-hidden transition-all duration-200 ${border}`}
//       style={{ animationDelay: `${index * 50}ms` }}
//     >
//       <button
//         onClick={() => setExpanded((e) => !e)}
//         className="w-full text-left p-3 space-y-2.5"
//       >
//         {onFire && (
//           <div className="flex items-center gap-2 rounded-xl bg-orange-500/10 border border-orange-500/25 px-2.5 py-1.5">
//             <span className="text-sm">🔥</span>
//             <p className="text-[10px] font-black text-orange-400">
//               Équipe en série — fort signal Total = 6
//             </p>
//           </div>
//         )}
//         <div className="flex items-center gap-2">
//           <div className="flex-1 min-w-0">
//             <div className="flex items-center gap-1 flex-wrap mb-0.5">
//               {m.home_dna?.profile !== "NEUTRAL" && (
//                 <DnaBadge
//                   profile={m.home_dna?.profile}
//                   onFire={m.home_dna?.is_on_fire}
//                 />
//               )}
//             </div>
//             <span className="font-bold text-sm text-white/90 truncate block">
//               {m.home ?? "—"}
//             </span>
//           </div>
//           <div className="shrink-0 flex flex-col items-center gap-1 px-2">
//             <span
//               className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border ${cfg.bg} ${cfg.border} ${cfg.text}`}
//             >
//               {cfg.icon} {cfg.label}
//             </span>
//             <span
//               className={`font-mono font-black text-2xl leading-none ${isSkip ? "text-white/20" : cfg.text}`}
//             >
//               {pF}%
//             </span>
//             <span className="text-[7px] text-white/20 font-mono">
//               Poisson {pP}%
//             </span>
//           </div>
//           <div className="flex-1 min-w-0 text-right">
//             <div className="flex items-center gap-1 flex-wrap justify-end mb-0.5">
//               {m.away_dna?.profile !== "NEUTRAL" && (
//                 <DnaBadge
//                   profile={m.away_dna?.profile}
//                   onFire={m.away_dna?.is_on_fire}
//                 />
//               )}
//             </div>
//             <span className="font-bold text-sm text-white/90 truncate block">
//               {m.away ?? "—"}
//             </span>
//           </div>
//         </div>

//         {!isSkip && (
//           <Over6Bar prob={m.over6_prob_final ?? 0} verdict={verdict} />
//         )}
//         {!isSkip && (m.top6_scores?.length ?? 0) > 0 && (
//           <div className="space-y-1">
//             <p className="text-[8px] uppercase tracking-widest text-white/20">
//               7 scores possibles — Total = 6
//             </p>
//             <ScoresGrid
//               scores={m.top6_scores}
//               aiScore={m.ai_score}
//               verdict={verdict}
//             />
//           </div>
//         )}
//         {!isSkip && (
//           <div
//             className={`flex items-center justify-between rounded-xl border px-3 py-2 ${cfg.bg} ${cfg.border}`}
//           >
//             <div>
//               <p className="text-[8px] text-white/25 uppercase tracking-widest leading-none mb-0.5">
//                 Score dominant
//               </p>
//               <div className="flex items-center gap-2">
//                 <span
//                   className={`font-mono font-black text-xl leading-none ${cfg.text}`}
//                 >
//                   {m.dominant_score ?? "—"}
//                 </span>
//                 {m.ai_score && m.ai_score !== m.dominant_score && (
//                   <span className="text-[9px] text-white/30">
//                     IA préfère{" "}
//                     <span className="font-black text-white/60">
//                       {m.ai_score}
//                     </span>
//                   </span>
//                 )}
//               </div>
//             </div>
//             <div className="text-right">
//               <p className="text-[8px] text-white/25 uppercase tracking-widest leading-none mb-0.5">
//                 Confirmation IA
//               </p>
//               <span
//                 className={`text-[10px] font-black ${m.ai_confirm === "CONFIRME" ? "text-emerald-400" : m.ai_confirm === "CORRIGE" ? "text-amber-400" : "text-white/30"}`}
//               >
//                 {m.ai_confirm === "CONFIRME"
//                   ? "✅ CONFIRME"
//                   : m.ai_confirm === "CORRIGE"
//                     ? "⚡ CORRIGE"
//                     : "~ NEUTRE"}
//               </span>
//             </div>
//           </div>
//         )}
//         {!isSkip && m.ai_conseil && (
//           <div className="flex gap-1.5 rounded-xl bg-black/20 border border-white/[0.05] px-2.5 py-1.5">
//             <span className="text-sm shrink-0">💡</span>
//             <p className="text-[9px] text-white/45 italic leading-relaxed">
//               {m.ai_conseil}
//             </p>
//           </div>
//         )}
//         <div className="flex items-center justify-between">
//           {isSkip ? (
//             <span className="text-[9px] text-slate-500">
//               ⛔ Prob trop faible
//             </span>
//           ) : (
//             <span className={`text-[9px] font-black ${cfg.text}`}>
//               {cfg.sublabel}
//             </span>
//           )}
//           <span
//             className={`text-white/20 text-sm transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
//           >
//             ▾
//           </span>
//         </div>
//       </button>

//       {expanded && (
//         <div className="border-t border-white/[0.05] p-3 space-y-3 bg-black/15">
//           <CtxPanel bd={m.context_breakdown} score={m.context_score} />
//           <DnaPanel m={m} />
//           {m.advice && (
//             <div className="flex gap-2 rounded-xl bg-white/[0.03] border border-white/[0.06] px-3 py-2">
//               <span className="text-sky-400 shrink-0 text-sm">🧠</span>
//               <p className="text-[10px] text-white/40 leading-relaxed">
//                 {m.advice}
//               </p>
//             </div>
//           )}
//           <div className="grid grid-cols-2 gap-1.5">
//             {[
//               {
//                 label: "Over5.5 final",
//                 val: fmt(m.over6_prob_final),
//                 color: cfg.text,
//               },
//               {
//                 label: "Poisson pur",
//                 val: fmt(m.over6_prob_poisson),
//                 color: "text-white/40",
//               },
//               {
//                 label: "Score dominant",
//                 val: m.dominant_score ?? "—",
//                 color: cfg.text,
//               },
//               {
//                 label: "Score IA",
//                 val: m.ai_score ?? "—",
//                 color: "text-white/40",
//               },
//             ].map((it) => (
//               <div
//                 key={it.label}
//                 className="flex items-center justify-between rounded-xl bg-white/[0.02] border border-white/[0.05] px-2.5 py-1.5"
//               >
//                 <span className="text-[9px] text-white/30">{it.label}</span>
//                 <span
//                   className={`text-[10px] font-black font-mono ${it.color}`}
//                 >
//                   {it.val}
//                 </span>
//               </div>
//             ))}
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// function JourneeSummary({ result }: { result: Over6Result }) {
//   const phase = result.phase ?? "STABLE";
//   const pcfg = PHASE_CFG[phase] ?? PHASE_CFG.STABLE;
//   const preds = result.predictions ?? [];
//   const banker = preds.filter(
//     (p) => (p.final_verdict ?? p.verdict) === "BANKER",
//   ).length;
//   const play = preds.filter(
//     (p) => (p.final_verdict ?? p.verdict) === "PLAY",
//   ).length;
//   const risky = preds.filter(
//     (p) => (p.final_verdict ?? p.verdict) === "RISKY",
//   ).length;
//   const fire = preds.filter(
//     (p) => p.home_dna?.is_on_fire || p.away_dna?.is_on_fire,
//   ).length;
//   return (
//     <div className="space-y-2">
//       <div className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2">
//         <div className="space-y-0.5">
//           <p className="text-[8px] text-white/20 uppercase tracking-widest">
//             Journée {result.day ?? "—"}
//           </p>
//           <p className="text-[10px] text-white/40">
//             Moy. buts :{" "}
//             <span className="font-black text-white/60">
//               {safe(result.league_avg_goals ?? 0, 2)}
//             </span>
//           </p>
//         </div>
//         <span
//           className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black ${pcfg.bg} ${pcfg.text}`}
//         >
//           {pcfg.icon} {phase}
//         </span>
//       </div>
//       <div className="grid grid-cols-4 gap-1.5">
//         {[
//           {
//             label: "💎 Banker",
//             val: banker,
//             color: "text-orange-400",
//             bg: "bg-orange-500/10",
//             border: "border-orange-500/20",
//           },
//           {
//             label: "✅ Play",
//             val: play,
//             color: "text-amber-400",
//             bg: "bg-amber-500/8",
//             border: "border-amber-500/15",
//           },
//           {
//             label: "⚠️ Risqué",
//             val: risky,
//             color: "text-red-400",
//             bg: "bg-red-500/8",
//             border: "border-red-500/15",
//           },
//           {
//             label: "🔥 On Fire",
//             val: fire,
//             color: "text-orange-300",
//             bg: "bg-orange-500/8",
//             border: "border-orange-500/15",
//           },
//         ].map((it) => (
//           <div
//             key={it.label}
//             className={`rounded-xl border ${it.bg} ${it.border} p-2 text-center`}
//           >
//             <p
//               className={`font-mono font-black text-xl leading-tight ${it.color}`}
//             >
//               {it.val}
//             </p>
//             <p className="text-[7px] text-white/25 mt-0.5 leading-tight">
//               {it.label}
//             </p>
//           </div>
//         ))}
//       </div>
//       <div className="rounded-xl bg-white/[0.02] border border-white/[0.05] px-3 py-2">
//         <p className="text-[8px] text-white/20">
//           <span className="font-black text-white/40">VFL</span> — Max 6 buts.
//           Over 5.5 ≡ Total = 6.{" "}
//           <span className="font-mono text-white/35">
//             3-3·4-2·2-4·5-1·1-5·6-0·0-6
//           </span>
//         </p>
//       </div>
//     </div>
//   );
// }

// type Filter = "all" | "banker" | "play" | "fire";
// function mf(m: MatchOver6WithAI, f: Filter): boolean {
//   const v = (m.final_verdict ?? m.verdict ?? "SKIP") as string;
//   if (f === "all") return true;
//   if (f === "banker") return v === "BANKER";
//   if (f === "play") return v === "PLAY" || v === "BANKER";
//   if (f === "fire") return !!(m.home_dna?.is_on_fire || m.away_dna?.is_on_fire);
//   return true;
// }
// const TABS: { id: Filter; label: string; color: string; active: string }[] = [
//   {
//     id: "all",
//     label: "Tous",
//     color: "border-white/[0.08] text-white/40",
//     active: "bg-white/[0.08] border-white/20 text-white/70",
//   },
//   {
//     id: "banker",
//     label: "💎 Banker",
//     color: "border-orange-500/20 text-orange-400/50",
//     active: "bg-orange-500/20 border-orange-500/40 text-orange-400",
//   },
//   {
//     id: "play",
//     label: "✅ Jouables",
//     color: "border-amber-500/15 text-amber-400/50",
//     active: "bg-amber-500/15 border-amber-500/30 text-amber-400",
//   },
//   {
//     id: "fire",
//     label: "🔥 On Fire",
//     color: "border-orange-500/15 text-orange-300/50",
//     active: "bg-orange-500/12 border-orange-500/25 text-orange-300",
//   },
// ];

// export function PredictionCard({ result }: { result: Over6Result }) {
//   const [filter, setFilter] = useState<Filter>("all");
//   if (!result?.predictions?.length) {
//     return (
//       <Card>
//         <p className="text-xs text-white/40 text-center py-8">
//           Aucune prédiction Over 5.5 disponible.
//         </p>
//       </Card>
//     );
//   }
//   const sorted = [...result.predictions].sort((a, b) => {
//     const o: Record<string, number> = { BANKER: 0, PLAY: 1, RISKY: 2, SKIP: 3 };
//     const va = o[a.final_verdict ?? a.verdict ?? "SKIP"] ?? 3;
//     const vb = o[b.final_verdict ?? b.verdict ?? "SKIP"] ?? 3;
//     if (va !== vb) return va - vb;
//     return (
//       (a.home_dna?.is_on_fire || a.away_dna?.is_on_fire ? 0 : 1) -
//       (b.home_dna?.is_on_fire || b.away_dna?.is_on_fire ? 0 : 1)
//     );
//   });
//   const filtered = sorted.filter((m) => mf(m, filter));
//   return (
//     <div className="flex flex-col gap-3">
//       <div className="flex items-end justify-between px-1">
//         <div>
//           <p className="text-[9px] text-white/20 uppercase tracking-widest mb-0.5">
//             Over 5.5 — Total = 6
//           </p>
//           <h2 className="font-display text-2xl text-white tracking-tight">
//             Journée <span className="text-orange-400">{result.day ?? "—"}</span>
//           </h2>
//         </div>
//         <div className="text-right">
//           <p className="text-[9px] text-white/20 mb-0.5">Jouables</p>
//           <span className="text-xl font-black text-orange-400">
//             {result.playable_count ?? 0}
//           </span>
//           <span className="text-white/20 text-sm">
//             /{result.total_matches ?? 0}
//           </span>
//         </div>
//       </div>
//       <JourneeSummary result={result} />
//       <div className="flex gap-1.5 flex-wrap">
//         {TABS.map((tab) => {
//           const count =
//             tab.id === "all"
//               ? sorted.length
//               : sorted.filter((m) => mf(m, tab.id)).length;
//           const isActive = filter === tab.id;
//           return (
//             <button
//               key={tab.id}
//               onClick={() => setFilter(tab.id)}
//               className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold border transition-all ${isActive ? tab.active : tab.color} bg-white/[0.02]`}
//             >
//               {tab.label}{" "}
//               <span
//                 className={`text-[8px] font-black tabular-nums rounded-full px-1 ${isActive ? "" : "text-white/20"}`}
//               >
//                 {count}
//               </span>
//             </button>
//           );
//         })}
//       </div>
//       {filter !== "all" && filtered.length > 0 && (
//         <div className="flex items-center justify-between rounded-xl bg-orange-500/5 border border-orange-500/15 px-3 py-1.5">
//           <span className="text-[9px] text-orange-400/60">
//             {filtered.length} match{filtered.length > 1 ? "s" : ""} —{" "}
//             {TABS.find((t) => t.id === filter)?.label}
//           </span>
//           <button
//             onClick={() => setFilter("all")}
//             className="text-[9px] text-white/25 hover:text-white/50"
//           >
//             ✕ Tout
//           </button>
//         </div>
//       )}
//       {filtered.length === 0 ? (
//         <div className="rounded-xl bg-white/[0.02] border border-white/[0.05] px-4 py-8 text-center">
//           <p className="text-[11px] text-white/25">
//             Aucun match dans ce filtre.
//           </p>
//           <button
//             onClick={() => setFilter("all")}
//             className="mt-2 text-[10px] text-orange-400/50 underline"
//           >
//             Voir tous
//           </button>
//         </div>
//       ) : (
//         <div className="flex flex-col gap-2">
//           {filtered.map((m, i) => (
//             <MatchCard
//               key={`${m.home ?? i}-${m.away ?? i}-${i}`}
//               m={m}
//               index={i}
//             />
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }

"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import type {
  MatchOver6WithAI,
  ContextBreakdown,
  ThreeStepSignal,
} from "@/lib/preprompte";

interface Over6Result {
  day: number;
  phase: string;
  league_avg_goals: number;
  total_matches: number;
  playable_count: number;
  predictions: MatchOver6WithAI[];
}

function pct(v: number | undefined | null): number {
  if (v == null || isNaN(v) || !isFinite(v)) return 0;
  const n = v <= 1.5 ? Math.round(v * 100) : Math.round(v);
  return Math.max(0, Math.min(100, n));
}
function fmt(v: number | undefined | null): string {
  return `${pct(v)}%`;
}
function safe(v: number | undefined | null, d = 1): string {
  if (v == null || isNaN(v) || !isFinite(v)) return "0." + "0".repeat(d);
  return v.toFixed(d);
}

const VERDICT_CFG = {
  BANKER: {
    label: "BANKER",
    sublabel: "Signal très fort",
    bg: "bg-orange-500/20",
    border: "border-orange-500/40",
    text: "text-orange-300",
    bar: "bg-orange-400",
    glow: "shadow-[0_0_24px_rgba(251,146,60,0.25)]",
    icon: "💎",
  },
  PLAY: {
    label: "PLAY",
    sublabel: "Jouable",
    bg: "bg-amber-500/15",
    border: "border-amber-500/30",
    text: "text-amber-300",
    bar: "bg-amber-400",
    glow: "shadow-[0_0_16px_rgba(251,191,36,0.15)]",
    icon: "✅",
  },
  RISKY: {
    label: "RISQUÉ",
    sublabel: "Mise réduite",
    bg: "bg-red-500/10",
    border: "border-red-500/20",
    text: "text-red-400",
    bar: "bg-red-400",
    glow: "",
    icon: "⚠️",
  },
  SKIP: {
    label: "SKIP",
    sublabel: "Prob insuffisante",
    bg: "bg-slate-500/8",
    border: "border-slate-500/15",
    text: "text-slate-500",
    bar: "bg-slate-600",
    glow: "",
    icon: "⛔",
  },
} as const;
type VK = keyof typeof VERDICT_CFG;
function vcfg(v: string | undefined) {
  return VERDICT_CFG[(v ?? "SKIP") as VK] ?? VERDICT_CFG.SKIP;
}

const DNA_CFG = {
  CANNON: {
    label: "CANNON",
    icon: "💥",
    text: "text-orange-400",
    bg: "bg-orange-500/15",
    border: "border-orange-500/25",
  },
  SIEVE: {
    label: "SIEVE",
    icon: "🕳️",
    text: "text-red-400",
    bg: "bg-red-500/10",
    border: "border-red-500/20",
  },
  CHAOS: {
    label: "CHAOS",
    icon: "🌀",
    text: "text-violet-400",
    bg: "bg-violet-500/10",
    border: "border-violet-500/20",
  },
  NEUTRAL: {
    label: "NEUTRE",
    icon: "—",
    text: "text-slate-500",
    bg: "bg-slate-500/8",
    border: "border-slate-500/12",
  },
} as const;

const PHASE_CFG: Record<string, { bg: string; text: string; icon: string }> = {
  EXPLOSION: { bg: "bg-orange-500/15", text: "text-orange-400", icon: "💥" },
  STABLE: { bg: "bg-emerald-500/12", text: "text-emerald-400", icon: "⚖️" },
  RESTRICTION: { bg: "bg-red-500/12", text: "text-red-400", icon: "🔒" },
  CHAOTIC: { bg: "bg-rose-500/12", text: "text-rose-400", icon: "🌀" },
};

const SIGNAL_CFG = {
  FORT: { text: "text-orange-400", dot: "bg-orange-400", label: "FORT" },
  POSSIBLE: { text: "text-amber-400", dot: "bg-amber-400", label: "POSSIBLE" },
  FAIBLE: { text: "text-slate-500", dot: "bg-slate-600", label: "FAIBLE" },
} as const;
function scfg(s: string | undefined) {
  return (
    SIGNAL_CFG[(s ?? "FAIBLE") as keyof typeof SIGNAL_CFG] ?? SIGNAL_CFG.FAIBLE
  );
}

// ============================================================
// PANNEAU 3 ÉTAPES — affiché en premier sur chaque carte
// ============================================================

const STEP_SIGNAL_CFG = {
  FORT: {
    bg: "bg-emerald-500/15",
    border: "border-emerald-500/30",
    text: "text-emerald-400",
    dot: "bg-emerald-400",
    icon: "✅",
  },
  MOYEN: {
    bg: "bg-amber-500/12",
    border: "border-amber-500/25",
    text: "text-amber-400",
    dot: "bg-amber-400",
    icon: "⚡",
  },
  FAIBLE: {
    bg: "bg-slate-500/8",
    border: "border-slate-500/15",
    text: "text-slate-500",
    dot: "bg-slate-600",
    icon: "—",
  },
  AUCUN: {
    bg: "bg-slate-500/5",
    border: "border-slate-500/10",
    text: "text-slate-600",
    dot: "bg-slate-700",
    icon: "—",
  },
} as const;

const DECISION_CFG = {
  JOUER: {
    bg: "bg-emerald-500/20",
    border: "border-emerald-500/40",
    text: "text-emerald-300",
    icon: "✅",
  },
  JOUER_REDUIT: {
    bg: "bg-amber-500/15",
    border: "border-amber-500/30",
    text: "text-amber-300",
    icon: "⚡",
  },
  PASSER: {
    bg: "bg-slate-500/10",
    border: "border-slate-500/20",
    text: "text-slate-400",
    icon: "⛔",
  },
} as const;

function ThreeStepPanel({
  ts,
  home,
  away,
}: {
  ts: ThreeStepSignal;
  home: string;
  away: string;
}) {
  const decCfg = DECISION_CFG[ts.decision] ?? DECISION_CFG.PASSER;

  const steps = [
    {
      num: "1",
      label: "Historique direct (H2H)",
      sublabel: ts.h2h.label,
      signal: ts.h2h.signal as keyof typeof STEP_SIGNAL_CFG,
      detail:
        ts.h2h.count > 0
          ? `${ts.h2h.over5_count}/${ts.h2h.count} matchs → 5+ buts${ts.h2h.last_results.length ? " · " + ts.h2h.last_results.join(" · ") : ""}`
          : "Pas encore de duel entre ces équipes",
    },
    {
      num: "2",
      label: "Équipes watchlist",
      sublabel: ts.watchlist.label,
      signal: ts.watchlist.signal as keyof typeof STEP_SIGNAL_CFG,
      detail: ts.watchlist.both_watch
        ? `${home} + ${away} — deux équipes chroniquement impliquées`
        : ts.watchlist.home_is_watch
          ? `${home} — équipe watchlist (Burnley/West Ham/Liverpool/Spurs/Brighton/Brentford)`
          : ts.watchlist.away_is_watch
            ? `${away} — équipe watchlist`
            : "Aucune équipe watchlist dans ce match",
    },
    {
      num: "3",
      label: "Forme récente (5 derniers)",
      sublabel: ts.form.label,
      signal: ts.form.signal as keyof typeof STEP_SIGNAL_CFG,
      detail:
        ts.form.home_last2_defensive || ts.form.away_last2_defensive
          ? `⚠️ Phase défensive détectée — frein au signal`
          : ts.form.home_avg5 > 0 && ts.form.away_avg5 > 0
            ? `Dom moy ${ts.form.home_avg5.toFixed(1)} buts/match · Ext moy ${ts.form.away_avg5.toFixed(1)} buts/match (seuil 3.2)`
            : "Historique insuffisant (< 5 matchs)",
    },
  ];

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-black/20 overflow-hidden">
      {/* Header décision */}
      <div
        className={`flex items-center justify-between px-3 py-2.5 border-b border-white/[0.06] ${decCfg.bg}`}
      >
        <div className="flex items-center gap-2">
          <span className="text-sm">{decCfg.icon}</span>
          <div>
            <p className="text-[8px] uppercase tracking-widest text-white/30 leading-none mb-0.5">
              Système 3 étapes
            </p>
            <p className={`text-[11px] font-black leading-none ${decCfg.text}`}>
              {ts.decision_label}
            </p>
          </div>
        </div>
        {/* Jauge conditions */}
        <div className="flex items-center gap-1">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className={`w-5 h-5 rounded-full border flex items-center justify-center text-[8px] font-black transition-all ${
                n <= ts.conditions_met
                  ? `${decCfg.bg} ${decCfg.border} ${decCfg.text}`
                  : "bg-white/[0.04] border-white/[0.08] text-white/20"
              }`}
            >
              {n}
            </div>
          ))}
          <span className={`text-[10px] font-black ml-1 ${decCfg.text}`}>
            {ts.conditions_met}/3
          </span>
        </div>
      </div>

      {/* 3 étapes */}
      <div className="divide-y divide-white/[0.04]">
        {steps.map((step, i) => {
          const sc = STEP_SIGNAL_CFG[step.signal] ?? STEP_SIGNAL_CFG.FAIBLE;
          const isGreen = step.signal === "FORT";
          const isOrange = step.signal === "MOYEN";
          return (
            <div
              key={i}
              className={`flex items-start gap-2.5 px-3 py-2 ${isGreen ? "bg-emerald-500/5" : isOrange ? "bg-amber-500/4" : ""}`}
            >
              {/* Numéro */}
              <div
                className={`shrink-0 w-5 h-5 rounded-full border flex items-center justify-center text-[9px] font-black mt-0.5 ${sc.bg} ${sc.border} ${sc.text}`}
              >
                {step.num}
              </div>
              {/* Contenu */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1 mb-0.5">
                  <p className="text-[10px] font-bold text-white/60 leading-none truncate">
                    {step.label}
                  </p>
                  <span
                    className={`shrink-0 inline-flex items-center gap-0.5 text-[8px] font-black px-1.5 py-0.5 rounded-full border ${sc.bg} ${sc.border} ${sc.text}`}
                  >
                    <span className={`w-1 h-1 rounded-full ${sc.dot}`} />{" "}
                    {step.signal}
                  </span>
                </div>
                <p className="text-[9px] text-white/35 leading-tight">
                  {step.detail}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================
// COMPOSANTS EXISTANTS
// ============================================================

function DnaBadge({ profile, onFire }: { profile?: string; onFire?: boolean }) {
  if (!profile || profile === "NEUTRAL") return null;
  const c = DNA_CFG[profile as keyof typeof DNA_CFG] ?? DNA_CFG.NEUTRAL;
  return (
    <span
      className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[8px] font-black border ${c.bg} ${c.text} ${c.border}`}
    >
      {c.icon} {c.label}
      {onFire ? " 🔥" : ""}
    </span>
  );
}

function Over6Bar({ prob, verdict }: { prob: number; verdict: string }) {
  const c = vcfg(verdict);
  const p = pct(prob);
  return (
    <div className="space-y-1">
      <div className="relative h-3 rounded-full bg-white/[0.06] overflow-hidden">
        <div
          className={`h-full rounded-full ${c.bar}`}
          style={{ width: `${Math.min(p * 3.33, 100)}%` }}
        />
        <div
          className="absolute top-0 bottom-0 w-px bg-white/20"
          style={{ left: "50%" }}
        />
        <div
          className="absolute top-0 bottom-0 w-px bg-white/10"
          style={{ left: "33%" }}
        />
        <div
          className="absolute top-0 bottom-0 w-px bg-white/10"
          style={{ left: "25%" }}
        />
      </div>
      <div className="flex justify-between text-[7px] text-white/15">
        <span>0%</span>
        <span>15·20·30%</span>
        <span>30%+</span>
      </div>
    </div>
  );
}

function ScoresGrid({
  scores,
  aiScore,
  verdict,
}: {
  scores?: { score: string; prob: number }[];
  aiScore?: string;
  verdict: string;
}) {
  const c = vcfg(verdict);
  const list = (scores ?? []).slice().sort((a, b) => b.prob - a.prob);
  if (!list.length) return null;
  return (
    <div className="grid grid-cols-7 gap-1">
      {list.map((s, i) => {
        const isAi = s.score === aiScore,
          isTop = i === 0;
        return (
          <div
            key={s.score}
            className={`flex flex-col items-center rounded-lg py-1.5 border ${isAi ? `${c.bg} ${c.border} ${c.glow}` : isTop ? "bg-white/[0.06] border-white/[0.12]" : "bg-white/[0.02] border-white/[0.05]"}`}
          >
            <span
              className={`font-mono font-black text-[10px] leading-none ${isAi ? c.text : isTop ? "text-white/80" : "text-white/30"}`}
            >
              {s.score}
            </span>
            <span
              className={`text-[7px] mt-0.5 ${isAi ? c.text + " opacity-80" : "text-white/20"}`}
            >
              {safe(s.prob * 100)}%
            </span>
            {isAi && (
              <span
                className={`text-[6px] font-black uppercase mt-0.5 ${c.text}`}
              >
                IA
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

function CtxPanel({ bd, score }: { bd?: ContextBreakdown; score?: number }) {
  const b = bd ?? {
    h2h: 0,
    home_dna: 0,
    away_dna: 0,
    streak_bonus: 0,
    league_phase: 0,
  };
  const items = [
    { label: "H2H direct", val: b.h2h, max: 3.0, color: "bg-sky-400" },
    { label: "ADN dom.", val: b.home_dna, max: 2.5, color: "bg-emerald-400" },
    { label: "ADN ext.", val: b.away_dna, max: 2.5, color: "bg-blue-400" },
    {
      label: "Streak 🔥",
      val: b.streak_bonus,
      max: 1.5,
      color: "bg-orange-400",
    },
    { label: "Phase", val: b.league_phase, max: 0.5, color: "bg-violet-400" },
  ];
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <p className="text-[8px] uppercase tracking-widest text-white/20">
          Signaux contextuels
        </p>
        <span className="text-[9px] font-black text-white/40">
          {safe(score ?? 0)}
          <span className="text-white/15">/10</span>
        </span>
      </div>
      {items.map((it) => {
        const p = Math.round(((it.val ?? 0) / it.max) * 100);
        return (
          <div key={it.label} className="flex items-center gap-2">
            <span className="text-[8px] text-white/25 w-20 shrink-0">
              {it.label}
            </span>
            <div className="flex-1 h-1 rounded-full bg-white/[0.05] overflow-hidden">
              <div
                className={`h-full rounded-full ${p > 0 ? it.color : "bg-white/5"}`}
                style={{ width: `${Math.min(p, 100)}%` }}
              />
            </div>
            <span
              className={`text-[8px] font-black w-6 text-right ${p > 0 ? "text-white/50" : "text-white/15"}`}
            >
              {safe(it.val ?? 0)}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function DnaPanel({ m }: { m: MatchOver6WithAI }) {
  const h = m.home_dna,
    a = m.away_dna;
  if (!h || !a) return null;
  if (
    h.profile === "NEUTRAL" &&
    a.profile === "NEUTRAL" &&
    !h.is_on_fire &&
    !a.is_on_fire
  )
    return null;
  const sig = scfg(m.dna_signal);
  const DnaBox = ({
    dna,
    name,
    right,
  }: {
    dna: typeof h;
    name: string;
    right?: boolean;
  }) => (
    <div className="space-y-1">
      <div
        className={`flex items-center gap-1 flex-wrap ${right ? "justify-end" : ""}`}
      >
        {!right && (
          <span className="text-[8px] font-bold text-white/50 truncate">
            {name}
          </span>
        )}
        <DnaBadge profile={dna.profile} onFire={dna.is_on_fire} />
        {right && (
          <span className="text-[8px] font-bold text-white/50 truncate">
            {name}
          </span>
        )}
      </div>
      <div className="rounded-lg bg-black/20 p-1.5 space-y-0.5">
        <div className="flex justify-between">
          <span className="text-[7px] text-white/20">Matchs à 6</span>
          <span className="text-[7px] font-black text-white/50">
            {dna.total6_count ?? 0} ({pct(dna.total6_rate)}%)
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-[7px] text-white/20">W/D/L</span>
          <span className="text-[7px] font-black text-white/40">
            {dna.win_count ?? 0}/{dna.draw_count ?? 0}/{dna.loss_count ?? 0}
          </span>
        </div>
        {(dna.streak_last5 ?? 0) > 0 && (
          <div className="flex justify-between">
            <span className="text-[7px] text-white/20">5 derniers</span>
            <span
              className={`text-[7px] font-black ${dna.is_on_fire ? "text-orange-400" : "text-amber-400"}`}
            >
              {dna.streak_last5}/5{dna.is_on_fire ? " 🔥" : ""}
            </span>
          </div>
        )}
        {(dna.top_scores_win?.length ?? 0) > 0 && (
          <div
            className={`flex gap-0.5 flex-wrap pt-0.5 ${right ? "justify-end" : ""}`}
          >
            {dna.top_scores_win.slice(0, 3).map((s) => (
              <span
                key={s}
                className="font-mono text-[7px] font-black text-white/30 bg-white/[0.03] rounded px-1"
              >
                {s}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
  return (
    <div className="rounded-xl bg-black/20 border border-white/[0.06] p-2.5 space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-[8px] uppercase tracking-widest text-white/20">
          🧬 ADN Total = 6
        </p>
        <span
          className={`inline-flex items-center gap-1 text-[8px] font-black ${sig.text}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${sig.dot}`} /> Signal{" "}
          {sig.label}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <DnaBox dna={h} name={m.home} />
        <DnaBox dna={a} name={m.away} right />
      </div>
      <div className="flex items-center justify-between rounded-lg bg-white/[0.03] px-2 py-1">
        <span className="text-[8px] text-white/20">Combinaison</span>
        <span className="text-[8px] font-black text-white/50 font-mono">
          {m.combined_profile ?? "—"}
        </span>
      </div>
    </div>
  );
}

// ============================================================
// CARTE MATCH — 3 étapes affichées EN PREMIER
// ============================================================

function MatchCard({ m, index }: { m: MatchOver6WithAI; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const verdict = (m.final_verdict ?? m.verdict ?? "SKIP") as VK;
  const cfg = vcfg(verdict);
  const isSkip = verdict === "SKIP";
  const onFire = !!(m.home_dna?.is_on_fire || m.away_dna?.is_on_fire);
  const pF = pct(m.over6_prob_final);
  const pP = pct(m.over6_prob_poisson);
  const ts = m.three_step;
  const decCfg = ts
    ? (DECISION_CFG[ts.decision] ?? DECISION_CFG.PASSER)
    : DECISION_CFG.PASSER;

  const border = isSkip
    ? "border-white/[0.05] bg-black/10"
    : onFire
      ? `border-orange-500/30 ${cfg.bg} ${cfg.glow}`
      : `${cfg.border} ${cfg.bg} ${cfg.glow}`;

  return (
    <div
      className={`rounded-2xl border overflow-hidden transition-all duration-200 ${border}`}
      style={{ animationDelay: `${index * 50}ms` }}
    >
      {/* ── PANNEAU 3 ÉTAPES — toujours visible en haut ── */}
      {ts && (
        <div className="px-3 pt-3">
          <ThreeStepPanel ts={ts} home={m.home ?? ""} away={m.away ?? ""} />
        </div>
      )}

      <button
        onClick={() => setExpanded((e) => !e)}
        className="w-full text-left p-3 space-y-2.5"
      >
        {onFire && (
          <div className="flex items-center gap-2 rounded-xl bg-orange-500/10 border border-orange-500/25 px-2.5 py-1.5">
            <span className="text-sm">🔥</span>
            <p className="text-[10px] font-black text-orange-400">
              Équipe en série — fort signal Total = 6
            </p>
          </div>
        )}

        {/* Header équipes */}
        <div className="flex items-center gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1 flex-wrap mb-0.5">
              {m.home_dna?.profile !== "NEUTRAL" && (
                <DnaBadge
                  profile={m.home_dna?.profile}
                  onFire={m.home_dna?.is_on_fire}
                />
              )}
            </div>
            <span className="font-bold text-sm text-white/90 truncate block">
              {m.home ?? "—"}
            </span>
          </div>
          <div className="shrink-0 flex flex-col items-center gap-1 px-2">
            <span
              className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border ${cfg.bg} ${cfg.border} ${cfg.text}`}
            >
              {cfg.icon} {cfg.label}
            </span>
            <span
              className={`font-mono font-black text-2xl leading-none ${isSkip ? "text-white/20" : cfg.text}`}
            >
              {pF}%
            </span>
            <span className="text-[7px] text-white/20 font-mono">
              Poisson {pP}%
            </span>
          </div>
          <div className="flex-1 min-w-0 text-right">
            <div className="flex items-center gap-1 flex-wrap justify-end mb-0.5">
              {m.away_dna?.profile !== "NEUTRAL" && (
                <DnaBadge
                  profile={m.away_dna?.profile}
                  onFire={m.away_dna?.is_on_fire}
                />
              )}
            </div>
            <span className="font-bold text-sm text-white/90 truncate block">
              {m.away ?? "—"}
            </span>
          </div>
        </div>

        {!isSkip && (
          <Over6Bar prob={m.over6_prob_final ?? 0} verdict={verdict} />
        )}
        {!isSkip && (m.top6_scores?.length ?? 0) > 0 && (
          <div className="space-y-1">
            <p className="text-[8px] uppercase tracking-widest text-white/20">
              7 scores possibles — Total = 6
            </p>
            <ScoresGrid
              scores={m.top6_scores}
              aiScore={m.ai_score}
              verdict={verdict}
            />
          </div>
        )}
        {!isSkip && (
          <div
            className={`flex items-center justify-between rounded-xl border px-3 py-2 ${cfg.bg} ${cfg.border}`}
          >
            <div>
              <p className="text-[8px] text-white/25 uppercase tracking-widest leading-none mb-0.5">
                Score dominant
              </p>
              <div className="flex items-center gap-2">
                <span
                  className={`font-mono font-black text-xl leading-none ${cfg.text}`}
                >
                  {m.dominant_score ?? "—"}
                </span>
                {m.ai_score && m.ai_score !== m.dominant_score && (
                  <span className="text-[9px] text-white/30">
                    IA préfère{" "}
                    <span className="font-black text-white/60">
                      {m.ai_score}
                    </span>
                  </span>
                )}
              </div>
            </div>
            <div className="text-right">
              <p className="text-[8px] text-white/25 uppercase tracking-widest leading-none mb-0.5">
                Confirmation IA
              </p>
              <span
                className={`text-[10px] font-black ${m.ai_confirm === "CONFIRME" ? "text-emerald-400" : m.ai_confirm === "CORRIGE" ? "text-amber-400" : "text-white/30"}`}
              >
                {m.ai_confirm === "CONFIRME"
                  ? "✅ CONFIRME"
                  : m.ai_confirm === "CORRIGE"
                    ? "⚡ CORRIGE"
                    : "~ NEUTRE"}
              </span>
            </div>
          </div>
        )}
        {!isSkip && m.ai_conseil && (
          <div className="flex gap-1.5 rounded-xl bg-black/20 border border-white/[0.05] px-2.5 py-1.5">
            <span className="text-sm shrink-0">💡</span>
            <p className="text-[9px] text-white/45 italic leading-relaxed">
              {m.ai_conseil}
            </p>
          </div>
        )}
        <div className="flex items-center justify-between">
          {isSkip ? (
            <span className="text-[9px] text-slate-500">
              ⛔ Prob trop faible
            </span>
          ) : (
            <span className={`text-[9px] font-black ${cfg.text}`}>
              {cfg.sublabel}
            </span>
          )}
          <span
            className={`text-white/20 text-sm transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
          >
            ▾
          </span>
        </div>
      </button>

      {/* Détails dépliés */}
      {expanded && (
        <div className="border-t border-white/[0.05] p-3 space-y-3 bg-black/15">
          <CtxPanel bd={m.context_breakdown} score={m.context_score} />
          <DnaPanel m={m} />
          {m.advice && (
            <div className="flex gap-2 rounded-xl bg-white/[0.03] border border-white/[0.06] px-3 py-2">
              <span className="text-sky-400 shrink-0 text-sm">🧠</span>
              <p className="text-[10px] text-white/40 leading-relaxed">
                {m.advice}
              </p>
            </div>
          )}
          <div className="grid grid-cols-2 gap-1.5">
            {[
              {
                label: "Over5.5 final",
                val: fmt(m.over6_prob_final),
                color: cfg.text,
              },
              {
                label: "Poisson pur",
                val: fmt(m.over6_prob_poisson),
                color: "text-white/40",
              },
              {
                label: "Score dominant",
                val: m.dominant_score ?? "—",
                color: cfg.text,
              },
              {
                label: "Score IA",
                val: m.ai_score ?? "—",
                color: "text-white/40",
              },
            ].map((it) => (
              <div
                key={it.label}
                className="flex items-center justify-between rounded-xl bg-white/[0.02] border border-white/[0.05] px-2.5 py-1.5"
              >
                <span className="text-[9px] text-white/30">{it.label}</span>
                <span
                  className={`text-[10px] font-black font-mono ${it.color}`}
                >
                  {it.val}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// RÉSUMÉ JOURNÉE
// ============================================================

function JourneeSummary({ result }: { result: Over6Result }) {
  const phase = result.phase ?? "STABLE";
  const pcfg = PHASE_CFG[phase] ?? PHASE_CFG.STABLE;
  const preds = result.predictions ?? [];
  const banker = preds.filter(
    (p) => (p.final_verdict ?? p.verdict) === "BANKER",
  ).length;
  const play = preds.filter(
    (p) => (p.final_verdict ?? p.verdict) === "PLAY",
  ).length;
  const risky = preds.filter(
    (p) => (p.final_verdict ?? p.verdict) === "RISKY",
  ).length;
  const fire = preds.filter(
    (p) => p.home_dna?.is_on_fire || p.away_dna?.is_on_fire,
  ).length;
  // Comptage 3 étapes
  const jouer = preds.filter((p) => p.three_step?.decision === "JOUER").length;
  const jouer_reduit = preds.filter(
    (p) => p.three_step?.decision === "JOUER_REDUIT",
  ).length;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2">
        <div className="space-y-0.5">
          <p className="text-[8px] text-white/20 uppercase tracking-widest">
            Journée {result.day ?? "—"}
          </p>
          <p className="text-[10px] text-white/40">
            Moy. buts :{" "}
            <span className="font-black text-white/60">
              {safe(result.league_avg_goals ?? 0, 2)}
            </span>
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black ${pcfg.bg} ${pcfg.text}`}
        >
          {pcfg.icon} {phase}
        </span>
      </div>

      {/* Résumé 3 étapes */}
      <div className="rounded-xl bg-white/[0.02] border border-white/[0.06] px-3 py-2">
        <p className="text-[8px] uppercase tracking-widest text-white/20 mb-1.5">
          Système 3 étapes
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          <div className="flex items-center justify-between rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-2 py-1.5">
            <span className="text-[9px] text-emerald-400/70">
              ✅ Jouer (3/3)
            </span>
            <span className="text-[14px] font-black text-emerald-400">
              {jouer}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-amber-500/8 border border-amber-500/15 px-2 py-1.5">
            <span className="text-[9px] text-amber-400/70">
              ⚡ Réduit (2/3)
            </span>
            <span className="text-[14px] font-black text-amber-400">
              {jouer_reduit}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {[
          {
            label: "💎 Banker",
            val: banker,
            color: "text-orange-400",
            bg: "bg-orange-500/10",
            border: "border-orange-500/20",
          },
          {
            label: "✅ Play",
            val: play,
            color: "text-amber-400",
            bg: "bg-amber-500/8",
            border: "border-amber-500/15",
          },
          {
            label: "⚠️ Risqué",
            val: risky,
            color: "text-red-400",
            bg: "bg-red-500/8",
            border: "border-red-500/15",
          },
          {
            label: "🔥 On Fire",
            val: fire,
            color: "text-orange-300",
            bg: "bg-orange-500/8",
            border: "border-orange-500/15",
          },
        ].map((it) => (
          <div
            key={it.label}
            className={`rounded-xl border ${it.bg} ${it.border} p-2 text-center`}
          >
            <p
              className={`font-mono font-black text-xl leading-tight ${it.color}`}
            >
              {it.val}
            </p>
            <p className="text-[7px] text-white/25 mt-0.5 leading-tight">
              {it.label}
            </p>
          </div>
        ))}
      </div>
      <div className="rounded-xl bg-white/[0.02] border border-white/[0.05] px-3 py-2">
        <p className="text-[8px] text-white/20">
          <span className="font-black text-white/40">VFL</span> — Max 6 buts.
          Over 5.5 ≡ Total = 6.{" "}
          <span className="font-mono text-white/35">
            3-3·4-2·2-4·5-1·1-5·6-0·0-6
          </span>
        </p>
      </div>
    </div>
  );
}

// ============================================================
// FILTRES
// ============================================================

type Filter = "all" | "banker" | "play" | "fire" | "jouer";
function mf(m: MatchOver6WithAI, f: Filter): boolean {
  const v = (m.final_verdict ?? m.verdict ?? "SKIP") as string;
  if (f === "all") return true;
  if (f === "banker") return v === "BANKER";
  if (f === "play") return v === "PLAY" || v === "BANKER";
  if (f === "fire") return !!(m.home_dna?.is_on_fire || m.away_dna?.is_on_fire);
  if (f === "jouer")
    return (
      m.three_step?.decision === "JOUER" ||
      m.three_step?.decision === "JOUER_REDUIT"
    );
  return true;
}

const TABS: { id: Filter; label: string; color: string; active: string }[] = [
  {
    id: "all",
    label: "Tous",
    color: "border-white/[0.08] text-white/40",
    active: "bg-white/[0.08] border-white/20 text-white/70",
  },
  {
    id: "jouer",
    label: "🎯 3 étapes",
    color: "border-emerald-500/15 text-emerald-400/50",
    active: "bg-emerald-500/15 border-emerald-500/30 text-emerald-400",
  },
  {
    id: "banker",
    label: "💎 Banker",
    color: "border-orange-500/20 text-orange-400/50",
    active: "bg-orange-500/20 border-orange-500/40 text-orange-400",
  },
  {
    id: "play",
    label: "✅ Jouables",
    color: "border-amber-500/15 text-amber-400/50",
    active: "bg-amber-500/15 border-amber-500/30 text-amber-400",
  },
  {
    id: "fire",
    label: "🔥 On Fire",
    color: "border-orange-500/15 text-orange-300/50",
    active: "bg-orange-500/12 border-orange-500/25 text-orange-300",
  },
];

// ============================================================
// COMPOSANT PRINCIPAL
// ============================================================

export function PredictionCard({ result }: { result: Over6Result }) {
  const [filter, setFilter] = useState<Filter>("all");
  if (!result?.predictions?.length) {
    return (
      <Card>
        <p className="text-xs text-white/40 text-center py-8">
          Aucune prédiction Over 5.5 disponible.
        </p>
      </Card>
    );
  }

  const sorted = [...result.predictions].sort((a, b) => {
    // Prioriser les matchs "JOUER" (3/3 conditions)
    const stepA = a.three_step?.conditions_met ?? 0;
    const stepB = b.three_step?.conditions_met ?? 0;
    if (stepB !== stepA) return stepB - stepA;
    const o: Record<string, number> = { BANKER: 0, PLAY: 1, RISKY: 2, SKIP: 3 };
    const va = o[a.final_verdict ?? a.verdict ?? "SKIP"] ?? 3;
    const vb = o[b.final_verdict ?? b.verdict ?? "SKIP"] ?? 3;
    if (va !== vb) return va - vb;
    return (
      (a.home_dna?.is_on_fire || a.away_dna?.is_on_fire ? 0 : 1) -
      (b.home_dna?.is_on_fire || b.away_dna?.is_on_fire ? 0 : 1)
    );
  });

  const filtered = sorted.filter((m) => mf(m, filter));

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-end justify-between px-1">
        <div>
          <p className="text-[9px] text-white/20 uppercase tracking-widest mb-0.5">
            Over 5.5 — Total = 6
          </p>
          <h2 className="font-display text-2xl text-white tracking-tight">
            Journée <span className="text-orange-400">{result.day ?? "—"}</span>
          </h2>
        </div>
        <div className="text-right">
          <p className="text-[9px] text-white/20 mb-0.5">Jouables</p>
          <span className="text-xl font-black text-orange-400">
            {result.playable_count ?? 0}
          </span>
          <span className="text-white/20 text-sm">
            /{result.total_matches ?? 0}
          </span>
        </div>
      </div>

      <JourneeSummary result={result} />

      <div className="flex gap-1.5 flex-wrap">
        {TABS.map((tab) => {
          const count =
            tab.id === "all"
              ? sorted.length
              : sorted.filter((m) => mf(m, tab.id)).length;
          const isActive = filter === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold border transition-all ${isActive ? tab.active : tab.color} bg-white/[0.02]`}
            >
              {tab.label}{" "}
              <span
                className={`text-[8px] font-black tabular-nums rounded-full px-1 ${isActive ? "" : "text-white/20"}`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {filter !== "all" && filtered.length > 0 && (
        <div className="flex items-center justify-between rounded-xl bg-orange-500/5 border border-orange-500/15 px-3 py-1.5">
          <span className="text-[9px] text-orange-400/60">
            {filtered.length} match{filtered.length > 1 ? "s" : ""} —{" "}
            {TABS.find((t) => t.id === filter)?.label}
          </span>
          <button
            onClick={() => setFilter("all")}
            className="text-[9px] text-white/25 hover:text-white/50"
          >
            ✕ Tout
          </button>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-xl bg-white/[0.02] border border-white/[0.05] px-4 py-8 text-center">
          <p className="text-[11px] text-white/25">
            Aucun match dans ce filtre.
          </p>
          <button
            onClick={() => setFilter("all")}
            className="mt-2 text-[10px] text-orange-400/50 underline"
          >
            Voir tous
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((m, i) => (
            <MatchCard
              key={`${m.home ?? i}-${m.away ?? i}-${i}`}
              m={m}
              index={i}
            />
          ))}
        </div>
      )}
    </div>
  );
}
