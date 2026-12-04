"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const tabs = [
  {
    href: "/dashboard",
    label: "Prédictions",
    icon: "🔮",
    active: "bg-accent-green/20 text-accent-green",
  },
  {
    href: "/ml",
    label: "Machine learning",
    icon: "🧠",
    active: "bg-accent-violet/25 text-accent-violet",
  },
];

/** Menu fixe en bas de l'écran : passer des prédictions au machine learning en un geste. */
export function BottomNav() {
  const pathname = usePathname() ?? "";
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
              className={cn(
                "flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold transition-all duration-200",
                active ? tab.active : "text-white/50 hover:bg-white/[0.06] hover:text-white/80",
              )}
            >
              <span className="text-base leading-none">{tab.icon}</span>
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
