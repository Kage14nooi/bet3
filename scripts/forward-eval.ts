// Bilan du test en avant pour les SCHEMAS : sur les matchs ou une alerte s'appliquait AVANT le match,
// que s'est-il vraiment passe ?   npx tsx --env-file=.env.local scripts/forward-eval.ts <dossier>
import fs from "node:fs";
import path from "node:path";
import { evaluateAlertHits, type AlertOutcome } from "../lib/ml/patterns";
import { loadPlayedMatches } from "../lib/ml/store";

async function main() {
  const dir = process.argv[2];
  if (!dir) throw new Error("usage: forward-eval.ts <dossier>");
  const files = fs.readdirSync(dir).filter((n) => /^round-\d+\.json$/.test(n));
  type Hit = { home: string; away: string; round: number; seasonId?: string; family: string; label: string; level: "opportunity" | "solid" | "watch"; expected: number };
  const hits: Hit[] = [];
  for (const f of files) {
    const s = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    for (const h of s.alertHits ?? []) hits.push(h);
  }
  const matches = await loadPlayedMatches();
  const outcomes = evaluateAlertHits(matches, hits);
  console.log(`${files.length} rounds enregistres | ${hits.length} cas de figure annonces | ${outcomes.length} deja joues et verifiables\n`);

  const by = new Map<string, AlertOutcome[]>();
  for (const o of outcomes) by.set(`${o.family} | ${o.label}`, [...(by.get(`${o.family} | ${o.label}`) ?? []), o]);

  for (const [name, list] of [...by.entries()].sort((a, b) => b[1].length - a[1].length)) {
    const n = list.length;
    if (list[0].kind === "binary") {
      const k = list.filter((o) => o.event).length;
      const exp = list.reduce((a, o) => a + o.expected, 0);
      const withOdds = list.filter((o) => o.odds);
      const roi = withOdds.length === n ? list.reduce((a, o) => a + (o.event ? (o.odds as number) - 1 : -1), 0) / n : null;
      console.log(`${name}\n   ${n} matchs : evenement arrive ${k}x (${((100 * k) / n).toFixed(0)}%) | attendu par la regle/cotes ${((100 * exp) / n).toFixed(0)}%${roi !== null ? ` | rendement ${(100 * roi).toFixed(0)}%` : ""}`);
    } else {
      const avg = list.reduce((a, o) => a + (o.value ?? 0), 0) / n;
      console.log(`${name}\n   ${n} matchs : buts observes ${avg.toFixed(2)} en moyenne | reference ${list[0].expected.toFixed(2)}`);
    }
  }
}
main().then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });
