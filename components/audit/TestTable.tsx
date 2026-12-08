"use client";

import { Fragment, useMemo, useState } from "react";
import type { AuditTest, Check, Classification } from "@/lib/audit/types";

export const CLASS_LABEL: Record<Classification, { label: string; cls: string }> = {
  aucune: { label: "Aucune anomalie", cls: "bg-white/[0.08] text-white/55" },
  anomalie_detectee: { label: "Anomalie détectée", cls: "bg-accent-amber/25 text-accent-amber" },
  anomalie_confirmee: { label: "Anomalie confirmée", cls: "bg-accent-pink/25 text-accent-pink" },
  dependance_predictive: { label: "Dépendance prédictive", cls: "bg-accent-violet/25 text-accent-violet" },
  avantage_hors_echantillon: { label: "Avantage hors échantillon", cls: "bg-accent-green/25 text-accent-green" },
  rentabilite_non_demontree: { label: "Rentabilité non démontrée", cls: "bg-accent-blue/20 text-accent-blue" },
};
const REL = { faible: "text-accent-pink", moyenne: "text-accent-amber", élevée: "text-accent-green" } as const;

export const fmtP = (p: number | null) => (p === null ? "—" : p < 0.0001 ? "<0,0001" : p.toFixed(4).replace(".", ","));
const fmtN = (x: number) => (Math.abs(x) >= 1000 ? x.toFixed(0) : Math.abs(x) >= 10 ? x.toFixed(2) : x.toFixed(4));

export function Badge({ c }: { c: Classification }) {
  const t = CLASS_LABEL[c];
  return <span className={`inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[9px] font-bold ${t.cls}`}>{t.label}</span>;
}

