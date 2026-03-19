// ============================================================
// OVER6 ENGINE V2 — VFL
// Méthodes validées sur 3 saisons :
//   1. WATCHLIST — équipes ayant déjà fait ≥6 buts
//   2. MATCHUP   — attaque forte vs défense faible (règle 90%)
//   3. PATTERNS  — humiliation / montée / chaos / rebond
// ============================================================

export interface Match {
  home: string;
  away: string;
  home_goals: number;
  away_goals: number;
  home_score?: number;
  away_score?: number;
  day?: number;
}
export interface Fixture {
  home: string;
  away: string;
  [key: string]: unknown;
}
export type DnaProfile = "CANNON" | "SIEVE" | "CHAOS" | "NEUTRAL";

export interface TeamDna {
  team: string;
  total6_count: number;
  total6_rate: number;
  in_watchlist: boolean;
  win_count: number;
  draw_count: number;
  loss_count: number;
  win_rate: number;
  draw_rate: number;
  loss_rate: number;
  top_scores_win: string[];
  top_scores_draw: string[];
  top_scores_loss: string[];
  streak_last5: number;
  streak_last10: number;
  is_on_fire: boolean;
  attack_avg: number;
  defense_avg: number;
  is_strong_attack: boolean;
  is_weak_defense: boolean;
  explosion_score: number;
  profile: DnaProfile;
  dna_score: number;
}

export interface PatternResult {
  humiliation: boolean;
  humiliation_score: number;
  offensive_rise: boolean;
  offensive_rise_score: number;
  chaos: boolean;
  chaos_score: number;
  rebound: boolean;
  rebound_score: number;
  total_pattern_score: number;
  active_patterns: string[];
}

export interface ContextBreakdown {
  watchlist_score: number;
  matchup_score: number;
  pattern_score: number;
  explosion_score: number;
  streak_score: number;
  h2h_score: number;
}

export interface MatchOver6 {
  home: string;
  away: string;
  over6_prob_poisson: number;
  top6_scores: { score: string; prob: number }[];
  dominant_score: string;
  context_score: number;
  context_breakdown: ContextBreakdown;
  over6_prob_final: number;
  home_dna: TeamDna;
  away_dna: TeamDna;
  home_patterns: PatternResult;
  away_patterns: PatternResult;
  combined_profile: string;
  dna_signal: "FORT" | "POSSIBLE" | "FAIBLE";
  matchup_type: "DESTRUCTION" | "OPEN_GAME" | "RECHUTE" | "NONE";
  verdict: "BANKER" | "PLAY" | "RISKY" | "SKIP";
  should_play: boolean;
  advice: string;
}
export interface MatchOver6WithAI extends MatchOver6 {
  ai_confirm: string;
  ai_score: string;
  ai_conseil: string;
  final_verdict: string;
}

// ── Utilitaires ──────────────────────────────────────────────────────────────
function getGoals(m: Match) {
  return {
    hg: m.home_goals ?? m.home_score ?? 0,
    ag: m.away_goals ?? m.away_score ?? 0,
  };
}
function totalGoals(m: Match) {
  const { hg, ag } = getGoals(m);
  return hg + ag;
}
function isTotal6(m: Match) {
  return totalGoals(m) >= 6;
}
function teamMatches(name: string, matches: Match[]) {
  return matches.filter((m) => m.home === name || m.away === name);
}
function lastN(name: string, matches: Match[], n: number) {
  return [...teamMatches(name, matches)].reverse().slice(0, n);
}
function topN(arr: string[], n = 3): string[] {
  const c: Record<string, number> = {};
  for (const s of arr) c[s] = (c[s] ?? 0) + 1;
  return Object.entries(c)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([s]) => s);
}
function neutralDna(team: string): TeamDna {
  return {
    team,
    total6_count: 0,
    total6_rate: 0,
    in_watchlist: false,
    win_count: 0,
    draw_count: 0,
    loss_count: 0,
    win_rate: 0,
    draw_rate: 0,
    loss_rate: 0,
    top_scores_win: [],
    top_scores_draw: [],
    top_scores_loss: [],
    streak_last5: 0,
    streak_last10: 0,
    is_on_fire: false,
    attack_avg: 0,
    defense_avg: 0,
    is_strong_attack: false,
    is_weak_defense: false,
    explosion_score: 0,
    profile: "NEUTRAL",
    dna_score: 0,
  };
}

