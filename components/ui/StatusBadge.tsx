import { cn } from "@/lib/utils";

type Status = "success" | "warning" | "error" | "info";

const config: Record<Status, { bg: string; text: string; icon: string }> = {
  success: { bg: "bg-accent-green/10 border-accent-green/30", text: "text-accent-green", icon: "✓" },
  warning: { bg: "bg-yellow-500/10 border-yellow-500/30", text: "text-yellow-400", icon: "⚠" },
  error:   { bg: "bg-red-500/10 border-red-500/30",         text: "text-red-400",    icon: "✗" },
  info:    { bg: "bg-blue-500/10 border-blue-500/30",        text: "text-blue-400",   icon: "ℹ" },
};

export function StatusBadge({
  status,
  message,
  className,
}: {
  status: Status;
  message: string;
  className?: string;
}) {
  const c = config[status];
  return (
    <div className={cn("flex items-start gap-2 px-3 py-2.5 rounded-xl border text-xs font-medium", c.bg, className)}>
      <span className={cn("shrink-0 font-bold", c.text)}>{c.icon}</span>
      <span className={c.text}>{message}</span>
    </div>
  );
}
