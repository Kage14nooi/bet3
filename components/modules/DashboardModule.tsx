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

import { useState, useEffect } from "react";
import { useVflStore } from "@/store/useVflStore";
import { useAnalyze } from "@/hooks/useAnalyze";
import { usePredict } from "@/hooks/usePredict";
import { useLoadHistory } from "@/hooks/useLoadHistory";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { AnalysisCard } from "@/components/modules/AnalysisCard";
import { PredictionCard } from "@/components/modules/PredictionCard";
import { AIModeSelector } from "@/components/ui/AIModeSelector";
import { AI_MODES } from "@/types/aiMode";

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
  const fixtures = useVflStore((s) => s.fixtures);
  const analysis = useVflStore((s) => s.analysis);
  const predictions = useVflStore((s) => s.predictions);
  const clearAll = useVflStore((s) => s.clearAll);
  const aiMode = useVflStore((s) => s.aiMode);
  const setAiMode = useVflStore((s) => s.setAiMode);
  const eventCategoryId = useVflStore((s) => s.eventCategoryId);
  const setEventCategoryId = useVflStore((s) => s.setEventCategoryId);
  const seasonHistory = useVflStore((s) => s.seasonHistory);

  const [showApi, setShowApi] = useState(false);
  const [apiStatus, setApiStatus] = useState({
    groq_set: false,
    gemini_set: false,
  });

  const { runAnalysis, loading: aLoading, error: aError } = useAnalyze();
  const { runPrediction, loading: pLoading, error: pError } = usePredict();
  const { loadHistory, loading: hLoading, error: hError } = useLoadHistory();

  const historyLoaded = !!seasonHistory?.fixtures?.length;
  const canAnalyze = matches.length >= 10;
  const canPredict =
    !!eventCategoryId?.trim() &&
    !!fixtures?.day &&
    matches.length >= 10 &&
    historyLoaded;
  const activeModeLabel =
    AI_MODES.find((m) => m.id === aiMode)?.label ?? "Full IA";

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

  const missingKeys = !apiStatus.groq_set || !apiStatus.gemini_set;

  return (
    <div className="flex flex-col gap-4 animate-fade-up">
      {/* ── Header ── */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <ApiKeyBadge label="Groq" isSet={apiStatus.groq_set} />
          <ApiKeyBadge label="Gemini" isSet={apiStatus.gemini_set} />
        </div>
        <button
          onClick={() => setShowApi(true)}
          className="flex items-center gap-1.5 text-[11px] font-medium text-white/40
            hover:text-white/70 bg-white/[0.04] hover:bg-white/[0.08]
            border border-white/[0.08] hover:border-white/[0.14]
            px-3 py-1.5 rounded-full transition-all duration-200"
        >
          <span>⚙</span>
          <span>Clés API</span>
        </button>
      </div>

      {/* ── Alerte clés manquantes ── */}
      {missingKeys && (
        <div className="flex items-start gap-3 rounded-xl bg-amber-500/5 border border-amber-500/20 px-4 py-3">
          <span className="text-amber-400 text-base shrink-0 mt-0.5">⚠️</span>
          <div>
            <p className="text-[12px] font-semibold text-amber-400">
              {!apiStatus.groq_set && !apiStatus.gemini_set
                ? "Clés Groq et Gemini manquantes"
                : !apiStatus.groq_set
                  ? "Clé Groq manquante"
                  : "Clé Gemini manquante"}
            </p>
            <p className="text-[11px] text-white/40 mt-0.5">
              <button
                onClick={() => setShowApi(true)}
                className="text-amber-400 underline underline-offset-2 hover:text-amber-300"
              >
                Configurer via ⚙ Clés API →
              </button>
            </p>
          </div>
        </div>
      )}

      {/* ── Résumé ── */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="text-center py-5">
          <p className="text-xs text-white/40 mb-1">Matchs</p>
          <p className="font-display text-4xl text-accent-green">
            {matches.length}
          </p>
        </Card>
        <Card className="text-center py-5">
          <p className="text-xs text-white/40 mb-1">Journée J</p>
          <p className="font-display text-4xl text-accent-blue">
            {fixtures?.day ?? "—"}
          </p>
        </Card>
      </div>

      {/* ── Saison ── */}
      <Card>
        <CardTitle>🏆 Saison</CardTitle>
        <div className="space-y-3 mt-2">
          {/* Input Event Category ID */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={eventCategoryId}
              onChange={(e) => setEventCategoryId(e.target.value)}
              placeholder="Event Category ID — ex: 136916"
              className="flex-1 bg-white/[0.04] border border-white/[0.10] rounded-xl px-3 py-2.5
                text-sm text-white font-mono placeholder-white/20
                focus:outline-none focus:border-emerald-500/50 focus:bg-white/[0.06]
                transition-all duration-200"
            />
            <div
              className={`w-2.5 h-2.5 rounded-full shrink-0 transition-colors ${
                eventCategoryId?.trim() ? "bg-emerald-400" : "bg-red-400"
              }`}
            />
          </div>

          {/* Bouton charger historique */}
          <button
            onClick={loadHistory}
            disabled={hLoading || !eventCategoryId?.trim()}
            className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold border transition-all duration-200
              ${
                hLoading || !eventCategoryId?.trim()
                  ? "bg-white/[0.03] text-white/20 border-white/[0.06] cursor-not-allowed"
                  : historyLoaded
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/25 hover:bg-emerald-500/20"
                    : "bg-sky-500/10 text-sky-400 border-sky-500/25 hover:bg-sky-500/20"
              }`}
          >
            {hLoading ? (
              <>
                <span className="w-3.5 h-3.5 rounded-full border-2 border-sky-400/40 border-t-sky-400 animate-spin" />
                Chargement rounds 1→38…
              </>
            ) : historyLoaded ? (
              `✓ ${seasonHistory.completedRounds} rounds · ${seasonHistory.fixtures.length} fixtures — Actualiser`
            ) : (
              "📡 Charger l'historique de la saison"
            )}
          </button>

          {/* Erreur */}
          {hError && (
            <p className="text-[11px] text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2">
              ❌ {hError}
            </p>
          )}

          {/* Stats si chargé */}
          {historyLoaded && seasonHistory && (
            <div className="space-y-2">
              <div className="flex items-center justify-between rounded-xl bg-black/20 border border-white/[0.06] px-3 py-2">
                <div>
                  <p className="text-[9px] text-white/25 uppercase tracking-widest">
                    Prochain round
                  </p>
                  <p className="font-mono font-black text-white text-base">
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
                    value:
                      seasonHistory.seasonSummary.avgGoalsPerMatch.toFixed(2),
                    color: "text-white",
                  },
                  {
                    label: "Over 3.5",
                    value: `${Math.round(seasonHistory.seasonSummary.over35Rate * 100)}%`,
                    color:
                      seasonHistory.seasonSummary.over35Rate >= 0.45
                        ? "text-orange-400"
                        : "text-white/60",
                  },
                  {
                    label: "BTTS",
                    value: `${Math.round(seasonHistory.seasonSummary.bttsRate * 100)}%`,
                    color: "text-violet-400",
                  },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-2 text-center"
                  >
                    <p className={`font-mono font-black text-base ${s.color}`}>
                      {s.value}
                    </p>
                    <p className="text-[9px] text-white/25 mt-0.5">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="text-[10px] text-white/20">
            S'incrémente à chaque saison — 136916 → 136917 → …
          </p>
        </div>
      </Card>

      {/* ── Mode IA ── */}
      <Card>
        <AIModeSelector
          value={aiMode}
          onChange={setAiMode}
          disabled={pLoading || aLoading}
        />
      </Card>

      {/* ── Analyse ── */}
      <Card>
        <CardTitle>📊 Analyse Statistique</CardTitle>
        {!canAnalyze && (
          <StatusBadge
            status="info"
            message="Uploadez au moins 10 matchs pour une analyse fiable"
            className="mb-3"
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
        {aError && (
          <StatusBadge status="error" message={aError} className="mt-3" />
        )}
      </Card>

      {analysis && <AnalysisCard analysis={analysis} />}

      {/* ── Prédiction ── */}
      <Card>
        <CardTitle>🔮 Prédiction Journée {fixtures?.day ?? "?"}</CardTitle>
        {!eventCategoryId?.trim() && (
          <StatusBadge
            status="info"
            message="Renseignez l'Event Category ID ci-dessus"
            className="mb-3"
          />
        )}
        {eventCategoryId?.trim() && !historyLoaded && (
          <StatusBadge
            status="info"
            message="Chargez l'historique de la saison avant de prédire"
            className="mb-3"
          />
        )}
        {historyLoaded && !fixtures?.day && (
          <StatusBadge
            status="info"
            message="Uploadez les fixtures de la journée à prédire"
            className="mb-3"
          />
        )}
        {historyLoaded && !!fixtures?.day && !canAnalyze && (
          <StatusBadge
            status="info"
            message="Au moins 10 matchs historiques requis"
            className="mb-3"
          />
        )}
        <Button
          size="lg"
          variant={canPredict ? "primary" : "ghost"}
          onClick={runPrediction}
          loading={pLoading}
          disabled={false}
        >
          {pLoading
            ? "Analyse en cours..."
            : `Générer les prédictions — ${activeModeLabel}`}
        </Button>
        {pError && (
          <StatusBadge status="error" message={pError} className="mt-3" />
        )}
      </Card>

      {predictions && <PredictionCard result={predictions} />}

      {/* ── Reset ── */}
      <Button variant="danger" size="md" onClick={clearAll} className="mt-2">
        🗑 Réinitialiser toutes les données
      </Button>

      {showApi && (
        <ApiSettingsPanel
          onClose={() => setShowApi(false)}
          onSaved={refreshApiStatus}
        />
      )}
    </div>
  );
}
