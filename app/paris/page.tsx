import Link from "next/link";
import { ParisModule } from "@/components/modules/ParisModule";

export default function ParisPage() {
  return (
    <div className="mx-auto max-w-[820px] space-y-6">
      <header className="border-b border-white/[0.08] pb-5">
        <div className="mb-3 flex flex-wrap gap-2">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[11px] font-medium text-white/70 transition-colors hover:border-white/30 hover:bg-white/[0.1] hover:text-white"
          >
            ← Prédictions
          </Link>
          <Link
            href="/ml"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[11px] font-medium text-white/70 transition-colors hover:border-white/30 hover:bg-white/[0.1] hover:text-white"
          >
            Machine learning
          </Link>
        </div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-green/80">Paris sûrs · round à venir</p>
        <h1 className="mt-1 font-display text-4xl leading-none text-gradient sm:text-5xl">3 PARIS PAR MATCH</h1>
        <p className="mt-2 text-xs text-white/50">
          Pour chaque match du prochain round : Plus de 1,5 buts (≈ 83 %), double chance (≈ 81 %) et favori à 60 % et
          plus (≈ 70 %). Mise à jour automatique : à vous de décider.
        </p>
      </header>
      <ParisModule />
    </div>
  );
}
