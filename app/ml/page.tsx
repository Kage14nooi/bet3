import Link from "next/link";
import { MlModule } from "@/components/modules/MlModule";

export default function MlPage() {
  return (
    <div className="mx-auto max-w-[820px] space-y-6">
      <header className="border-b border-white/[0.08] pb-5">
        <div className="mb-3 flex flex-wrap gap-2">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[11px] font-medium text-white/70 transition-colors hover:border-white/30 hover:bg-white/[0.1] hover:text-white"
          >
            ← Dashboard
          </Link>
          <Link
            href="/radar"
            className="inline-flex items-center gap-1.5 rounded-full border border-accent-violet/50 bg-accent-violet/20 px-3 py-1.5 text-[11px] font-semibold text-accent-violet transition-colors hover:bg-accent-violet/30"
          >
            🎯 Prédictions ML du round →
          </Link>
        </div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-300/70">
          Apprentissage automatique
        </p>
        <h1 className="mt-1 font-display text-4xl leading-none text-white sm:text-5xl">
          MACHINE LEARNING
        </h1>
        <p className="mt-2 text-xs text-white/50">
          Le modèle se réentraîne seul sur l&apos;archive Neon et se mesure sur des matchs jamais vus.
        </p>
      </header>
      <MlModule />
    </div>
  );
}
