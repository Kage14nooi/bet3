import { AuditModule } from "@/components/audit/AuditModule";

export const metadata = { title: "Audit du générateur · VFL Predictor" };

export default function AuditPage() {
  return (
    <div className="space-y-6">
      <header className="border-b border-white/[0.08] pb-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-300/70">Bet261 · Virtual Football</p>
        <h1 className="mt-1 font-display text-4xl leading-none text-white sm:text-5xl">AUDIT DU GÉNÉRATEUR</h1>
        <p className="mt-3 max-w-3xl text-[12px] leading-relaxed text-white/55">
          Étude statistique des matchs virtuels archivés : qualité des données, dépendances dans le temps, distributions, cotes, ruptures.
          Page indépendante, en lecture seule : aucune donnée n&apos;est modifiée. Une anomalie statistique n&apos;est pas une preuve de rentabilité.
        </p>
      </header>
      <AuditModule />
    </div>
  );
}