// ── Poisson ──────────────────────────────────────────────────────────────────
function factorial(n: number): number {
  if (n === 0) return 1;
  let r = 1;
  for (let i = 1; i <= n; i++) r *= i;
  return r;
}
function poisson(lambda: number, k: number): number {
  const l = Math.max(lambda, 0.01);
  return (Math.pow(l, k) * Math.exp(-l)) / factorial(k);
}

const ALL_VFL_SCORES: [number, number][] = [];
for (let h = 0; h <= 6; h++)
  for (let a = 0; a <= 6; a++) if (h + a <= 6) ALL_VFL_SCORES.push([h, a]);
const OVER6_SCORES = ["3-3", "4-2", "2-4", "5-1", "1-5", "6-0", "0-6"] as const;

function enumerateVFL(hxg: number, axg: number): Record<string, number> {
  const map: Record<string, number> = {};
  let total = 0;
  for (const [h, a] of ALL_VFL_SCORES) {
    const p = poisson(hxg, h) * poisson(axg, a);
    map[`${h}-${a}`] = p;
    total += p;
  }
  const t = total || 1;
  for (const k of Object.keys(map)) map[k] /= t;
  return map;
}

function computePoissonOver6(hxg: number, axg: number) {
  const map = enumerateVFL(hxg, axg);
  let over6_prob = 0;
  const scores: { score: string; prob: number }[] = [];
  for (const sc of OVER6_SCORES) {
    const p = map[sc] ?? 0;
    over6_prob += p;
    scores.push({ score: sc, prob: p });
  }
  scores.sort((a, b) => b.prob - a.prob);
  return {
    over6_prob: Math.min(1, Math.max(0, over6_prob)),
    top6_scores: scores,
    dominant_score: scores[0]?.score ?? "3-3",
  };
}

// ── XG ───────────────────────────────────────────────────────────────────────
function computeXG(home: string, away: string, matches: Match[]) {
  if (!matches.length) return { home_xg: 1.2, away_xg: 1.0 };
  const n = matches.length;
  const lha = Math.max(
    0.1,
    matches.reduce((s, m) => s + (m.home_goals ?? 0), 0) / n,
  );
  const laa = Math.max(
    0.1,
    matches.reduce((s, m) => s + (m.away_goals ?? 0), 0) / n,
  );
  const stats: Record<string, { m: number; gs: number; gc: number }> = {};
  for (const m of matches) {
    const hg = m.home_goals ?? 0,
      ag = m.away_goals ?? 0;
    if (!stats[m.home]) stats[m.home] = { m: 0, gs: 0, gc: 0 };
    if (!stats[m.away]) stats[m.away] = { m: 0, gs: 0, gc: 0 };
    stats[m.home].m++;
    stats[m.home].gs += hg;
    stats[m.home].gc += ag;
    stats[m.away].m++;
    stats[m.away].gs += ag;
    stats[m.away].gc += hg;
  }
  const hS = stats[home] ?? { m: 1, gs: lha, gc: laa };
  const aS = stats[away] ?? { m: 1, gs: laa, gc: lha };
  const hm = Math.max(hS.m, 1),
    am = Math.max(aS.m, 1);
  return {
    home_xg: Math.max(0.3, lha * (hS.gs / hm / lha) * (aS.gc / am / laa) * 1.1),
    away_xg: Math.max(0.3, laa * (aS.gs / am / laa) * (hS.gc / hm / lha)),
  };
}

