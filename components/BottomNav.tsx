"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/upload-results",  label: "Résultats", icon: "📊" },
  { href: "/upload-fixtures", label: "Fixtures",  icon: "🗓️" },
  { href: "/dashboard",       label: "Dashboard", icon: "🔮" },
  { href: "/ml",              label: "ML",        icon: "🧠" },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50">
      <div className="max-w-[430px] mx-auto bg-bg-card/95 backdrop-blur-md border-t border-border flex">
        {tabs.map((tab) => {
          const active = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex-1 flex flex-col items-center gap-0.5 py-3 text-xs font-medium transition-colors",
                active ? "text-accent-green" : "text-white/30 hover:text-white/60"
              )}
            >
              <span className="text-xl leading-none">{tab.icon}</span>
              <span className="text-[10px] mt-0.5">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
