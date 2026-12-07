// Suivi des pistes "a gros gain" sur les matchs joues APRES leur gel (7 decembre 2026, 08:59 UTC) : vrai test hors echantillon.
// Requetes agregees en lecture seule (quelques lignes en sortie, aucun volume ne quitte la base).
//   npx tsx --env-file=.env.local scripts/track-pistes.ts
import { neon } from "@neondatabase/serverless";

const CUTOFF = "2026-12-07T08:59:30Z";
// ratioArchive = observe / attendu-par-les-cotes mesure sur l'archive (ce que la piste pretend)
const PISTES: { nom: string; team: string; role: "dom" | "ext"; key: string; ratioArchive: number }[] = [
  { nom: "London Reds gagne 4-0 a l'exterieur", team: "London Reds", role: "ext", key: "0-4", ratioArchive: 1.39 },
  { nom: "Manchester Red gagne 3-1 a domicile", team: "Manchester Red", role: "dom", key: "3-1", ratioArchive: 1.28 },
  { nom: "London Blues perd 1-3 a domicile", team: "London Blues", role: "dom", key: "1-3", ratioArchive: 1.39 },
  { nom: "London Reds gagne 3-1 a l'exterieur", team: "London Reds", role: "ext", key: "1-3", ratioArchive: 1.19 },
  { nom: "Wolverhampton fait 0-0 a domicile", team: "Wolverhampton", role: "dom", key: "0-0", ratioArchive: 1.18 },
];

(async () => {
  const sql = neon(process.env.DATABASE_URL!);
  const g = await sql`SELECT count(*)::int joues, count(*) FILTER (WHERE markets ? 'Score exact')::int avec_cotes_score FROM vfl_matches WHERE home_goals IS NOT NULL AND round_starts_at > ${CUTOFF}::timestamptz`;
  console.log("Matchs joues depuis le gel :", JSON.stringify(g[0]));
  for (const p of PISTES) {
    const r = await sql`
      SELECT count(*)::int matchs, count(*) FILTER (WHERE markets->'Score exact'->>${p.key} IS NOT NULL)::int avec_cote,
        sum(CASE WHEN markets->'Score exact'->>${p.key} IS NOT NULL AND home_goals||'-'||away_goals = ${p.key} THEN 1 ELSE 0 END)::int gagnes,
        coalesce(sum(1/(markets->'Score exact'->>${p.key})::float),0) attendu_brut,
        coalesce(sum(1/(markets->'Score exact'->>${p.key})::float * (1 - 1/(markets->'Score exact'->>${p.key})::float)),0) variance,
        coalesce(sum(CASE WHEN markets->'Score exact'->>${p.key} IS NULL THEN 0 WHEN home_goals||'-'||away_goals = ${p.key} THEN (markets->'Score exact'->>${p.key})::float-1 ELSE -1 END),0) profit
      FROM vfl_matches WHERE home_goals IS NOT NULL AND round_starts_at > ${CUTOFF}::timestamptz
        AND ((${p.role}='dom' AND home_team=${p.team}) OR (${p.role}='ext' AND away_team=${p.team}))`;
    const x = r[0]; const att = Number(x.attendu_brut), v = Number(x.variance), w = Number(x.gagnes), n = Number(x.avec_cote);
    const z = v > 0 ? (w - att * p.ratioArchive) / Math.sqrt(v) : 0;
    console.log(`${p.nom} : ${x.matchs} matchs (${n} avec cote), ${w} gagnes, attendus d'apres les cotes ${att.toFixed(2)}, la piste pretend ${(att * p.ratioArchive).toFixed(2)}, ecart z=${z.toFixed(2)}, profit ${Number(x.profit).toFixed(1)} unites`);
  }
  console.log("Lecture : tant que les gagnes attendus sont sous ~30, aucune conclusion n'est possible. Relancer chaque jour.");
})();