// ── H2H ──────────────────────────────────────────────────────────────────────
function computeH2H(home: string, away: string, matches: Match[]) {
  const h2h = matches.filter(
    (m) =>
      (m.home === home && m.away === away) ||
      (m.home === away && m.away === home),
  );
  if (!h2h.length) return { count: 0, over6_rate: 0, avg_goals: 0 };
  const goals = h2h.map(totalGoals);
  return {
    count: h2h.length,
    over6_rate: goals.filter((g) => g >= 6).length / goals.length,
    avg_goals: goals.reduce((a, b) => a + b, 0) / goals.length,
  };
}

// ── TEAM DNA ─────────────────────────────────────────────────────────────────
export function buildTeamDna(teamName: string, matches: Match[]): TeamDna {
  const all = teamMatches(teamName, matches);
  if (!all.length) return neutralDna(teamName);
  const n = all.length;

  const gF = (m: Match) => {
    const isH = m.home === teamName;
    const { hg, ag } = getGoals(m);
    return isH ? hg : ag;
  };
  const gA = (m: Match) => {
    const isH = m.home === teamName;
    const { hg, ag } = getGoals(m);
    return isH ? ag : hg;
  };

  const games6 = all.filter(isTotal6).map((m) => {
    const ts = gF(m),
      os = gA(m);
    return {
      teamWon: ts > os,
      isDraw: ts === os,
      teamLost: ts < os,
      scoreStr: `${ts}-${os}`,
    };
  });
  const total6_count = games6.length,
    total6_rate = total6_count / n,
    in_watchlist = total6_count > 0;
  const wins = games6.filter((g) => g.teamWon),
    draws = games6.filter((g) => g.isDraw),
    losses = games6.filter((g) => g.teamLost);
  const win_rate = total6_count > 0 ? wins.length / total6_count : 0;
  const draw_rate = total6_count > 0 ? draws.length / total6_count : 0;
  const loss_rate = total6_count > 0 ? losses.length / total6_count : 0;

  const rev = [...all].reverse();
  const streak_last5 = rev.slice(0, 5).filter(isTotal6).length;
  const streak_last10 = rev.slice(0, 10).filter(isTotal6).length;
  const is_on_fire = streak_last5 >= 2;

  const last5 = rev.slice(0, 5);
  const attack_avg =
    last5.length > 0 ? last5.reduce((s, m) => s + gF(m), 0) / last5.length : 0;
  const defense_avg =
    last5.length > 0 ? last5.reduce((s, m) => s + gA(m), 0) / last5.length : 0;
  const is_strong_attack = attack_avg >= 2.5,
    is_weak_defense = defense_avg >= 2.5;

  const scored5plus = all.filter((m) => gF(m) >= 5).length;
  const scored4plus = all.filter((m) => gF(m) >= 4).length;
  const explosion_score = scored5plus * 2 + scored4plus;

  let profile: DnaProfile = "NEUTRAL";
  if (total6_rate >= 0.08) {
    if (win_rate >= 0.45) profile = "CANNON";
    else if (loss_rate >= 0.45) profile = "SIEVE";
    else if (draw_rate >= 0.35) profile = "CHAOS";
    else if (win_rate >= 0.35) profile = "CANNON";
    else if (loss_rate >= 0.35) profile = "SIEVE";
  }
  if (is_strong_attack && profile === "NEUTRAL") profile = "CANNON";
  if (is_weak_defense && profile === "NEUTRAL") profile = "SIEVE";

  const freqScore = Math.min(4, total6_rate * 20);
  const streakScore = is_on_fire
    ? 3
    : streak_last10 >= 3
      ? 2
      : streak_last5 >= 1
        ? 1
        : 0;
  const consistScore =
    total6_count >= 3
      ? Math.min(3, Math.max(win_rate, loss_rate, draw_rate) * 3)
      : 0;
  const dna_score = parseFloat(
    (
      freqScore +
      streakScore +
      consistScore +
      (is_strong_attack ? 1 : 0) +
      (is_weak_defense ? 1 : 0)
    ).toFixed(2),
  );

  return {
    team: teamName,
    total6_count,
    total6_rate: parseFloat(total6_rate.toFixed(3)),
    in_watchlist,
    win_count: wins.length,
    draw_count: draws.length,
    loss_count: losses.length,
    win_rate: parseFloat(win_rate.toFixed(3)),
    draw_rate: parseFloat(draw_rate.toFixed(3)),
    loss_rate: parseFloat(loss_rate.toFixed(3)),
    top_scores_win: topN(wins.map((g) => g.scoreStr)),
    top_scores_draw: topN(draws.map((g) => g.scoreStr)),
    top_scores_loss: topN(losses.map((g) => g.scoreStr)),
    streak_last5,
    streak_last10,
    is_on_fire,
    attack_avg: parseFloat(attack_avg.toFixed(2)),
    defense_avg: parseFloat(defense_avg.toFixed(2)),
    is_strong_attack,
    is_weak_defense,
    explosion_score,
    profile,
    dna_score,
  };
}

