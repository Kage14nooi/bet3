// Export du rapport d'audit (JSON et CSV). Fonctions pures, utilisables cote navigateur.
import type { AuditReport } from "./types";

const q = (v: unknown) => {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function testsToCsv(report: AuditReport): string {
  const head = ["id", "module", "famille", "titre", "hypothese", "periode", "n_observations", "statistique", "valeur_statistique", "p_value", "p_corrigee_holm", "p_corrigee_bh", "ic_bas", "ic_haut", "ic_libelle", "classification", "fiabilite", "conclusion", "parametres", "limites"];
  const lines = [head.join(";")];
  for (const t of report.tests) {
    lines.push([t.id, t.module, t.family, t.title, t.hypothesis, t.period, t.n, t.statLabel, t.statistic, t.p, t.pHolm, t.pBH, t.ci?.[0] ?? "", t.ci?.[1] ?? "", t.ciLabel ?? "", t.classification, t.reliability, t.conclusion, t.params, t.limits].map(q).join(";"));
  }
  return "﻿" + lines.join("\n");
}

export function download(name: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
