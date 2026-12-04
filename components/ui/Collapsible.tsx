import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Section repliable (sans JS, accessible au clavier) : l'essentiel reste dans le
 * titre / résumé, le reste s'ouvre à la demande.
 */
export function Collapsible({
  title,
  summary,
  defaultOpen = false,
  className,
  children,
}: {
  title: ReactNode;
  summary?: ReactNode;
  defaultOpen?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <details
      open={defaultOpen}
      className={cn(
        "group rounded-2xl border border-border bg-bg-card backdrop-blur-md transition-colors open:border-border-bright",
        className,
      )}
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <span className="block font-display text-xl tracking-wide text-white">
            {title}
          </span>
          {summary && (
            <span className="mt-0.5 block text-[11px] text-white/55">{summary}</span>
          )}
        </span>
        <span
          aria-hidden
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-white/60 transition-transform group-open:rotate-180"
        >
          ▾
        </span>
      </summary>
      <div className="border-t border-white/[0.08] px-4 pb-4 pt-3">{children}</div>
    </details>
  );
}