export function buildLeagueDnaRegistry(
  matches: Match[],
): Record<string, TeamDna> {
  const teams = new Set<string>();
  for (const m of matches) {
    teams.add(m.home);
    teams.add(m.away);
  }
  const reg: Record<string, TeamDna> = {};
  for (const t of teams) reg[t] = buildTeamDna(t, matches);
  return reg;
}

// ── PATTERNS ─────────────────────────────────────────────────────────────────
export function detectPatterns(
  teamName: string,
  matches: Match[],
): PatternResult {
  const last5 = lastN(teamName, matches, 5);
  const active: string[] = [];
  let total = 0;
  const gF = (m: Match) => {
    const isH = m.home === teamName;
    const { hg, ag } = getGoals(m);
    return isH ? hg : ag;
  };
  const gA = (m: Match) => {
    const isH = m.home === teamName;
    const { hg, ag } = getGoals(m);
    return isH ? ag : hg;
  };

  // Pattern 1 — HUMILIATION
  let hs = 0,
    hum = false;
  if (last5.length > 0) {
    const c = gA(last5[0]);
    if (c >= 5) {
      hum = true;
      hs = 4;
      active.push("HUMILIATION_5+");
    } else if (c >= 4) {
      hum = true;
      hs = 3;
      active.push("HUMILIATION_4+");
    }
  }
  total += hs;

  // Pattern 2 — MONTÉE OFFENSIVE
  let ors = 0,
    or_ = false;
  if (last5.length >= 3) {
    const gf = last5.slice(0, 3).map(gF).reverse();
    if (gf[0] < gf[1] && gf[1] < gf[2]) {
      or_ = true;
      ors = gf[2] >= 4 ? 3 : 2;
      active.push("MONTÉE_OFFENSIVE");
    }
  }
  total += ors;

  // Pattern 3 — CHAOS
  let cs = 0,
    ch = false;
  const chm = last5.filter((m) => gF(m) >= 2 && gA(m) >= 2);
  if (chm.length >= 2) {
    ch = true;
    cs = 3;
    active.push("CHAOS");
  } else if (chm.length === 1) cs = 1;
  total += cs;

  // Pattern 4 — REBOND APRÈS CALME
  let rs = 0,
    rb = false;
  if (last5.length >= 2 && last5.slice(0, 2).every((m) => totalGoals(m) <= 2)) {
    rb = true;
    rs = 2;
    active.push("REBOND_APRÈS_CALME");
  }
  total += rs;

  return {
    humiliation: hum,
    humiliation_score: hs,
    offensive_rise: or_,
    offensive_rise_score: ors,
    chaos: ch,
    chaos_score: cs,
    rebound: rb,
    rebound_score: rs,
    total_pattern_score: total,
    active_patterns: active,
  };
}

