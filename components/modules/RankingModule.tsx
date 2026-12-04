"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface Team {
  name: string;
  points: number;
  position: number;
  history: ("Won" | "Draw" | "Lost")[];
  won: number;
  lost: number;
  draw: number;
}

const REFRESH_MS = 10_000; // classement en direct, comme sur Bet261

// Pastille d'équipe : initiales sur un fond de couleur stable (pas de logos dans l'API).
const BADGE_COLORS = ["#c0392b", "#2980b9", "#8e44ad", "#16a085", "#d35400", "#2c3e50", "#27ae60", "#b9770e", "#7f8c8d", "#1f618d"];
function colorFor(name: string) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return BADGE_COLORS[h % BADGE_COLORS.length];
}
function initials(name: string) {
  const parts = name.replace(/\./g, "").split(/\s+/).filter(Boolean);
  return (parts.length > 1 ? parts[0][0] + parts[1][0] : parts[0].slice(0, 2)).toUpperCase();
}

function Result({ r }: { r: "Won" | "Draw" | "Lost" }) {
  const style =
    r === "Won"
      ? { bg: "#1b9e57", glyph: "✓", label: "Victoire" }
      : r === "Draw"
        ? { bg: "#bdbdbd", glyph: "−", label: "Match nul" }
        : { bg: "#e05b5b", glyph: "✕", label: "Défaite" };
  return (
    <span
      title={style.label}
      aria-label={style.label}
      className="flex h-[22px] w-[22px] items-center justify-center rounded-full text-[13px] font-bold leading-none text-white"
      style={{ background: style.bg }}
    >
      {style.glyph}
    </span>
  );
}

export function RankingModule() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [moves, setMoves] = useState<Record<string, { delta: number; at: number }>>({});
  const previous = useRef<Record<string, number>>({});

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/ranking", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Erreur de classement.");
      const list: Team[] = json.teams ?? [];
      // Flèches de mouvement par rapport au classement précédent.
      const now = Date.now();
      const prev = previous.current;
      if (Object.keys(prev).length) {
        setMoves((old) => {
          const next = { ...old };
          for (const t of list) {
            const was = prev[t.name];
            if (was !== undefined && was !== t.position) next[t.name] = { delta: was - t.position, at: now };
          }
          return next;
        });
      }
      previous.current = Object.fromEntries(list.map((t) => [t.name, t.position]));
      setTeams(list);
      setUpdatedAt(new Date());
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur de classement.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const id = setInterval(() => void load(), REFRESH_MS);
    return () => clearInterval(id);
  }, [load]);

  const now = Date.now();

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3 px-1">
        <span className="inline-flex items-center gap-2 rounded-full border border-accent-green/30 bg-accent-green/10 px-3 py-1 text-[11px] text-white/70">
          <span className="h-2 w-2 animate-pulse-soft rounded-full bg-accent-green" />
          En direct
          {updatedAt && (
            <span className="text-white/45">
              · {updatedAt.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
            </span>
          )}
        </span>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className="flex items-center gap-1.5 rounded-full border border-border bg-white/[0.06] px-3 py-1.5 text-[11px] font-medium text-white/70 transition-all hover:border-border-bright hover:bg-white/[0.1] hover:text-white disabled:opacity-50"
        >
          <span className={loading ? "animate-spin" : ""}>🔄</span> Actualiser
        </button>
      </div>

      {error && (
        <p className="rounded-xl border border-accent-pink/40 bg-accent-pink/10 px-3 py-2 text-xs text-accent-pink">{error}</p>
      )}

      {/* Reproduction du tableau de classement de Bet261 */}
      <div className="overflow-hidden rounded-xl bg-white text-[#1d1d1f] shadow-[0_10px_40px_rgba(4,6,24,0.45)]">
        <div className="grid grid-cols-[2rem_minmax(0,1fr)_3rem_9.5rem] items-center gap-x-2 bg-[#ececec] px-3 py-2.5 text-[13px] font-semibold text-[#555] sm:grid-cols-[2.5rem_minmax(0,1fr)_3.5rem_11rem] sm:px-4">
          <span />
          <span />
          <span className="text-right">Pts</span>
          <span className="pl-3">Historique</span>
        </div>

        {teams.length === 0 && !error && <p className="px-4 py-8 text-center text-sm text-[#777]">Chargement du classement…</p>}

        {teams.map((t) => {
          const mv = moves[t.name];
          const recent = mv && now - mv.at < 60_000 ? mv.delta : 0;
          return (
            <div
              key={t.name}
              className="grid grid-cols-[2rem_minmax(0,1fr)_3rem_9.5rem] items-center gap-x-2 border-b border-[#e8e8e8] px-3 py-[9px] last:border-b-0 sm:grid-cols-[2.5rem_minmax(0,1fr)_3.5rem_11rem] sm:px-4"
            >
              <span className="text-[14px] font-semibold text-[#7a7a7a]">{t.position}</span>
              <span className="flex min-w-0 items-center gap-2.5">
                <span
                  className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white"
                  style={{ background: colorFor(t.name) }}
                >
                  {initials(t.name)}
                </span>
                <span className="truncate text-[14px] font-bold">{t.name}</span>
                {recent !== 0 && (
                  <span className={`text-[10px] font-bold ${recent > 0 ? "text-[#1b9e57]" : "text-[#e05b5b]"}`}>
                    {recent > 0 ? "▲" : "▼"}
                    {Math.abs(recent)}
                  </span>
                )}
              </span>
              <span className="text-right text-[14px]">{t.points}</span>
              <span className="flex gap-[6px] pl-3">
                {t.history.map((r, i) => (
                  <Result key={i} r={r} />
                ))}
              </span>
            </div>
          );
        })}
      </div>

      <p className="px-1 text-[10px] leading-relaxed text-white/35">
        Classement officiel de la saison en cours (3 points la victoire, 1 le nul), actualisé toutes les 10 secondes. L&apos;historique
        montre les 5 derniers matchs, le plus récent à gauche.
      </p>
    </div>
  );
}
