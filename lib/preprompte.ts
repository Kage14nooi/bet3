// ============================================================
// OVER6 ENGINE — VFL
// Objectif unique : prédire les matchs avec Total = 6 buts
// ou Plus de 5 buts (Over 5.5)
// Max 6 buts/match — Over 5.5 ≡ Total exactement 6
// 7 scores : 3-3, 4-2, 2-4, 5-1, 1-5, 6-0, 0-6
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
  [key: string]: unknown; // accepte les champs supplémentaires (Fixture complet)
}

export type DnaProfile = "CANNON" | "SIEVE" | "CHAOS" | "NEUTRAL";

export interface TeamDna {
  team: string;
  total6_count: number;
  total6_rate: number;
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
  profile: DnaProfile;
  dna_score: number;
}

export interface ContextBreakdown {
  h2h: number;
  home_dna: number;
  away_dna: number;
  streak_bonus: number;
  league_phase: number;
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
  combined_profile: string;
  dna_signal: "FORT" | "POSSIBLE" | "FAIBLE";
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

// ─── DNA neutre par défaut ────────────────────────────────────────────────────
function neutralDna(teamName: string): TeamDna {
  return {
    team: teamName,
    total6_count: 0,
    total6_rate: 0,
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
    profile: "NEUTRAL",
    dna_score: 0,
  };
}

// ─── Breakdown nul par défaut ─────────────────────────────────────────────────
function zeroBreakdown(): ContextBreakdown {
  return { h2h: 0, home_dna: 0, away_dna: 0, streak_bonus: 0, league_phase: 0 };
}

// ============================================================
// MATH
// ============================================================

function factorial(n: number): number {
  if (n === 0) return 1;
  let r = 1;
  for (let i = 1; i <= n; i++) r *= i;
  return r;
}

function poisson(lambda: number, k: number): number {
  const l = Math.max(lambda, 0.01); // évite lambda=0
  return (Math.pow(l, k) * Math.exp(-l)) / factorial(k);
}

// ============================================================
// ESPACE VFL
// ============================================================

const ALL_VFL_SCORES: [number, number][] = [];
for (let h = 0; h <= 6; h++)
  for (let a = 0; a <= 6; a++) if (h + a <= 6) ALL_VFL_SCORES.push([h, a]);

const OVER6_SCORES = ["3-3", "4-2", "2-4", "5-1", "1-5", "6-0", "0-6"] as const;

function enumerateVFL(
  home_xg: number,
  away_xg: number,
): Record<string, number> {
  const map: Record<string, number> = {};
  let total = 0;
  for (const [h, a] of ALL_VFL_SCORES) {
    const p = poisson(home_xg, h) * poisson(away_xg, a);
    map[`${h}-${a}`] = p;
    total += p;
  }
  const safeTotal = total || 1;
  for (const k of Object.keys(map)) map[k] /= safeTotal;
  return map;
}

function computePoissonOver6(home_xg: number, away_xg: number) {
  const map = enumerateVFL(home_xg, away_xg);
  let over6_prob = 0;
  const top6_scores: { score: string; prob: number }[] = [];
  for (const sc of OVER6_SCORES) {
    const p = map[sc] ?? 0;
    over6_prob += p;
    top6_scores.push({ score: sc, prob: p });
  }
  top6_scores.sort((a, b) => b.prob - a.prob);
  return {
    over6_prob: Math.min(1, Math.max(0, over6_prob)),
    top6_scores,
    dominant_score: top6_scores[0]?.score ?? "3-3",
  };
}

// ============================================================
// XG
// ============================================================

function computeTeamStats(matches: Match[]) {
  const stats: Record<string, { m: number; gs: number; gc: number }> = {};
  for (const m of matches) {
    const hg = m.home_goals ?? 0;
    const ag = m.away_goals ?? 0;
    if (!stats[m.home]) stats[m.home] = { m: 0, gs: 0, gc: 0 };
    if (!stats[m.away]) stats[m.away] = { m: 0, gs: 0, gc: 0 };
    stats[m.home].m++;
    stats[m.home].gs += hg;
    stats[m.home].gc += ag;
    stats[m.away].m++;
    stats[m.away].gs += ag;
    stats[m.away].gc += hg;
  }
  return stats;
}

function computeXG(home: string, away: string, matches: Match[]) {
  if (!matches.length) return { home_xg: 1.2, away_xg: 1.0 };

  const stats = computeTeamStats(matches);
  const n = matches.length;
  const leagueHomeAvg = Math.max(
    0.1,
    matches.reduce((s, m) => s + (m.home_goals ?? 0), 0) / n,
  );
  const leagueAwayAvg = Math.max(
    0.1,
    matches.reduce((s, m) => s + (m.away_goals ?? 0), 0) / n,
  );

  const homeS = stats[home] ?? { m: 1, gs: leagueHomeAvg, gc: leagueAwayAvg };
  const awayS = stats[away] ?? { m: 1, gs: leagueAwayAvg, gc: leagueHomeAvg };

  const hm = Math.max(homeS.m, 1);
  const am = Math.max(awayS.m, 1);

  const homeAttack = homeS.gs / hm / leagueHomeAvg;
  const homeDefense = homeS.gc / hm / leagueAwayAvg;
  const awayAttack = awayS.gs / am / leagueAwayAvg;
  const awayDefense = awayS.gc / am / leagueHomeAvg;

  return {
    home_xg: Math.max(0.3, leagueHomeAvg * homeAttack * awayDefense * 1.1),
    away_xg: Math.max(0.3, leagueAwayAvg * awayAttack * homeDefense),
  };
}

// ============================================================
// H2H
// ============================================================

function computeH2H(home: string, away: string, matches: Match[]) {
  const h2h = matches.filter(
    (m) =>
      (m.home === home && m.away === away) ||
      (m.home === away && m.away === home),
  );
  if (!h2h.length)
    return {
      count: 0,
      over6_rate: 0,
      avg_goals: 0,
      top_scores: [] as string[],
    };

  const goals = h2h.map((m) => (m.home_goals ?? 0) + (m.away_goals ?? 0));
  const avg_goals = goals.reduce((a, b) => a + b, 0) / goals.length;
  const over6_rate = goals.filter((g) => g === 6).length / goals.length;

  const sc_map: Record<string, number> = {};
  for (const m of h2h)
    if ((m.home_goals ?? 0) + (m.away_goals ?? 0) === 6) {
      const k = `${m.home_goals ?? 0}-${m.away_goals ?? 0}`;
      sc_map[k] = (sc_map[k] ?? 0) + 1;
    }
  const top_scores = Object.entries(sc_map)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([s]) => s);