// ── PHASE ────────────────────────────────────────────────────────────────────
function detectPhase(matches: Match[]): string {
  const last20 = matches.slice(-20);
  if (!last20.length) return "STABLE";
  const goals = last20.map(totalGoals);
  const mean = goals.reduce((a, b) => a + b, 0) / goals.length;
  const variance =
    goals.reduce((a, g) => a + (g - mean) ** 2, 0) / goals.length;
  const sw =
    last20.filter(
      (m, i) =>
        i > 0 &&
        m.home_goals > m.away_goals !==
          last20[i - 1].home_goals > last20[i - 1].away_goals,
    ).length / last20.length;
  const chaos = Math.min(variance / 4, 1) * 0.5 + sw * 0.5;
  if (chaos > 0.65) return "CHAOTIC";
  if (mean > 3.5) return "EXPLOSION";
  if (mean <= 2.0) return "RESTRICTION";
  return "STABLE";
}

// ── MOTEUR PRINCIPAL ─────────────────────────────────────────────────────────
export function analyseOver6(
  home: string,
  away: string,
  matches: Match[],
  dnaRegistry?: Record<string, TeamDna>,
): MatchOver6 {
  const hDna = dnaRegistry?.[home] ?? buildTeamDna(home, matches);
  const aDna = dnaRegistry?.[away] ?? buildTeamDna(away, matches);
  const hPat = detectPatterns(home, matches);
  const aPat = detectPatterns(away, matches);
  const h2h = computeH2H(home, away, matches);
  const phase = detectPhase(matches);
  const { home_xg, away_xg } = computeXG(home, away, matches);
  const pois = computePoissonOver6(home_xg, away_xg);

  // Scores contextuels
  const watchlist_score = Math.min(
    4,
    (hDna.in_watchlist ? 2 : 0) +
      (aDna.in_watchlist ? 2 : 0) +
      (hDna.total6_count >= 3 ? 1 : 0) +
      (aDna.total6_count >= 3 ? 1 : 0),
  );
  let matchup_score = 0;
  if (hDna.is_strong_attack && aDna.is_weak_defense) matchup_score += 4;
  if (aDna.is_strong_attack && hDna.is_weak_defense) matchup_score += 4;
  if (hDna.is_strong_attack && aDna.is_strong_attack) matchup_score += 2;
  matchup_score = Math.min(5, matchup_score);
  const pattern_score = Math.min(
    5,
    (hPat.total_pattern_score + aPat.total_pattern_score) * 0.6,
  );
  const explosion_score = Math.min(
    3,
    (hDna.explosion_score + aDna.explosion_score) * 0.15,
  );
  const streak_score = Math.min(
    2,
    (hDna.is_on_fire ? 1.5 : hDna.streak_last5 >= 1 ? 0.5 : 0) +
      (aDna.is_on_fire ? 1.5 : aDna.streak_last5 >= 1 ? 0.5 : 0),
  );
  let h2h_score = 0;
  if (h2h.count > 0) {
    if (h2h.over6_rate >= 0.5) h2h_score = 2;
    else if (h2h.over6_rate >= 0.33) h2h_score = 1.5;
    else if (h2h.avg_goals >= 4.5) h2h_score = 1;
  }
  const context_score = parseFloat(
    Math.min(
      10,
      watchlist_score +
        matchup_score +
        pattern_score +
        explosion_score +
        streak_score +
        h2h_score,
    ).toFixed(2),
  );

  // Pénalité si aucun signal
  const noWatch = !hDna.in_watchlist && !aDna.in_watchlist;
  const noMatch = matchup_score === 0;
  const noPat =
    hPat.active_patterns.length === 0 && aPat.active_patterns.length === 0;
  const pen =
    noWatch && noMatch ? 0.4 : (noWatch || noMatch) && noPat ? 0.6 : 1.0;

  // Prob finale
  const over6_prob_final = Math.min(
    0.92,
    Math.max(
      0,
      parseFloat(
        (pois.over6_prob * (1 + (context_score / 10) * 0.8) * pen).toFixed(4),
      ),
    ),
  );

  // Matchup type
  let matchup_type: "DESTRUCTION" | "OPEN_GAME" | "RECHUTE" | "NONE" = "NONE";
  if (
    (hDna.is_strong_attack && aDna.is_weak_defense) ||
    (aDna.is_strong_attack && hDna.is_weak_defense)
  )
    matchup_type = "DESTRUCTION";
  else if (hDna.is_strong_attack && aDna.is_strong_attack)
    matchup_type = "OPEN_GAME";
  else if (hPat.humiliation || aPat.humiliation) matchup_type = "RECHUTE";

  // Signal
  const dna_signal: "FORT" | "POSSIBLE" | "FAIBLE" =
    (hDna.in_watchlist &&
      aDna.in_watchlist &&
      (hDna.dna_score >= 5 || aDna.dna_score >= 5)) ||
    matchup_score >= 4
      ? "FORT"
      : hDna.in_watchlist ||
          aDna.in_watchlist ||
          matchup_score >= 2 ||
          pattern_score >= 3
        ? "POSSIBLE"
        : "FAIBLE";

  // Top6 ajustés
  let top6 = [...pois.top6_scores];
  if (matchup_type === "DESTRUCTION") {
    const fav =
      hDna.is_strong_attack && aDna.is_weak_defense
        ? ["5-1", "4-2", "6-0"]
        : ["1-5", "2-4", "0-6"];
    top6 = top6.map((s) => ({
      ...s,
      prob: fav.includes(s.score) ? s.prob * 1.5 : s.prob,
    }));
  } else if (matchup_type === "OPEN_GAME") {
    top6 = top6.map((s) => ({
      ...s,
      prob: ["4-2", "2-4", "3-3"].includes(s.score) ? s.prob * 1.4 : s.prob,
    }));
  } else if (hPat.chaos || aPat.chaos) {
    top6 = top6.map((s) => ({
      ...s,
      prob: ["3-3", "4-2", "2-4"].includes(s.score) ? s.prob * 1.3 : s.prob,
    }));
  }
  top6.sort((a, b) => b.prob - a.prob);
  const st = top6.reduce((s, x) => s + x.prob, 0);
  top6 =
    st > 0
      ? top6.map((s) => ({
          ...s,
          prob: parseFloat(((s.prob / st) * over6_prob_final).toFixed(4)),
        }))
      : top6.map((s) => ({ ...s, prob: 0 }));
  const dominant_score = top6[0]?.score ?? "3-3";

  const verdict: "BANKER" | "PLAY" | "RISKY" | "SKIP" =
    over6_prob_final >= 0.3
      ? "BANKER"
      : over6_prob_final >= 0.2
        ? "PLAY"
        : over6_prob_final >= 0.15
          ? "RISKY"
          : "SKIP";
  const pF = (over6_prob_final * 100).toFixed(1),
    pP = (pois.over6_prob * 100).toFixed(1);
  const fireTag = hDna.is_on_fire
    ? `🔥${home}`
    : aDna.is_on_fire
      ? `🔥${away}`
      : "";
  const patTags = [...hPat.active_patterns, ...aPat.active_patterns]
    .slice(0, 2)
    .join(", ");
  const advice =
    verdict === "SKIP"
      ? `SKIP — ${pF}% (${noWatch ? "watchlist vide" : noMatch ? "matchup faible" : "prob basse"}). Score: ${dominant_score}.`
      : verdict === "RISKY"
        ? `RISKY — ${pF}%. ${patTags ? "Patterns: " + patTags + "." : ""} Score: ${dominant_score}. ${fireTag}`
        : verdict === "PLAY"
          ? `PLAY — ${pF}%. ${matchup_type}. ${patTags ? "Patterns: " + patTags + "." : ""} Score: ${dominant_score}. ${fireTag}`
          : `BANKER — ${pF}% (Poisson ${pP}%). ${matchup_type}. ${patTags || "streak"}. Score: ${dominant_score}. ${fireTag}`;

  return {
    home,
    away,
    over6_prob_poisson: parseFloat(pois.over6_prob.toFixed(4)),
    top6_scores: top6,
    dominant_score,
    context_score,
    context_breakdown: {
      watchlist_score: parseFloat(watchlist_score.toFixed(2)),
      matchup_score: parseFloat(matchup_score.toFixed(2)),
      pattern_score: parseFloat(pattern_score.toFixed(2)),
      explosion_score: parseFloat(explosion_score.toFixed(2)),
      streak_score: parseFloat(streak_score.toFixed(2)),
      h2h_score: parseFloat(h2h_score.toFixed(2)),
    },
    over6_prob_final,
    home_dna: hDna,
    away_dna: aDna,
    home_patterns: hPat,
    away_patterns: aPat,
    combined_profile: `${hDna.profile} vs ${aDna.profile}`,
    dna_signal,
    matchup_type,
    verdict,
    should_play: over6_prob_final >= 0.15,
    advice,
  };
}

