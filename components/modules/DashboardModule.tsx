// // // // // "use client";

// // // // // import { useVflStore } from "@/store/useVflStore";
// // // // // import { useAnalyze } from "@/hooks/useAnalyze";
// // // // // import { usePredict } from "@/hooks/usePredict";
// // // // // import { Button } from "@/components/ui/Button";
// // // // // import { Card, CardTitle } from "@/components/ui/Card";
// // // // // import { StatusBadge } from "@/components/ui/StatusBadge";
// // // // // import { AnalysisCard } from "@/components/modules/AnalysisCard";
// // // // // import { PredictionCard } from "@/components/modules/PredictionCard";

// // // // // export function DashboardModule() {
// // // // //   const matches    = useVflStore((s) => s.matches);
// // // // //   const fixtures   = useVflStore((s) => s.fixtures);
// // // // //   const analysis   = useVflStore((s) => s.analysis);
// // // // //   const predictions= useVflStore((s) => s.predictions);
// // // // //   const clearAll   = useVflStore((s) => s.clearAll);

// // // // //   const { runAnalysis,  loading: aLoading, error: aError } = useAnalyze();
// // // // //   const { runPrediction,loading: pLoading, error: pError } = usePredict();

// // // // //   return (
// // // // //     <div className="flex flex-col gap-4 animate-fade-up">
// // // // //       {/* Résumé */}
// // // // //       <div className="grid grid-cols-2 gap-3">
// // // // //         <Card className="text-center py-5">
// // // // //           <p className="text-xs text-white/40 mb-1">Matchs</p>
// // // // //           <p className="font-display text-4xl text-accent-green">{matches.length}</p>
// // // // //         </Card>
// // // // //         <Card className="text-center py-5">
// // // // //           <p className="text-xs text-white/40 mb-1">Journée J</p>
// // // // //           <p className="font-display text-4xl text-accent-blue">{fixtures?.day ?? "—"}</p>
// // // // //         </Card>
// // // // //       </div>

// // // // //       {/* Bloc Analyse */}
// // // // //       <Card>
// // // // //         <CardTitle>📊 Analyse Statistique</CardTitle>
// // // // //         {matches.length < 10 && (
// // // // //           <StatusBadge status="info" message="Uploadez au moins 10 matchs pour une analyse fiable" className="mb-3" />
// // // // //         )}
// // // // //         <Button size="lg" onClick={runAnalysis} loading={aLoading} disabled={matches.length === 0}>
// // // // //           Lancer l&apos;analyse IA
// // // // //         </Button>
// // // // //         {aError && <StatusBadge status="error" message={aError} className="mt-3" />}
// // // // //       </Card>

// // // // //       {analysis && <AnalysisCard analysis={analysis} />}

// // // // //       {/* Bloc Prédiction */}
// // // // //       <Card>
// // // // //         <CardTitle>🔮 Prédiction Journée {fixtures?.day ?? "?"}</CardTitle>
// // // // //         {!fixtures && (
// // // // //           <StatusBadge status="info" message="Uploadez les fixtures de la prochaine journée d'abord" className="mb-3" />
// // // // //         )}
// // // // //         <Button
// // // // //           size="lg"
// // // // //           variant={fixtures ? "primary" : "ghost"}
// // // // //           onClick={runPrediction}
// // // // //           loading={pLoading}
// // // // //           disabled={!fixtures || matches.length === 0}
// // // // //         >
// // // // //           Générer les prédictions
// // // // //         </Button>
// // // // //         {pError && <StatusBadge status="error" message={pError} className="mt-3" />}
// // // // //       </Card>

// // // // //       {predictions && <PredictionCard result={predictions} />}

// // // // //       {/* Reset */}
// // // // //       <Button variant="danger" size="md" onClick={clearAll} className="mt-2">
// // // // //         🗑 Réinitialiser toutes les données
// // // // //       </Button>
// // // // //     </div>
// // // // //   );
// // // // // }

// // // // "use client";

// // // // import { useVflStore } from "@/store/useVflStore";
// // // // import { useAnalyze } from "@/hooks/useAnalyze";
// // // // import { usePredict } from "@/hooks/usePredict";
// // // // import { Button } from "@/components/ui/Button";
// // // // import { Card, CardTitle } from "@/components/ui/Card";
// // // // import { StatusBadge } from "@/components/ui/StatusBadge";
// // // // import { AnalysisCard } from "@/components/modules/AnalysisCard";
// // // // import { PredictionCard } from "@/components/modules/PredictionCard";

// // // // export function DashboardModule() {
// // // //   const matches = useVflStore((s) => s.matches);
// // // //   const fixtures = useVflStore((s) => s.fixtures);
// // // //   const analysis = useVflStore((s) => s.analysis);
// // // //   const predictions = useVflStore((s) => s.predictions);
// // // //   const clearAll = useVflStore((s) => s.clearAll);

// // // //   const { runAnalysis, loading: aLoading, error: aError } = useAnalyze();
// // // //   const { runPrediction, loading: pLoading, error: pError } = usePredict();

// // // //   const canAnalyze = matches.length >= 10;
// // // //   const canPredict = fixtures?.fixtures?.length > 0 && matches.length >= 10;

// // // //   return (
// // // //     <div className="flex flex-col gap-4 animate-fade-up">
// // // //       {/* Résumé */}
// // // //       <div className="grid grid-cols-2 gap-3">
// // // //         <Card className="text-center py-5">
// // // //           <p className="text-xs text-white/40 mb-1">Matchs</p>
// // // //           <p className="font-display text-4xl text-accent-green">
// // // //             {matches.length}
// // // //           </p>
// // // //         </Card>
// // // //         <Card className="text-center py-5">
// // // //           <p className="text-xs text-white/40 mb-1">Journée J</p>
// // // //           <p className="font-display text-4xl text-accent-blue">
// // // //             {fixtures?.day ?? "—"}
// // // //           </p>
// // // //         </Card>
// // // //       </div>

// // // //       {/* Bloc Analyse */}
// // // //       <Card>
// // // //         <CardTitle>📊 Analyse Statistique</CardTitle>
// // // //         {!canAnalyze && (
// // // //           <StatusBadge
// // // //             status="info"
// // // //             message="Uploadez au moins 10 matchs pour une analyse fiable"
// // // //             className="mb-3"
// // // //           />
// // // //         )}
// // // //         <Button
// // // //           size="lg"
// // // //           onClick={() => {
// // // //             console.log("Lancement analyse avec", matches.length, "matchs");
// // // //             runAnalysis();
// // // //           }}
// // // //           loading={aLoading}
// // // //           disabled={!canAnalyze}
// // // //         >
// // // //           Lancer l&apos;analyse IA
// // // //         </Button>
// // // //         {aError && (
// // // //           <StatusBadge status="error" message={aError} className="mt-3" />
// // // //         )}
// // // //       </Card>

// // // //       {analysis && <AnalysisCard analysis={analysis} />}

// // // //       {/* Bloc Prédiction */}
// // // //       <Card>
// // // //         <CardTitle>🔮 Prédiction Journée {fixtures?.day ?? "?"}</CardTitle>
// // // //         {!canPredict && (
// // // //           <StatusBadge
// // // //             status="info"
// // // //             message="Uploadez les fixtures de la prochaine journée et assurez-vous d'avoir au moins 10 matchs historiques"
// // // //             className="mb-3"
// // // //           />
// // // //         )}
// // // //         <Button
// // // //           size="lg"
// // // //           variant={canPredict ? "primary" : "ghost"}
// // // //           onClick={() => {
// // // //             console.log("Lancement prédiction pour journée", fixtures?.day);
// // // //             runPrediction();
// // // //           }}
// // // //           loading={pLoading}
// // // //           disabled={!canPredict}
// // // //         >
// // // //           Générer les prédictions
// // // //         </Button>
// // // //         {pError && (
// // // //           <StatusBadge status="error" message={pError} className="mt-3" />
// // // //         )}
// // // //       </Card>

// // // //       {predictions && <PredictionCard result={predictions} />}

// // // //       {/* Reset */}
// // // //       <Button
// // // //         variant="danger"
// // // //         size="md"
// // // //         onClick={() => {
// // // //           console.log("Réinitialisation des données dashboard");
// // // //           clearAll();
// // // //         }}
// // // //         className="mt-2"
// // // //       >
// // // //         🗑 Réinitialiser toutes les données
// // // //       </Button>
// // // //     </div>
// // // //   );
// // // // }

// // // "use client";

// // // import { useVflStore } from "@/store/useVflStore";
// // // import { useAnalyze } from "@/hooks/useAnalyze";
// // // import { usePredict } from "@/hooks/usePredict";
// // // import { Button } from "@/components/ui/Button";
// // // import { Card, CardTitle } from "@/components/ui/Card";
// // // import { StatusBadge } from "@/components/ui/StatusBadge";
// // // import { AnalysisCard } from "@/components/modules/AnalysisCard";
// // // import { PredictionCard } from "@/components/modules/PredictionCard";
// // // import { AIModeSelector } from "@/components/ui/AIModeSelector";
// // // import { AI_MODES } from "@/types/aiMode";

