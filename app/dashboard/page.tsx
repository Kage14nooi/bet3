import Link from "next/link";
import { DashboardModule } from "@/components/modules/DashboardModule";
import { OpportunitesLive } from "@/components/modules/OpportunitesBlock";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-300/70">
            Bet261 · Virtual Football
          </p>
          <h1 className="mt-1 font-display text-4xl leading-none text-white sm:text-5xl">
            PRÉDICTIONS
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/ml"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 text-[10px] font-medium uppercase tracking-wide text-white/80 hover:bg-white/10"
          >
            🧠 Machine learning
          </Link>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/15 bg-emerald-300/[0.06] px-3 py-1.5 text-[10px] font-medium uppercase tracking-wide text-emerald-200/80">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
            Données synchronisées automatiquement
          </div>
        </div>
      </header>
      <OpportunitesLive />
      <DashboardModule />
    </div>
  );
}