// ── PROMPT ───────────────────────────────────────────────────────────────────
export function buildOver6Prompt(
  matches: Match[],
  fixtures: Fixture[],
  day: number,
): string {
  const dna = buildLeagueDnaRegistry(matches);
  const phase = detectPhase(matches);
  const avg =
    matches.length > 0
      ? (
          matches.reduce((s, m) => s + totalGoals(m), 0) / matches.length
        ).toFixed(2)
      : "2.50";
  const results = fixtures.map((f) =>
    analyseOver6(f.home, f.away, matches, dna),
  );
  const playable = results.filter((r) => r.should_play).length;
  const watchlist = Object.values(dna)
    .filter((d) => d.in_watchlist)
    .sort((a, b) => b.total6_count - a.total6_count)
    .slice(0, 10)
    .map((d) => `${d.team}(${d.total6_count}x,${d.profile})`)
    .join(",");

  console.log(`\n${"═".repeat(60)}`);
  console.log(
    `  OVER6 V2 — J${day} | Phase:${phase} | Avg:${avg} | ${fixtures.length} matchs`,
  );
  console.log(`  Watchlist: ${watchlist}`);
  console.log(`${"═".repeat(60)}`);
  results.forEach((r, i) => {
    const fire = r.home_dna.is_on_fire
      ? "🔥H"
      : r.away_dna.is_on_fire
        ? "🔥A"
        : "  ";
    const pats =
      [
        ...r.home_patterns.active_patterns,
        ...r.away_patterns.active_patterns,
      ].join("|") || "—";
    console.log(
      `  [${i + 1}] ${r.home.padEnd(18)} vs ${r.away.padEnd(18)} | P:${(r.over6_prob_poisson * 100).toFixed(1)}% | F:${(r.over6_prob_final * 100).toFixed(1)}% | ${r.verdict.padEnd(6)} | ${r.dominant_score} | ${r.matchup_type} ${fire} | ${pats}`,
    );
  });
  console.log(`${"═".repeat(60)}\n`);

  const matchesJson = results
    .map((r) => {
      const top3 = r.top6_scores
        .slice(0, 3)
        .map((s) => `${s.score}:${(s.prob * 100).toFixed(1)}%`)
        .join(",");
      const pats =
        [
          ...r.home_patterns.active_patterns,
          ...r.away_patterns.active_patterns,
        ].join(",") || "aucun";
      return JSON.stringify({
        home: r.home,
        away: r.away,
        over6_prob: parseFloat(r.over6_prob_final.toFixed(3)),
        poisson_prob: parseFloat(r.over6_prob_poisson.toFixed(3)),
        dominant: r.dominant_score,
        top3,
        matchup: r.matchup_type,
        dna: r.combined_profile,
        watchlist_h: r.home_dna.in_watchlist,
        watchlist_a: r.away_dna.in_watchlist,
        attack_h: r.home_dna.attack_avg,
        defense_h: r.home_dna.defense_avg,
        attack_a: r.away_dna.attack_avg,
        defense_a: r.away_dna.defense_avg,
        patterns: pats,
        fire_h: r.home_dna.is_on_fire,
        fire_a: r.away_dna.is_on_fire,
        ctx: parseFloat(r.context_score.toFixed(1)),
        verdict: r.verdict,
        ai_confirm: "CONFIRME",
        ai_score: r.dominant_score,
        ai_conseil: "",
      });
    })
    .join(",\n");

  return `Expert VFL. Max 6 buts/match. Over5.5 = Total ≥ 6. 7 scores: 3-3,4-2,2-4,5-1,1-5,6-0,0-6.
Phase=${phase} | AvgButs=${avg} | Journée=${day} | ${playable}/${fixtures.length} jouables.
Watchlist équipes explosives: ${watchlist}

RÈGLES (validées 3 saisons):
over6_prob>=0.30→BANKER | >=0.20→PLAY | >=0.15→RISKY | <0.15→SKIP

SIGNAL FORT si:
- watchlist_h=true ET watchlist_a=true (les deux ont déjà fait 6+)
- matchup=DESTRUCTION (attack>=2.5 vs defense>=2.5) → 90% des cas Over6
- patterns=HUMILIATION → l'équipe va souvent recommencer
- matchup=OPEN_GAME → les deux attaquent → 4-2/3-3

SCORES ATTENDUS par type:
- DESTRUCTION domicile → 5-1/4-2/6-0
- DESTRUCTION extérieur → 1-5/2-4/0-6
- OPEN_GAME → 4-2/3-3/2-4
- HUMILIATION → score similaire au précédent

REMPLIS 3 champs par match:
"ai_confirm":"CONFIRME"|"CORRIGE"|"NEUTRE"
"ai_score": score parmi les 7 (ex:"4-2")
"ai_conseil": 1 phrase max

RÈGLE ABSOLUE: JSON uniquement. ${fixtures.length} objets dans "predictions". Aucun texte avant/après.

{"day":${day},"phase":"${phase}","predictions":[
${matchesJson}
]}`;
}