// // // export function DashboardModule() {
// // //   const matches = useVflStore((s) => s.matches);
// // //   const fixtures = useVflStore((s) => s.fixtures);
// // //   const analysis = useVflStore((s) => s.analysis);
// // //   const predictions = useVflStore((s) => s.predictions);
// // //   const clearAll = useVflStore((s) => s.clearAll);

// // //   // ← nouveau state aiMode dans le store (voir useVflStore patch ci-dessous)
// // //   const aiMode = useVflStore((s) => s.aiMode);
// // //   const setAiMode = useVflStore((s) => s.setAiMode);

// // //   const { runAnalysis, loading: aLoading, error: aError } = useAnalyze();
// // //   const { runPrediction, loading: pLoading, error: pError } = usePredict();

// // //   const canAnalyze = matches.length >= 10;
// // //   const canPredict = fixtures?.fixtures?.length > 0 && matches.length >= 10;

// // //   // Label du mode actuel pour le bouton
// // //   const activeModeLabel =
// // //     AI_MODES.find((m) => m.id === aiMode)?.label ?? "Full IA";

// // //   return (
// // //     <div className="flex flex-col gap-4 animate-fade-up">
// // //       {/* Résumé */}
// // //       <div className="grid grid-cols-2 gap-3">
// // //         <Card className="text-center py-5">
// // //           <p className="text-xs text-white/40 mb-1">Matchs</p>
// // //           <p className="font-display text-4xl text-accent-green">
// // //             {matches.length}
// // //           </p>
// // //         </Card>
// // //         <Card className="text-center py-5">
// // //           <p className="text-xs text-white/40 mb-1">Journée J</p>
// // //           <p className="font-display text-4xl text-accent-blue">
// // //             {fixtures?.day ?? "—"}
// // //           </p>
// // //         </Card>
// // //       </div>

// // //       {/* Sélecteur de mode IA */}
// // //       <Card>
// // //         <AIModeSelector
// // //           value={aiMode}
// // //           onChange={setAiMode}
// // //           disabled={pLoading || aLoading}
// // //         />
// // //       </Card>

// // //       {/* Bloc Analyse */}
// // //       <Card>
// // //         <CardTitle>📊 Analyse Statistique</CardTitle>
// // //         {!canAnalyze && (
// // //           <StatusBadge
// // //             status="info"
// // //             message="Uploadez au moins 10 matchs pour une analyse fiable"
// // //             className="mb-3"
// // //           />
// // //         )}
// // //         <Button
// // //           size="lg"
// // //           onClick={() => {
// // //             console.log("Lancement analyse avec", matches.length, "matchs");
// // //             runAnalysis();
// // //           }}
// // //           loading={aLoading}
// // //           disabled={!canAnalyze}
// // //         >
// // //           Lancer l&apos;analyse IA
// // //         </Button>
// // //         {aError && (
// // //           <StatusBadge status="error" message={aError} className="mt-3" />
// // //         )}
// // //       </Card>

// // //       {analysis && <AnalysisCard analysis={analysis} />}

// // //       {/* Bloc Prédiction */}
// // //       <Card>
// // //         <CardTitle>🔮 Prédiction Journée {fixtures?.day ?? "?"}</CardTitle>
// // //         {!canPredict && (
// // //           <StatusBadge
// // //             status="info"
// // //             message="Uploadez les fixtures de la prochaine journée et assurez-vous d'avoir au moins 10 matchs historiques"
// // //             className="mb-3"
// // //           />
// // //         )}
// // //         <Button
// // //           size="lg"
// // //           variant={canPredict ? "primary" : "ghost"}
// // //           onClick={() => {
// // //             console.log(
// // //               "Lancement prédiction pour journée",
// // //               fixtures?.day,
// // //               "avec mode",
// // //               aiMode,
// // //             );
// // //             runPrediction();
// // //           }}
// // //           loading={pLoading}
// // //           disabled={!canPredict}
// // //         >
// // //           {pLoading
// // //             ? "Analyse en cours..."
// // //             : `Générer les prédictions — ${activeModeLabel}`}
// // //         </Button>
// // //         {pError && (
// // //           <StatusBadge status="error" message={pError} className="mt-3" />
// // //         )}
// // //       </Card>

// // //       {predictions && <PredictionCard result={predictions} />}

// // //       {/* Reset */}
// // //       <Button
// // //         variant="danger"
// // //         size="md"
// // //         onClick={() => {
// // //           console.log("Réinitialisation des données dashboard");
// // //           clearAll();
// // //         }}
// // //         className="mt-2"
// // //       >
// // //         🗑 Réinitialiser toutes les données
// // //       </Button>
// // //     </div>
// // //   );
// // // }

// // "use client";

// // import { useState, useEffect } from "react";
// // import { useVflStore } from "@/store/useVflStore";
// // import { useAnalyze } from "@/hooks/useAnalyze";
// // import { usePredict } from "@/hooks/usePredict";
// // import { Button } from "@/components/ui/Button";
// // import { Card, CardTitle } from "@/components/ui/Card";
// // import { StatusBadge } from "@/components/ui/StatusBadge";
// // import { AnalysisCard } from "@/components/modules/AnalysisCard";
// // import { PredictionCard } from "@/components/modules/PredictionCard";
// // import { AIModeSelector } from "@/components/ui/AIModeSelector";
// // import { AI_MODES } from "@/types/aiMode";

// // // ─── Panneau Clés API ─────────────────────────────────────────────────────────
// // function ApiSettingsPanel({
// //   onClose,
// //   onSaved,
// // }: {
// //   onClose: () => void;
// //   onSaved: () => void;
// // }) {
// //   const [groq, setGroq] = useState("");
// //   const [gemini, setGemini] = useState("");
// //   const [preview, setPreview] = useState({
// //     groq_set: false,
// //     gemini_set: false,
// //     groq_preview: "",
// //     gemini_preview: "",
// //   });
// //   const [loading, setLoading] = useState(false);
// //   const [saved, setSaved] = useState(false);
// //   const [error, setError] = useState("");

// //   // Charger l'état actuel des clés au montage
// //   useEffect(() => {
// //     fetch("/api/config")
// //       .then((r) => r.json())
// //       .then((d) => setPreview(d))
// //       .catch(() => {});
// //   }, []);

// //   async function handleSave() {
// //     if (!groq.trim() && !gemini.trim()) return;
// //     setLoading(true);
// //     setError("");
// //     try {
// //       const res = await fetch("/api/config", {
// //         method: "POST",
// //         headers: { "Content-Type": "application/json" },
// //         body: JSON.stringify({
// //           groq_key: groq.trim() || undefined,
// //           gemini_key: gemini.trim() || undefined,
// //         }),
// //       });
// //       const data = await res.json();
// //       if (!res.ok) throw new Error(data.error ?? "Erreur serveur");
// //       setSaved(true);
// //       setGroq("");
// //       setGemini("");
// //       onSaved();
// //       setTimeout(() => {
// //         setSaved(false);
// //         onClose();
// //       }, 1200);
// //     } catch (e: any) {
// //       setError(e.message);
// //     } finally {
// //       setLoading(false);
// //     }
// //   }

// //   const inputCls = `
// //     w-full bg-white/[0.04] border border-white/[0.10] rounded-xl px-3 py-2.5
// //     text-sm text-white/80 font-mono placeholder-white/20
// //     focus:outline-none focus:border-emerald-500/50 focus:bg-white/[0.07]
// //     transition-all duration-200
// //   `;

// //   return (
// //     <div
// //       className="fixed inset-0 z-50 flex items-center justify-center p-4"
// //       onClick={onClose}
// //     >
// //       <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
// //       <div
// //         className="relative w-full max-w-md rounded-2xl border border-white/[0.12]
// //           bg-[#0f1117] shadow-[0_0_60px_rgba(0,0,0,0.8)] p-6 space-y-5"
// //         onClick={(e) => e.stopPropagation()}
// //       >
// //         {/* Header */}
// //         <div className="flex items-center justify-between">
// //           <div>
// //             <h2 className="text-base font-bold text-white">Clés API</h2>
// //             <p className="text-[11px] text-white/35 mt-0.5">
// //               Écrites dans <code className="text-white/50">.env.local</code>
// //             </p>
// //           </div>
// //           <button
// //             onClick={onClose}
// //             className="w-8 h-8 flex items-center justify-center rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-white/50 transition-all"
// //           >
// //             ✕
// //           </button>
// //         </div>

