"use client";

import { useEffect, useState } from "react";

/** Compte à rebours jusqu'au coup d'envoi du prochain round. */
export function RoundCountdown({ target }: { target?: string }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (!target || now === null) {
    return (
      <div className="rounded-2xl border border-border bg-bg-card px-4 py-3 text-center">
        <p className="text-[10px] uppercase tracking-widest text-white/45">Prochain round</p>
        <p className="font-display text-3xl text-white/40">--:--</p>
      </div>
    );
  }

  const seconds = Math.floor((new Date(target).getTime() - now) / 1000);
  const live = seconds <= 0;
  const mm = String(Math.floor(Math.max(0, seconds) / 60)).padStart(2, "0");
  const ss = String(Math.max(0, seconds) % 60).padStart(2, "0");
  const urgent = !live && seconds <= 30;

  return (
    <div
      className={`rounded-2xl border px-4 py-3 text-center ${
        live
          ? "border-accent-pink/40 bg-accent-pink/10"
          : urgent
            ? "border-accent-amber/50 bg-accent-amber/10"
            : "border-accent-green/30 bg-accent-green/[0.07]"
      }`}
    >
      <p className="text-[10px] uppercase tracking-widest text-white/55">
        {live ? "Round en cours" : "Coup d'envoi dans"}
      </p>
      <p
        className={`font-display text-4xl leading-none tabular-nums ${
          live ? "text-accent-pink" : urgent ? "text-accent-amber" : "text-accent-green"
        }`}
      >
        {live ? "LIVE" : `${mm}:${ss}`}
      </p>
    </div>
  );
}
