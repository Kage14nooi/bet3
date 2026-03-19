"use client";

import { Card, CardTitle } from "@/components/ui/Card";
import { formatPct } from "@/lib/utils";
import type { AnalysisResult } from "@/types";
export function AnalysisCard({ analysis: a }: { analysis: AnalysisResult }) {
  // Sécuriser top_scores
  const topScores = Array.isArray(a.top_scores) ? a.top_scores : [];
  const maxScore = topScores[0]?.count || 1;

  // Sécuriser top_teams
  const topTeams = Array.isArray(a.top_teams) ? a.top_teams : [];

  // Sécuriser recommendations
  const recommendations = Array.isArray(a.recommendations)
    ? a.recommendations
    : [];

  return (
    <div className="flex flex-col gap-3 animate-fade-up">
      {/* Stats globales */}
      <Card accent>
        <CardTitle>Résultats globaux</CardTitle>
        <div className="grid grid-cols-3 gap-2 mb-4">
          {[
            {
              label: "Domicile",
              value: formatPct(a.home_win_pct),
              color: "text-accent-green",
            },
            {
              label: "Nul",
              value: formatPct(a.draw_pct),
              color: "text-accent-yellow",
            },
            {
              label: "Extérieur",
              value: formatPct(a.away_win_pct),
              color: "text-accent-blue",
            },
          ].map((s) => (
            <div key={s.label} className="text-center bg-bg rounded-xl p-3">
              <p className={`font-display text-2xl ${s.color}`}>{s.value}</p>
              <p className="text-xs text-white/40 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2 text-center text-xs border-t border-border pt-3">
          <div>
            <p className="text-white/40">Moy/match</p>
            <p className="text-white font-bold mt-0.5">
              {a.avg_goals_per_match?.toFixed(2) ?? "0.00"}
            </p>
          </div>
          <div>
            <p className="text-white/40">Dom. moy</p>
            <p className="text-accent-green font-bold mt-0.5">
              {a.avg_home_goals?.toFixed(2) ?? "0.00"}
            </p>
          </div>
          <div>
            <p className="text-white/40">Ext. moy</p>
            <p className="text-accent-blue font-bold mt-0.5">
              {a.avg_away_goals?.toFixed(2) ?? "0.00"}
            </p>
          </div>
        </div>
      </Card>

      {/* Top scores */}
      <Card>
        <CardTitle>Top Scores</CardTitle>
        <div className="flex flex-col gap-2">
          {topScores.slice(0, 7).map((s) => (
            <div key={s.score} className="flex items-center gap-3">
              <span className="font-display text-accent-green text-lg w-10 shrink-0">
                {s.score}
              </span>
              <div className="flex-1 bg-bg rounded-full h-2 overflow-hidden">
                <div
                  className="h-full bg-accent-green/70 rounded-full transition-all"
                  style={{ width: `${(s.count / maxScore) * 100}%` }}
                />
              </div>
              <span className="text-xs text-white/40 w-8 text-right">
                ×{s.count}
              </span>
            </div>
          ))}
          {topScores.length === 0 && (
            <p className="text-xs text-white/40">Aucun score disponible</p>
          )}
        </div>
      </Card>

      {/* Top équipes */}
      <Card>
        <CardTitle>Top Équipes</CardTitle>
        {topTeams.length > 0 ? (
          topTeams.map((t, i) => (
            <div
              key={t.team}
              className="flex items-center gap-3 py-2 border-b border-border last:border-0"
            >
              <span className="text-white/30 text-xs w-5 shrink-0">
                #{i + 1}
              </span>
              <span className="flex-1 text-sm text-white truncate">
                {t.team}
              </span>
              <span className="text-xs font-bold text-accent-green">
                {t.wins}V
              </span>
              <span className="text-xs text-white/30 ml-2">
                {t.goals_scored ?? 0} buts
              </span>
            </div>
          ))
        ) : (
          <p className="text-xs text-white/40">Aucune équipe disponible</p>
        )}
      </Card>

      {/* Patterns & Recommandations */}
      <Card>
        <CardTitle>Patterns détectés</CardTitle>
        <p className="text-sm text-white/60 leading-relaxed mb-3">
          {a.patterns ?? "Aucune donnée"}
        </p>
        <div className="flex flex-col gap-2">
          {recommendations.map((r, i) => (
            <div key={i} className="flex gap-2 text-xs text-white/50">
              <span className="text-accent-green shrink-0 mt-0.5">→</span>
              <span>{r}</span>
            </div>
          ))}
          {recommendations.length === 0 && (
            <p className="text-xs text-white/40">Aucune recommandation</p>
          )}
        </div>
      </Card>
    </div>
  );
}