// //         {/* État actuel */}
// //         <div className="flex gap-3">
// //           {[
// //             {
// //               label: "Groq",
// //               set: preview.groq_set,
// //               preview: preview.groq_preview,
// //             },
// //             {
// //               label: "Gemini",
// //               set: preview.gemini_set,
// //               preview: preview.gemini_preview,
// //             },
// //           ].map((item) => (
// //             <div
// //               key={item.label}
// //               className={`flex-1 rounded-xl px-3 py-2.5 border text-[11px] space-y-0.5
// //                 ${item.set ? "bg-emerald-500/5 border-emerald-500/20" : "bg-red-500/5 border-red-500/20"}`}
// //             >
// //               <div className="flex items-center gap-1.5">
// //                 <span
// //                   className={`w-1.5 h-1.5 rounded-full ${item.set ? "bg-emerald-400" : "bg-red-400"}`}
// //                 />
// //                 <span
// //                   className={
// //                     item.set
// //                       ? "text-emerald-400 font-semibold"
// //                       : "text-red-400 font-semibold"
// //                   }
// //                 >
// //                   {item.label} {item.set ? "✓" : "✗"}
// //                 </span>
// //               </div>
// //               {item.set && (
// //                 <p className="font-mono text-white/30 text-[10px] pl-3">
// //                   {item.preview}
// //                 </p>
// //               )}
// //             </div>
// //           ))}
// //         </div>

// //         {/* Groq */}
// //         <div className="space-y-1.5">
// //           <label className="flex items-center gap-2 text-[11px] font-semibold text-white/40 uppercase tracking-widest">
// //             <span className="w-2 h-2 rounded-full bg-orange-400" />
// //             Groq — OCR Vision
// //           </label>
// //           <input
// //             type="password"
// //             value={groq}
// //             onChange={(e) => setGroq(e.target.value)}
// //             placeholder={
// //               preview.groq_set
// //                 ? "Laisser vide pour garder l'actuelle"
// //                 : "gsk_..."
// //             }
// //             className={inputCls}
// //             autoComplete="off"
// //             spellCheck={false}
// //           />
// //         </div>

// //         {/* Gemini */}
// //         <div className="space-y-1.5">
// //           <label className="flex items-center gap-2 text-[11px] font-semibold text-white/40 uppercase tracking-widest">
// //             <span className="w-2 h-2 rounded-full bg-sky-400" />
// //             Google Gemini — Prédictions
// //           </label>
// //           <input
// //             type="password"
// //             value={gemini}
// //             onChange={(e) => setGemini(e.target.value)}
// //             placeholder={
// //               preview.gemini_set
// //                 ? "Laisser vide pour garder l'actuelle"
// //                 : "AIza..."
// //             }
// //             className={inputCls}
// //             autoComplete="off"
// //             spellCheck={false}
// //           />
// //         </div>

// //         {error && (
// //           <p className="text-[11px] text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2">
// //             ❌ {error}
// //           </p>
// //         )}

// //         {/* Bouton save */}
// //         <button
// //           onClick={handleSave}
// //           disabled={loading || (!groq.trim() && !gemini.trim())}
// //           className={`w-full py-3 rounded-xl font-semibold text-sm transition-all duration-200
// //             ${
// //               saved
// //                 ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
// //                 : !groq.trim() && !gemini.trim()
// //                   ? "bg-white/[0.03] text-white/20 border border-white/[0.06] cursor-not-allowed"
// //                   : "bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/20 hover:border-emerald-500/40"
// //             }`}
// //         >
// //           {loading
// //             ? "Sauvegarde..."
// //             : saved
// //               ? "✓ Sauvegardé dans .env.local !"
// //               : "Sauvegarder"}
// //         </button>

// //         <p className="text-[10px] text-white/20 text-center leading-relaxed">
// //           ⚠️ Redémarre le serveur Next.js après avoir changé les clés pour
// //           qu'elles soient prises en compte.
// //         </p>
// //       </div>
// //     </div>
// //   );
// // }

// // // ─── Badge clé ────────────────────────────────────────────────────────────────
// // function ApiKeyBadge({ label, isSet }: { label: string; isSet: boolean }) {
// //   return (
// //     <span
// //       className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full border
// //       ${
// //         isSet
// //           ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400/70"
// //           : "bg-red-500/10 border-red-500/20 text-red-400/70"
// //       }`}
// //     >
// //       <span
// //         className={`w-1.5 h-1.5 rounded-full ${isSet ? "bg-emerald-400" : "bg-red-400"}`}
// //       />
// //       {label}
// //     </span>
// //   );
// // }

// // // ─── Dashboard ────────────────────────────────────────────────────────────────
// // export function DashboardModule() {
// //   const matches = useVflStore((s) => s.matches);
// //   const fixtures = useVflStore((s) => s.fixtures);
// //   const analysis = useVflStore((s) => s.analysis);
// //   const predictions = useVflStore((s) => s.predictions);
// //   const clearAll = useVflStore((s) => s.clearAll);
// //   const aiMode = useVflStore((s) => s.aiMode);
// //   const setAiMode = useVflStore((s) => s.setAiMode);

// //   const [showApi, setShowApi] = useState(false);
// //   const [apiStatus, setApiStatus] = useState({
// //     groq_set: false,
// //     gemini_set: false,
// //   });

// //   const { runAnalysis, loading: aLoading, error: aError } = useAnalyze();
// //   const { runPrediction, loading: pLoading, error: pError } = usePredict();

// //   const canAnalyze = matches.length >= 10;
// //   const canPredict = fixtures?.fixtures?.length > 0 && matches.length >= 10;
// //   const activeModeLabel =
// //     AI_MODES.find((m) => m.id === aiMode)?.label ?? "Full IA";

// //   // Charger l'état des clés au montage
// //   function refreshApiStatus() {
// //     fetch("/api/config")
// //       .then((r) => r.json())
// //       .then((d) =>
// //         setApiStatus({ groq_set: d.groq_set, gemini_set: d.gemini_set }),
// //       )
// //       .catch(() => {});
// //   }
// //   useEffect(() => {
// //     refreshApiStatus();
// //   }, []);

// //   const missingKeys = !apiStatus.groq_set || !apiStatus.gemini_set;

// //   return (
// //     <div className="flex flex-col gap-4 animate-fade-up">
// //       {/* ── Header avec badge + bouton API ── */}
// //       <div className="flex items-center justify-between px-1">
// //         <div className="flex items-center gap-2">
// //           <ApiKeyBadge label="Groq" isSet={apiStatus.groq_set} />
// //           <ApiKeyBadge label="Gemini" isSet={apiStatus.gemini_set} />
// //         </div>
// //         <button
// //           onClick={() => setShowApi(true)}
// //           className="flex items-center gap-1.5 text-[11px] font-medium text-white/40
// //             hover:text-white/70 bg-white/[0.04] hover:bg-white/[0.08]
// //             border border-white/[0.08] hover:border-white/[0.14]
// //             px-3 py-1.5 rounded-full transition-all duration-200"
// //         >
// //           <span>⚙</span>
// //           <span>Clés API</span>
// //         </button>
// //       </div>

// //       {/* ── Alerte clés manquantes ── */}
// //       {missingKeys && (
// //         <div className="flex items-start gap-3 rounded-xl bg-amber-500/5 border border-amber-500/20 px-4 py-3">
// //           <span className="text-amber-400 text-base shrink-0 mt-0.5">⚠️</span>
// //           <div>
// //             <p className="text-[12px] font-semibold text-amber-400">
// //               {!apiStatus.groq_set && !apiStatus.gemini_set
// //                 ? "Clés Groq et Gemini manquantes"
// //                 : !apiStatus.groq_set
// //                   ? "Clé Groq manquante"
// //                   : "Clé Gemini manquante"}
// //             </p>
// //             <p className="text-[11px] text-white/40 mt-0.5">
// //               <button
// //                 onClick={() => setShowApi(true)}
// //                 className="text-amber-400 underline underline-offset-2 hover:text-amber-300"
// //               >
// //                 Configurer via ⚙ Clés API →
// //               </button>
// //             </p>
// //           </div>
// //         </div>
// //       )}

// //       {/* ── Résumé ── */}
// //       <div className="grid grid-cols-2 gap-3">
// //         <Card className="text-center py-5">
// //           <p className="text-xs text-white/40 mb-1">Matchs</p>
// //           <p className="font-display text-4xl text-accent-green">
// //             {matches.length}
// //           </p>
// //         </Card>
// //         <Card className="text-center py-5">
// //           <p className="text-xs text-white/40 mb-1">Journée J</p>
// //           <p className="font-display text-4xl text-accent-blue">
// //             {fixtures?.day ?? "—"}
// //           </p>
// //         </Card>
// //       </div>

