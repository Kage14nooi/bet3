import Link from "next/link";
import { RadarModule } from "@/components/modules/RadarModule";

export default function RadarPage() {
  return (
    <div className="mx-auto max-w-[820px] space-y-6">
      <header className="border-b border-white/[0.08] pb-5">
        <div className="mb-3 flex flex-wrap gap-2">
          <Link
            href="/ml"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[11px] font-medium text-white/70 transition-colors hover:border-white/30 hover:bg-white/[0.1] hover:text-white"
          >
            ← Machine learning
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[11px] font-medium text-white/70 transition-colors hover:border-white/30 hover:bg-white/[0.1] hover:text-white"
          >
            Dashboard
          </Link>
        </div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-violet/80">
          Machine learning · round à venir
        </p>
        <h1 className="mt-1 font-display text-4xl leading-none text-gradient sm:text-5xl">PRÉDICTIONS ML</h1>
        <p className="mt-2 text-xs text-white/50">
          Les prédictions du modèle appris pour chaque match du round qui arrive, avec les schémas et opportunités que
          chaque match suit. Mise à jour automatique à chaque nouveau round : à vous de décider.
        </p>
      </header>
      <RadarModule />
    </div>
  );
}
