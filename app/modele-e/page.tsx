import Link from "next/link";
import { ModeleEModule } from "@/components/modeleE/ModeleEModule";

export const metadata = { title: "Prédiction modèle E · VFL Predictor" };

export default function ModeleEPage() {
  return (
    <div className="mx-auto max-w-[820px] space-y-6">
      <header className="border-b border-white/[0.08] pb-5">
        <div className="mb-3 flex flex-wrap gap-2">
          <Link href="/dashboard" className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[11px] font-medium text-white/70 transition-colors hover:border-white/30 hover:bg-white/[0.1] hover:text-white">← Prédictions</Link>
          <Link href="/audit" className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[11px] font-medium text-white/70 transition-colors hover:border-white/30 hover:bg-white/[0.1] hover:text-white">Audit du générateur</Link>
        </div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-violet/80">Modèle E · round à venir</p>
        <h1 className="mt-1 font-display text-4xl leading-none text-gradient sm:text-5xl">PRÉDICTION DES SCORES</h1>
        <p className="mt-2 text-xs text-white/50">
          Probabilités de buts et de scores pour chaque match du prochain round, issues du modèle E : résultat d&apos;après les cotes, scores réellement observés pour des matchs comparables, forces d&apos;attaque et de défense de chaque équipe. Lecture seule : aucune donnée n&apos;est modifiée.
        </p>
      </header>
      <ModeleEModule />
    </div>
  );
}