// //       {/* ── Mode IA ── */}
// //       <Card>
// //         <AIModeSelector
// //           value={aiMode}
// //           onChange={setAiMode}
// //           disabled={pLoading || aLoading}
// //         />
// //       </Card>

// //       {/* ── Analyse ── */}
// //       <Card>
// //         <CardTitle>📊 Analyse Statistique</CardTitle>
// //         {!canAnalyze && (
// //           <StatusBadge
// //             status="info"
// //             message="Uploadez au moins 10 matchs pour une analyse fiable"
// //             className="mb-3"
// //           />
// //         )}
// //         <Button
// //           size="lg"
// //           onClick={runAnalysis}
// //           loading={aLoading}
// //           disabled={!canAnalyze}
// //         >
// //           Lancer l&apos;analyse IA
// //         </Button>
// //         {aError && (
// //           <StatusBadge status="error" message={aError} className="mt-3" />
// //         )}
// //       </Card>

// //       {analysis && <AnalysisCard analysis={analysis} />}

// //       {/* ── Prédiction ── */}
// //       <Card>
// //         <CardTitle>🔮 Prédiction Journée {fixtures?.day ?? "?"}</CardTitle>
// //         {!canPredict && (
// //           <StatusBadge
// //             status="info"
// //             message="Uploadez les fixtures et assurez-vous d'avoir au moins 10 matchs historiques"
// //             className="mb-3"
// //           />
// //         )}
// //         <Button
// //           size="lg"
// //           variant={canPredict ? "primary" : "ghost"}
// //           onClick={runPrediction}
// //           loading={pLoading}
// //           disabled={!canPredict}
// //         >
// //           {pLoading
// //             ? "Analyse en cours..."
// //             : `Générer les prédictions — ${activeModeLabel}`}
// //         </Button>
// //         {pError && (
// //           <StatusBadge status="error" message={pError} className="mt-3" />
// //         )}
// //       </Card>

// //       {predictions && <PredictionCard result={predictions} />}

// //       {/* ── Reset ── */}
// //       <Button variant="danger" size="md" onClick={clearAll} className="mt-2">
// //         🗑 Réinitialiser toutes les données
// //       </Button>

// //       {/* ── Modal API ── */}
// //       {showApi && (
// //         <ApiSettingsPanel
// //           onClose={() => setShowApi(false)}
// //           onSaved={refreshApiStatus}
// //         />
// //       )}
// //     </div>
// //   );
// // }

// "use client";

// import { useState, useEffect } from "react";
// import { useVflStore } from "@/store/useVflStore";
// import { useAnalyze } from "@/hooks/useAnalyze";
// import { usePredict } from "@/hooks/usePredict";
// import { Button } from "@/components/ui/Button";
// import { Card, CardTitle } from "@/components/ui/Card";
// import { StatusBadge } from "@/components/ui/StatusBadge";
// import { AnalysisCard } from "@/components/modules/AnalysisCard";
// import { PredictionCard } from "@/components/modules/PredictionCard";
// import { AIModeSelector } from "@/components/ui/AIModeSelector";
// import { AI_MODES } from "@/types/aiMode";

// // ─── Panneau Clés API ─────────────────────────────────────────────────────────
// function ApiSettingsPanel({
//   onClose,
//   onSaved,
// }: {
//   onClose: () => void;
//   onSaved: () => void;
// }) {
//   const [groq, setGroq] = useState("");
//   const [gemini, setGemini] = useState("");
//   const [preview, setPreview] = useState({
//     groq_set: false,
//     gemini_set: false,
//     groq_preview: "",
//     gemini_preview: "",
//   });
//   const [loading, setLoading] = useState(false);
//   const [saved, setSaved] = useState(false);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     fetch("/api/config")
//       .then((r) => r.json())
//       .then((d) => setPreview(d))
//       .catch(() => {});
//   }, []);

//   async function handleSave() {
//     if (!groq.trim() && !gemini.trim()) return;
//     setLoading(true);
//     setError("");
//     try {
//       const res = await fetch("/api/config", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           groq_key: groq.trim() || undefined,
//           gemini_key: gemini.trim() || undefined,
//         }),
//       });
//       const data = await res.json();
//       if (!res.ok) throw new Error(data.error ?? "Erreur serveur");
//       setSaved(true);
//       setGroq("");
//       setGemini("");
//       onSaved();
//       setTimeout(() => {
//         setSaved(false);
//         onClose();
//       }, 1200);
//     } catch (e: any) {
//       setError(e.message);
//     } finally {
//       setLoading(false);
//     }
//   }

//   const inputCls = `
//     w-full bg-white/[0.04] border border-white/[0.10] rounded-xl px-3 py-2.5
//     text-sm text-white/80 font-mono placeholder-white/20
//     focus:outline-none focus:border-emerald-500/50 focus:bg-white/[0.07]
//     transition-all duration-200
//   `;

//   return (
//     <div
//       className="fixed inset-0 z-50 flex items-center justify-center p-4"
//       onClick={onClose}
//     >
//       <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
//       <div
//         className="relative w-full max-w-md rounded-2xl border border-white/[0.12]
//           bg-[#0f1117] shadow-[0_0_60px_rgba(0,0,0,0.8)] p-6 space-y-5"
//         onClick={(e) => e.stopPropagation()}
//       >
//         <div className="flex items-center justify-between">
//           <div>
//             <h2 className="text-base font-bold text-white">Clés API</h2>
//             <p className="text-[11px] text-white/35 mt-0.5">
//               Écrites dans <code className="text-white/50">.env.local</code>
//             </p>
//           </div>
//           <button
//             onClick={onClose}
//             className="w-8 h-8 flex items-center justify-center rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-white/50 transition-all"
//           >
//             ✕
//           </button>
//         </div>

//         <div className="flex gap-3">
//           {[
//             { label: "Groq",   set: preview.groq_set,   preview: preview.groq_preview   },
//             { label: "Gemini", set: preview.gemini_set, preview: preview.gemini_preview },
//           ].map((item) => (
//             <div
//               key={item.label}
//               className={`flex-1 rounded-xl px-3 py-2.5 border text-[11px] space-y-0.5
//                 ${item.set ? "bg-emerald-500/5 border-emerald-500/20" : "bg-red-500/5 border-red-500/20"}`}
//             >
//               <div className="flex items-center gap-1.5">
//                 <span className={`w-1.5 h-1.5 rounded-full ${item.set ? "bg-emerald-400" : "bg-red-400"}`} />
//                 <span className={item.set ? "text-emerald-400 font-semibold" : "text-red-400 font-semibold"}>
//                   {item.label} {item.set ? "✓" : "✗"}
//                 </span>
//               </div>
//               {item.set && (
//                 <p className="font-mono text-white/30 text-[10px] pl-3">{item.preview}</p>
//               )}
//             </div>
//           ))}
//         </div>

//         <div className="space-y-1.5">
//           <label className="flex items-center gap-2 text-[11px] font-semibold text-white/40 uppercase tracking-widest">
//             <span className="w-2 h-2 rounded-full bg-orange-400" />
//             Groq — OCR Vision
//           </label>
//           <input
//             type="password"
//             value={groq}
//             onChange={(e) => setGroq(e.target.value)}
//             placeholder={preview.groq_set ? "Laisser vide pour garder l'actuelle" : "gsk_..."}
//             className={inputCls}
//             autoComplete="off"
//             spellCheck={false}
//           />
//         </div>

//         <div className="space-y-1.5">
//           <label className="flex items-center gap-2 text-[11px] font-semibold text-white/40 uppercase tracking-widest">
//             <span className="w-2 h-2 rounded-full bg-sky-400" />
//             Google Gemini — Prédictions
//           </label>
//           <input
//             type="password"
//             value={gemini}
//             onChange={(e) => setGemini(e.target.value)}
//             placeholder={preview.gemini_set ? "Laisser vide pour garder l'actuelle" : "AIza..."}
//             className={inputCls}
//             autoComplete="off"
//             spellCheck={false}
//           />
//         </div>

//         {error && (
//           <p className="text-[11px] text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2">
//             ❌ {error}
//           </p>
//         )}

//         <button
//           onClick={handleSave}
//           disabled={loading || (!groq.trim() && !gemini.trim())}
//           className={`w-full py-3 rounded-xl font-semibold text-sm transition-all duration-200
//             ${saved
//               ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
//               : !groq.trim() && !gemini.trim()
//                 ? "bg-white/[0.03] text-white/20 border border-white/[0.06] cursor-not-allowed"
//                 : "bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/20 hover:border-emerald-500/40"
//             }`}
//         >
//           {loading ? "Sauvegarde..." : saved ? "✓ Sauvegardé dans .env.local !" : "Sauvegarder"}
//         </button>

//         <p className="text-[10px] text-white/20 text-center leading-relaxed">
//           ⚠️ Redémarre le serveur Next.js après avoir changé les clés pour
//           qu'elles soient prises en compte.
//         </p>
//       </div>
//     </div>
//   );
// }

