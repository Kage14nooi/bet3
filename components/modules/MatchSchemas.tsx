import type { FixtureAlertHit } from "@/lib/ml/patterns";
import type { DrawLead } from "@/lib/ml/drawLead";

// Affichage commun des "schémas suivis" par un match (pastilles, ligne d'écart de cotes, détail).
// Utilisé dans les blocs de prédiction de chaque match.

const LEVEL = {
  opportunity: { emoji: "🚨", tag: "OPPORTUNITÉ", chip: "border-accent-green/50 bg-accent-green/15 text-accent-green", box: "border-accent-green/50 bg-accent-green/[0.08]", pill: "bg-accent-green/25 text-accent-green" },
  solid: { emoji: "✅", tag: "CONSTAT SOLIDE", chip: "border-accent-blue/40 bg-accent-blue/15 text-accent-blue", box: "border-accent-blue/40 bg-accent-blue/[0.07]", pill: "bg-accent-blue/25 text-accent-blue" },
  watch: { emoji: "👀", tag: "À SURVEILLER", chip: "border-accent-amber/35 bg-accent-amber/10 text-accent-amber", box: "border-accent-amber/35 bg-accent-amber/[0.06]", pill: "bg-accent-amber/25 text-accent-amber" },
} as const;
const RANK = { opportunity: 0, solid: 1, watch: 2 } as const;

export function hitsFor(hits: FixtureAlertHit[] | undefined, home: string, away: string): FixtureAlertHit[] {
  return (hits ?? [])
    .filter((h) => h.home === home && h.away === away)
    .sort((a, b) => RANK[a.level] - RANK[b.level]);
}

function statText(h: FixtureAlertHit): string {
  return h.unit === "%" ? `${h.observed.toFixed(0)}% vs ${h.expected.toFixed(0)}%` : `${h.observed.toFixed(1)} vs ${h.expected.toFixed(1)} buts`;
}

function shortLabel(h: FixtureAlertHit): string {
  if (h.family === "Jeu égal" && /match nul/.test(h.label)) return "Jeu égal → nul";
  const text = h.label
    .replace(/^Équipe /, "")
    .replace(/ : gagne$/, "")
    .replace(/^Buts dans les matchs de /, "Buts : ");
  return text.length > 46 ? `${text.slice(0, 44)}…` : text;
}

/** Pastilles colorées : les schémas / opportunités que ce match suit. */
export function SchemaChips({ hits }: { hits: FixtureAlertHit[] }) {
  if (!hits.length) return null;
  return (
    <div className="mt-3 flex flex-wrap gap-1.5">
      {hits.map((h) => (
        <span
          key={h.family + h.label}
          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${LEVEL[h.level].chip}`}
        >
          {LEVEL[h.level].emoji} {shortLabel(h)} · {statText(h)}
          <span className="opacity-70">{h.observed >= h.expected ? "▲" : "▼"}</span>
        </span>
      ))}
    </div>
  );
}

/** Profil de la zone d'écart de cotes de ce match (jeu égal, favori net, match serré à ± 1 but…). */
export function GapLine({
  odds,
  lead,
}: {
  odds: { home: number | null; draw: number | null; away: number | null };
  lead: DrawLead | null | undefined;
}) {
  if (!lead?.zones?.length || !odds.home || !odds.draw || !odds.away) return null;
  const q = [1 / odds.home, 1 / odds.draw, 1 / odds.away];
  const gapPts = (Math.abs(q[0] - q[2]) / (q[0] + q[1] + q[2])) * 100;
  const zone = lead.zones.find((z) => gapPts >= z.minPts && gapPts < z.maxPts);
  if (!zone) return null;
  const drawDiff = zone.drawPct - zone.drawExpectedPct;
  const favDiff = zone.favWinPct - zone.favExpectedPct;
  const tone = (diff: number) => (diff >= 5 ? "text-accent-amber" : diff <= -5 ? "text-accent-blue" : "text-white/70");
  return (
    <div className="mt-2.5 rounded-lg bg-white/[0.04] px-3 py-2">
      <p className="text-[10px] text-white/55">
        ↔ Écart de cotes <span className="font-mono font-semibold text-white">{gapPts.toFixed(1)} pts</span> · zone {zone.label}{" "}
        <span className="text-white/35">({zone.n} cas passés)</span>
      </p>
      <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[10px]">
        <span className={tone(favDiff)}>
          Favori gagne {zone.favWinPct.toFixed(0)}% <span className="text-white/35">(cotes {zone.favExpectedPct.toFixed(0)}%)</span>
        </span>
        <span className={tone(drawDiff)}>
          Nul {zone.drawPct.toFixed(0)}% <span className="text-white/35">(cotes {zone.drawExpectedPct.toFixed(0)}%)</span>
        </span>
        <span className="text-white/70">Outsider {zone.underdogPct.toFixed(0)}%</span>
        <span className="text-white/70">± 1 but {zone.tightPct.toFixed(0)}%</span>
      </div>
      {(zone.stable || zone.tight) && (
        <div className="mt-1.5 flex gap-1.5">
          {zone.stable && (
            <span className="rounded-full bg-accent-green/20 px-2 py-0.5 text-[9px] font-bold text-accent-green">RÉSULTAT STABLE</span>
          )}
          {zone.tight && (
            <span className="rounded-full bg-accent-amber/20 px-2 py-0.5 text-[9px] font-bold text-accent-amber">
              MATCH SERRÉ · ÉCART DE ± 1 BUT
            </span>
          )}
        </div>
      )}
    </div>
  );
}

/** Détail complet des schémas suivis (dans le dépliant « Détails »). */
export function SchemaDetails({ hits }: { hits: FixtureAlertHit[] }) {
  if (!hits.length) return null;
  return (
    <div className="space-y-2">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-white/45">Schémas suivis</p>
      {hits.map((h) => (
        <div key={h.family + h.label} className={`rounded-xl border p-2.5 ${LEVEL[h.level].box}`}>
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] leading-snug text-white/90">
              <span className="text-white/45">{h.family} · </span>
              {h.label}
            </span>
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-bold ${LEVEL[h.level].pill}`}>
              {LEVEL[h.level].emoji} {LEVEL[h.level].tag}
            </span>
          </div>
          <p className={`mt-1 text-[10px] font-semibold ${h.observed >= h.expected ? "text-accent-green" : "text-accent-pink"}`}>
            {h.observed >= h.expected ? "▲ arrive plus souvent que prévu" : "▼ arrive moins souvent que prévu"}
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-white/55">
            {h.n} cas passés · observé {h.observed.toFixed(1)}
            {h.unit === "%" ? "%" : ""} vs attendu {h.expected.toFixed(1)}
            {h.unit === "%" ? "%" : ""}
            {h.roiPct != null ? ` · rendement ${h.roiPct > 0 ? "+" : ""}${h.roiPct.toFixed(0)}%` : ""}
          </p>
          <p className="mt-1 text-[10px] leading-snug text-white/40">{h.note}</p>
        </div>
      ))}
    </div>
  );
}
