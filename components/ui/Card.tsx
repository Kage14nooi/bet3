import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  accent?: boolean;
}

export function Card({ className, accent, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-bg-card p-4 shadow-[0_10px_40px_rgba(4,6,24,0.35)] backdrop-blur-md",
        accent &&
          "border-accent-green/40 shadow-[0_0_0_1px_rgba(198,244,50,0.15),0_10px_40px_rgba(198,244,50,0.08)]",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardTitle({ className, children, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={cn("font-display text-2xl tracking-wide text-white mb-3", className)} {...props}>
      {children}
    </h3>
  );
}
