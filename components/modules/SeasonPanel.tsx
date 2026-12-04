// components/SeasonPanel.tsx
// ─────────────────────────────────────────────────────────────────────────────
// Panel de configuration saison — à placer AVANT le formulaire de prédiction
// Permet de saisir eventCategoryId et charge l'historique complet
// ─────────────────────────────────────────────────────────────────────────────

"use client";

import { useState } from "react";
import { useSeason } from "@/hooks/useSeason";
import type { SeasonData } from "@/hooks/useSeason";

function pct(v: number): string {
  return `${Math.round(v * 100)}%`;
}

function PhaseTag({ phase }: { phase: "EXPLOSION" | "RESTRICTION" | "STABLE" }) {
  const map = {
    EXPLOSION:   { bg: "bg-orange-500/15", text: "text-orange-400", icon: "💥", label: "EXPLOSION" },
    RESTRICTION: { bg: "bg-red-500/15",    text: "text-red-400",    icon: "🔒", label: "RESTRICTION" },
    STABLE:      { bg: "bg-emerald-500/15",text: "text-emerald-400",icon: "⚖️", label: "STABLE" },
  };
  const s = map[phase];
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${s.bg} ${s.text}`}>
      {s.icon} {s.label}
    </span>
  );
}

function StatCell({ label, value, color = "text-white" }: { label: string; value: string; color?: string }) {
  return (
    <div className="rounded-xl bg-white/[0.04] border border-white/[0.07] p-3 text-center">
      <p className={`font-mono font-black text-lg ${color}`}>{value}</p>
      <p className="text-[10px] text-white/30 mt-0.5">{label}</p>
    </div>
  );
}

interface SeasonPanelProps {
  onSeasonLoaded?: (data: SeasonData) => void;
  defaultEventCategoryId?: string;
}

export function SeasonPanel({ onSeasonLoaded, defaultEventCategoryId = "" }: SeasonPanelProps) {
  const [eventCategoryId, setEventCategoryId] = useState(defaultEventCategoryId);
  const [parentId, setParentId] = useState("8035");
  const { seasonData, loading, error, fetchSeason } = useSeason();

  const handleLoad = async () => {
    if (!eventCategoryId.trim()) return;
    const data = await fetchSeason(eventCategoryId.trim(), parentId);
    if (data) onSeasonLoaded?.(data);
  };

  const handleRefresh = async () => {
    if (!eventCategoryId.trim()) return;
    const data = await fetchSeason(eventCategoryId.trim(), parentId, true);
    if (data) onSeasonLoaded?.(data);
  };

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-gradient-to-br from-white/[0.04] to-white/[0.01] p-4 space-y-4">
      {/* Titre */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-widest text-white/25">Saison</p>
          <h3 className="font-bold text-white text-base">Historique complet</h3>
        </div>
        {seasonData && (
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="text-[11px] text-white/40 hover:text-white/70 transition-colors px-2 py-1 rounded-lg border border-white/[0.08] hover:border-white/20"
          >
            ↺ Actualiser
          </button>
        )}
      </div>

      {/* Inputs */}
      <div className="flex gap-2">
        <div className="flex-1 space-y-1">
          <label className="text-[10px] text-white/30 uppercase tracking-widest">
            Event Category ID
          </label>
          <input
            type="text"
            value={eventCategoryId}
            onChange={(e) => setEventCategoryId(e.target.value)}
            placeholder="ex: 136916"
            className="w-full bg-white/[0.05] border border-white/[0.10] rounded-xl px-3 py-2 text-sm text-white placeholder-white/20 focus:outline-none focus:border-emerald-500/50 transition-colors"
          />
        </div>
        <div className="w-24 space-y-1">
          <label className="text-[10px] text-white/30 uppercase tracking-widest">
            Parent ID
          </label>
          <input
            type="text"
            value={parentId}
            onChange={(e) => setParentId(e.target.value)}
            className="w-full bg-white/[0.05] border border-white/[0.10] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500/50 transition-colors"
          />
        </div>
        <div className="flex items-end">
          <button
            onClick={handleLoad}
            disabled={loading || !eventCategoryId.trim()}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all
              ${loading || !eventCategoryId.trim()
                ? "bg-white/[0.05] text-white/25 cursor-not-allowed"
                : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30"
              }`}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full border-2 border-emerald-400/40 border-t-emerald-400 animate-spin" />
                Chargement…
              </span>
            ) : (
              "Charger"
            )}
          </button>
        </div>
      </div>

      {/* Erreur */}
      {error && (
        <div className="rounded-xl bg-red-500/10 border border-red-500/20 px-3 py-2 text-xs text-red-400">
          ❌ {error}
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="space-y-2 animate-pulse">
          <div className="h-10 rounded-xl bg-white/[0.04]" />
          <div className="grid grid-cols-4 gap-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-16 rounded-xl bg-white/[0.04]" />
            ))}
          </div>
        </div>
      )}

      {/* Résultats */}
      {seasonData && !loading && (
        <div className="space-y-3">
          {/* Phase + rounds info */}
          <div className="flex items-center justify-between rounded-xl bg-black/20 border border-white/[0.06] px-4 py-2.5">
            <div className="space-y-0.5">
              <p className="text-[10px] text-white/25 uppercase tracking-widest">
                Prochain round
              </p>
              <p className="font-mono font-black text-white text-lg">
                Round <span className="text-emerald-400">{seasonData.nextRoundId}</span>
              </p>
            </div>
            <div className="text-right space-y-1">
              <PhaseTag phase={seasonData.nextPhase} />
              <p className="text-[10px] text-white/25">
                {seasonData.completedRounds}/{seasonData.totalRounds} rounds complétés
              </p>
            </div>
          </div>

          {/* Stats globales */}
          <div className="grid grid-cols-4 gap-2">
            <StatCell
              label="Moy. buts"
              value={seasonData.seasonSummary.avgGoalsPerMatch.toFixed(2)}
              color="text-white"
            />
            <StatCell
              label="BTTS"
              value={pct(seasonData.seasonSummary.bttsRate)}
              color="text-violet-400"
            />
            <StatCell
              label="Over 3.5"
              value={pct(seasonData.seasonSummary.over35Rate)}
              color={seasonData.seasonSummary.over35Rate >= 0.45 ? "text-orange-400" : "text-white/60"}
            />
            <StatCell
              label="Victoire dom."
              value={pct(seasonData.seasonSummary.homeWinRate)}
              color="text-emerald-400"
            />
          </div>

          {/* Phase breakdown */}
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="flex items-center justify-between rounded-lg bg-orange-500/[0.06] border border-orange-500/15 px-3 py-2">
              <span className="text-white/40">💥 Rounds Explosion</span>
              <span className="font-bold text-orange-400">
                {seasonData.seasonSummary.explosionRounds}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-red-500/[0.06] border border-red-500/15 px-3 py-2">
              <span className="text-white/40">🔒 Rounds Restriction</span>
              <span className="font-bold text-red-400">
                {seasonData.seasonSummary.restrictionRounds}
              </span>
            </div>
          </div>

          {/* Derniers rounds */}
          {seasonData.recentRounds.length > 0 && (
            <div>
              <p className="text-[10px] uppercase tracking-widest text-white/20 mb-2">
                5 derniers rounds
              </p>
              <div className="space-y-1">
                {seasonData.recentRounds.map((r) => (
                  <div
                    key={r.roundId}
                    className="flex items-center gap-3 rounded-lg bg-white/[0.02] border border-white/[0.05] px-3 py-1.5"
                  >
                    <span className="text-[11px] text-white/30 w-16 shrink-0">
                      Round {r.roundId}
                    </span>
                    <div className="flex-1 flex gap-3 text-[11px]">
                      <span className={r.avgGoals > 3.5 ? "text-orange-400 font-bold" : "text-white/50"}>
                        ⚽ {r.avgGoals.toFixed(2)}
                      </span>
                      <span className={r.over35Rate >= 0.45 ? "text-orange-400" : "text-white/30"}>
                        O3.5 {pct(r.over35Rate)}
                      </span>
                      <span className="text-white/30">
                        BTTS {pct(r.bttsRate)}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold
                        ${r.avgGoals > 3.2
                          ? "bg-orange-500/15 text-orange-400"
                          : r.avgGoals < 2.2
                          ? "bg-red-500/15 text-red-400"
                          : "bg-emerald-500/15 text-emerald-400"
                        }`}
                    >
                      {r.avgGoals > 3.2 ? "💥" : r.avgGoals < 2.2 ? "🔒" : "⚖️"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Cache info */}
          {seasonData.fromCache && (
            <p className="text-[10px] text-white/15 text-center">
              ⚡ Données depuis le cache — Actualiser pour forcer le rechargement
            </p>
          )}
        </div>
      )}
    </div>
  );
}
