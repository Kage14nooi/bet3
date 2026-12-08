// Alertes de schemas pour le prochain round. AUCUNE n'est prouvee : etude du 8 decembre 2026 (voir docs/AVANCEMENT.md).
// Les 3 pistes "equipe" sont les plus fortes ecarts coherents sur les deux moities de l'archive, parmi ~9 400 tests ;
// le hasard en produit autant. Le schema miroir est signale parce qu'on a demande a etre prevenu, mais l'etude n'a trouve aucun effet.
import { neon } from "@neondatabase/serverless";

export interface TeamForm { results: string[]; totals: number[] } // du plus ancien au plus recent (W/D/L du point de vue de l'equipe)

/** 6 derniers matchs joues de chaque equipe demandee (une seule requete legere). */
export async function loadTeamForms(teams: string[]): Promise<Record<string, TeamForm>> {
  const url = process.env.DATABASE_URL;
  if (!url || !teams.length) return {};
  const sql = neon(url);
  const rows = await sql`
    SELECT team, res, tot FROM (
      SELECT team, res, tot, row_number() OVER (PARTITION BY team ORDER BY t DESC, ord DESC) rn FROM (
        SELECT home_team team, CASE WHEN home_goals > away_goals THEN 'W' WHEN home_goals = away_goals THEN 'D' ELSE 'L' END res,
               home_goals + away_goals tot, round_starts_at t, 1 ord
        FROM vfl_matches WHERE home_goals IS NOT NULL AND home_team = ANY(${teams})
        UNION ALL
        SELECT away_team, CASE WHEN away_goals > home_goals THEN 'W' WHEN home_goals = away_goals THEN 'D' ELSE 'L' END,
               home_goals + away_goals, round_starts_at, 2
        FROM vfl_matches WHERE away_goals IS NOT NULL AND away_team = ANY(${teams})
      ) u
    ) z WHERE rn <= 6 ORDER BY team, rn DESC`;
  const out: Record<string, TeamForm> = {};
  for (const r of rows) { const k = String(r.team); (out[k] ??= { results: [], totals: [] }).results.push(String(r.res)); out[k].totals.push(Number(r.tot)); }
  return out;
}

export interface PatternAlert {
  id: string;
  kind: "equipe" | "miroir";
  title: string;
  /** Ce que l'archive a observe. */
  detail: string;
  /** Ce que l'etude conclut. */
  verdict: string;
}

const swap = (s: string) => [...s].map((c) => (c === "W" ? "L" : c === "L" ? "W" : "D")).join("");
const WORD: Record<string, string> = { W: "victoire", D: "nul", L: "défaite" };

export function computeAlerts(home: string, away: string, f: Record<string, TeamForm>): PatternAlert[] {
  const out: PatternAlert[] = [];
  const A = f[home], B = f[away];
  const last = (x: TeamForm | undefined, k: number) => (x && x.results.length >= k ? x.results.slice(-k).join("") : null);
  if (B && last(B, 2) === "WL" && away === "Everton")
    out.push({ id: "everton-ext-WL", kind: "equipe", title: "Everton à l'extérieur : victoire puis défaite aux 2 derniers matchs",
      detail: "Dans ce cas, Everton a perdu 31 fois sur 98 (52 attendues d'après les cotes), dans les deux moitiés de l'archive.",
      verdict: "Seul écart qui passe la correction du nombre de tests, mais Everton a déjà été une fausse piste : à confirmer sur de nouveaux matchs, ne pas miser dessus." });
  if (A && home === "Manchester Blue" && A.totals.length && A.totals[A.totals.length - 1] === 2)
    out.push({ id: "mb-dom-t2", kind: "equipe", title: "Manchester Blue à domicile après un match à 2 buts au total",
      detail: "Total de 6 buts ou plus : 31 fois sur 261 (15 attendues), dans les deux moitiés.",
      verdict: "Piste parmi 9 400 testées, pas de cote disponible pour ce marché : non prouvée." });
  if (B && away === "Liverpool" && B.totals.length && B.totals[B.totals.length - 1] === 5)
    out.push({ id: "liv-ext-t5", kind: "equipe", title: "Liverpool à l'extérieur après un match à 5 buts au total",
      detail: "Total de 6 buts ou plus : 15 fois sur 145 (6 attendues), dans les deux moitiés.",
      verdict: "Peu de cas, piste non prouvée." });
  for (const k of [6, 5, 4]) {
    const a = last(A, k), b = last(B, k);
    if (a && b && b === swap(a)) {
      out.push({ id: "miroir" + k, kind: "miroir", title: `Schéma miroir sur ${k} matchs : ${home} ${a.split("").join(" ")} / ${away} ${b.split("").join(" ")}`,
        detail: `Les 2 équipes ont des suites exactement complémentaires (${[...a].map((c) => WORD[c]).slice(-3).join(", ")}…).`,
        verdict: "Étude sur 22 000 matchs : ce schéma ne change ni le 1X2 ni le total de buts (aucun écart durable). Pour information seulement." });
      break;
    }
  }
  return out;
}
