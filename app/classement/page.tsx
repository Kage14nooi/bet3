import { RankingModule } from "@/components/modules/RankingModule";

export default function ClassementPage() {
  return (
    <div className="mx-auto max-w-[820px] space-y-6">
      <header className="border-b border-white/[0.08] pb-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-300/70">
          Bet261 · Virtual Football
        </p>
        <h1 className="mt-1 font-display text-4xl leading-none text-white sm:text-5xl">CLASSEMENT</h1>
        <p className="mt-2 text-xs text-white/50">Le classement de la saison en cours, en temps réel.</p>
      </header>
      <RankingModule />
    </div>
  );
}