// ── MERGE ────────────────────────────────────────────────────────────────────
export function mergeOver6Results(
  aiPredictions: unknown[],
  matches: Match[],
  fixtures: Fixture[],
  day: number,
) {
  const dna = buildLeagueDnaRegistry(matches);
  const phase = detectPhase(matches);
  const avg =
    matches.length > 0
      ? matches.reduce((s, m) => s + totalGoals(m), 0) / matches.length
      : 2.5;
  const predictions: MatchOver6WithAI[] = fixtures.map((f, i) => {
    const computed = analyseOver6(f.home, f.away, matches, dna);
    const ai =
      (aiPredictions as any[]).find(
        (p) =>
          typeof p === "object" &&
          p !== null &&
          p.home === f.home &&
          p.away === f.away,
      ) ??
      (aiPredictions[i] as any) ??
      {};
    const ai_confirm =
      typeof ai.ai_confirm === "string" ? ai.ai_confirm : "NEUTRE";
    const ai_score =
      typeof ai.ai_score === "string" ? ai.ai_score : computed.dominant_score;
    const ai_conseil =
      typeof ai.ai_conseil === "string" ? ai.ai_conseil : computed.advice;
    const final_verdict =
      ai_confirm === "CORRIGE" && typeof ai.verdict === "string" && ai.verdict
        ? ai.verdict
        : computed.verdict;
    return { ...computed, ai_confirm, ai_score, ai_conseil, final_verdict };
  });
  return {
    day,
    phase,
    league_avg_goals: parseFloat(avg.toFixed(2)),
    total_matches: predictions.length,
    playable_count: predictions.filter((p) => p.should_play).length,
    predictions,
  };
}
