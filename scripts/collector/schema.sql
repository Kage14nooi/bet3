CREATE TABLE IF NOT EXISTS vfl_seasons (
  season_id TEXT PRIMARY KEY,
  parent_category_id TEXT NOT NULL,
  expected_rounds SMALLINT,
  started_at TIMESTAMPTZ,
  last_round_started_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'completed', 'incomplete')),
  first_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS vfl_matches (
  season_id TEXT NOT NULL REFERENCES vfl_seasons(season_id),
  round_number SMALLINT NOT NULL CHECK (round_number > 0),
  match_day DATE NOT NULL,
  round_starts_at TIMESTAMPTZ NOT NULL,
  home_team TEXT NOT NULL,
  away_team TEXT NOT NULL,
  opening_odds_home NUMERIC(8, 3),
  opening_odds_draw NUMERIC(8, 3),
  opening_odds_away NUMERIC(8, 3),
  latest_odds_home NUMERIC(8, 3),
  latest_odds_draw NUMERIC(8, 3),
  latest_odds_away NUMERIC(8, 3),
  odds_updated_at TIMESTAMPTZ,
  home_goals SMALLINT CHECK (home_goals >= 0),
  away_goals SMALLINT CHECK (away_goals >= 0),
  result_captured_at TIMESTAMPTZ,
  PRIMARY KEY (season_id, round_number, home_team, away_team)
);

CREATE INDEX IF NOT EXISTS vfl_matches_day_idx
  ON vfl_matches (match_day DESC);

CREATE INDEX IF NOT EXISTS vfl_matches_season_result_idx
  ON vfl_matches (season_id, round_number)
  WHERE home_goals IS NOT NULL AND away_goals IS NOT NULL;
ALTER TABLE vfl_matches ADD COLUMN IF NOT EXISTS markets JSONB;
ALTER TABLE vfl_matches ADD COLUMN IF NOT EXISTS half_time_home SMALLINT;
ALTER TABLE vfl_matches ADD COLUMN IF NOT EXISTS half_time_away SMALLINT;
ALTER TABLE vfl_matches ADD COLUMN IF NOT EXISTS goal_events JSONB;
