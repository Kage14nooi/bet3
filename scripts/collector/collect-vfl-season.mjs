import { readFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is required.");
}

const sql = neon(databaseUrl);
const parentCategoryId = process.env.VFL_PARENT_CATEGORY_ID ?? "8035";
const retentionDays = Math.max(14, Number(process.env.RETENTION_DAYS ?? 60));
const apiBase = "https://hg-event-api-prod.sporty-tech.net/api";
const instantLeagueUrl = `${apiBase}/instantleagues`;
const headers = {
  Accept: "application/json",
  Origin: "https://bet261.mg",
  Referer: "https://bet261.mg/",
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
};
const timezone = "Indian/Antananarivo";

function localDay(isoDate) {
  const date = new Date(isoDate);
  if (!Number.isFinite(date.getTime())) return null;

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const fields = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${fields.year}-${fields.month}-${fields.day}`;
}

function normalizeTeam(name) {
  return String(name ?? "").trim().toLocaleLowerCase("en");
}

function scheduleKey(roundNumber, scheduledAt, home, away) {
  return [
    roundNumber,
    new Date(scheduledAt).getTime(),
    normalizeTeam(home),
    normalizeTeam(away),
  ].join("|");
}

function parseScore(score) {
  const match = /^(\d+):(\d+)$/.exec(String(score ?? ""));
  if (!match) return null;
  return { homeGoals: Number(match[1]), awayGoals: Number(match[2]) };
}

function getOneXTwo(match) {
  const market = match.eventBetTypes?.find(
    (betType) => betType.name?.trim().toUpperCase() === "1X2",
  );
  const oddsFor = (selection) => {
    const item = market?.eventBetTypeItems?.find(
      (candidate) =>
        candidate.shortName?.toUpperCase() === selection &&
        candidate.active &&
        candidate.bettingAllowed,
    );
    return Number.isFinite(Number(item?.odds)) ? Number(item.odds) : null;
  };

  return { home: oddsFor("1"), draw: oddsFor("X"), away: oddsFor("2") };
}

// Marches archives a l'ouverture (autres que 1X2) : on garde seulement ceux utiles
// a l'etude pour rester sous la limite gratuite de Neon (~0,7 Ko par match).
const ARCHIVED_MARKETS = new Set([
  "Total de buts",
  "Multi-Buts",
  "+/-",
  "G/NG",
  "Score exact",
  // Ajoutes pour les etudes futures (non archives avant le 7/12/2026) : double chance, mi-temps, pair/impair, premier buteur.
  "Double Chance",
  "Mi-tps 1X2",
  "Mi-tps DC",
  "Pair/Impair",
  "FTTS",
]);
// Totaux par equipe ("Total equipe domicile", "Total équipe extérieur"...) : reconnus par le debut du nom.
const isArchivedMarket = (name) => ARCHIVED_MARKETS.has(name) || /^total [eé]quipe/i.test(name);

function getArchivedMarkets(match) {
  const out = {};
  for (const betType of match.eventBetTypes ?? []) {
    const name = betType.name?.trim();
    if (!name || !isArchivedMarket(name)) continue;
    for (const item of betType.eventBetTypeItems ?? []) {
      const odds = Number(item.odds);
      if (!item.shortName || !Number.isFinite(odds) || odds <= 0) continue;
      // Les differentes lignes de "+/-" ont des selections distinctes ("> 2.5"...).
      (out[name] ??= {})[String(item.shortName).trim()] = Math.round(odds * 100) / 100;
    }
  }
  return Object.keys(out).length ? out : null;
}

async function fetchJson(url) {
  const response = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) {
    throw new Error(`Bet261 API returned HTTP ${response.status}: ${url}`);
  }
  return response.json();
}

async function fetchResultRounds() {
  const allRounds = [];
  const pageSize = 80;

  for (let page = 0; page < 12; page += 1) {
    const skip = page * pageSize;
    const response = await fetchJson(
      `${instantLeagueUrl}/${parentCategoryId}/results?skip=${skip}&take=${pageSize}`,
    );
    allRounds.push(...(response.rounds ?? []));
    if (!response.hasMore || !response.rounds?.length) break;
  }

  return allRounds;
}

async function ensureSchema() {
  const schema = await readFile(new URL("./schema.sql", import.meta.url), "utf8");
  const statements = schema
    .split(";")
    .map((statement) => statement.trim())
    .filter(Boolean);

  for (const statement of statements) {
    await sql.query(statement);
  }
}

function toRecord(seasonId, round, match) {
  const scheduledAt = round.expectedStart;
  const roundNumber = Number(match.round ?? round.roundNumber);
  const home = match.homeTeam?.name;
  const away = match.awayTeam?.name;
  const day = localDay(scheduledAt);

  if (
    !seasonId ||
    !Number.isInteger(roundNumber) ||
    !home ||
    !away ||
    !day ||
    !Number.isFinite(new Date(scheduledAt).getTime())
  ) {
    return null;
  }

  return {
    seasonId: String(seasonId),
    roundNumber,
    matchDay: day,
    roundStartsAt: new Date(scheduledAt).toISOString(),
    homeTeam: home,
    awayTeam: away,
    openingOddsHome: null,
    openingOddsDraw: null,
    openingOddsAway: null,
    latestOddsHome: null,
    latestOddsDraw: null,
    latestOddsAway: null,
    homeGoals: null,
    awayGoals: null,
    halfTimeHome: null,
    halfTimeAway: null,
    goalEvents: null,
    markets: null,
  };
}

async function upsertSeasonRows(seasons) {
  if (!seasons.length) return;

  await sql`
    INSERT INTO vfl_seasons (
      season_id,
      parent_category_id,
      expected_rounds,
      started_at,
      last_round_started_at
    )
    SELECT
      season_id,
      parent_category_id,
      expected_rounds,
      started_at,
      last_round_started_at
    FROM jsonb_to_recordset(${JSON.stringify(seasons)}::jsonb) AS input_rows(
      season_id TEXT,
      parent_category_id TEXT,
      expected_rounds SMALLINT,
      started_at TIMESTAMPTZ,
      last_round_started_at TIMESTAMPTZ
    )
    ON CONFLICT (season_id) DO UPDATE SET
      expected_rounds = COALESCE(EXCLUDED.expected_rounds, vfl_seasons.expected_rounds),
      started_at = COALESCE(vfl_seasons.started_at, EXCLUDED.started_at),
      last_round_started_at = COALESCE(EXCLUDED.last_round_started_at, vfl_seasons.last_round_started_at),
      last_seen_at = NOW(),
      status = CASE
        WHEN vfl_seasons.status = 'completed' THEN 'completed'
        ELSE 'active'
      END
  `;
}

async function upsertMatchRows(records) {
  if (!records.length) return;
  const databaseRows = records.map((record) => ({
    season_id: record.seasonId,
    round_number: record.roundNumber,
    match_day: record.matchDay,
    round_starts_at: record.roundStartsAt,
    home_team: record.homeTeam,
    away_team: record.awayTeam,
    opening_odds_home: record.openingOddsHome,
    opening_odds_draw: record.openingOddsDraw,
    opening_odds_away: record.openingOddsAway,
    latest_odds_home: record.latestOddsHome,
    latest_odds_draw: record.latestOddsDraw,
    latest_odds_away: record.latestOddsAway,
    home_goals: record.homeGoals,
    away_goals: record.awayGoals,
    half_time_home: record.halfTimeHome ?? null,
    half_time_away: record.halfTimeAway ?? null,
    goal_events: record.goalEvents ?? null,
    markets: record.markets ?? null,
  }));

  await sql`
    INSERT INTO vfl_matches (
      season_id,
      round_number,
      match_day,
      round_starts_at,
      home_team,
      away_team,
      opening_odds_home,
      opening_odds_draw,
      opening_odds_away,
      latest_odds_home,
      latest_odds_draw,
      latest_odds_away,
      odds_updated_at,
      home_goals,
      away_goals,
      result_captured_at,
      half_time_home,
      half_time_away,
      goal_events,
      markets
    )
    SELECT
      season_id,
      round_number,
      match_day,
      round_starts_at,
      home_team,
      away_team,
      opening_odds_home,
      opening_odds_draw,
      opening_odds_away,
      latest_odds_home,
      latest_odds_draw,
      latest_odds_away,
      CASE WHEN latest_odds_home IS NOT NULL THEN NOW() END,
      home_goals,
      away_goals,
      CASE WHEN home_goals IS NOT NULL AND away_goals IS NOT NULL THEN NOW() END,
      half_time_home,
      half_time_away,
      goal_events,
      markets
    FROM jsonb_to_recordset(${JSON.stringify(databaseRows)}::jsonb) AS input_rows(
      season_id TEXT,
      round_number SMALLINT,
      match_day DATE,
      round_starts_at TIMESTAMPTZ,
      home_team TEXT,
      away_team TEXT,
      opening_odds_home NUMERIC,
      opening_odds_draw NUMERIC,
      opening_odds_away NUMERIC,
      latest_odds_home NUMERIC,
      latest_odds_draw NUMERIC,
      latest_odds_away NUMERIC,
      home_goals SMALLINT,
      away_goals SMALLINT,
      half_time_home SMALLINT,
      half_time_away SMALLINT,
      goal_events JSONB,
      markets JSONB
    )
    ON CONFLICT (season_id, round_number, home_team, away_team) DO UPDATE SET
      match_day = EXCLUDED.match_day,
      round_starts_at = EXCLUDED.round_starts_at,
      opening_odds_home = COALESCE(vfl_matches.opening_odds_home, EXCLUDED.opening_odds_home),
      opening_odds_draw = COALESCE(vfl_matches.opening_odds_draw, EXCLUDED.opening_odds_draw),
      opening_odds_away = COALESCE(vfl_matches.opening_odds_away, EXCLUDED.opening_odds_away),
      latest_odds_home = COALESCE(EXCLUDED.latest_odds_home, vfl_matches.latest_odds_home),
      latest_odds_draw = COALESCE(EXCLUDED.latest_odds_draw, vfl_matches.latest_odds_draw),
      latest_odds_away = COALESCE(EXCLUDED.latest_odds_away, vfl_matches.latest_odds_away),
      odds_updated_at = CASE
        WHEN EXCLUDED.latest_odds_home IS NOT NULL THEN NOW()
        ELSE vfl_matches.odds_updated_at
      END,
      home_goals = COALESCE(EXCLUDED.home_goals, vfl_matches.home_goals),
      away_goals = COALESCE(EXCLUDED.away_goals, vfl_matches.away_goals),
      half_time_home = COALESCE(vfl_matches.half_time_home, EXCLUDED.half_time_home),
      half_time_away = COALESCE(vfl_matches.half_time_away, EXCLUDED.half_time_away),
      goal_events = COALESCE(vfl_matches.goal_events, EXCLUDED.goal_events),
      markets = COALESCE(vfl_matches.markets, EXCLUDED.markets),
      result_captured_at = CASE
        WHEN EXCLUDED.home_goals IS NOT NULL AND EXCLUDED.away_goals IS NOT NULL THEN NOW()
        ELSE vfl_matches.result_captured_at
      END
  `;
}

async function markSeasonStatuses(activeSeasonId) {
  // Taille reelle de la saison = plus grand round observe.
  await sql`
    UPDATE vfl_seasons AS seasons
    SET
      expected_rounds = observed.max_round,
      last_round_started_at = observed.last_start
    FROM (
      SELECT season_id,
             MAX(round_number) AS max_round,
             MAX(round_starts_at) AS last_start
      FROM vfl_matches
      GROUP BY season_id
    ) AS observed
    WHERE observed.season_id = seasons.season_id
  `;

  // Saison en cours : toujours 'active'.
  await sql`
    UPDATE vfl_seasons
    SET status = 'active', completed_at = NULL
    WHERE season_id = ${activeSeasonId}
  `;

  // Saison terminee : une saison plus recente existe ET tous ses rounds
  // (1..max) ont leurs 10 scores. Sinon 'incomplete' (ex: collecte lancee en
  // cours de saison ou rounds manques).
  await sql`
    UPDATE vfl_seasons AS seasons
    SET
      status = CASE
        WHEN (
          SELECT COUNT(*)
          FROM vfl_matches AS matches
          WHERE matches.season_id = seasons.season_id
            AND matches.home_goals IS NOT NULL
            AND matches.away_goals IS NOT NULL
        ) = seasons.expected_rounds * 10 THEN 'completed'
        ELSE 'incomplete'
      END,
      completed_at = CASE
        WHEN (
          SELECT COUNT(*)
          FROM vfl_matches AS matches
          WHERE matches.season_id = seasons.season_id
            AND matches.home_goals IS NOT NULL
            AND matches.away_goals IS NOT NULL
        ) = seasons.expected_rounds * 10 THEN COALESCE(completed_at, NOW())
        ELSE NULL
      END
    WHERE season_id <> ${activeSeasonId}
  `;
}

async function pruneOldData(keepDays) {
  await sql`
    DELETE FROM vfl_matches
    WHERE match_day < (
      (NOW() AT TIME ZONE ${timezone})::date - ${keepDays}::int
    )
  `;
  await sql`
    DELETE FROM vfl_seasons AS seasons
    WHERE last_seen_at < NOW() - (${keepDays} * INTERVAL '1 day')
      AND NOT EXISTS (
        SELECT 1 FROM vfl_matches AS matches
        WHERE matches.season_id = seasons.season_id
      )
  `;
}

async function databaseSizeBytes() {
  const [{ bytes }] = await sql`
    SELECT pg_database_size(current_database())::bigint AS bytes
  `;
  return Number(bytes);
}

async function main() {
  await ensureSchema();

  const [calendar, leagueDetails, resultRounds] = await Promise.all([
    fetchJson(`${instantLeagueUrl}/${parentCategoryId}/matches`),
    fetchJson(`${apiBase}/eventcategories/${parentCategoryId}/details`),
    fetchResultRounds(),
  ]);

  const populatedRounds = (calendar.rounds ?? []).filter(
    (round) => round.matches?.length,
  );
  const activeRound = populatedRounds.at(-1);
  const activeSeasonId = activeRound?.eventCategoryId;
  const activeRoundNumber = Number(activeRound?.roundNumber ?? 0);

  if (!activeSeasonId || !activeRoundNumber) {
    throw new Error("Bet261 did not provide an active season and round.");
  }

  // Une saison VFL = 37 ou 38 rounds de 10 matchs. `eventsCount` de l'API ne
  // compte que les evenements restants (il diminue pendant la saison) : on ne
  // l'utilise pas. `expected_rounds` est deduit dans markSeasonStatuses() du plus
  // grand numero de round observe pour la saison.
  const expectedRounds = null;
  const knownRoundStarts = new Map();
  for (const round of calendar.rounds ?? []) {
    if (String(round.eventCategoryId) === String(activeSeasonId)) {
      knownRoundStarts.set(Number(round.roundNumber), round.expectedStart);
    }
  }
  for (const round of resultRounds) {
    const roundNumber = Number(round.roundNumber);
    if (roundNumber > 0 && roundNumber <= activeRoundNumber) {
      knownRoundStarts.set(roundNumber, round.expectedStart);
    }
  }

  const seasonRows = [
    {
      season_id: String(activeSeasonId),
      parent_category_id: String(parentCategoryId),
      expected_rounds: expectedRounds,
      started_at: knownRoundStarts.get(1) ?? null,
      last_round_started_at: expectedRounds
        ? knownRoundStarts.get(expectedRounds) ?? null
        : null,
    },
  ];

  const records = new Map();
  const knownScheduleKeys = new Map();

  for (const round of populatedRounds) {
    const seasonId = String(round.eventCategoryId ?? activeSeasonId);
    for (const match of round.matches) {
      const record = toRecord(seasonId, round, match);
      if (!record) continue;

      const odds = getOneXTwo(match);
      record.openingOddsHome = odds.home;
      record.openingOddsDraw = odds.draw;
      record.openingOddsAway = odds.away;
      record.latestOddsHome = odds.home;
      record.latestOddsDraw = odds.draw;
      record.latestOddsAway = odds.away;
      record.markets = getArchivedMarkets(match);
      const recordKey = [seasonId, record.roundNumber, record.homeTeam, record.awayTeam].join("|");
      records.set(recordKey, record);
      knownScheduleKeys.set(
        scheduleKey(
          record.roundNumber,
          record.roundStartsAt,
          record.homeTeam,
          record.awayTeam,
        ),
        seasonId,
      );
    }
  }

  const existingSchedules = await sql`
    SELECT season_id, round_number, round_starts_at, home_team, away_team
    FROM vfl_matches
    WHERE round_starts_at >= NOW() - INTERVAL '3 days'
  `;
  for (const schedule of existingSchedules) {
    knownScheduleKeys.set(
      scheduleKey(
        schedule.round_number,
        schedule.round_starts_at,
        schedule.home_team,
        schedule.away_team,
      ),
      schedule.season_id,
    );
  }

  let matchedResults = 0;
  let skippedResults = 0;
  for (const round of resultRounds) {
    for (const match of round.matches ?? []) {
      const score = parseScore(match.score);
      if (!score) continue;

      const roundNumber = Number(match.round ?? round.roundNumber);
      const homeTeam = match.homeTeam?.name;
      const awayTeam = match.awayTeam?.name;
      const roundStartsAt = round.expectedStart;
      const knownSeasonId = knownScheduleKeys.get(
        scheduleKey(roundNumber, roundStartsAt, homeTeam, awayTeam),
      );
      const seasonId = knownSeasonId ??
        (roundNumber <= activeRoundNumber ? String(activeSeasonId) : null);

      if (!seasonId || !homeTeam || !awayTeam) {
        skippedResults += 1;
        continue;
      }

      const record = toRecord(seasonId, round, match);
      if (!record) {
        skippedResults += 1;
        continue;
      }

      record.homeGoals = score.homeGoals;
      record.awayGoals = score.awayGoals;
      // Detail du match (nouveau) : score a la mi-temps et chronologie des buts (minute + equipe qui marque).
      const ht = /^(\d+):(\d+)$/.exec(String(match.halfTimeScore ?? ""));
      if (ht) {
        record.halfTimeHome = Number(ht[1]);
        record.halfTimeAway = Number(ht[2]);
      }
      if (Array.isArray(match.goals)) {
        record.goalEvents = match.goals
          .filter((g) => Number.isFinite(Number(g.minute)) && (g.team === "Home" || g.team === "Away"))
          .map((g) => ({ m: Number(g.minute), t: g.team === "Home" ? "H" : "A" }));
      }
      const recordKey = [seasonId, roundNumber, homeTeam, awayTeam].join("|");
      const previous = records.get(recordKey);
      records.set(recordKey, {
        ...previous,
        ...record,
        openingOddsHome: previous?.openingOddsHome ?? null,
        openingOddsDraw: previous?.openingOddsDraw ?? null,
        openingOddsAway: previous?.openingOddsAway ?? null,
        latestOddsHome: previous?.latestOddsHome ?? null,
        latestOddsDraw: previous?.latestOddsDraw ?? null,
        latestOddsAway: previous?.latestOddsAway ?? null,
        markets: previous?.markets ?? null,
      });
      matchedResults += 1;
    }
  }

  await upsertSeasonRows(seasonRows);
  await upsertMatchRows([...records.values()]);
  await markSeasonStatuses(String(activeSeasonId));
  let effectiveRetentionDays = retentionDays;
  await pruneOldData(effectiveRetentionDays);
  let bytes = await databaseSizeBytes();

  for (const shorterRetention of [30, 14]) {
    if (bytes < 430 * 1024 * 1024 || effectiveRetentionDays <= shorterRetention) {
      break;
    }
    effectiveRetentionDays = shorterRetention;
    await pruneOldData(effectiveRetentionDays);
    bytes = await databaseSizeBytes();
  }

  const megabytes = (bytes / 1024 / 1024).toFixed(1);
  const expectedRoundCount = seasonRows[0].expected_rounds ?? "unknown";

  console.log(
    JSON.stringify({
      activeSeasonId,
      activeRoundNumber,
      expectedRounds: expectedRoundCount,
      resultRoundsFetched: resultRounds.length,
      recordsUpserted: records.size,
      matchedResults,
      skippedResults,
      retentionDays: effectiveRetentionDays,
      databaseSizeMb: Number(megabytes),
    }),
  );

  if (Number(megabytes) >= 430) {
    console.warn("Database is nearing the 0.5 GB storage target; reduce retention.");
  }
}

// COLLECT_LOOP_SECONDS=40 : tourne en continu (PC local). Sinon, un seul passage
// (GitHub Actions). Une erreur isolee n'arrete pas la boucle.
const loopSeconds = Number(process.env.COLLECT_LOOP_SECONDS ?? 0);
if (loopSeconds > 0) {
  for (;;) {
    await main().catch((error) => console.error(error.message));
    await new Promise((resolve) => setTimeout(resolve, loopSeconds * 1000));
  }
} else {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}