import { neon } from "@neondatabase/serverless";
import type { PlayedMatch, StudyResult } from "./core";

function client() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL non defini.");
  return neon(url);
}

export async function loadPlayedMatches(): Promise<PlayedMatch[]> {
  const sql = client();
  const rows = await sql`
    SELECT season_id, round_number, round_starts_at, home_team, away_team,
           opening_odds_home AS oh, opening_odds_draw AS od, opening_odds_away AS oa,
           home_goals AS hg, away_goals AS ag
    FROM vfl_matches
    WHERE home_goals IS NOT NULL AND away_goals IS NOT NULL
    ORDER BY round_starts_at, home_team`;
  return rows.map((r) => ({
    t: new Date(r.round_starts_at as string).getTime(),
    round: Number(r.round_number),
    home: String(r.home_team),
    away: String(r.away_team),
    hg: Number(r.hg),
    ag: Number(r.ag),
    odds: r.oh ? [Number(r.oh), Number(r.od), Number(r.oa)] : null,
    season: String(r.season_id),
  }));
}

export async function saveStudy(result: StudyResult): Promise<void> {
  const sql = client();
  await sql`CREATE TABLE IF NOT EXISTS ml_runs (
    id BIGSERIAL PRIMARY KEY,
    generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    result JSONB NOT NULL
  )`;
  await sql`INSERT INTO ml_runs (result) VALUES (${JSON.stringify(result)}::jsonb)`;
  // Garde les 200 dernieres executions.
  await sql`DELETE FROM ml_runs WHERE id NOT IN (SELECT id FROM ml_runs ORDER BY id DESC LIMIT 200)`;
}

export interface StoredRun {
  generatedAt: string;
  result: StudyResult;
}

export async function loadLatestStudy(): Promise<StoredRun | null> {
  const sql = client();
  try {
    const rows = await sql`SELECT generated_at, result FROM ml_runs ORDER BY id DESC LIMIT 1`;
    if (!rows.length) return null;
    return { generatedAt: new Date(rows[0].generated_at as string).toISOString(), result: rows[0].result as StudyResult };
  } catch {
    return null; // table pas encore creee
  }
}

export async function loadHistory(limit = 30) {
  const sql = client();
  try {
    const rows = await sql`
      SELECT generated_at,
             (result->>'matchesWithOdds')::int AS matches,
             (result->'market'->>'logLoss')::float AS market_ll,
             (result->'model'->>'logLoss')::float AS model_ll
      FROM ml_runs ORDER BY id DESC LIMIT ${limit}`;
    return rows.reverse().map((r) => ({
      generatedAt: new Date(r.generated_at as string).toISOString(),
      matches: Number(r.matches),
      marketLogLoss: r.market_ll === null ? null : Number(r.market_ll),
      modelLogLoss: r.model_ll === null ? null : Number(r.model_ll),
    }));
  } catch {
    return [];
  }
}

// Cache court en memoire (instances serveur "chaudes") : le dashboard et la page ML relancent les
// predictions toutes les quelques secondes ; inutile de relire toute l'archive Neon a chaque fois.
const cache = new Map<string, { at: number; value: unknown }>();
async function cached<T>(key: string, ttlMs: number, fn: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < ttlMs) return hit.value as T;
  const value = await fn();
  cache.set(key, { at: Date.now(), value });
  return value;
}
export const loadPlayedMatchesCached = () => cached("played", 20_000, loadPlayedMatches);
export const loadLatestStudyCached = () => cached("study", 60_000, loadLatestStudy);
