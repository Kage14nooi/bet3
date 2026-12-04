import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Accent = "green" | "blue" | "violet" | "amber" | "pink";

const ACCENTS: Record<Accent, { bar: string; icon: string; open: string; chev: string }> = {
  green: {
    bar: "before:bg-accent-green",
    icon: "from-accent-green/35 to-accent-green/5 text-accent-green",
    open: "open:border-accent-green/40 open:shadow-[0_0_30px_rgba(198,244,50,0.08)]",
    chev: "group-open:bg-accent-green/20 group-open:text-accent-green",
  },
  blue: {
    bar: "before:bg-accent-blue",
    icon: "from-accent-blue/35 to-accent-blue/5 text-accent-blue",
    open: "open:border-accent-blue/40 open:shadow-[0_0_30px_rgba(56,225,255,0.08)]",
    chev: "group-open:bg-accent-blue/20 group-open:text-accent-blue",
  },
  violet: {
    bar: "before:bg-accent-violet",
    icon: "from-accent-violet/40 to-accent-violet/5 text-accent-violet",
    open: "open:border-accent-violet/40 open:shadow-[0_0_30px_rgba(139,123,255,0.1)]",
    chev: "group-open:bg-accent-violet/20 group-open:text-accent-violet",
  },
  amber: {
    bar: "before:bg-accent-amber",
    icon: "from-accent-amber/35 to-accent-amber/5 text-accent-amber",
    open: "open:border-accent-amber/40 open:shadow-[0_0_30px_rgba(255,200,87,0.08)]",
    chev: "group-open:bg-accent-amber/20 group-open:text-accent-amber",
  },
  pink: {
    bar: "before:bg-accent-pink",
    icon: "from-accent-pink/35 to-accent-pink/5 text-accent-pink",
    open: "open:border-accent-pink/40 open:shadow-[0_0_30px_rgba(255,111,177,0.08)]",
    chev: "group-open:bg-accent-pink/20 group-open:text-accent-pink",
  },
};

/**
 * Section repliable (sans JS, accessible au clavier) : l'essentiel reste dans le
 * titre / résumé, le reste s'ouvre à la demande.
 */
export function Collapsible({
  title,
  summary,
  icon,
  accent = "violet",
  defaultOpen = false,
  className,
  children,
}: {
  title: ReactNode;
  summary?: ReactNode;
  icon?: ReactNode;
  accent?: Accent;
  defaultOpen?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const a = ACCENTS[accent];
  return (
    <details
      open={defaultOpen}
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-border bg-bg-card backdrop-blur-md transition-all duration-300",
        "before:absolute before:inset-y-0 before:left-0 before:w-1 before:opacity-60 group-open:before:opacity-100",
        "hover:border-border-bright",
        a.bar,
        a.open,
        className,
      )}
    >
      <summary className="flex cursor-pointer list-none items-center gap-3 py-3.5 pl-5 pr-4 [&::-webkit-details-marker]:hidden">
        {icon && (
          <span
            aria-hidden
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-xl",
              a.icon,
            )}
          >
            {icon}
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block font-display text-xl leading-tight tracking-wide text-white">
            {title}
          </span>
          {summary && (
            <span className="mt-0.5 block text-[11px] leading-snug text-white/55">{summary}</span>
          )}
        </span>
        <span
          aria-hidden
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-white/60 transition-all duration-300 group-open:rotate-180",
            a.chev,
          )}
        >
          ▾
        </span>
      </summary>
      <div className="animate-fade-up border-t border-white/[0.08] px-5 pb-5 pt-4">{children}</div>
    </details>
  );
}
