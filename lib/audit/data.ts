// Acces aux donnees de l'audit : LECTURE SEULE (deux SELECT), aucune ecriture, aucune table creee.
import { neon } from "@neondatabase/serverless";

export interface RawMatch {
  s: string;
  r: number;
  t: number;
  h: string;
  a: string;
  o: [number, number, number] | null;
  oLatest: [number, number, number] | null;
  oddsAt: number | null;
  o4: number | null;
  hg: number | null;
  ag: number | null;
}
export interface RawSeason { id: string; status: string; expectedRounds: number | null }

export async function loadRaw(): Promise<{ matches: RawMatch[]; seasons: RawSeason[] }> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL n'est pas défini sur ce déploiement.");
  const sql = neon(url);
  const rows = await sql`
    SELECT season_id s, round_number r, round_starts_at t, home_team h, away_team a,
      opening_odds_home o1, opening_odds_draw ox, opening_odds_away o2,
      latest_odds_home l1, latest_odds_draw lx, latest_odds_away l2, odds_updated_at oat,
      home_goals hg, away_goals ag,
      markets->'Multi-Buts'->>'Le total de buts est supérieur à 4' o4
    FROM vfl_matches ORDER BY round_starts_at, home_team, away_team`;
  const seasons = await sql`SELECT season_id id, status, expected_rounds er FROM vfl_seasons`;
  const triple = (a: unknown, b: unknown, c: unknown): [number, number, number] | null => (a && b && c ? [Number(a), Number(b), Number(c)] : null);
  return {
    matches: rows.map((x) => ({
      s: String(x.s), r: Number(x.r), t: new Date(x.t as string).getTime(), h: String(x.h), a: String(x.a),
      o: triple(x.o1, x.ox, x.o2), oLatest: triple(x.l1, x.lx, x.l2),
      oddsAt: x.oat ? new Date(x.oat as string).getTime() : null, o4: x.o4 ? Number(x.o4) : null,
      hg: x.hg === null ? null : Number(x.hg), ag: x.ag === null ? null : Number(x.ag),
    })),
    seasons: seasons.map((x) => ({ id: String(x.id), status: String(x.status), expectedRounds: x.er === null ? null : Number(x.er) })),
  };
}