// // ─── Badge clé ────────────────────────────────────────────────────────────────
// function ApiKeyBadge({ label, isSet }: { label: string; isSet: boolean }) {
//   return (
//     <span
//       className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full border
//       ${isSet
//         ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400/70"
//         : "bg-red-500/10 border-red-500/20 text-red-400/70"
//       }`}
//     >
//       <span className={`w-1.5 h-1.5 rounded-full ${isSet ? "bg-emerald-400" : "bg-red-400"}`} />
//       {label}
//     </span>
//   );
// }

// // ─── Dashboard ────────────────────────────────────────────────────────────────
// export function DashboardModule() {
//   const matches            = useVflStore((s) => s.matches);
//   const fixtures           = useVflStore((s) => s.fixtures);
//   const analysis           = useVflStore((s) => s.analysis);
//   const predictions        = useVflStore((s) => s.predictions);
//   const clearAll           = useVflStore((s) => s.clearAll);
//   const aiMode             = useVflStore((s) => s.aiMode);
//   const setAiMode          = useVflStore((s) => s.setAiMode);
//   const eventCategoryId    = useVflStore((s) => s.eventCategoryId);
//   const setEventCategoryId = useVflStore((s) => s.setEventCategoryId);

//   const [showApi, setShowApi] = useState(false);
//   const [apiStatus, setApiStatus] = useState({ groq_set: false, gemini_set: false });

//   const { runAnalysis, loading: aLoading, error: aError } = useAnalyze();
//   const { runPrediction, loading: pLoading, error: pError } = usePredict();

//   const canAnalyze      = matches.length >= 10;
//   const canPredict      = !!eventCategoryId?.trim() && !!fixtures?.day && matches.length >= 10;
//   const activeModeLabel = AI_MODES.find((m) => m.id === aiMode)?.label ?? "Full IA";

//   function refreshApiStatus() {
//     fetch("/api/config")
//       .then((r) => r.json())
//       .then((d) => setApiStatus({ groq_set: d.groq_set, gemini_set: d.gemini_set }))
//       .catch(() => {});
//   }
//   useEffect(() => { refreshApiStatus(); }, []);

//   const missingKeys = !apiStatus.groq_set || !apiStatus.gemini_set;

//   return (
//     <div className="flex flex-col gap-4 animate-fade-up">

//       {/* ── Header badges + bouton API ── */}
//       <div className="flex items-center justify-between px-1">
//         <div className="flex items-center gap-2">
//           <ApiKeyBadge label="Groq"   isSet={apiStatus.groq_set}   />
//           <ApiKeyBadge label="Gemini" isSet={apiStatus.gemini_set} />
//         </div>
//         <button
//           onClick={() => setShowApi(true)}
//           className="flex items-center gap-1.5 text-[11px] font-medium text-white/40
//             hover:text-white/70 bg-white/[0.04] hover:bg-white/[0.08]
//             border border-white/[0.08] hover:border-white/[0.14]
//             px-3 py-1.5 rounded-full transition-all duration-200"
//         >
//           <span>⚙</span>
//           <span>Clés API</span>
//         </button>
//       </div>

//       {/* ── Alerte clés manquantes ── */}
//       {missingKeys && (
//         <div className="flex items-start gap-3 rounded-xl bg-amber-500/5 border border-amber-500/20 px-4 py-3">
//           <span className="text-amber-400 text-base shrink-0 mt-0.5">⚠️</span>
//           <div>
//             <p className="text-[12px] font-semibold text-amber-400">
//               {!apiStatus.groq_set && !apiStatus.gemini_set
//                 ? "Clés Groq et Gemini manquantes"
//                 : !apiStatus.groq_set ? "Clé Groq manquante"
//                 : "Clé Gemini manquante"}
//             </p>
//             <p className="text-[11px] text-white/40 mt-0.5">
//               <button
//                 onClick={() => setShowApi(true)}
//                 className="text-amber-400 underline underline-offset-2 hover:text-amber-300"
//               >
//                 Configurer via ⚙ Clés API →
//               </button>
//             </p>
//           </div>
//         </div>
//       )}

//       {/* ── Résumé ── */}
//       <div className="grid grid-cols-2 gap-3">
//         <Card className="text-center py-5">
//           <p className="text-xs text-white/40 mb-1">Matchs</p>
//           <p className="font-display text-4xl text-accent-green">{matches.length}</p>
//         </Card>
//         <Card className="text-center py-5">
//           <p className="text-xs text-white/40 mb-1">Journée J</p>
//           <p className="font-display text-4xl text-accent-blue">{fixtures?.day ?? "—"}</p>
//         </Card>
//       </div>

//       {/* ── Saison / Event Category ID ── */}
//       <Card>
//         <CardTitle>🏆 Saison</CardTitle>
//         <div className="space-y-2 mt-2">
//           <div className="flex items-center gap-2">
//             <div className="flex-1">
//               <input
//                 type="text"
//                 value={eventCategoryId}
//                 onChange={(e) => setEventCategoryId(e.target.value)}
//                 placeholder="Event Category ID — ex: 136916"
//                 className="w-full bg-white/[0.04] border border-white/[0.10] rounded-xl px-3 py-2.5
//                   text-sm text-white font-mono placeholder-white/20
//                   focus:outline-none focus:border-emerald-500/50 focus:bg-white/[0.06]
//                   transition-all duration-200"
//               />
//             </div>
//             {/* Indicateur visuel */}
//             <div className={`w-2.5 h-2.5 rounded-full shrink-0 transition-colors ${
//               eventCategoryId?.trim() ? "bg-emerald-400" : "bg-red-400"
//             }`} />
//           </div>
//           <p className="text-[10px] text-white/20 leading-relaxed">
//             S'incrémente à chaque nouvelle saison — 136916 → 136917 → …
//             L'historique des rounds 1→38 sera chargé automatiquement.
//           </p>
//         </div>
//       </Card>

//       {/* ── Mode IA ── */}
//       <Card>
//         <AIModeSelector
//           value={aiMode}
//           onChange={setAiMode}
//           disabled={pLoading || aLoading}
//         />
//       </Card>

//       {/* ── Analyse ── */}
//       <Card>
//         <CardTitle>📊 Analyse Statistique</CardTitle>
//         {!canAnalyze && (
//           <StatusBadge
//             status="info"
//             message="Uploadez au moins 10 matchs pour une analyse fiable"
//             className="mb-3"
//           />
//         )}
//         <Button size="lg" onClick={runAnalysis} loading={aLoading} disabled={!canAnalyze}>
//           Lancer l&apos;analyse IA
//         </Button>
//         {aError && <StatusBadge status="error" message={aError} className="mt-3" />}
//       </Card>

//       {analysis && <AnalysisCard analysis={analysis} />}

//       {/* ── Prédiction ── */}
//       <Card>
//         <CardTitle>🔮 Prédiction Journée {fixtures?.day ?? "?"}</CardTitle>
//         {!eventCategoryId?.trim() && (
//           <StatusBadge
//             status="info"
//             message="Renseignez l'Event Category ID de la saison ci-dessus"
//             className="mb-3"
//           />
//         )}
//         {eventCategoryId?.trim() && !canPredict && (
//           <StatusBadge
//             status="info"
//             message="Uploadez les fixtures et assurez-vous d'avoir au moins 10 matchs historiques"
//             className="mb-3"
//           />
//         )}
//         <Button
//           size="lg"
//           variant={canPredict ? "primary" : "ghost"}
//           onClick={runPrediction}
//           loading={pLoading}
//           disabled={!canPredict}
//         >
//           {pLoading
//             ? "Chargement historique + analyse..."
//             : `Générer les prédictions — ${activeModeLabel}`}
//         </Button>
//         {pError && <StatusBadge status="error" message={pError} className="mt-3" />}
//       </Card>

//       {predictions && <PredictionCard result={predictions} />}

//       {/* ── Reset ── */}
//       <Button variant="danger" size="md" onClick={clearAll} className="mt-2">
//         🗑 Réinitialiser toutes les données
//       </Button>

//       {/* ── Modal API ── */}
//       {showApi && (
//         <ApiSettingsPanel
//           onClose={() => setShowApi(false)}
//           onSaved={refreshApiStatus}
//         />
//       )}
//     </div>
//   );
// }

"use client";

