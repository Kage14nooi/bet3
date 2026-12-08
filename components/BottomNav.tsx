"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const tabs = [
  {
    href: "/dashboard",
    label: "Prédictions",
    short: "Prédictions",
    icon: "🔮",
    active: "bg-accent-green/20 text-accent-green",
  },
  {
    href: "/paris",
    label: "3 paris",
    short: "3 paris",
    icon: "🎯",
    active: "bg-accent-green/20 text-accent-green",
  },
  {
    href: "/resultats",
    label: "Résultats",
    short: "Résultats",
    icon: "⚽",
    active: "bg-accent-blue/20 text-accent-blue",
  },
  {
    href: "/classement",
    label: "Classement",
    short: "Classement",
    icon: "🏆",
    active: "bg-accent-amber/20 text-accent-amber",
  },
  {
    href: "/ml",
    label: "Machine learning",
    short: "ML",
    icon: "🧠",
    active: "bg-accent-violet/25 text-accent-violet",
  },
  {
    href: "/modele-e",
    label: "Modèle E",
    short: "Modèle E",
    icon: "🧪",
    active: "bg-accent-violet/25 text-accent-violet",
  },
  {
    href: "/audit",
    label: "Audit",
    short: "Audit",
    icon: "🔬",
    active: "bg-accent-blue/20 text-accent-blue",
  },
  {
    href: "/aide",
    label: "Aide",
    short: "Aide",
    icon: "❓",
    active: "bg-accent-pink/20 text-accent-pink",
  },
];

type Dot = "opportunity" | "watch" | null;

/** Menu fixe en bas de l'écran : passer des prédictions au machine learning en un geste. */
export function BottomNav() {
  const pathname = usePathname() ?? "";
  const [dot, setDot] = useState<Dot>(null);

  // Pastille sur l'onglet ML quand le système a repéré une opportunité ou un cas à surveiller.
  useEffect(() => {
    let active = true;
    const load = () =>
      fetch("/api/ml", { cache: "no-store" })
        .then((r) => r.json())
        .then((j) => {
          if (!active) return;
          const alerts: { level: string }[] = j?.latest?.result?.patterns?.alerts ?? [];
          setDot(
            alerts.some((a) => a.level === "opportunity")
              ? "opportunity"
              : alerts.some((a) => a.level === "watch")
                ? "watch"
                : null,
          );
        })
        .catch(() => {});
    load();
    const id = setInterval(load, 120_000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, []);

  return (
    <nav
      aria-label="Navigation principale"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
    >
      <div className="pointer-events-auto flex gap-1 rounded-full border border-border-bright bg-[#0a0d1f]/85 p-1.5 shadow-[0_10px_40px_rgba(4,6,24,0.6)] backdrop-blur-xl">
        {tabs.map((tab) => {
          const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              aria-label={tab.label}
              className={cn(
                "relative flex items-center gap-1.5 rounded-full px-3 py-2.5 text-xs font-semibold transition-all duration-200 sm:gap-2 sm:px-4",
                active ? tab.active : "text-white/50 hover:bg-white/[0.06] hover:text-white/80",
              )}
            >
              <span className="text-base leading-none">{tab.icon}</span>
              <span className={active ? "sm:hidden" : "hidden"}>{tab.short}</span>
              <span className="hidden sm:inline">{tab.label}</span>
              {tab.href === "/ml" && dot && (
                <span
                  aria-label={dot === "opportunity" ? "Opportunité détectée" : "Cas à surveiller"}
                  className={cn(
                    "absolute right-2 top-1.5 h-2.5 w-2.5 rounded-full ring-2 ring-[#0a0d1f]",
                    dot === "opportunity" ? "animate-pulse-soft bg-accent-green" : "bg-accent-amber",
                  )}
                />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
