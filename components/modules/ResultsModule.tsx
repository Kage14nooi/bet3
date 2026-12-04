"use client";

import { useCallback, useEffect, useState } from "react";
import type { ResultRound } from "@/lib/sportyApi";

const REFRESH_MS = 5_000; // l'API publie un round une fois TERMINE (~90 s apres le depart)
const RESULT_DELAY_S = 90; // delai typique entre le depart d'un round et la publication de ses scores
const ROUNDS = 6;

interface PendingRound {
  roundNumber: number;
  start: number;
  matches: { home: string; away: string }[];
}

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
function Badge({ name }: { name: string }) {
  return (
    <span
      className="mt-0.5 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full text-[8px] font-bold text-white"
      style={{ background: colorFor(name) }}
    >
      {initials(name)}
    </span>
  );
}

function title(roundNumber: number, startMs: number) {
  const d = new Date(startMs);
  const time = d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  const same = d.toDateString() === new Date().toDateString();
  const day = same ? "Aujourd'hui" : d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" });
  return `Journée ${roundNumber} - ${day} ${time}`;
}

const minutes = (list: number[]) => list.map((m) => `${m}'`).join(" ");

export function ResultsModule() {
  const [rounds, setRounds] = useState<ResultRound[]>([]);
  const [pending, setPending] = useState<PendingRound | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [resRes, fxRes] = await Promise.all([
        fetch(`/api/results?take=${ROUNDS}`, { cache: "no-store" }),
        fetch("/api/fixtures", { cache: "no-store" }).catch(() => null),
      ]);
      const json = await resRes.json();
      if (!resRes.ok) throw new Error(json.error ?? "Erreur de résultats.");
      const list: ResultRound[] = json.rounds ?? [];
      setRounds(list);

      // Round en cours : demarre, mais pas encore publie dans les resultats.
      let fx: { round: number; scheduledAt: string; home: string; away: string }[] = [];
      try {
        fx = fxRes && fxRes.ok ? ((await fxRes.json()).fixtures ?? []) : [];
      } catch {
        fx = [];
      }
      const t = Date.now();
      setPending((old) => {
        let candidate: PendingRound | null = old;
        if (fx.length) {
          const start = new Date(fx[0].scheduledAt).getTime();
          if (start <= t + 1000) {
            candidate = { roundNumber: fx[0].round, start, matches: fx.map((f) => ({ home: f.home, away: f.away })) };
          }
        }
        if (!candidate) return null;
        const latestStart = list[0] ? new Date(list[0].expectedStart).getTime() : 0;
        const published = candidate.start <= latestStart;
        const tooOld = t - candidate.start > 200_000;
        return published || tooOld ? null : candidate;
      });
      setUpdatedAt(new Date());
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur de résultats.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const id = setInterval(() => void load(), REFRESH_MS);
    return () => clearInterval(id);
  }, [load]);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const remaining = pending ? Math.max(0, RESULT_DELAY_S - Math.floor((now - pending.start) / 1000)) : 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3 px-1">
        <span className="inline-flex items-center gap-2 rounded-full border border-accent-green/30 bg-accent-green/10 px-3 py-1 text-[11px] text-white/70">
          <span className="h-2 w-2 animate-pulse-soft rounded-full bg-accent-green" />
          {pending ? "Match en cours" : "En direct"}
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

      {error && <p className="rounded-xl border border-accent-pink/40 bg-accent-pink/10 px-3 py-2 text-xs text-accent-pink">{error}</p>}

      {!rounds.length && !pending && !error && (
        <p className="rounded-xl bg-white px-4 py-8 text-center text-sm text-[#777]">
          Aucun résultat pour le moment (changement de saison). Le prochain round arrive dans quelques minutes.
        </p>
      )}

      {/* Round en cours : l'API publie les scores une fois le round terminé */}
      {pending && (
        <div className="overflow-hidden rounded-xl bg-white text-[#1d1d1f] shadow-[0_10px_40px_rgba(4,6,24,0.45)]">
          <div className="flex items-center justify-between bg-[#ececec] px-4 py-2 text-[13px] font-semibold text-[#555]">
            <span>{title(pending.roundNumber, pending.start)}</span>
            <span className="rounded-full bg-[#e05b5b] px-2 py-0.5 text-[10px] font-bold text-white">
              EN COURS{remaining > 0 ? ` · scores dans ~${remaining}s` : " · scores imminents"}
            </span>
          </div>
          {pending.matches.map((m) => (
            <div
              key={m.home + m.away}
              className="grid grid-cols-[22px_minmax(0,1fr)_62px_minmax(0,1fr)_22px] items-center gap-x-2 border-b border-[#e8e8e8] px-2.5 py-2.5 last:border-b-0 sm:px-4"
            >
              <Badge name={m.home} />
              <p className="truncate text-right text-[14px] font-bold leading-tight">{m.home}</p>
              <div className="rounded-[5px] bg-[#9a9a9a] px-2 py-[5px] text-center text-[15px] font-bold leading-none text-white">– : –</div>
              <p className="truncate text-left text-[14px] font-bold leading-tight">{m.away}</p>
              <Badge name={m.away} />
            </div>
          ))}
        </div>
      )}

      {/* Reproduction de la page « Résultats » de Bet261 */}
      {rounds.map((r) => (
        <div key={`${r.roundNumber}-${r.expectedStart}`} className="overflow-hidden rounded-xl bg-white text-[#1d1d1f] shadow-[0_10px_40px_rgba(4,6,24,0.45)]">
          <div className="bg-[#ececec] px-4 py-2 text-center text-[13px] font-semibold text-[#555]">
            {title(r.roundNumber, new Date(r.expectedStart).getTime())}
          </div>
          {r.matches.map((m) => (
            <div
              key={m.home + m.away}
              className="grid grid-cols-[22px_minmax(0,1fr)_62px_minmax(0,1fr)_22px] items-start gap-x-2 border-b border-[#e8e8e8] px-2.5 py-2.5 last:border-b-0 sm:px-4"
            >
              <Badge name={m.home} />
              <div className="min-w-0 text-right">
                <p className="truncate text-[14px] font-bold leading-tight">{m.home}</p>
                <p className="mt-0.5 min-h-[14px] text-[11px] leading-tight text-[#555]">{minutes(m.homeGoals)}</p>
              </div>
              <div className="text-center">
                <div className="rounded-[5px] bg-[#444] px-2 py-[5px] text-[15px] font-bold leading-none tabular-nums text-white">
                  {m.homeScore} : {m.awayScore}
                </div>
                <p className="mt-1 text-[11px] leading-none text-[#666]">
                  MT: {m.halfTime ? `${m.halfTime[0]}:${m.halfTime[1]}` : "–"}
                </p>
              </div>
              <div className="min-w-0 text-left">
                <p className="truncate text-[14px] font-bold leading-tight">{m.away}</p>
                <p className="mt-0.5 min-h-[14px] text-[11px] leading-tight text-[#555]">{minutes(m.awayGoals)}</p>
              </div>
              <Badge name={m.away} />
            </div>
          ))}
        </div>
      ))}

      <p className="px-1 text-[10px] leading-relaxed text-white/35">
        Résultats officiels, actualisés toutes les 5 secondes. L&apos;API publie un round une fois terminé (environ 90 secondes après le
        départ), avec le score final et les minutes des buts. MT : score à la mi-temps.
      </p>
    </div>
  );
}