/** Tableau des tests d'un module, avec filtre, pagination et détail (paramètres, période, limites…) par ligne. */
export function TestTable({ tests, pageSize = 25 }: { tests: AuditTest[]; pageSize?: number }) {
  const [q, setQ] = useState("");
  const [onlyFlag, setOnlyFlag] = useState(false);
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const list = useMemo(
    () => tests.filter((t) => (!onlyFlag || (t.classification !== "aucune" && t.classification !== "rentabilite_non_demontree")) && (!q || (t.title + t.hypothesis + t.id).toLowerCase().includes(q.toLowerCase()))),
    [tests, q, onlyFlag],
  );
  const pages = Math.max(1, Math.ceil(list.length / pageSize));
  const cur = Math.min(page, pages - 1);
  const shown = list.slice(cur * pageSize, (cur + 1) * pageSize);
  if (!tests.length) return <p className="text-[12px] text-white/50">Aucun test dans cette section (données insuffisantes).</p>;
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <input value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder="Filtrer (équipe, saison, mot…)" className="min-w-[10rem] flex-1 rounded-lg border border-white/[0.1] bg-white/[0.05] px-3 py-1.5 text-[12px] text-white placeholder:text-white/30" />
        <label className="flex items-center gap-1.5 text-[11px] text-white/60"><input type="checkbox" checked={onlyFlag} onChange={(e) => { setOnlyFlag(e.target.checked); setPage(0); }} /> seulement les écarts signalés</label>
        <span className="text-[10px] text-white/40">{list.length} test{list.length > 1 ? "s" : ""}</span>
      </div>
      <div className="overflow-x-auto rounded-xl border border-white/[0.08]">
        <table className="w-full text-left text-[11px]">
          <thead className="bg-white/[0.05] text-[10px] uppercase tracking-wider text-white/45">
            <tr><th className="px-2 py-2">Test</th><th className="px-2 py-2 text-right">n</th><th className="px-2 py-2 text-right">Statistique</th><th className="px-2 py-2 text-right">p</th><th className="px-2 py-2 text-right">p corrigée</th><th className="px-2 py-2">Résultat</th></tr>
          </thead>
          <tbody>
            {shown.map((t) => (
              <Fragment key={t.id}>
                <tr onClick={() => setOpen(open === t.id ? null : t.id)} className="cursor-pointer border-t border-white/[0.06] hover:bg-white/[0.04]">
                  <td className="max-w-[22rem] px-2 py-1.5 text-white/85">{open === t.id ? "▾ " : "▸ "}{t.title}</td>
                  <td className="px-2 py-1.5 text-right font-mono text-white/60">{t.n}</td>
                  <td className="px-2 py-1.5 text-right font-mono text-white/60">{fmtN(t.statistic)}</td>
                  <td className="px-2 py-1.5 text-right font-mono text-white/60">{fmtP(t.p)}</td>
                  <td className="px-2 py-1.5 text-right font-mono text-white/60">{fmtP(t.pHolm)}</td>
                  <td className="px-2 py-1.5"><Badge c={t.classification} /></td>
                </tr>
                {open === t.id && (
                  <tr className="border-t border-white/[0.04] bg-white/[0.02]">
                    <td colSpan={6} className="space-y-1.5 px-3 py-2.5 text-[11px] leading-relaxed text-white/70">
                      <p><b className="text-white/90">Hypothèse :</b> {t.hypothesis}</p>
                      <p><b className="text-white/90">Période :</b> {t.period} · <b className="text-white/90">Observations :</b> {t.n}</p>
                      <p><b className="text-white/90">Paramètres :</b> {t.params}</p>
                      <p><b className="text-white/90">{t.statLabel} :</b> {fmtN(t.statistic)} · <b className="text-white/90">p-value :</b> {fmtP(t.p)} · <b className="text-white/90">corrigée Holm :</b> {fmtP(t.pHolm)} · <b className="text-white/90">corrigée Benjamini-Hochberg :</b> {fmtP(t.pBH)}</p>
                      {t.ci && <p><b className="text-white/90">Intervalle de confiance ({t.ciLabel ?? "95 %"}) :</b> [{t.ci[0].toFixed(4)} ; {t.ci[1].toFixed(4)}]</p>}
                      {t.stages && (
                        <p><b className="text-white/90">Étapes :</b> exploration z={t.stages.explo.z.toFixed(2)} (n={t.stages.explo.n}) · validation z={t.stages.valid.z.toFixed(2)} (n={t.stages.valid.n}) · confirmation z={t.stages.conf.z.toFixed(2)} (n={t.stages.conf.n})</p>
                      )}
                      <p><b className="text-white/90">Conclusion :</b> {t.conclusion}</p>
                      <p><b className="text-white/90">Fiabilité :</b> <span className={REL[t.reliability]}>{t.reliability}</span> · <b className="text-white/90">Limites :</b> {t.limits}</p>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className="mt-2 flex items-center justify-center gap-3 text-[11px] text-white/60">
          <button type="button" disabled={cur === 0} onClick={() => setPage(cur - 1)} className="rounded-lg border border-white/[0.1] px-3 py-1 disabled:opacity-30">←</button>
          <span>page {cur + 1} / {pages}</span>
          <button type="button" disabled={cur >= pages - 1} onClick={() => setPage(cur + 1)} className="rounded-lg border border-white/[0.1] px-3 py-1 disabled:opacity-30">→</button>
        </div>
      )}
    </div>
  );
}

const ST = { ok: "bg-accent-green/25 text-accent-green", info: "bg-accent-blue/20 text-accent-blue", warn: "bg-accent-amber/25 text-accent-amber", error: "bg-accent-pink/25 text-accent-pink" } as const;
const ST_LABEL = { ok: "OK", info: "Info", warn: "À noter", error: "Erreur" } as const;

/** Liste de contrôles (qualité des données, cotes). */
export function CheckList({ checks }: { checks: Check[] }) {
  return (
    <div className="space-y-2">
      {checks.map((c) => (
        <div key={c.id} className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
          <div className="flex items-start justify-between gap-3">
            <p className="text-[12px] font-semibold text-white">{c.label}</p>
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-bold ${ST[c.status]}`}>{ST_LABEL[c.status]}</span>
          </div>
          <p className="mt-0.5 font-mono text-[11px] text-white/75">{c.value}{c.expected !== "—" ? <span className="text-white/40"> · attendu : {c.expected}</span> : null}</p>
          <p className="mt-1 text-[10px] leading-snug text-white/45">{c.detail}</p>
        </div>
      ))}
    </div>
  );
}
