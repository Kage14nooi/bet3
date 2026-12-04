import { HelpModule } from "@/components/modules/HelpModule";

export default function AidePage() {
  return (
    <div className="mx-auto max-w-[820px] space-y-6">
      <header className="border-b border-white/[0.08] pb-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-300/70">Bet261 · Virtual Football</p>
        <h1 className="mt-1 font-display text-4xl leading-none text-white sm:text-5xl">AIDE</h1>
        <p className="mt-2 text-xs text-white/50">
          Comprendre chaque résultat en quelques mots simples : Prédire, PrédiML, les picks sûrs, le tableau des écarts de cotes et les pages.
        </p>
      </header>
      <HelpModule />
    </div>
  );
}