import { useState, useEffect, useRef } from "react";
import { useVflStore } from "@/store/useVflStore";
import { useAnalyze } from "@/hooks/useAnalyze";
import { usePredict } from "@/hooks/usePredict";
import { useLoadHistory } from "@/hooks/useLoadHistory";
import { useLoadUpcomingFixtures } from "@/hooks/useLoadUpcomingFixtures";
import { useEvaluate1X2 } from "@/hooks/useEvaluate1X2";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { AnalysisCard } from "@/components/modules/AnalysisCard";
import { Prediction1X2Card } from "@/components/modules/Prediction1X2Card";
import { RoundCountdown } from "@/components/modules/RoundCountdown";
import { MlTeaser } from "@/components/modules/MlTeaser";
import type { FixtureAlertHit } from "@/lib/ml/patterns";
import type { DrawLead } from "@/lib/ml/drawLead";
import { PicksSpotlight } from "@/components/modules/PicksSpotlight";
import {
  PredictionMlCard,
  type MlPredictionResult,
} from "@/components/modules/PredictionMlCard";
import { WalkForwardCard } from "@/components/modules/WalkForwardCard";
import { Collapsible } from "@/components/ui/Collapsible";
import { AIModeSelector } from "@/components/ui/AIModeSelector";

// ─── Panneau Clés API ─────────────────────────────────────────────────────────
function ApiSettingsPanel({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved: () => void;
}) {
  const [groq, setGroq] = useState("");
  const [gemini, setGemini] = useState("");
  const [preview, setPreview] = useState({
    groq_set: false,
    gemini_set: false,
    groq_preview: "",
    gemini_preview: "",
  });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((d) => setPreview(d))
      .catch(() => {});
  }, []);

  async function handleSave() {
    if (!groq.trim() && !gemini.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          groq_key: groq.trim() || undefined,
          gemini_key: gemini.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur serveur");
      setSaved(true);
      setGroq("");
      setGemini("");
      onSaved();
      setTimeout(() => {
        setSaved(false);
        onClose();
      }, 1200);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  const inputCls = `w-full bg-white/[0.04] border border-white/[0.10] rounded-xl px-3 py-2.5
    text-sm text-white/80 font-mono placeholder-white/20
    focus:outline-none focus:border-emerald-500/50 focus:bg-white/[0.07] transition-all duration-200`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-md rounded-2xl border border-white/[0.12] bg-[#0f1117] shadow-[0_0_60px_rgba(0,0,0,0.8)] p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-white">Clés API</h2>
            <p className="text-[11px] text-white/35 mt-0.5">
              Écrites dans <code className="text-white/50">.env.local</code>
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-white/50 transition-all"
          >
            ✕
          </button>
        </div>
        <div className="flex gap-3">
          {[
            {
              label: "Groq",
              set: preview.groq_set,
              preview: preview.groq_preview,
            },
            {
              label: "Gemini",
              set: preview.gemini_set,
              preview: preview.gemini_preview,
            },
          ].map((item) => (
            <div
              key={item.label}
              className={`flex-1 rounded-xl px-3 py-2.5 border text-[11px] space-y-0.5 ${item.set ? "bg-emerald-500/5 border-emerald-500/20" : "bg-red-500/5 border-red-500/20"}`}
            >
              <div className="flex items-center gap-1.5">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${item.set ? "bg-emerald-400" : "bg-red-400"}`}
                />
                <span
                  className={
                    item.set
                      ? "text-emerald-400 font-semibold"
                      : "text-red-400 font-semibold"
                  }
                >
                  {item.label} {item.set ? "✓" : "✗"}
                </span>
              </div>
              {item.set && (
                <p className="font-mono text-white/30 text-[10px] pl-3">
                  {item.preview}
                </p>
              )}
            </div>
          ))}
        </div>
        <div className="space-y-1.5">
          <label className="flex items-center gap-2 text-[11px] font-semibold text-white/40 uppercase tracking-widest">
            <span className="w-2 h-2 rounded-full bg-orange-400" />
            Groq — OCR Vision
          </label>
          <input
            type="password"
            value={groq}
            onChange={(e) => setGroq(e.target.value)}
            placeholder={
              preview.groq_set
                ? "Laisser vide pour garder l'actuelle"
                : "gsk_..."
            }
            className={inputCls}
            autoComplete="off"
            spellCheck={false}
          />
        </div>
        <div className="space-y-1.5">
          <label className="flex items-center gap-2 text-[11px] font-semibold text-white/40 uppercase tracking-widest">
            <span className="w-2 h-2 rounded-full bg-sky-400" />
            Google Gemini — Prédictions
          </label>
          <input
            type="password"
            value={gemini}
            onChange={(e) => setGemini(e.target.value)}
            placeholder={
              preview.gemini_set
                ? "Laisser vide pour garder l'actuelle"
                : "AIza..."
            }
            className={inputCls}
            autoComplete="off"
            spellCheck={false}
          />
        </div>
        {error && (
          <p className="text-[11px] text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2">
            ❌ {error}
          </p>
        )}
        <button
          onClick={handleSave}
          disabled={loading || (!groq.trim() && !gemini.trim())}
          className={`w-full py-3 rounded-xl font-semibold text-sm transition-all duration-200
            ${
              saved
                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                : !groq.trim() && !gemini.trim()
                  ? "bg-white/[0.03] text-white/20 border border-white/[0.06] cursor-not-allowed"
                  : "bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/20 hover:border-emerald-500/40"
            }`}
        >
          {loading
            ? "Sauvegarde..."
            : saved
              ? "✓ Sauvegardé dans .env.local !"
              : "Sauvegarder"}
        </button>
        <p className="text-[10px] text-white/20 text-center leading-relaxed">
          ⚠️ Redémarre le serveur Next.js après avoir changé les clés.
        </p>
      </div>
    </div>
  );
}

// ─── Badge clé ────────────────────────────────────────────────────────────────
function ApiKeyBadge({ label, isSet }: { label: string; isSet: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full border
      ${isSet ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400/70" : "bg-red-500/10 border-red-500/20 text-red-400/70"}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${isSet ? "bg-emerald-400" : "bg-red-400"}`}
      />
      {label}
    </span>
  );
}

// ─── Phase badge ─────────────────────────────────────────────────────────────
function PhaseBadge({
  phase,
}: {
  phase: "EXPLOSION" | "RESTRICTION" | "STABLE";
}) {
  const map = {
    EXPLOSION: { bg: "bg-orange-500/15", text: "text-orange-400", icon: "💥" },
    RESTRICTION: { bg: "bg-red-500/15", text: "text-red-400", icon: "🔒" },
    STABLE: { bg: "bg-emerald-500/15", text: "text-emerald-400", icon: "⚖️" },
  };
  const s = map[phase];
  return (
    <span
      className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full ${s.bg} ${s.text}`}
    >
      {s.icon} {phase}
    </span>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
export function DashboardModule() {
  const matches = useVflStore((s) => s.matches);
  const analysis = useVflStore((s) => s.analysis);
  const predictions1X2 = useVflStore((s) => s.predictions1X2);
  const aiMode = useVflStore((s) => s.aiMode);
  const setAiMode = useVflStore((s) => s.setAiMode);
  const seasonHistory = useVflStore((s) => s.seasonHistory);
  const upcomingFixtures = useVflStore((s) => s.upcomingFixtures);
  const predictionArchive = useVflStore((s) => s.predictionArchive);
  const autoLoadStarted = useRef(false);

  const [showApi, setShowApi] = useState(false);
  const [apiStatus, setApiStatus] = useState({
    groq_set: false,
    gemini_set: false,
  });
  const [mlResult, setMlResult] = useState<MlPredictionResult | null>(null);
  const [mlLoading, setMlLoading] = useState(false);
  const [mlError, setMlError] = useState<string | null>(null);
  const [schemas, setSchemas] = useState<{ round: number; hits: FixtureAlertHit[] } | null>(null);
  const [lead, setLead] = useState<DrawLead | null>(null);

  // Prédiction automatique à chaque nouveau round (activée par défaut, mémorisée).
  const [autoPredict, setAutoPredict] = useState(true);
  const lastAutoRound = useRef<number | null>(null);
  const forcePredict = useRef(false);
  const [refreshTick, setRefreshTick] = useState(0);
  useEffect(() => {
    try {
      if (window.localStorage.getItem("vfl-auto-predict") === "off") setAutoPredict(false);
    } catch {
      /* stockage indisponible : on garde la valeur par défaut */
    }
  }, []);
  function toggleAutoPredict() {
    setAutoPredict((value) => {
      try {
        window.localStorage.setItem("vfl-auto-predict", value ? "off" : "on");
      } catch {
        /* ignore */
      }
      return !value;
    });
  }

  async function runMlPrediction() {
    setMlLoading(true);
    setMlError(null);
    try {
      const response = await fetch("/api/predict/ml", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fixtures: upcomingFixtures.map((f) => ({
            matchId: f.matchId,
            round: f.round,
            scheduledAt: f.scheduledAt,
            seasonId: f.seasonId,
            home: f.home,
            away: f.away,
            odds: f.odds,
          })),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Erreur PrédiML.");
      setMlResult(data as MlPredictionResult);
    } catch (e) {
      setMlError(e instanceof Error ? e.message : "Erreur PrédiML.");
    } finally {
      setMlLoading(false);
    }
  }

  const { runAnalysis, loading: aLoading, error: aError } = useAnalyze();
  const { runPrediction, loading: pLoading, error: pError } = usePredict();
  const { evaluation, error: evaluationError } = useEvaluate1X2(matches);
  const { loadHistory, loading: hLoading, error: hError } = useLoadHistory();
  const {
    loadUpcomingFixtures,
    loading: fLoading,
    error: fError,
  } = useLoadUpcomingFixtures();

  const historyLoaded = !!seasonHistory?.fixtures?.length;
  const canAnalyze = matches.length >= 10;
  const canPredict = upcomingFixtures.length > 0 && matches.length >= 10 && historyLoaded;
  const predictionRound = upcomingFixtures[0]?.round;

  function refreshApiStatus() {
    fetch("/api/config")
      .then((r) => r.json())
      .then((d) =>
        setApiStatus({ groq_set: d.groq_set, gemini_set: d.gemini_set }),
      )
      .catch(() => {});
  }
  useEffect(() => {
    refreshApiStatus();
  }, []);

  useEffect(() => {
    if (autoLoadStarted.current) return;
    autoLoadStarted.current = true;
    void loadHistory();
    void loadUpcomingFixtures();
  }, [loadHistory, loadUpcomingFixtures]);

  useEffect(() => {
    const refreshTimer = window.setInterval(() => {
      void loadUpcomingFixtures();
    }, 15_000);

    return () => window.clearInterval(refreshTimer);
  }, [loadUpcomingFixtures]);

  useEffect(() => {
    const historyTimer = window.setInterval(() => {
      if (!hLoading) void loadHistory();
    }, 120_000);

    return () => window.clearInterval(historyTimer);
  }, [hLoading, loadHistory]);

  // Dès qu'un nouveau round apparaît (et que l'historique est prêt), on lance
  // Prédire et PrédiML une seule fois pour ce round.
  useEffect(() => {
    const forced = forcePredict.current; // clic sur « Actualiser » : on recalcule dans tous les cas
    if (!(autoPredict || forced) || !canPredict || predictionRound == null) return;
    if (!forced && lastAutoRound.current === predictionRound) return;
    forcePredict.current = false;
    lastAutoRound.current = predictionRound;
    void runPrediction();
    void runMlPrediction();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPredict, canPredict, predictionRound, refreshTick]);


  // Schémas / opportunités suivis par chaque match du round (étude ML) : rechargés à chaque nouveau round
  // et à chaque clic sur « Actualiser ».
  useEffect(() => {
    if (predictionRound == null || !upcomingFixtures.length) return;
    let active = true;
    const round = predictionRound;
    fetch("/api/alerts/upcoming", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fixtures: upcomingFixtures.map((f) => ({
          home: f.home,
          away: f.away,
          round: f.round,
          seasonId: f.seasonId,
          odds: f.odds,
        })),
      }),
    })
      .then((r) => r.json())
      .then((j) => {
        if (active && Array.isArray(j.hits)) setSchemas({ round, hits: j.hits });
      })
      .catch(() => {});
    fetch("/api/ml", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => active && setLead(j?.latest?.result?.drawLead ?? null))
      .catch(() => {});
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [predictionRound, refreshTick]);
  // Bouton « Actualiser » : recharge le nouveau round puis relance Prédire et PrédiML tout de suite.
  async function refreshAll() {
    forcePredict.current = true;
    void loadHistory(); // en arrière-plan : on n'attend pas les scores pour prédire
    await loadUpcomingFixtures();
    setRefreshTick((t) => t + 1);
  }

  const missingKeys = !apiStatus.groq_set || !apiStatus.gemini_set;

  // Cohérence : on n'affiche que des prédictions du round actuellement chargé. Sans cela, quand un
  // nouveau round arrive, les prédictions de l'ancien round (déjà joué) se mélangent aux nouvelles
  // (Prédire répond tout de suite, PrédiML quelques secondes plus tard).
  const predFresh = predictions1X2 && predictions1X2.day === predictionRound ? predictions1X2 : null;
  const mlFresh = mlResult && mlResult.predictions[0]?.round === predictionRound ? mlResult : null;
  const stale = Boolean((predictions1X2 && !predFresh) || (mlResult && !mlFresh));
  const schemasFresh = schemas && schemas.round === predictionRound ? schemas.hits : undefined;

  const settled = predictionArchive.filter((p) => p.actualOutcome !== null);
  const settledCorrect = settled.filter(
    (p) => p.predictedWinner === p.actualOutcome,
  ).length;
  const reliabilitySummary =
    evaluation && evaluation.accuracy != null
      ? `Replay : ${(evaluation.accuracy * 100).toFixed(1)}% sur ${evaluation.evaluatedMatches} matchs` +
        (settled.length
          ? ` · vos pronostics : ${settledCorrect}/${settled.length}`
          : "")
      : `${matches.length}/30 résultats avant le premier test`;

  return (
    <div className="dashboard-workspace animate-fade-up space-y-4">
      {/* ── Barre d'état : l'essentiel seulement ── */}
      <div className="dashboard-toolbar flex items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-2 text-[11px] text-white/70">
          <span className="inline-flex items-center gap-2 rounded-full border border-accent-green/30 bg-accent-green/10 px-3 py-1">
            <span className="h-2 w-2 animate-pulse-soft rounded-full bg-accent-green" />
            En direct · Round{" "}
            <span className="font-mono font-bold text-accent-green">
              {predictionRound ?? "—"}
            </span>
          </span>
        </div>
        <button
          onClick={() => setShowApi(true)}
          aria-label="Réglages"
          className="flex items-center gap-1.5 rounded-full border border-border bg-white/[0.06] px-3 py-1.5 text-[11px] font-medium text-white/60 transition-all duration-200 hover:border-border-bright hover:bg-white/[0.1] hover:text-white"
        >
          <span>⚙</span>
          <span>Réglages</span>
        </button>
      </div>

      {/* ── Tableau de bord : compte à rebours + bilan personnel ── */}
      <div className="grid grid-cols-2 gap-3">
        <RoundCountdown target={upcomingFixtures[0]?.scheduledAt} />
        <div className="rounded-2xl border border-accent-violet/35 bg-accent-violet/10 px-4 py-3 text-center">
          <p className="text-[10px] uppercase tracking-widest text-white/55">
            Vos pronostics
          </p>
          <p className="font-display text-4xl leading-none text-accent-violet">
            {settled.length ? `${settledCorrect}/${settled.length}` : "—"}
          </p>
          <p className="mt-0.5 text-[10px] text-white/45">
            {settled.length
              ? `${Math.round((settledCorrect / settled.length) * 100)}% réussis`
              : "faites votre 1er pronostic"}
          </p>
        </div>
      </div>

      {/* ── Actualisation immédiate : nouveau round + prédictions ── */}
      <button
        type="button"
        onClick={() => void refreshAll()}
        disabled={fLoading || pLoading || mlLoading}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-accent-green to-accent-blue px-4 py-3 text-sm font-bold text-bg shadow-lg shadow-accent-green/25 transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
      >
        <span className={fLoading || pLoading || mlLoading ? "animate-spin" : ""}>🔄</span>
        {fLoading || pLoading || mlLoading ? "Actualisation en cours…" : "Actualiser : nouveau round et prédictions"}
      </button>

      {/* ── Accès à l'avancement du machine learning ── */}
      <MlTeaser />

      {/* ── Action principale : prochains matchs + prédire ── */}
      <Card className="dashboard-source">
        <div className="flex items-end justify-between gap-3">
          <div>
            <CardTitle className="mb-0.5">Prochains matchs</CardTitle>
            <p className="text-[11px] text-white/40">
              Cotes 1X2 · Round {predictionRound ?? "—"}
              {!!upcomingFixtures.length && ` · ${upcomingFixtures.length} matchs`}
            </p>
          </div>
          <button
            onClick={loadUpcomingFixtures}
            disabled={fLoading}
            className="text-[11px] text-white/40 underline-offset-2 hover:text-white/70 hover:underline disabled:opacity-40"
          >
            {fLoading ? "Mise à jour…" : "Actualiser"}
          </button>
        </div>

        {fError && <StatusBadge status="error" message={fError} className="mt-3" />}

        {!upcomingFixtures.length && !fLoading && !fError && (
          <Button
            size="lg"
            variant="ghost"
            onClick={loadUpcomingFixtures}
            className="mt-3"
          >
            Charger les prochains matchs et cotes
          </Button>
        )}

        {!!upcomingFixtures.length && (
          <div className="mt-3 overflow-hidden rounded-xl border border-white/[0.07]">
            <div className="grid grid-cols-[minmax(0,1fr)_repeat(3,2.5rem)] items-center gap-2 border-b border-white/[0.07] bg-white/[0.025] px-3 py-2 text-[9px] uppercase tracking-wider text-white/35">
              <span>Match</span>
              <span className="text-center">1</span>
              <span className="text-center">X</span>
              <span className="text-center">2</span>
            </div>
            <div className="divide-y divide-white/[0.06]">
              {upcomingFixtures.map((fixture) => (
                <div
                  key={fixture.matchId}
                  className="grid grid-cols-[minmax(0,1fr)_repeat(3,2.5rem)] items-center gap-2 px-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-white/85">
                      {fixture.home} <span className="text-white/35">vs</span>{" "}
                      {fixture.away}
                    </p>
                    <p className="mt-1 text-[10px] tabular-nums text-white/35">
                      {new Date(fixture.scheduledAt).toLocaleTimeString("fr-FR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  {(() => {
                    const list = [fixture.odds.home, fixture.odds.draw, fixture.odds.away];
                    const nums = list.filter((o): o is number => typeof o === "number");
                    const favorite = nums.length === 3 ? Math.min(...nums) : null;
                    const tones = [
                      "text-accent-green",
                      "text-accent-amber",
                      "text-accent-blue",
                    ];
                    return list.map((odds, index) => (
                      <span
                        key={`${fixture.matchId}-${index}`}
                        className={`rounded-lg py-2 text-center font-mono text-xs font-semibold tabular-nums ${tones[index]} ${
                          favorite !== null && odds === favorite
                            ? "bg-white/[0.14] ring-1 ring-white/30"
                            : "bg-white/[0.05]"
                        }`}
                      >
                        {typeof odds === "number" ? odds.toFixed(2) : "—"}
                      </span>
                    ));
                  })()}
                </div>
              ))}
            </div>
          </div>
        )}

        {!!upcomingFixtures.length && (
          <div className="mt-4 space-y-2">
            {!historyLoaded && (
              <StatusBadge
                status="info"
                message="Synchronisation de l'historique en cours…"
              />
            )}
            {historyLoaded && !canAnalyze && (
              <StatusBadge
                status="info"
                message="Il faut au moins 10 résultats historiques pour prédire."
              />
            )}
            <div className="grid grid-cols-2 gap-2">
              <Button
                size="lg"
                variant={canPredict ? "primary" : "ghost"}
                onClick={runPrediction}
                loading={pLoading}
                disabled={!canPredict}
              >
                {pLoading ? "Calcul…" : "Prédire"}
              </Button>
              <Button
                size="lg"
                variant="ghost"
                onClick={runMlPrediction}
                loading={mlLoading}
                disabled={!upcomingFixtures.length}
              >
                {mlLoading ? "Calcul…" : "PrédiML"}
              </Button>
            </div>
            <p className="text-center text-[10px] text-white/35">
              Prédire : cotes + Elo/Poisson · PrédiML : modèle appris sur l&apos;archive
            </p>
            <button
              type="button"
              onClick={toggleAutoPredict}
              role="switch"
              aria-checked={autoPredict}
              className="flex w-full items-center justify-between gap-3 rounded-xl border border-border bg-white/[0.04] px-3 py-2 text-left"
            >
              <span className="text-[11px] text-white/70">
                Prédire automatiquement à chaque nouveau round
                <span className="block text-[10px] text-white/40">
                  {autoPredict ? "Activé : les picks se mettent à jour tout seuls" : "Désactivé : lancez les boutons à la main"}
                </span>
              </span>
              <span
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                  autoPredict ? "bg-accent-green" : "bg-white/20"
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${
                    autoPredict ? "left-[22px]" : "left-0.5"
                  }`}
                />
              </span>
            </button>
            {pError && <StatusBadge status="error" message={pError} />}
            {mlError && <StatusBadge status="error" message={mlError} />}
          </div>
        )}
      </Card>

      {/* ── Résultats : un bloc par modèle, les 10 matchs du round ── */}
      {stale && (
        <p className="rounded-xl border border-accent-amber/25 bg-accent-amber/[0.06] px-3 py-2 text-center text-[11px] text-accent-amber/90">
          Nouveau round détecté : mise à jour des prédictions…
        </p>
      )}
      <PicksSpotlight pred={predFresh} ml={mlFresh} />
      {predFresh && <Prediction1X2Card result={predFresh} hits={schemasFresh} lead={lead} />}
      {mlFresh && <PredictionMlCard result={mlFresh} hits={schemasFresh} lead={lead} />}

      {/* ── Secondaire : repliable ── */}
      <Collapsible title="Fiabilité du modèle" summary={reliabilitySummary} icon="📊" accent="green">
        <WalkForwardCard
          bare
          evaluation={evaluation}
          error={evaluationError}
          historyCount={matches.length}
          predictionArchive={predictionArchive}
        />
      </Collapsible>

      <Collapsible
        title="Détails de la saison"
        icon="🏆"
        accent="blue"
        summary={
          historyLoaded
            ? `${seasonHistory.completedRounds} rounds · phase ${seasonHistory.nextPhase.toLowerCase()}`
            : "Historique en cours de synchronisation"
        }
      >
        <div className="space-y-3">
          <button
            onClick={loadHistory}
            disabled={hLoading}
            className={`flex w-full items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-semibold transition-all duration-200 ${
              hLoading
                ? "cursor-not-allowed border-white/[0.06] bg-white/[0.03] text-white/20"
                : "border-sky-500/25 bg-sky-500/10 text-sky-400 hover:bg-sky-500/20"
            }`}
          >
            {hLoading ? (
              <>
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-sky-400/40 border-t-sky-400" />
                Chargement des rounds…
              </>
            ) : historyLoaded ? (
              `${seasonHistory.completedRounds} rounds · ${seasonHistory.fixtures.length} matchs — Actualiser`
            ) : (
              "Charger l'historique de la saison"
            )}
          </button>
          {hError && <StatusBadge status="error" message={hError} />}
          {historyLoaded && seasonHistory && (
            <>
              <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-black/20 px-3 py-2">
                <div>
                  <p className="text-[9px] uppercase tracking-widest text-white/25">
                    Prochain round
                  </p>
                  <p className="font-mono text-base font-black text-white">
                    Round{" "}
                    <span className="text-emerald-400">
                      {seasonHistory.nextRoundId}
                    </span>
                  </p>
                </div>
                <PhaseBadge phase={seasonHistory.nextPhase} />
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  {
                    label: "Moy. buts",
                    value: seasonHistory.seasonSummary.avgGoalsPerMatch.toFixed(2),
                  },
                  {
                    label: "Over 3.5",
                    value: `${Math.round(seasonHistory.seasonSummary.over35Rate * 100)}%`,
                  },
                  {
                    label: "BTTS",
                    value: `${Math.round(seasonHistory.seasonSummary.bttsRate * 100)}%`,
                  },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="rounded-xl border border-accent-blue/25 bg-gradient-to-br from-accent-blue/15 to-transparent p-2.5 text-center"
                  >
                    <p className="font-mono text-base font-black text-white">
                      {s.value}
                    </p>
                    <p className="mt-0.5 text-[9px] text-white/25">{s.label}</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </Collapsible>

      <Collapsible
        title="Outils avancés (IA)"
        icon="🛠️"
        accent="violet"
        summary="Analyse statistique par IA · clés API · optionnel"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <ApiKeyBadge label="Groq" isSet={apiStatus.groq_set} />
            <ApiKeyBadge label="Gemini" isSet={apiStatus.gemini_set} />
            <button
              onClick={() => setShowApi(true)}
              className="text-[11px] text-white/45 underline underline-offset-2 hover:text-white/70"
            >
              Configurer les clés
            </button>
          </div>
          {missingKeys && (
            <p className="text-[11px] text-amber-300/70">
              Une clé manque : l&apos;analyse IA peut échouer. Les prédictions 1X2
              ci-dessus n&apos;en ont pas besoin.
            </p>
          )}
          <AIModeSelector
            value={aiMode}
            onChange={setAiMode}
            disabled={pLoading || aLoading}
          />
          {!canAnalyze && (
            <StatusBadge
              status="info"
              message="Historique en synchronisation ou données insuffisantes pour analyser."
            />
          )}
          <Button
            size="lg"
            onClick={runAnalysis}
            loading={aLoading}
            disabled={!canAnalyze}
          >
            Lancer l&apos;analyse IA
          </Button>
          {aError && <StatusBadge status="error" message={aError} />}
          {analysis && (
            <div className="dashboard-analysis-result">
              <AnalysisCard analysis={analysis} />
            </div>
          )}
        </div>
      </Collapsible>

      {showApi && (
        <ApiSettingsPanel
          onClose={() => setShowApi(false)}
          onSaved={refreshApiStatus}
        />
      )}
    </div>
  );
}
