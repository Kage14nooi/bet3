import { MlModule } from "@/components/modules/MlModule";

export default function MlPage() {
  return (
    <div className="space-y-6">
      <header className="border-b border-white/[0.08] pb-5">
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