  return { count: h2h.length, over6_rate, avg_goals, top_scores };
}

// ============================================================
// TEAM DNA
// ============================================================

function getGoals(m: Match) {
  return {
    hg: m.home_goals ?? m.home_score ?? 0,
    ag: m.away_goals ?? m.away_score ?? 0,
  };
}

function isTotal6(m: Match): boolean {
  const { hg, ag } = getGoals(m);
  return hg + ag === 6;
}

function topN(arr: string[], n = 3): string[] {
  const c: Record<string, number> = {};
  for (const s of arr) c[s] = (c[s] ?? 0) + 1;
  return Object.entries(c)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([s]) => s);
}

export function buildTeamDna(teamName: string, matches: Match[]): TeamDna {
  const teamMatches = matches.filter(
    (m) => m.home === teamName || m.away === teamName,
  );
  const n = teamMatches.length;
  if (n === 0) return neutralDna(teamName);

  const games6 = teamMatches.filter(isTotal6).map((m) => {
    const isHome = m.home === teamName;
    const { hg, ag } = getGoals(m);
    const teamScore = isHome ? hg : ag;
    const oppScore = isHome ? ag : hg;
    return {
      teamWon: teamScore > oppScore,
      isDraw: teamScore === oppScore,
      teamLost: teamScore < oppScore,
      scoreStr: `${teamScore}-${oppScore}`,
    };
  });

  const total6_count = games6.length;
  const total6_rate = total6_count / n;

  const wins = games6.filter((g) => g.teamWon);
  const draws = games6.filter((g) => g.isDraw);
  const losses = games6.filter((g) => g.teamLost);

  const win_rate = total6_count > 0 ? wins.length / total6_count : 0;
  const draw_rate = total6_count > 0 ? draws.length / total6_count : 0;
  const loss_rate = total6_count > 0 ? losses.length / total6_count : 0;

  const reversed = [...teamMatches].reverse();
  const streak_last5 = reversed.slice(0, 5).filter(isTotal6).length;
  const streak_last10 = reversed.slice(0, 10).filter(isTotal6).length;
  const is_on_fire = streak_last5 >= 2;

  let profile: DnaProfile = "NEUTRAL";
  if (total6_rate >= 0.08) {
    if (win_rate >= 0.45) profile = "CANNON";
    else if (loss_rate >= 0.45) profile = "SIEVE";
    else if (draw_rate >= 0.35) profile = "CHAOS";
    else if (win_rate >= 0.35) profile = "CANNON";
    else if (loss_rate >= 0.35) profile = "SIEVE";
  }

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
    (freqScore + streakScore + consistScore).toFixed(2),
  );

  return {
    team: teamName,
    total6_count,
    total6_rate: parseFloat(total6_rate.toFixed(3)),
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

// ============================================================
// PHASE
// ============================================================

function detectPhase(matches: Match[]): string {
  const last20 = matches.slice(-20);
  if (!last20.length) return "STABLE";
  const goals = last20.map((m) => (m.home_goals ?? 0) + (m.away_goals ?? 0));
  const mean = goals.reduce((a, b) => a + b, 0) / goals.length;
  const variance =
    goals.reduce((a, g) => a + (g - mean) ** 2, 0) / goals.length;
  const switches =
    last20.filter(
      (m, i) =>
        i > 0 &&
        m.home_goals > m.away_goals !==
          last20[i - 1].home_goals > last20[i - 1].away_goals,
    ).length / last20.length;
  const chaosIndex = Math.min(variance / 4, 1) * 0.5 + switches * 0.5;

  if (chaosIndex > 0.65) return "CHAOTIC";
  if (mean > 3.5) return "EXPLOSION";
  if (mean <= 2.0) return "RESTRICTION";
  return "STABLE";
}

// ============================================================
// MOTEUR PRINCIPAL
// ============================================================

export function analyseOver6(
  home: string,
  away: string,
  matches: Match[],
  dnaRegistry?: Record<string, TeamDna>,
): MatchOver6 {
  const { home_xg, away_xg } = computeXG(home, away, matches);
  const poisson_result = computePoissonOver6(home_xg, away_xg);
  const over6_prob_poisson = poisson_result.over6_prob;

  const h2h = computeH2H(home, away, matches);
  const homeDna = dnaRegistry?.[home] ?? buildTeamDna(home, matches);
  const awayDna = dnaRegistry?.[away] ?? buildTeamDna(away, matches);
  const phase = detectPhase(matches);

  // ── Score contextuel ──────────────────────────────────────────────────────
  let h2h_score = 0;
  if (h2h.count > 0) {
    if (h2h.over6_rate >= 0.5) h2h_score = 3.0;
    else if (h2h.over6_rate >= 0.3) h2h_score = 2.0;
    else if (h2h.avg_goals >= 4.5) h2h_score = 1.5;
    else if (h2h.avg_goals >= 3.5) h2h_score = 1.0;
  } else {
    const leagueAvg =
      matches.length > 0
        ? matches.reduce(
            (s, m) => s + (m.home_goals ?? 0) + (m.away_goals ?? 0),
            0,
          ) / matches.length
        : 2.5;
    h2h_score = leagueAvg >= 3.5 ? 1.0 : 0.5;
  }

  let home_dna_score = 0;
  if (homeDna.profile === "CANNON" || homeDna.profile === "SIEVE")
    home_dna_score = Math.min(2.5, homeDna.dna_score * 0.4);
  else if (homeDna.profile === "CHAOS")
    home_dna_score = Math.min(1.5, homeDna.dna_score * 0.3);

  let away_dna_score = 0;
  if (awayDna.profile === "CANNON" || awayDna.profile === "SIEVE")
    away_dna_score = Math.min(2.5, awayDna.dna_score * 0.4);
  else if (awayDna.profile === "CHAOS")
    away_dna_score = Math.min(1.5, awayDna.dna_score * 0.3);

  const streak_bonus =
    homeDna.is_on_fire && awayDna.is_on_fire
      ? 1.5
      : homeDna.is_on_fire || awayDna.is_on_fire
        ? 1.0
        : homeDna.streak_last10 + awayDna.streak_last10 >= 4
          ? 0.5
          : 0;

  const league_phase_score =
    phase === "EXPLOSION" ? 0.5 : phase === "CHAOTIC" ? 0.3 : 0;

  const context_score = parseFloat(
    Math.min(
      10,
      h2h_score +
        home_dna_score +
        away_dna_score +
        streak_bonus +
        league_phase_score,
    ).toFixed(2),
  );

  // ── Prob finale ───────────────────────────────────────────────────────────
  const context_multiplier = (context_score / 10) * 0.5;
  const over6_prob_final = Math.min(
    0.92,
    Math.max(
      0,
      parseFloat((over6_prob_poisson * (1 + context_multiplier)).toFixed(4)),
    ),
  );

  // ── Signal ADN ────────────────────────────────────────────────────────────
  const both_have_dna = homeDna.total6_rate > 0.1 && awayDna.total6_rate > 0.1;
  const strong_dna = homeDna.dna_score >= 5 || awayDna.dna_score >= 5;
  const dna_signal: "FORT" | "POSSIBLE" | "FAIBLE" =
    both_have_dna && strong_dna
      ? "FORT"
      : both_have_dna || strong_dna
        ? "POSSIBLE"
        : "FAIBLE";

  // ── Top6 scores ajustés par ADN ───────────────────────────────────────────
  let top6 = [...poisson_result.top6_scores];
  if (homeDna.profile === "CANNON" && awayDna.profile === "SIEVE") {
    top6 = top6.map((s) => ({
      ...s,
      prob: ["4-2", "5-1"].includes(s.score) ? s.prob * 1.3 : s.prob,
    }));
  } else if (homeDna.profile === "SIEVE" && awayDna.profile === "CANNON") {
    top6 = top6.map((s) => ({
      ...s,
      prob: ["2-4", "1-5"].includes(s.score) ? s.prob * 1.3 : s.prob,
    }));
  } else if (homeDna.profile === "CHAOS" || awayDna.profile === "CHAOS") {
    top6 = top6.map((s) => ({
      ...s,
      prob: s.score === "3-3" ? s.prob * 1.4 : s.prob,
    }));
  }
  top6.sort((a, b) => b.prob - a.prob);

  // Re-normaliser — protégé contre sumTop6 = 0
  const sumTop6 = top6.reduce((s, x) => s + x.prob, 0);
  top6 =
    sumTop6 > 0
      ? top6.map((s) => ({
          ...s,
          prob: parseFloat(((s.prob / sumTop6) * over6_prob_final).toFixed(4)),
        }))
      : top6.map((s) => ({ ...s, prob: 0 }));

  const dominant_score = top6[0]?.score ?? "3-3";

  // ── Verdict ───────────────────────────────────────────────────────────────
  const verdict: "BANKER" | "PLAY" | "RISKY" | "SKIP" =
    over6_prob_final >= 0.3
      ? "BANKER"
      : over6_prob_final >= 0.2
        ? "PLAY"
        : over6_prob_final >= 0.15
          ? "RISKY"
          : "SKIP";

  // ── Conseil ───────────────────────────────────────────────────────────────
  const poissonPct = (over6_prob_poisson * 100).toFixed(1);
  const finalPct = (over6_prob_final * 100).toFixed(1);
  const fireTag = homeDna.is_on_fire
    ? `🔥${home}`
    : awayDna.is_on_fire
      ? `🔥${away}`
      : "";

  const advice =
    verdict === "SKIP"
      ? `SKIP — ${finalPct}% (Poisson ${poissonPct}%). Score: ${dominant_score}.`
      : verdict === "RISKY"
        ? `RISKY — ${finalPct}%. Score: ${dominant_score}. ${fireTag} Mise réduite.`
        : verdict === "PLAY"
          ? `PLAY — ${finalPct}%. Score: ${dominant_score}. ${h2h.count > 0 ? `H2H moy ${h2h.avg_goals.toFixed(1)} buts.` : ""} ${fireTag}`
          : `BANKER — ${finalPct}% (Poisson ${poissonPct}%). Score: ${dominant_score}. ${fireTag} ADN: ${homeDna.profile}+${awayDna.profile}.`;

  return {
    home,
    away,
    over6_prob_poisson: parseFloat(over6_prob_poisson.toFixed(4)),
    top6_scores: top6,
    dominant_score,
    context_score,
    context_breakdown: {
      h2h: parseFloat(h2h_score.toFixed(2)),
      home_dna: parseFloat(home_dna_score.toFixed(2)),
      away_dna: parseFloat(away_dna_score.toFixed(2)),
      streak_bonus: parseFloat(streak_bonus.toFixed(2)),
      league_phase: parseFloat(league_phase_score.toFixed(2)),
    },
    over6_prob_final,
    home_dna: homeDna,
    away_dna: awayDna,
    combined_profile: `${homeDna.profile} vs ${awayDna.profile}`,
    dna_signal,
    verdict,
    should_play: over6_prob_final >= 0.15,
    advice,
  };
}

// ============================================================
// PROMPT IA — Compact
// ============================================================

export function buildOver6Prompt(
  matches: Match[],
  fixtures: Fixture[],
  day: number,
): string {
  const dnaRegistry = buildLeagueDnaRegistry(matches);
  const phase = detectPhase(matches);
  const leagueAvg =
    matches.length > 0
      ? (
          matches.reduce(
            (s, m) => s + (m.home_goals ?? 0) + (m.away_goals ?? 0),
            0,
          ) / matches.length
        ).toFixed(2)
      : "2.50";

  const results = fixtures.map((f) =>
    analyseOver6(f.home, f.away, matches, dnaRegistry),
  );
  const playable = results.filter((r) => r.should_play).length;

  console.log(`\n${"═".repeat(60)}`);
  console.log(
    `  OVER6 ENGINE — J${day} | Phase:${phase} | AvgGoals:${leagueAvg} | ${fixtures.length} matchs`,
  );
  console.log(`${"═".repeat(60)}`);
  results.forEach((r, i) => {
    const fire = r.home_dna.is_on_fire
      ? "🔥H"
      : r.away_dna.is_on_fire
        ? "🔥A"
        : "  ";
    console.log(
      `  [${i + 1}] ${r.home.padEnd(20)} vs ${r.away.padEnd(20)}` +
        ` | P:${(r.over6_prob_poisson * 100).toFixed(1)}%` +
        ` | F:${(r.over6_prob_final * 100).toFixed(1)}%` +
        ` | ${r.verdict.padEnd(6)} | ${r.dominant_score} | ${r.combined_profile} ${fire}`,
    );
  });
  console.log(`${"═".repeat(60)}\n`);

  const matchesJson = results
    .map((r) => {
      const top3 = r.top6_scores
        .slice(0, 3)
        .map((s) => `${s.score}:${(s.prob * 100).toFixed(1)}%`)
        .join(",");
      return JSON.stringify({
        home: r.home,
        away: r.away,
        over6_prob: parseFloat(r.over6_prob_final.toFixed(3)),
        poisson_prob: parseFloat(r.over6_prob_poisson.toFixed(3)),
        dominant: r.dominant_score,
        top3,
        dna: r.combined_profile,
        dna_signal: r.dna_signal,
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

  return `Expert VFL. Max 6 buts/match. Over5.5 = Total exactement 6.
7 scores: 3-3,4-2,2-4,5-1,1-5,6-0,0-6.
Phase=${phase} | AvgButs=${leagueAvg} | Journée=${day} | ${playable}/${fixtures.length} jouables.

RÈGLES: over6_prob>=0.30→BANKER | >=0.20→PLAY | >=0.15→RISKY | <0.15→SKIP
CANNON vs SIEVE→4-2/5-1 | SIEVE vs CANNON→2-4/1-5 | CHAOS→3-3
fire=true → confirmer ou upgrader verdict

REMPLIS exactement ces 3 champs par objet:
"ai_confirm":"CONFIRME"|"CORRIGE"|"NEUTRE"
"ai_score": score parmi les 7 (ex:"4-2")
"ai_conseil": 1 phrase courte max

RÈGLE ABSOLUE: JSON uniquement. ${fixtures.length} objets dans "predictions". Aucun texte avant/après.

{"day":${day},"phase":"${phase}","predictions":[
${matchesJson}
]}`;
}

// ============================================================
// MERGE — Fusion résultat IA + données précalculées
// ============================================================

export function mergeOver6Results(
  aiPredictions: unknown[],
  matches: Match[],
  fixtures: Fixture[],
  day: number,
) {
  const dnaRegistry = buildLeagueDnaRegistry(matches);
  const phase = detectPhase(matches);
  const leagueAvg =
    matches.length > 0
      ? matches.reduce(
          (s, m) => s + (m.home_goals ?? 0) + (m.away_goals ?? 0),
          0,
        ) / matches.length
      : 2.5;

  const predictions: MatchOver6WithAI[] = fixtures.map((f, i) => {
    const computed = analyseOver6(f.home, f.away, matches, dnaRegistry);

    // Trouver la réponse IA correspondante (par nom ou par index)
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

    return {
      ...computed,
      ai_confirm,
      ai_score,
      ai_conseil,
      final_verdict,
    };
  });

  return {
    day,
    phase,
    league_avg_goals: parseFloat(leagueAvg.toFixed(2)),
    total_matches: predictions.length,
    playable_count: predictions.filter((p) => p.should_play).length,
    predictions,
  };
}
