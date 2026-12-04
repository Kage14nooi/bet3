// // // ============================================================
// // // OVER6 ENGINE V2 — VFL
// // // Méthodes validées sur 3 saisons :
// // //   1. WATCHLIST — équipes ayant déjà fait ≥6 buts
// // //   2. MATCHUP   — attaque forte vs défense faible (règle 90%)
// // //   3. PATTERNS  — humiliation / montée / chaos / rebond
// // // ============================================================

// // export interface Match {
// //   home: string;
// //   away: string;
// //   home_goals: number;
// //   away_goals: number;
// //   home_score?: number;
// //   away_score?: number;
// //   day?: number;
// // }
// // export interface Fixture {
// //   home: string;
// //   away: string;
// //   [key: string]: unknown;
// // }
// // export type DnaProfile = "CANNON" | "SIEVE" | "CHAOS" | "NEUTRAL";

// // export interface TeamDna {
// //   team: string;
// //   total6_count: number;
// //   total6_rate: number;
// //   in_watchlist: boolean;
// //   win_count: number;
// //   draw_count: number;
// //   loss_count: number;
// //   win_rate: number;
// //   draw_rate: number;
// //   loss_rate: number;
// //   top_scores_win: string[];
// //   top_scores_draw: string[];
// //   top_scores_loss: string[];
// //   streak_last5: number;
// //   streak_last10: number;
// //   is_on_fire: boolean;
// //   attack_avg: number;
// //   defense_avg: number;
// //   is_strong_attack: boolean;
// //   is_weak_defense: boolean;
// //   explosion_score: number;
// //   profile: DnaProfile;
// //   dna_score: number;
// // }

// // export interface PatternResult {
// //   humiliation: boolean;
// //   humiliation_score: number;
// //   offensive_rise: boolean;
// //   offensive_rise_score: number;
// //   chaos: boolean;
// //   chaos_score: number;
// //   rebound: boolean;
// //   rebound_score: number;
// //   total_pattern_score: number;
// //   active_patterns: string[];
// // }

// // export interface ContextBreakdown {
// //   watchlist_score: number;
// //   matchup_score: number;
// //   pattern_score: number;
// //   explosion_score: number;
// //   streak_score: number;
// //   h2h_score: number;
// // }

// // export interface MatchOver6 {
// //   home: string;
// //   away: string;
// //   over6_prob_poisson: number;
// //   top6_scores: { score: string; prob: number }[];
// //   dominant_score: string;
// //   context_score: number;
// //   context_breakdown: ContextBreakdown;
// //   over6_prob_final: number;
// //   home_dna: TeamDna;
// //   away_dna: TeamDna;
// //   home_patterns: PatternResult;
// //   away_patterns: PatternResult;
// //   combined_profile: string;
// //   dna_signal: "FORT" | "POSSIBLE" | "FAIBLE";
// //   matchup_type: "DESTRUCTION" | "OPEN_GAME" | "RECHUTE" | "NONE";
// //   verdict: "BANKER" | "PLAY" | "RISKY" | "SKIP";
// //   should_play: boolean;
// //   advice: string;
// // }
// // export interface MatchOver6WithAI extends MatchOver6 {
// //   ai_confirm: string;
// //   ai_score: string;
// //   ai_conseil: string;
// //   final_verdict: string;
// // }

// // // ── Utilitaires ──────────────────────────────────────────────────────────────
// // function getGoals(m: Match) {
// //   return {
// //     hg: m.home_goals ?? m.home_score ?? 0,
// //     ag: m.away_goals ?? m.away_score ?? 0,
// //   };
// // }
// // function totalGoals(m: Match) {
// //   const { hg, ag } = getGoals(m);
// //   return hg + ag;
// // }
// // function isTotal6(m: Match) {
// //   return totalGoals(m) >= 6;
// // }
// // function teamMatches(name: string, matches: Match[]) {
// //   return matches.filter((m) => m.home === name || m.away === name);
// // }
// // function lastN(name: string, matches: Match[], n: number) {
// //   return [...teamMatches(name, matches)].reverse().slice(0, n);
// // }
// // function topN(arr: string[], n = 3): string[] {
// //   const c: Record<string, number> = {};
// //   for (const s of arr) c[s] = (c[s] ?? 0) + 1;
// //   return Object.entries(c)
// //     .sort((a, b) => b[1] - a[1])
// //     .slice(0, n)
// //     .map(([s]) => s);
// // }
// // function neutralDna(team: string): TeamDna {
// //   return {
// //     team,
// //     total6_count: 0,
// //     total6_rate: 0,
// //     in_watchlist: false,
// //     win_count: 0,
// //     draw_count: 0,
// //     loss_count: 0,
// //     win_rate: 0,
// //     draw_rate: 0,
// //     loss_rate: 0,
// //     top_scores_win: [],
// //     top_scores_draw: [],
// //     top_scores_loss: [],
// //     streak_last5: 0,
// //     streak_last10: 0,
// //     is_on_fire: false,
// //     attack_avg: 0,
// //     defense_avg: 0,
// //     is_strong_attack: false,
// //     is_weak_defense: false,
// //     explosion_score: 0,
// //     profile: "NEUTRAL",
// //     dna_score: 0,
// //   };
// // }

// // // ── Poisson ──────────────────────────────────────────────────────────────────
// // function factorial(n: number): number {
// //   if (n === 0) return 1;
// //   let r = 1;
// //   for (let i = 1; i <= n; i++) r *= i;
// //   return r;
// // }
// // function poisson(lambda: number, k: number): number {
// //   const l = Math.max(lambda, 0.01);
// //   return (Math.pow(l, k) * Math.exp(-l)) / factorial(k);
// // }

// // const ALL_VFL_SCORES: [number, number][] = [];
// // for (let h = 0; h <= 6; h++)
// //   for (let a = 0; a <= 6; a++) if (h + a <= 6) ALL_VFL_SCORES.push([h, a]);
// // const OVER6_SCORES = ["3-3", "4-2", "2-4", "5-1", "1-5", "6-0", "0-6"] as const;

// // function enumerateVFL(hxg: number, axg: number): Record<string, number> {
// //   const map: Record<string, number> = {};
// //   let total = 0;
// //   for (const [h, a] of ALL_VFL_SCORES) {
// //     const p = poisson(hxg, h) * poisson(axg, a);
// //     map[`${h}-${a}`] = p;
// //     total += p;
// //   }
// //   const t = total || 1;
// //   for (const k of Object.keys(map)) map[k] /= t;
// //   return map;
// // }

// // function computePoissonOver6(hxg: number, axg: number) {
// //   const map = enumerateVFL(hxg, axg);
// //   let over6_prob = 0;
// //   const scores: { score: string; prob: number }[] = [];
// //   for (const sc of OVER6_SCORES) {
// //     const p = map[sc] ?? 0;
// //     over6_prob += p;
// //     scores.push({ score: sc, prob: p });
// //   }
// //   scores.sort((a, b) => b.prob - a.prob);
// //   return {
// //     over6_prob: Math.min(1, Math.max(0, over6_prob)),
// //     top6_scores: scores,
// //     dominant_score: scores[0]?.score ?? "3-3",
// //   };
// // }

// // // ── XG ───────────────────────────────────────────────────────────────────────
// // function computeXG(home: string, away: string, matches: Match[]) {
// //   if (!matches.length) return { home_xg: 1.2, away_xg: 1.0 };
// //   const n = matches.length;
// //   const lha = Math.max(
// //     0.1,
// //     matches.reduce((s, m) => s + (m.home_goals ?? 0), 0) / n,
// //   );
// //   const laa = Math.max(
// //     0.1,
// //     matches.reduce((s, m) => s + (m.away_goals ?? 0), 0) / n,
// //   );
// //   const stats: Record<string, { m: number; gs: number; gc: number }> = {};
// //   for (const m of matches) {
// //     const hg = m.home_goals ?? 0,
// //       ag = m.away_goals ?? 0;
// //     if (!stats[m.home]) stats[m.home] = { m: 0, gs: 0, gc: 0 };
// //     if (!stats[m.away]) stats[m.away] = { m: 0, gs: 0, gc: 0 };
// //     stats[m.home].m++;
// //     stats[m.home].gs += hg;
// //     stats[m.home].gc += ag;
// //     stats[m.away].m++;
// //     stats[m.away].gs += ag;
// //     stats[m.away].gc += hg;
// //   }
// //   const hS = stats[home] ?? { m: 1, gs: lha, gc: laa };
// //   const aS = stats[away] ?? { m: 1, gs: laa, gc: lha };
// //   const hm = Math.max(hS.m, 1),
// //     am = Math.max(aS.m, 1);
// //   return {
// //     home_xg: Math.max(0.3, lha * (hS.gs / hm / lha) * (aS.gc / am / laa) * 1.1),
// //     away_xg: Math.max(0.3, laa * (aS.gs / am / laa) * (hS.gc / hm / lha)),
// //   };
// // }

// // // ── H2H ──────────────────────────────────────────────────────────────────────
// // function computeH2H(home: string, away: string, matches: Match[]) {
// //   const h2h = matches.filter(
// //     (m) =>
// //       (m.home === home && m.away === away) ||
// //       (m.home === away && m.away === home),
// //   );
// //   if (!h2h.length) return { count: 0, over6_rate: 0, avg_goals: 0 };
// //   const goals = h2h.map(totalGoals);
// //   return {
// //     count: h2h.length,
// //     over6_rate: goals.filter((g) => g >= 6).length / goals.length,
// //     avg_goals: goals.reduce((a, b) => a + b, 0) / goals.length,
// //   };
// // }

// // // ── TEAM DNA ─────────────────────────────────────────────────────────────────
// // export function buildTeamDna(teamName: string, matches: Match[]): TeamDna {
// //   const all = teamMatches(teamName, matches);
// //   if (!all.length) return neutralDna(teamName);
// //   const n = all.length;

// //   const gF = (m: Match) => {
// //     const isH = m.home === teamName;
// //     const { hg, ag } = getGoals(m);
// //     return isH ? hg : ag;
// //   };
// //   const gA = (m: Match) => {
// //     const isH = m.home === teamName;
// //     const { hg, ag } = getGoals(m);
// //     return isH ? ag : hg;
// //   };

// //   const games6 = all.filter(isTotal6).map((m) => {
// //     const ts = gF(m),
// //       os = gA(m);
// //     return {
// //       teamWon: ts > os,
// //       isDraw: ts === os,
// //       teamLost: ts < os,
// //       scoreStr: `${ts}-${os}`,
// //     };
// //   });
// //   const total6_count = games6.length,
// //     total6_rate = total6_count / n,
// //     in_watchlist = total6_count > 0;
// //   const wins = games6.filter((g) => g.teamWon),
// //     draws = games6.filter((g) => g.isDraw),
// //     losses = games6.filter((g) => g.teamLost);
// //   const win_rate = total6_count > 0 ? wins.length / total6_count : 0;
// //   const draw_rate = total6_count > 0 ? draws.length / total6_count : 0;
// //   const loss_rate = total6_count > 0 ? losses.length / total6_count : 0;

// //   const rev = [...all].reverse();
// //   const streak_last5 = rev.slice(0, 5).filter(isTotal6).length;
// //   const streak_last10 = rev.slice(0, 10).filter(isTotal6).length;
// //   const is_on_fire = streak_last5 >= 2;

// //   const last5 = rev.slice(0, 5);
// //   const attack_avg =
// //     last5.length > 0 ? last5.reduce((s, m) => s + gF(m), 0) / last5.length : 0;
// //   const defense_avg =
// //     last5.length > 0 ? last5.reduce((s, m) => s + gA(m), 0) / last5.length : 0;
// //   const is_strong_attack = attack_avg >= 2.5,
// //     is_weak_defense = defense_avg >= 2.5;

// //   const scored5plus = all.filter((m) => gF(m) >= 5).length;
// //   const scored4plus = all.filter((m) => gF(m) >= 4).length;
// //   const explosion_score = scored5plus * 2 + scored4plus;

// //   let profile: DnaProfile = "NEUTRAL";
// //   if (total6_rate >= 0.08) {
// //     if (win_rate >= 0.45) profile = "CANNON";
// //     else if (loss_rate >= 0.45) profile = "SIEVE";
// //     else if (draw_rate >= 0.35) profile = "CHAOS";
// //     else if (win_rate >= 0.35) profile = "CANNON";
// //     else if (loss_rate >= 0.35) profile = "SIEVE";
// //   }
// //   if (is_strong_attack && profile === "NEUTRAL") profile = "CANNON";
// //   if (is_weak_defense && profile === "NEUTRAL") profile = "SIEVE";

// //   const freqScore = Math.min(4, total6_rate * 20);
// //   const streakScore = is_on_fire
// //     ? 3
// //     : streak_last10 >= 3
// //       ? 2
// //       : streak_last5 >= 1
// //         ? 1
// //         : 0;
// //   const consistScore =
// //     total6_count >= 3
// //       ? Math.min(3, Math.max(win_rate, loss_rate, draw_rate) * 3)
// //       : 0;
// //   const dna_score = parseFloat(
// //     (
// //       freqScore +
// //       streakScore +
// //       consistScore +
// //       (is_strong_attack ? 1 : 0) +
// //       (is_weak_defense ? 1 : 0)
// //     ).toFixed(2),
// //   );

// //   return {
// //     team: teamName,
// //     total6_count,
// //     total6_rate: parseFloat(total6_rate.toFixed(3)),
// //     in_watchlist,
// //     win_count: wins.length,
// //     draw_count: draws.length,
// //     loss_count: losses.length,
// //     win_rate: parseFloat(win_rate.toFixed(3)),
// //     draw_rate: parseFloat(draw_rate.toFixed(3)),
// //     loss_rate: parseFloat(loss_rate.toFixed(3)),
// //     top_scores_win: topN(wins.map((g) => g.scoreStr)),
// //     top_scores_draw: topN(draws.map((g) => g.scoreStr)),
// //     top_scores_loss: topN(losses.map((g) => g.scoreStr)),
// //     streak_last5,
// //     streak_last10,
// //     is_on_fire,
// //     attack_avg: parseFloat(attack_avg.toFixed(2)),
// //     defense_avg: parseFloat(defense_avg.toFixed(2)),
// //     is_strong_attack,
// //     is_weak_defense,
// //     explosion_score,
// //     profile,
// //     dna_score,
// //   };
// // }

// // export function buildLeagueDnaRegistry(
// //   matches: Match[],
// // ): Record<string, TeamDna> {
// //   const teams = new Set<string>();
// //   for (const m of matches) {
// //     teams.add(m.home);
// //     teams.add(m.away);
// //   }
// //   const reg: Record<string, TeamDna> = {};
// //   for (const t of teams) reg[t] = buildTeamDna(t, matches);
// //   return reg;
// // }

// // // ── PATTERNS ─────────────────────────────────────────────────────────────────
// // export function detectPatterns(
// //   teamName: string,
// //   matches: Match[],
// // ): PatternResult {
// //   const last5 = lastN(teamName, matches, 5);
// //   const active: string[] = [];
// //   let total = 0;
// //   const gF = (m: Match) => {
// //     const isH = m.home === teamName;
// //     const { hg, ag } = getGoals(m);
// //     return isH ? hg : ag;
// //   };
// //   const gA = (m: Match) => {
// //     const isH = m.home === teamName;
// //     const { hg, ag } = getGoals(m);
// //     return isH ? ag : hg;
// //   };

// //   // Pattern 1 — HUMILIATION
// //   let hs = 0,
// //     hum = false;
// //   if (last5.length > 0) {
// //     const c = gA(last5[0]);
// //     if (c >= 5) {
// //       hum = true;
// //       hs = 4;
// //       active.push("HUMILIATION_5+");
// //     } else if (c >= 4) {
// //       hum = true;
// //       hs = 3;
// //       active.push("HUMILIATION_4+");
// //     }
// //   }
// //   total += hs;

// //   // Pattern 2 — MONTÉE OFFENSIVE
// //   let ors = 0,
// //     or_ = false;
// //   if (last5.length >= 3) {
// //     const gf = last5.slice(0, 3).map(gF).reverse();
// //     if (gf[0] < gf[1] && gf[1] < gf[2]) {
// //       or_ = true;
// //       ors = gf[2] >= 4 ? 3 : 2;
// //       active.push("MONTÉE_OFFENSIVE");
// //     }
// //   }
// //   total += ors;

// //   // Pattern 3 — CHAOS
// //   let cs = 0,
// //     ch = false;
// //   const chm = last5.filter((m) => gF(m) >= 2 && gA(m) >= 2);
// //   if (chm.length >= 2) {
// //     ch = true;
// //     cs = 3;
// //     active.push("CHAOS");
// //   } else if (chm.length === 1) cs = 1;
// //   total += cs;

// //   // Pattern 4 — REBOND APRÈS CALME
// //   let rs = 0,
// //     rb = false;
// //   if (last5.length >= 2 && last5.slice(0, 2).every((m) => totalGoals(m) <= 2)) {
// //     rb = true;
// //     rs = 2;
// //     active.push("REBOND_APRÈS_CALME");
// //   }
// //   total += rs;

// //   return {
// //     humiliation: hum,
// //     humiliation_score: hs,
// //     offensive_rise: or_,
// //     offensive_rise_score: ors,
// //     chaos: ch,
// //     chaos_score: cs,
// //     rebound: rb,
// //     rebound_score: rs,
// //     total_pattern_score: total,
// //     active_patterns: active,
// //   };
// // }

// // // ── PHASE ────────────────────────────────────────────────────────────────────
// // function detectPhase(matches: Match[]): string {
// //   const last20 = matches.slice(-20);
// //   if (!last20.length) return "STABLE";
// //   const goals = last20.map(totalGoals);
// //   const mean = goals.reduce((a, b) => a + b, 0) / goals.length;
// //   const variance =
// //     goals.reduce((a, g) => a + (g - mean) ** 2, 0) / goals.length;
// //   const sw =
// //     last20.filter(
// //       (m, i) =>
// //         i > 0 &&
// //         m.home_goals > m.away_goals !==
// //           last20[i - 1].home_goals > last20[i - 1].away_goals,
// //     ).length / last20.length;
// //   const chaos = Math.min(variance / 4, 1) * 0.5 + sw * 0.5;
// //   if (chaos > 0.65) return "CHAOTIC";
// //   if (mean > 3.5) return "EXPLOSION";
// //   if (mean <= 2.0) return "RESTRICTION";
// //   return "STABLE";
// // }

// // // ── MOTEUR PRINCIPAL ─────────────────────────────────────────────────────────
// // export function analyseOver6(
// //   home: string,
// //   away: string,
// //   matches: Match[],
// //   dnaRegistry?: Record<string, TeamDna>,
// // ): MatchOver6 {
// //   const hDna = dnaRegistry?.[home] ?? buildTeamDna(home, matches);
// //   const aDna = dnaRegistry?.[away] ?? buildTeamDna(away, matches);
// //   const hPat = detectPatterns(home, matches);
// //   const aPat = detectPatterns(away, matches);
// //   const h2h = computeH2H(home, away, matches);
// //   const phase = detectPhase(matches);
// //   const { home_xg, away_xg } = computeXG(home, away, matches);
// //   const pois = computePoissonOver6(home_xg, away_xg);

// //   // Scores contextuels
// //   const watchlist_score = Math.min(
// //     4,
// //     (hDna.in_watchlist ? 2 : 0) +
// //       (aDna.in_watchlist ? 2 : 0) +
// //       (hDna.total6_count >= 3 ? 1 : 0) +
// //       (aDna.total6_count >= 3 ? 1 : 0),
// //   );
// //   let matchup_score = 0;
// //   if (hDna.is_strong_attack && aDna.is_weak_defense) matchup_score += 4;
// //   if (aDna.is_strong_attack && hDna.is_weak_defense) matchup_score += 4;
// //   if (hDna.is_strong_attack && aDna.is_strong_attack) matchup_score += 2;
// //   matchup_score = Math.min(5, matchup_score);
// //   const pattern_score = Math.min(
// //     5,
// //     (hPat.total_pattern_score + aPat.total_pattern_score) * 0.6,
// //   );
// //   const explosion_score = Math.min(
// //     3,
// //     (hDna.explosion_score + aDna.explosion_score) * 0.15,
// //   );
// //   const streak_score = Math.min(
// //     2,
// //     (hDna.is_on_fire ? 1.5 : hDna.streak_last5 >= 1 ? 0.5 : 0) +
// //       (aDna.is_on_fire ? 1.5 : aDna.streak_last5 >= 1 ? 0.5 : 0),
// //   );
// //   let h2h_score = 0;
// //   if (h2h.count > 0) {
// //     if (h2h.over6_rate >= 0.5) h2h_score = 2;
// //     else if (h2h.over6_rate >= 0.33) h2h_score = 1.5;
// //     else if (h2h.avg_goals >= 4.5) h2h_score = 1;
// //   }
// //   const context_score = parseFloat(
// //     Math.min(
// //       10,
// //       watchlist_score +
// //         matchup_score +
// //         pattern_score +
// //         explosion_score +
// //         streak_score +
// //         h2h_score,
// //     ).toFixed(2),
// //   );

// //   // Pénalité si aucun signal
// //   const noWatch = !hDna.in_watchlist && !aDna.in_watchlist;
// //   const noMatch = matchup_score === 0;
// //   const noPat =
// //     hPat.active_patterns.length === 0 && aPat.active_patterns.length === 0;
// //   const pen =
// //     noWatch && noMatch ? 0.4 : (noWatch || noMatch) && noPat ? 0.6 : 1.0;

// //   // Prob finale
// //   const over6_prob_final = Math.min(
// //     0.92,
// //     Math.max(
// //       0,
// //       parseFloat(
// //         (pois.over6_prob * (1 + (context_score / 10) * 0.8) * pen).toFixed(4),
// //       ),
// //     ),
// //   );

// //   // Matchup type
// //   let matchup_type: "DESTRUCTION" | "OPEN_GAME" | "RECHUTE" | "NONE" = "NONE";
// //   if (
// //     (hDna.is_strong_attack && aDna.is_weak_defense) ||
// //     (aDna.is_strong_attack && hDna.is_weak_defense)
// //   )
// //     matchup_type = "DESTRUCTION";
// //   else if (hDna.is_strong_attack && aDna.is_strong_attack)
// //     matchup_type = "OPEN_GAME";
// //   else if (hPat.humiliation || aPat.humiliation) matchup_type = "RECHUTE";

// //   // Signal
// //   const dna_signal: "FORT" | "POSSIBLE" | "FAIBLE" =
// //     (hDna.in_watchlist &&
// //       aDna.in_watchlist &&
// //       (hDna.dna_score >= 5 || aDna.dna_score >= 5)) ||
// //     matchup_score >= 4
// //       ? "FORT"
// //       : hDna.in_watchlist ||
// //           aDna.in_watchlist ||
// //           matchup_score >= 2 ||
// //           pattern_score >= 3
// //         ? "POSSIBLE"
// //         : "FAIBLE";

// //   // Top6 ajustés
// //   let top6 = [...pois.top6_scores];
// //   if (matchup_type === "DESTRUCTION") {
// //     const fav =
// //       hDna.is_strong_attack && aDna.is_weak_defense
// //         ? ["5-1", "4-2", "6-0"]
// //         : ["1-5", "2-4", "0-6"];
// //     top6 = top6.map((s) => ({
// //       ...s,
// //       prob: fav.includes(s.score) ? s.prob * 1.5 : s.prob,
// //     }));
// //   } else if (matchup_type === "OPEN_GAME") {
// //     top6 = top6.map((s) => ({
// //       ...s,
// //       prob: ["4-2", "2-4", "3-3"].includes(s.score) ? s.prob * 1.4 : s.prob,
// //     }));
// //   } else if (hPat.chaos || aPat.chaos) {
// //     top6 = top6.map((s) => ({
// //       ...s,
// //       prob: ["3-3", "4-2", "2-4"].includes(s.score) ? s.prob * 1.3 : s.prob,
// //     }));
// //   }
// //   top6.sort((a, b) => b.prob - a.prob);
// //   const st = top6.reduce((s, x) => s + x.prob, 0);
// //   top6 =
// //     st > 0
// //       ? top6.map((s) => ({
// //           ...s,
// //           prob: parseFloat(((s.prob / st) * over6_prob_final).toFixed(4)),
// //         }))
// //       : top6.map((s) => ({ ...s, prob: 0 }));
// //   const dominant_score = top6[0]?.score ?? "3-3";

// //   const verdict: "BANKER" | "PLAY" | "RISKY" | "SKIP" =
// //     over6_prob_final >= 0.3
// //       ? "BANKER"
// //       : over6_prob_final >= 0.2
// //         ? "PLAY"
// //         : over6_prob_final >= 0.15
// //           ? "RISKY"
// //           : "SKIP";
// //   const pF = (over6_prob_final * 100).toFixed(1),
// //     pP = (pois.over6_prob * 100).toFixed(1);
// //   const fireTag = hDna.is_on_fire
// //     ? `🔥${home}`
// //     : aDna.is_on_fire
// //       ? `🔥${away}`
// //       : "";
// //   const patTags = [...hPat.active_patterns, ...aPat.active_patterns]
// //     .slice(0, 2)
// //     .join(", ");
// //   const advice =
// //     verdict === "SKIP"
// //       ? `SKIP — ${pF}% (${noWatch ? "watchlist vide" : noMatch ? "matchup faible" : "prob basse"}). Score: ${dominant_score}.`
// //       : verdict === "RISKY"
// //         ? `RISKY — ${pF}%. ${patTags ? "Patterns: " + patTags + "." : ""} Score: ${dominant_score}. ${fireTag}`
// //         : verdict === "PLAY"
// //           ? `PLAY — ${pF}%. ${matchup_type}. ${patTags ? "Patterns: " + patTags + "." : ""} Score: ${dominant_score}. ${fireTag}`
// //           : `BANKER — ${pF}% (Poisson ${pP}%). ${matchup_type}. ${patTags || "streak"}. Score: ${dominant_score}. ${fireTag}`;

// //   return {
// //     home,
// //     away,
// //     over6_prob_poisson: parseFloat(pois.over6_prob.toFixed(4)),
// //     top6_scores: top6,
// //     dominant_score,
// //     context_score,
// //     context_breakdown: {
// //       watchlist_score: parseFloat(watchlist_score.toFixed(2)),
// //       matchup_score: parseFloat(matchup_score.toFixed(2)),
// //       pattern_score: parseFloat(pattern_score.toFixed(2)),
// //       explosion_score: parseFloat(explosion_score.toFixed(2)),
// //       streak_score: parseFloat(streak_score.toFixed(2)),
// //       h2h_score: parseFloat(h2h_score.toFixed(2)),
// //     },
// //     over6_prob_final,
// //     home_dna: hDna,
// //     away_dna: aDna,
// //     home_patterns: hPat,
// //     away_patterns: aPat,
// //     combined_profile: `${hDna.profile} vs ${aDna.profile}`,
// //     dna_signal,
// //     matchup_type,
// //     verdict,
// //     should_play: over6_prob_final >= 0.15,
// //     advice,
// //   };
// // }

// // // ── PROMPT ───────────────────────────────────────────────────────────────────
// // export function buildOver6Prompt(
// //   matches: Match[],
// //   fixtures: Fixture[],
// //   day: number,
// // ): string {
// //   const dna = buildLeagueDnaRegistry(matches);
// //   const phase = detectPhase(matches);
// //   const avg =
// //     matches.length > 0
// //       ? (
// //           matches.reduce((s, m) => s + totalGoals(m), 0) / matches.length
// //         ).toFixed(2)
// //       : "2.50";
// //   const results = fixtures.map((f) =>
// //     analyseOver6(f.home, f.away, matches, dna),
// //   );
// //   const playable = results.filter((r) => r.should_play).length;
// //   const watchlist = Object.values(dna)
// //     .filter((d) => d.in_watchlist)
// //     .sort((a, b) => b.total6_count - a.total6_count)
// //     .slice(0, 10)
// //     .map((d) => `${d.team}(${d.total6_count}x,${d.profile})`)
// //     .join(",");

// //   console.log(`\n${"═".repeat(60)}`);
// //   console.log(
// //     `  OVER6 V2 — J${day} | Phase:${phase} | Avg:${avg} | ${fixtures.length} matchs`,
// //   );
// //   console.log(`  Watchlist: ${watchlist}`);
// //   console.log(`${"═".repeat(60)}`);
// //   results.forEach((r, i) => {
// //     const fire = r.home_dna.is_on_fire
// //       ? "🔥H"
// //       : r.away_dna.is_on_fire
// //         ? "🔥A"
// //         : "  ";
// //     const pats =
// //       [
// //         ...r.home_patterns.active_patterns,
// //         ...r.away_patterns.active_patterns,
// //       ].join("|") || "—";
// //     console.log(
// //       `  [${i + 1}] ${r.home.padEnd(18)} vs ${r.away.padEnd(18)} | P:${(r.over6_prob_poisson * 100).toFixed(1)}% | F:${(r.over6_prob_final * 100).toFixed(1)}% | ${r.verdict.padEnd(6)} | ${r.dominant_score} | ${r.matchup_type} ${fire} | ${pats}`,
// //     );
// //   });
// //   console.log(`${"═".repeat(60)}\n`);

// //   const matchesJson = results
// //     .map((r) => {
// //       const top3 = r.top6_scores
// //         .slice(0, 3)
// //         .map((s) => `${s.score}:${(s.prob * 100).toFixed(1)}%`)
// //         .join(",");
// //       const pats =
// //         [
// //           ...r.home_patterns.active_patterns,
// //           ...r.away_patterns.active_patterns,
// //         ].join(",") || "aucun";
// //       return JSON.stringify({
// //         home: r.home,
// //         away: r.away,
// //         over6_prob: parseFloat(r.over6_prob_final.toFixed(3)),
// //         poisson_prob: parseFloat(r.over6_prob_poisson.toFixed(3)),
// //         dominant: r.dominant_score,
// //         top3,
// //         matchup: r.matchup_type,
// //         dna: r.combined_profile,
// //         watchlist_h: r.home_dna.in_watchlist,
// //         watchlist_a: r.away_dna.in_watchlist,
// //         attack_h: r.home_dna.attack_avg,
// //         defense_h: r.home_dna.defense_avg,
// //         attack_a: r.away_dna.attack_avg,
// //         defense_a: r.away_dna.defense_avg,
// //         patterns: pats,
// //         fire_h: r.home_dna.is_on_fire,
// //         fire_a: r.away_dna.is_on_fire,
// //         ctx: parseFloat(r.context_score.toFixed(1)),
// //         verdict: r.verdict,
// //         ai_confirm: "CONFIRME",
// //         ai_score: r.dominant_score,
// //         ai_conseil: "",
// //       });
// //     })
// //     .join(",\n");

// //   return `Expert VFL. Max 6 buts/match. Over5.5 = Total ≥ 6. 7 scores: 3-3,4-2,2-4,5-1,1-5,6-0,0-6.
// // Phase=${phase} | AvgButs=${avg} | Journée=${day} | ${playable}/${fixtures.length} jouables.
// // Watchlist équipes explosives: ${watchlist}

// // RÈGLES (validées 3 saisons):
// // over6_prob>=0.30→BANKER | >=0.20→PLAY | >=0.15→RISKY | <0.15→SKIP

// // SIGNAL FORT si:
// // - watchlist_h=true ET watchlist_a=true (les deux ont déjà fait 6+)
// // - matchup=DESTRUCTION (attack>=2.5 vs defense>=2.5) → 90% des cas Over6
// // - patterns=HUMILIATION → l'équipe va souvent recommencer
// // - matchup=OPEN_GAME → les deux attaquent → 4-2/3-3

// // SCORES ATTENDUS par type:
// // - DESTRUCTION domicile → 5-1/4-2/6-0
// // - DESTRUCTION extérieur → 1-5/2-4/0-6
// // - OPEN_GAME → 4-2/3-3/2-4
// // - HUMILIATION → score similaire au précédent

// // REMPLIS 3 champs par match:
// // "ai_confirm":"CONFIRME"|"CORRIGE"|"NEUTRE"
// // "ai_score": score parmi les 7 (ex:"4-2")
// // "ai_conseil": 1 phrase max

// // RÈGLE ABSOLUE: JSON uniquement. ${fixtures.length} objets dans "predictions". Aucun texte avant/après.

// // {"day":${day},"phase":"${phase}","predictions":[
// // ${matchesJson}
// // ]}`;
// // }

// // // ── MERGE ────────────────────────────────────────────────────────────────────
// // export function mergeOver6Results(
// //   aiPredictions: unknown[],
// //   matches: Match[],
// //   fixtures: Fixture[],
// //   day: number,
// // ) {
// //   const dna = buildLeagueDnaRegistry(matches);
// //   const phase = detectPhase(matches);
// //   const avg =
// //     matches.length > 0
// //       ? matches.reduce((s, m) => s + totalGoals(m), 0) / matches.length
// //       : 2.5;
// //   const predictions: MatchOver6WithAI[] = fixtures.map((f, i) => {
// //     const computed = analyseOver6(f.home, f.away, matches, dna);
// //     const ai =
// //       (aiPredictions as any[]).find(
// //         (p) =>
// //           typeof p === "object" &&
// //           p !== null &&
// //           p.home === f.home &&
// //           p.away === f.away,
// //       ) ??
// //       (aiPredictions[i] as any) ??
// //       {};
// //     const ai_confirm =
// //       typeof ai.ai_confirm === "string" ? ai.ai_confirm : "NEUTRE";
// //     const ai_score =
// //       typeof ai.ai_score === "string" ? ai.ai_score : computed.dominant_score;
// //     const ai_conseil =
// //       typeof ai.ai_conseil === "string" ? ai.ai_conseil : computed.advice;
// //     const final_verdict =
// //       ai_confirm === "CORRIGE" && typeof ai.verdict === "string" && ai.verdict
// //         ? ai.verdict
// //         : computed.verdict;
// //     return { ...computed, ai_confirm, ai_score, ai_conseil, final_verdict };
// //   });
// //   return {
// //     day,
// //     phase,
// //     league_avg_goals: parseFloat(avg.toFixed(2)),
// //     total_matches: predictions.length,
// //     playable_count: predictions.filter((p) => p.should_play).length,
// //     predictions,
// //   };
// // }

// // ============================================================
// // OVER6 ENGINE — VFL
// // Basé sur l'analyse de 3 saisons : 1069 matchs, 37 Total=6
// // Base rate réelle : 3.5%
// // Règles empiriques validées sur S1 + S2 + S3
// // ============================================================

// export interface Match {
//   home: string;
//   away: string;
//   home_goals: number;
//   away_goals: number;
//   home_score?: number;
//   away_score?: number;
//   day?: number;
// }

// export interface Fixture {
//   home: string;
//   away: string;
//   [key: string]: unknown;
// }

// export type DnaProfile = "CANNON" | "SIEVE" | "CHAOS" | "NEUTRAL";

// export interface TeamDna {
//   team: string;
//   total6_count: number;
//   total6_rate: number;
//   win_count: number;
//   draw_count: number;
//   loss_count: number;
//   win_rate: number;
//   draw_rate: number;
//   loss_rate: number;
//   top_scores_win: string[];
//   top_scores_draw: string[];
//   top_scores_loss: string[];
//   streak_last5: number;
//   streak_last10: number;
//   is_on_fire: boolean;
//   profile: DnaProfile;
//   dna_score: number;
// }

// export interface ContextBreakdown {
//   h2h: number;
//   home_dna: number;
//   away_dna: number;
//   streak_bonus: number;
//   league_phase: number;
//   watchlist_bonus: number;
//   penalty: number;
// }

// export interface MatchOver6 {
//   home: string;
//   away: string;
//   over6_prob_poisson: number;
//   top6_scores: { score: string; prob: number }[];
//   dominant_score: string;
//   context_score: number;
//   context_breakdown: ContextBreakdown;
//   over6_prob_final: number;
//   home_dna: TeamDna;
//   away_dna: TeamDna;
//   combined_profile: string;
//   dna_signal: "FORT" | "POSSIBLE" | "FAIBLE";
//   verdict: "BANKER" | "PLAY" | "RISKY" | "SKIP";
//   should_play: boolean;
//   advice: string;
//   // Flags empiriques
//   is_blocked: boolean; // Man Red impliqué → prob=0
//   has_penalty: boolean; // équipe pénalisée impliquée
//   watchlist_match: boolean; // au moins 1 équipe watchlist stable
// }

// export interface MatchOver6WithAI extends MatchOver6 {
//   ai_confirm: string;
//   ai_score: string;
//   ai_conseil: string;
//   final_verdict: string;
// }

// // ============================================================
// // RÈGLES EMPIRIQUES — 3 SAISONS (1069 matchs analysés)
// // ============================================================

// // Taux de participation Over6 par équipe sur 3 saisons
// const HISTORICAL_RATES: Record<string, number> = {
//   Burnley: 0.066, // 7/106 — watchlist stable
//   "West Ham": 0.0654, // 7/107 — watchlist stable
//   Liverpool: 0.0642, // 7/109 — watchlist stable
//   Spurs: 0.0577, // 6/104 — watchlist stable
//   "London Reds": 0.0472, // 5/106
//   Brighton: 0.0467, // 5/107 — watchlist stable
//   Brentford: 0.0459, // 5/109 — watchlist stable
//   "A. Villa": 0.0377, // 4/106
//   Sunderland: 0.0374, // 4/107
//   "C. Palace": 0.037, // 4/108
//   Everton: 0.0288, // 3/104
//   Wolverhampton: 0.0283, // 3/106
//   "N. Forest": 0.0278, // 3/108
//   Leeds: 0.0278, // 3/108
//   "London Blues": 0.0187, // 2/107
//   Newcastle: 0.0187, // 2/107
//   "Manchester Blue": 0.0185, // 2/108
//   Bournemouth: 0.0093, // 1/107
//   Fulham: 0.0092, // 1/109
//   "Manchester Red": 0.0, // 0/105 — BLOQUÉ
// };

// // Équipes actives dans les 3 saisons — signal fiable
// const WATCHLIST_STABLE = new Set([
//   "Burnley",
//   "West Ham",
//   "Liverpool",
//   "Spurs",
//   "Brighton",
//   "Brentford",
// ]);

// // Équipe bloquée : 0 Total=6 sur 105 matchs (3 saisons)
// const BLOCKED_TEAMS = new Set(["Manchester Red"]);

// // Équipes pénalisées : 0% dans 2 saisons sur 3 → multiplicateur ×0.5
// const PENALTY_TEAMS = new Set([
//   "Bournemouth",
//   "Fulham",
//   "London Blues",
//   "Manchester Blue",
// ]);

// // Distribution observée des scores Total=6 sur 3 saisons
// // Utilisée pour corriger Poisson qui surestime le 3-3
// const EMPIRICAL_SCORE_WEIGHTS: Record<string, number> = {
//   "4-2": 0.3243, // 12/37 — dominant
//   "1-5": 0.1892, // 7/37
//   "5-1": 0.1892, // 7/37
//   "2-4": 0.1622, // 6/37
//   "6-0": 0.0811, // 3/37
//   "0-6": 0.0, // 0 cas observés sur 37
//   "3-3": 0.0541, // 2/37 — rarissime
// };

// // Multiplicateurs de correction Poisson vers empirique
// // Poisson surestime 3-3, sous-estime 4-2 et les asymétriques
// const SCORE_CORRECTIONS: Record<string, number> = {
//   "4-2": 1.4,
//   "5-1": 1.3,
//   "1-5": 1.3,
//   "2-4": 1.2,
//   "6-0": 1.0,
//   "0-6": 1.0,
//   "3-3": 0.35, // très rare en pratique
// };

// // Base rate réelle : 3.5% (pas 8-15%)
// const BASE_RATE = 0.035;

// // ============================================================
// // MATH — POISSON
// // ============================================================

// function factorial(n: number): number {
//   if (n === 0) return 1;
//   let r = 1;
//   for (let i = 1; i <= n; i++) r *= i;
//   return r;
// }

// function poisson(lambda: number, k: number): number {
//   const l = Math.max(lambda, 0.01);
//   return (Math.pow(l, k) * Math.exp(-l)) / factorial(k);
// }

// // ============================================================
// // ESPACE VFL (total ≤ 6)
// // ============================================================

// const ALL_VFL_SCORES: [number, number][] = [];
// for (let h = 0; h <= 6; h++)
//   for (let a = 0; a <= 6; a++) if (h + a <= 6) ALL_VFL_SCORES.push([h, a]);

// const OVER6_SCORES = ["3-3", "4-2", "2-4", "5-1", "1-5", "6-0", "0-6"] as const;

// function enumerateVFL(
//   home_xg: number,
//   away_xg: number,
// ): Record<string, number> {
//   const map: Record<string, number> = {};
//   let total = 0;
//   for (const [h, a] of ALL_VFL_SCORES) {
//     const p = poisson(home_xg, h) * poisson(away_xg, a);
//     map[`${h}-${a}`] = p;
//     total += p;
//   }
//   const safe = total || 1;
//   for (const k of Object.keys(map)) map[k] /= safe;
//   return map;
// }

// // Calcule Poisson puis applique les corrections empiriques
// function computePoissonOver6Corrected(home_xg: number, away_xg: number) {
//   const raw = enumerateVFL(home_xg, away_xg);

//   // Appliquer les corrections empiriques sur les 7 scores Over6
//   const corrected: Record<string, number> = {};
//   for (const sc of OVER6_SCORES) {
//     const rawP = raw[sc] ?? 0;
//     const corr = SCORE_CORRECTIONS[sc] ?? 1.0;
//     corrected[sc] = rawP * corr;
//   }

//   // Renormaliser sur les 7 scores uniquement
//   const sumOver6 = Object.values(corrected).reduce((s, v) => s + v, 0);
//   // Garder la proportion relative mais calibrer sur Poisson total
//   const rawOver6Total = OVER6_SCORES.reduce((s, sc) => s + (raw[sc] ?? 0), 0);

//   const top6_scores: { score: string; prob: number }[] = [];
//   for (const sc of OVER6_SCORES) {
//     const share = sumOver6 > 0 ? corrected[sc] / sumOver6 : 1 / 7;
//     top6_scores.push({ score: sc, prob: share * rawOver6Total });
//   }
//   top6_scores.sort((a, b) => b.prob - a.prob);

//   return {
//     over6_prob: Math.min(1, Math.max(0, rawOver6Total)),
//     top6_scores,
//     dominant_score: top6_scores[0]?.score ?? "4-2",
//   };
// }

// // ============================================================
// // XG
// // ============================================================

// function computeTeamStats(matches: Match[]) {
//   const stats: Record<string, { m: number; gs: number; gc: number }> = {};
//   for (const m of matches) {
//     const hg = m.home_goals ?? 0,
//       ag = m.away_goals ?? 0;
//     if (!stats[m.home]) stats[m.home] = { m: 0, gs: 0, gc: 0 };
//     if (!stats[m.away]) stats[m.away] = { m: 0, gs: 0, gc: 0 };
//     stats[m.home].m++;
//     stats[m.home].gs += hg;
//     stats[m.home].gc += ag;
//     stats[m.away].m++;
//     stats[m.away].gs += ag;
//     stats[m.away].gc += hg;
//   }
//   return stats;
// }

// function computeXG(home: string, away: string, matches: Match[]) {
//   if (!matches.length) return { home_xg: 1.4, away_xg: 1.2 };
//   const stats = computeTeamStats(matches);
//   const n = matches.length;
//   const lgH = Math.max(
//     0.1,
//     matches.reduce((s, m) => s + (m.home_goals ?? 0), 0) / n,
//   );
//   const lgA = Math.max(
//     0.1,
//     matches.reduce((s, m) => s + (m.away_goals ?? 0), 0) / n,
//   );
//   const hS = stats[home] ?? { m: 1, gs: lgH, gc: lgA };
//   const aS = stats[away] ?? { m: 1, gs: lgA, gc: lgH };
//   const hm = Math.max(hS.m, 1),
//     am = Math.max(aS.m, 1);
//   const home_xg = Math.max(
//     0.3,
//     lgH * (hS.gs / hm / lgH) * (aS.gc / am / lgH) * 1.1,
//   );
//   const away_xg = Math.max(0.3, lgA * (aS.gs / am / lgA) * (hS.gc / hm / lgA));
//   return { home_xg, away_xg };
// }

// // ============================================================
// // H2H
// // ============================================================

// function computeH2H(home: string, away: string, matches: Match[]) {
//   const h2h = matches.filter(
//     (m) =>
//       (m.home === home && m.away === away) ||
//       (m.home === away && m.away === home),
//   );
//   if (!h2h.length)
//     return {
//       count: 0,
//       over6_rate: 0,
//       avg_goals: 0,
//       top_scores: [] as string[],
//     };
//   const goals = h2h.map((m) => (m.home_goals ?? 0) + (m.away_goals ?? 0));
//   const avg_goals = goals.reduce((a, b) => a + b, 0) / goals.length;
//   const over6_rate = goals.filter((g) => g === 6).length / goals.length;
//   const sc_map: Record<string, number> = {};
//   for (const m of h2h)
//     if ((m.home_goals ?? 0) + (m.away_goals ?? 0) === 6) {
//       const k = `${m.home_goals ?? 0}-${m.away_goals ?? 0}`;
//       sc_map[k] = (sc_map[k] ?? 0) + 1;
//     }
//   const top_scores = Object.entries(sc_map)
//     .sort((a, b) => b[1] - a[1])
//     .slice(0, 3)
//     .map(([s]) => s);
//   return { count: h2h.length, over6_rate, avg_goals, top_scores };
// }

// // ============================================================
// // TEAM DNA
// // ============================================================

// function neutralDna(teamName: string): TeamDna {
//   return {
//     team: teamName,
//     total6_count: 0,
//     total6_rate: 0,
//     win_count: 0,
//     draw_count: 0,
//     loss_count: 0,
//     win_rate: 0,
//     draw_rate: 0,
//     loss_rate: 0,
//     top_scores_win: [],
//     top_scores_draw: [],
//     top_scores_loss: [],
//     streak_last5: 0,
//     streak_last10: 0,
//     is_on_fire: false,
//     profile: "NEUTRAL",
//     dna_score: 0,
//   };
// }

// function getGoals(m: Match) {
//   return {
//     hg: m.home_goals ?? m.home_score ?? 0,
//     ag: m.away_goals ?? m.away_score ?? 0,
//   };
// }

// function isTotal6(m: Match): boolean {
//   const { hg, ag } = getGoals(m);
//   return hg + ag === 6;
// }

// function topN(arr: string[], n = 3): string[] {
//   const c: Record<string, number> = {};
//   for (const s of arr) c[s] = (c[s] ?? 0) + 1;
//   return Object.entries(c)
//     .sort((a, b) => b[1] - a[1])
//     .slice(0, n)
//     .map(([s]) => s);
// }

// export function buildTeamDna(teamName: string, matches: Match[]): TeamDna {
//   const teamMatches = matches.filter(
//     (m) => m.home === teamName || m.away === teamName,
//   );
//   if (!teamMatches.length) return neutralDna(teamName);

//   const games6 = teamMatches.filter(isTotal6).map((m) => {
//     const isHome = m.home === teamName;
//     const { hg, ag } = getGoals(m);
//     const ts = isHome ? hg : ag,
//       os = isHome ? ag : hg;
//     return {
//       teamWon: ts > os,
//       isDraw: ts === os,
//       teamLost: ts < os,
//       scoreStr: `${ts}-${os}`,
//     };
//   });

//   const n = teamMatches.length;
//   const total6_count = games6.length;
//   const total6_rate = total6_count / n;
//   const wins = games6.filter((g) => g.teamWon);
//   const draws = games6.filter((g) => g.isDraw);
//   const losses = games6.filter((g) => g.teamLost);
//   const win_rate = total6_count > 0 ? wins.length / total6_count : 0;
//   const draw_rate = total6_count > 0 ? draws.length / total6_count : 0;
//   const loss_rate = total6_count > 0 ? losses.length / total6_count : 0;

//   const reversed = [...teamMatches].reverse();
//   const streak_last5 = reversed.slice(0, 5).filter(isTotal6).length;
//   const streak_last10 = reversed.slice(0, 10).filter(isTotal6).length;
//   const is_on_fire = streak_last5 >= 2;

//   // Enrichir le taux avec l'historique 3 saisons si disponible
//   const historical_rate = HISTORICAL_RATES[teamName] ?? total6_rate;
//   // Moyenne pondérée : 60% historique 3 saisons, 40% données courantes
//   const blended_rate =
//     total6_count >= 5
//       ? total6_rate * 0.6 + historical_rate * 0.4
//       : historical_rate * 0.7 + total6_rate * 0.3;

//   let profile: DnaProfile = "NEUTRAL";
//   if (blended_rate >= 0.05) {
//     if (win_rate >= 0.45) profile = "CANNON";
//     else if (loss_rate >= 0.45) profile = "SIEVE";
//     else if (draw_rate >= 0.35) profile = "CHAOS";
//     else if (win_rate >= 0.35) profile = "CANNON";
//     else if (loss_rate >= 0.35) profile = "SIEVE";
//   }

//   const freqScore = Math.min(4, blended_rate * 20);
//   const streakScore = is_on_fire
//     ? 3
//     : streak_last10 >= 3
//       ? 2
//       : streak_last5 >= 1
//         ? 1
//         : 0;
//   const consistScore =
//     total6_count >= 3
//       ? Math.min(3, Math.max(win_rate, loss_rate, draw_rate) * 3)
//       : 0;
//   const dna_score = parseFloat(
//     (freqScore + streakScore + consistScore).toFixed(2),
//   );

//   return {
//     team: teamName,
//     total6_count,
//     total6_rate: parseFloat(blended_rate.toFixed(3)),
//     win_count: wins.length,
//     draw_count: draws.length,
//     loss_count: losses.length,
//     win_rate: parseFloat(win_rate.toFixed(3)),
//     draw_rate: parseFloat(draw_rate.toFixed(3)),
//     loss_rate: parseFloat(loss_rate.toFixed(3)),
//     top_scores_win: topN(wins.map((g) => g.scoreStr)),
//     top_scores_draw: topN(draws.map((g) => g.scoreStr)),
//     top_scores_loss: topN(losses.map((g) => g.scoreStr)),
//     streak_last5,
//     streak_last10,
//     is_on_fire,
//     profile,
//     dna_score,
//   };
// }

// export function buildLeagueDnaRegistry(
//   matches: Match[],
// ): Record<string, TeamDna> {
//   const teams = new Set<string>();
//   for (const m of matches) {
//     teams.add(m.home);
//     teams.add(m.away);
//   }
//   const reg: Record<string, TeamDna> = {};
//   for (const t of teams) reg[t] = buildTeamDna(t, matches);
//   return reg;
// }

// // ============================================================
// // PHASE DE LIGUE
// // ============================================================

// function detectPhase(matches: Match[]): string {
//   const last20 = matches.slice(-20);
//   if (!last20.length) return "STABLE";
//   const goals = last20.map((m) => (m.home_goals ?? 0) + (m.away_goals ?? 0));
//   const mean = goals.reduce((a, b) => a + b, 0) / goals.length;
//   const variance =
//     goals.reduce((a, g) => a + (g - mean) ** 2, 0) / goals.length;
//   const switches =
//     last20.filter(
//       (m, i) =>
//         i > 0 &&
//         m.home_goals > m.away_goals !==
//           last20[i - 1].home_goals > last20[i - 1].away_goals,
//     ).length / last20.length;
//   const chaosIndex = Math.min(variance / 4, 1) * 0.5 + switches * 0.5;
//   if (chaosIndex > 0.65) return "CHAOTIC";
//   if (mean > 3.5) return "EXPLOSION";
//   if (mean <= 2.0) return "RESTRICTION";
//   return "STABLE";
// }

// // ============================================================
// // EFFET CLUSTER — si un Total=6 a déjà eu lieu dans la journée
// // Basé sur l'analyse : 8 journées sur 108 ont eu 2+ Total=6
// // ============================================================

// function detectCluster(day: number, matches: Match[]): boolean {
//   const sameDay = matches.filter((m) => m.day === day && isTotal6(m));
//   return sameDay.length >= 1;
// }

// // ============================================================
// // MOTEUR PRINCIPAL — analyseOver6
// // ============================================================

// export function analyseOver6(
//   home: string,
//   away: string,
//   matches: Match[],
//   dnaRegistry?: Record<string, TeamDna>,
//   currentDay?: number,
// ): MatchOver6 {
//   // ── RÈGLE 1 : Blocage absolu ─────────────────────────────────────────────
//   // Manchester Red : 0 Total=6 sur 105 matchs (3 saisons)
//   const is_blocked = BLOCKED_TEAMS.has(home) || BLOCKED_TEAMS.has(away);
//   if (is_blocked) {
//     const blocked = neutralDna(home);
//     const blocked2 = neutralDna(away);
//     return {
//       home,
//       away,
//       over6_prob_poisson: 0,
//       top6_scores: OVER6_SCORES.map((sc) => ({ score: sc, prob: 0 })),
//       dominant_score: "4-2",
//       context_score: 0,
//       context_breakdown: {
//         h2h: 0,
//         home_dna: 0,
//         away_dna: 0,
//         streak_bonus: 0,
//         league_phase: 0,
//         watchlist_bonus: 0,
//         penalty: 0,
//       },
//       over6_prob_final: 0,
//       home_dna: blocked,
//       away_dna: blocked2,
//       combined_profile: "BLOCKED",
//       dna_signal: "FAIBLE",
//       verdict: "SKIP",
//       should_play: false,
//       advice: `SKIP ABSOLU — ${BLOCKED_TEAMS.has(home) ? home : away} : 0% Over6 sur 3 saisons (105 matchs).`,
//       is_blocked: true,
//       has_penalty: false,
//       watchlist_match: false,
//     };
//   }

//   // ── XG et Poisson ────────────────────────────────────────────────────────
//   const { home_xg, away_xg } = computeXG(home, away, matches);
//   const poisson_result = computePoissonOver6Corrected(home_xg, away_xg);
//   const over6_prob_poisson = poisson_result.over6_prob;

//   // ── H2H ──────────────────────────────────────────────────────────────────
//   const h2h = computeH2H(home, away, matches);
//   const homeDna = dnaRegistry?.[home] ?? buildTeamDna(home, matches);
//   const awayDna = dnaRegistry?.[away] ?? buildTeamDna(away, matches);
//   const phase = detectPhase(matches);

//   // ── RÈGLE 2 : Pénalité équipes à risque ──────────────────────────────────
//   // Bournemouth, Fulham, London Blues, Manchester Blue : 0% dans 2/3 saisons
//   const has_penalty = PENALTY_TEAMS.has(home) || PENALTY_TEAMS.has(away);
//   const penalty_mult = has_penalty ? 0.5 : 1.0;

//   // ── RÈGLE 3 : Bonus watchlist stable ─────────────────────────────────────
//   // Burnley, West Ham, Liverpool, Spurs, Brighton, Brentford : actives 3 saisons
//   const watchlist_match =
//     WATCHLIST_STABLE.has(home) || WATCHLIST_STABLE.has(away);
//   const watchlist_bonus_score = watchlist_match ? 1.0 : 0;
//   // Double bonus si les DEUX équipes sont dans la watchlist
//   const both_watchlist =
//     WATCHLIST_STABLE.has(home) && WATCHLIST_STABLE.has(away);
//   const watchlist_mult = both_watchlist ? 1.2 : watchlist_match ? 1.1 : 1.0;

//   // ── RÈGLE 4 : Bonus historique équipe ────────────────────────────────────
//   // Utilise les taux empiriques des 3 saisons
//   const homeRate = HISTORICAL_RATES[home] ?? BASE_RATE;
//   const awayRate = HISTORICAL_RATES[away] ?? BASE_RATE;
//   const avgRate = (homeRate + awayRate) / 2;
//   // Ratio par rapport à la base rate : au-dessus = bonus, en dessous = rien
//   const hist_bonus = Math.max(0, (avgRate - BASE_RATE) / BASE_RATE);

//   // ── Score contextuel ─────────────────────────────────────────────────────
//   let h2h_score = 0;
//   if (h2h.count > 0) {
//     if (h2h.over6_rate >= 0.5) h2h_score = 3.0;
//     else if (h2h.over6_rate >= 0.3) h2h_score = 2.0;
//     else if (h2h.avg_goals >= 4.5) h2h_score = 1.5;
//     else if (h2h.avg_goals >= 3.5) h2h_score = 1.0;
//   } else {
//     const lgAvg =
//       matches.length > 0
//         ? matches.reduce(
//             (s, m) => s + (m.home_goals ?? 0) + (m.away_goals ?? 0),
//             0,
//           ) / matches.length
//         : 2.5;
//     h2h_score = lgAvg >= 3.5 ? 1.0 : 0.5;
//   }

//   let home_dna_s = 0;
//   if (homeDna.profile === "CANNON" || homeDna.profile === "SIEVE")
//     home_dna_s = Math.min(2.5, homeDna.dna_score * 0.4);
//   else if (homeDna.profile === "CHAOS")
//     home_dna_s = Math.min(1.5, homeDna.dna_score * 0.3);

//   let away_dna_s = 0;
//   if (awayDna.profile === "CANNON" || awayDna.profile === "SIEVE")
//     away_dna_s = Math.min(2.5, awayDna.dna_score * 0.4);
//   else if (awayDna.profile === "CHAOS")
//     away_dna_s = Math.min(1.5, awayDna.dna_score * 0.3);

//   const streak_bonus_s =
//     homeDna.is_on_fire && awayDna.is_on_fire
//       ? 1.5
//       : homeDna.is_on_fire || awayDna.is_on_fire
//         ? 1.0
//         : homeDna.streak_last10 + awayDna.streak_last10 >= 4
//           ? 0.5
//           : 0;

//   const league_phase_s =
//     phase === "EXPLOSION" ? 0.5 : phase === "CHAOTIC" ? 0.3 : 0;

//   const context_score = parseFloat(
//     Math.min(
//       10,
//       h2h_score +
//         home_dna_s +
//         away_dna_s +
//         streak_bonus_s +
//         league_phase_s +
//         watchlist_bonus_score,
//     ).toFixed(2),
//   );

//   // ── RÈGLE 5 : Effet cluster ───────────────────────────────────────────────
//   // +15% si un Total=6 a déjà eu lieu dans la même journée
//   const cluster_active =
//     currentDay != null && detectCluster(currentDay, matches);
//   const cluster_mult = cluster_active ? 1.15 : 1.0;

//   // ── Probabilité finale ────────────────────────────────────────────────────
//   const context_mult = (context_score / 10) * 0.5;
//   const hist_mult = 1 + Math.min(hist_bonus * 0.5, 0.3); // max +30% via historique
//   const over6_raw =
//     over6_prob_poisson *
//     (1 + context_mult) *
//     hist_mult *
//     watchlist_mult *
//     cluster_mult *
//     penalty_mult;
//   const over6_prob_final = Math.min(
//     0.92,
//     Math.max(0, parseFloat(over6_raw.toFixed(4))),
//   );

//   // ── Signal ADN ────────────────────────────────────────────────────────────
//   const both_dna = homeDna.total6_rate > 0.05 && awayDna.total6_rate > 0.05;
//   const strong_dna = homeDna.dna_score >= 4 || awayDna.dna_score >= 4;
//   const dna_signal: "FORT" | "POSSIBLE" | "FAIBLE" =
//     both_dna && strong_dna
//       ? "FORT"
//       : both_dna || strong_dna
//         ? "POSSIBLE"
//         : "FAIBLE";

//   // ── Scores finaux (Poisson corrigé + ajustement ADN) ──────────────────────
//   let top6 = [...poisson_result.top6_scores];
//   // Ajustement selon profil ADN
//   if (homeDna.profile === "CANNON" && awayDna.profile === "SIEVE") {
//     top6 = top6.map((s) => ({
//       ...s,
//       prob: ["4-2", "5-1"].includes(s.score) ? s.prob * 1.2 : s.prob,
//     }));
//   } else if (homeDna.profile === "SIEVE" && awayDna.profile === "CANNON") {
//     top6 = top6.map((s) => ({
//       ...s,
//       prob: ["2-4", "1-5"].includes(s.score) ? s.prob * 1.2 : s.prob,
//     }));
//   } else if (homeDna.profile === "CHAOS" || awayDna.profile === "CHAOS") {
//     top6 = top6.map((s) => ({
//       ...s,
//       prob: s.score === "3-3" ? s.prob * 0.8 : s.prob,
//     }));
//   }
//   top6.sort((a, b) => b.prob - a.prob);
//   const sumT6 = top6.reduce((s, x) => s + x.prob, 0);
//   top6 =
//     sumT6 > 0
//       ? top6.map((s) => ({
//           ...s,
//           prob: parseFloat(((s.prob / sumT6) * over6_prob_final).toFixed(4)),
//         }))
//       : top6.map((s) => ({ ...s, prob: 0 }));

//   const dominant_score = top6[0]?.score ?? "4-2";

//   // ── Verdict — seuils recalibrés sur base rate 3.5% ────────────────────────
//   // BANKER = ~7x base rate | PLAY = ~4x | RISKY = ~3x
//   const verdict: "BANKER" | "PLAY" | "RISKY" | "SKIP" =
//     over6_prob_final >= 0.25
//       ? "BANKER"
//       : over6_prob_final >= 0.14
//         ? "PLAY"
//         : over6_prob_final >= 0.1
//           ? "RISKY"
//           : "SKIP";

//   // ── Conseil ───────────────────────────────────────────────────────────────
//   const pctF = (over6_prob_final * 100).toFixed(1);
//   const pctP = (over6_prob_poisson * 100).toFixed(1);
//   const fire = homeDna.is_on_fire
//     ? `🔥${home}`
//     : awayDna.is_on_fire
//       ? `🔥${away}`
//       : "";
//   const penFlag = has_penalty ? " ⚠️ équipe pénalisée" : "";
//   const watchFlag = watchlist_match ? " ★ watchlist" : "";
//   const clusterFlag = cluster_active ? " 🔥 cluster journée" : "";

//   const advice =
//     verdict === "SKIP"
//       ? `SKIP — ${pctF}% (Poisson ${pctP}%).${penFlag} Score: ${dominant_score}.`
//       : verdict === "RISKY"
//         ? `RISKY — ${pctF}%. ${dominant_score}.${watchFlag}${fire} Mise réduite.`
//         : verdict === "PLAY"
//           ? `PLAY — ${pctF}%. Score: ${dominant_score}.${watchFlag}${clusterFlag}${fire}`
//           : `BANKER — ${pctF}% (Poisson ${pctP}%). Score: ${dominant_score}.${watchFlag}${clusterFlag}${fire} ${homeDna.profile}+${awayDna.profile}.`;

//   return {
//     home,
//     away,
//     over6_prob_poisson: parseFloat(over6_prob_poisson.toFixed(4)),
//     top6_scores: top6,
//     dominant_score,
//     context_score,
//     context_breakdown: {
//       h2h: parseFloat(h2h_score.toFixed(2)),
//       home_dna: parseFloat(home_dna_s.toFixed(2)),
//       away_dna: parseFloat(away_dna_s.toFixed(2)),
//       streak_bonus: parseFloat(streak_bonus_s.toFixed(2)),
//       league_phase: parseFloat(league_phase_s.toFixed(2)),
//       watchlist_bonus: parseFloat(watchlist_bonus_score.toFixed(2)),
//       penalty: has_penalty ? -0.5 : 0,
//     },
//     over6_prob_final,
//     home_dna: homeDna,
//     away_dna: awayDna,
//     combined_profile: `${homeDna.profile} vs ${awayDna.profile}`,
//     dna_signal,
//     verdict,
//     should_play: over6_prob_final >= 0.1,
//     advice,
//     is_blocked: false,
//     has_penalty,
//     watchlist_match,
//   };
// }

// // ============================================================
// // PROMPT IA — compact, enrichi avec les règles empiriques
// // ============================================================

// export function buildOver6Prompt(
//   matches: Match[],
//   fixtures: Fixture[],
//   day: number,
// ): string {
//   const dnaRegistry = buildLeagueDnaRegistry(matches);
//   const phase = detectPhase(matches);
//   const leagueAvg =
//     matches.length > 0
//       ? (
//           matches.reduce(
//             (s, m) => s + (m.home_goals ?? 0) + (m.away_goals ?? 0),
//             0,
//           ) / matches.length
//         ).toFixed(2)
//       : "2.50";

//   const results = fixtures.map((f) =>
//     analyseOver6(f.home, f.away, matches, dnaRegistry, day),
//   );
//   const playable = results.filter((r) => r.should_play).length;
//   const blocked = results.filter((r) => r.is_blocked).length;
//   const penalized = results.filter((r) => r.has_penalty).length;

//   console.log(`\n${"═".repeat(65)}`);
//   console.log(
//     `  OVER6 ENGINE v3 — J${day} | ${fixtures.length} matchs | Phase: ${phase}`,
//   );
//   console.log(
//     `  AvgGoals: ${leagueAvg} | Jouables: ${playable} | Bloqués: ${blocked} | Pénalisés: ${penalized}`,
//   );
//   console.log(`${"═".repeat(65)}`);
//   results.forEach((r, i) => {
//     const fire = r.home_dna.is_on_fire
//       ? "🔥H"
//       : r.away_dna.is_on_fire
//         ? "🔥A"
//         : "  ";
//     const block = r.is_blocked
//       ? " 🚫"
//       : r.has_penalty
//         ? " ⚠️"
//         : r.watchlist_match
//           ? " ★"
//           : "";
//     console.log(
//       `  [${i + 1}] ${r.home.padEnd(18)} vs ${r.away.padEnd(18)}` +
//         ` P:${(r.over6_prob_poisson * 100).toFixed(1)}%` +
//         ` F:${(r.over6_prob_final * 100).toFixed(1)}%` +
//         ` ${r.verdict.padEnd(6)} ${r.dominant_score}${block} ${fire}`,
//     );
//   });
//   console.log(`${"═".repeat(65)}\n`);

//   const matchesJson = results
//     .map((r) => {
//       const top3 = r.top6_scores
//         .slice(0, 3)
//         .map((s) => `${s.score}:${(s.prob * 100).toFixed(1)}%`)
//         .join(",");
//       return JSON.stringify({
//         home: r.home,
//         away: r.away,
//         over6_prob: parseFloat(r.over6_prob_final.toFixed(3)),
//         poisson_prob: parseFloat(r.over6_prob_poisson.toFixed(3)),
//         dominant: r.dominant_score,
//         top3,
//         dna: r.combined_profile,
//         dna_signal: r.dna_signal,
//         fire_h: r.home_dna.is_on_fire,
//         fire_a: r.away_dna.is_on_fire,
//         ctx: parseFloat(r.context_score.toFixed(1)),
//         verdict: r.verdict,
//         blocked: r.is_blocked,
//         penalized: r.has_penalty,
//         watchlist: r.watchlist_match,
//         ai_confirm: "CONFIRME",
//         ai_score: r.dominant_score,
//         ai_conseil: "",
//       });
//     })
//     .join(",\n");

//   return `Expert VFL. Max 6 buts/match. Over5.5 = Total exactement 6. Base rate = 3.5%.
// 7 scores possibles: 3-3,4-2,2-4,5-1,1-5,6-0,0-6.
// Empirique 3 saisons (37 cas): 4-2=32%, 1-5+5-1=38%, 2-4=16%, 3-3=5% seulement.
// Phase=${phase} | AvgButs=${leagueAvg} | J${day} | ${playable}/${fixtures.length} jouables.

// RÈGLES ABSOLUES:
// - blocked=true → SKIP, ne pas changer
// - penalized=true → prob déjà réduite de 50%, être conservateur
// - watchlist=true → signal historique confirmé sur 3 saisons
// VERDICT: over6_prob>=0.25→BANKER | >=0.14→PLAY | >=0.10→RISKY | <0.10→SKIP
// SCORES: favoriser 4-2/5-1/1-5, éviter 3-3 (rare), 2-4 possible si SIEVE vs CANNON

// REMPLIS exactement ces 3 champs par objet:
// "ai_confirm":"CONFIRME"|"CORRIGE"|"NEUTRE"
// "ai_score": score parmi 7 (ex:"4-2")
// "ai_conseil": 1 phrase courte

// JSON uniquement, ${fixtures.length} objets dans "predictions", aucun texte avant/après.

// {"day":${day},"phase":"${phase}","predictions":[
// ${matchesJson}
// ]}`;
// }

// // ============================================================
// // MERGE — Fusion résultat IA + données précalculées
// // ============================================================

// export function mergeOver6Results(
//   aiPredictions: unknown[],
//   matches: Match[],
//   fixtures: Fixture[],
//   day: number,
// ) {
//   const dnaRegistry = buildLeagueDnaRegistry(matches);
//   const phase = detectPhase(matches);
//   const leagueAvg =
//     matches.length > 0
//       ? matches.reduce(
//           (s, m) => s + (m.home_goals ?? 0) + (m.away_goals ?? 0),
//           0,
//         ) / matches.length
//       : 2.5;

//   const predictions: MatchOver6WithAI[] = fixtures.map((f, i) => {
//     const computed = analyseOver6(f.home, f.away, matches, dnaRegistry, day);
//     const ai =
//       (aiPredictions as any[]).find(
//         (p) =>
//           typeof p === "object" &&
//           p !== null &&
//           p.home === f.home &&
//           p.away === f.away,
//       ) ??
//       (aiPredictions[i] as any) ??
//       {};

//     // Protéger les matchs bloqués — l'IA ne peut pas les débloquer
//     const ai_confirm = computed.is_blocked
//       ? "NEUTRE"
//       : typeof ai.ai_confirm === "string"
//         ? ai.ai_confirm
//         : "NEUTRE";
//     const ai_score =
//       typeof ai.ai_score === "string" ? ai.ai_score : computed.dominant_score;
//     const ai_conseil =
//       typeof ai.ai_conseil === "string" ? ai.ai_conseil : computed.advice;
//     const final_verdict = computed.is_blocked
//       ? "SKIP"
//       : ai_confirm === "CORRIGE" && typeof ai.verdict === "string" && ai.verdict
//         ? ai.verdict
//         : computed.verdict;

//     return { ...computed, ai_confirm, ai_score, ai_conseil, final_verdict };
//   });

//   return {
//     day,
//     phase,
//     league_avg_goals: parseFloat(leagueAvg.toFixed(2)),
//     total_matches: predictions.length,
//     playable_count: predictions.filter((p) => p.should_play && !p.is_blocked)
//       .length,
//     predictions,
//   };
// }
// ============================================================
// OVER6 ENGINE v4 — VFL
// Basé sur 3 saisons : 1069 matchs, 37 Total=6 (base rate 3.5%)
// NOUVEAUTÉS v4 :
//   - Patterns W/D/L empiriques (WDD=14.3%, LLW=6.7%, LDL=6.1%)
//   - Système de récidive avec gestion du gap
//   - XG recalibré pour équipes explosives
//   - Multiplicateurs corrigés (was trop timides)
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
  // v4 — Pattern WDL
  wdl_pattern: string; // ex: "LLW", "WDD", "LDL"
  pattern_signal: number; // 0-4 selon puissance du pattern
  // v4 — Récidive
  last_over6_gap: number; // nb de matchs depuis le dernier Over6 (-1 = jamais)
  recidive_score: number; // 0-3 selon proximité du dernier Over6
}

export interface ContextBreakdown {
  h2h: number;
  home_dna: number;
  away_dna: number;
  streak_bonus: number;
  league_phase: number;
  watchlist_bonus: number;
  pattern_bonus: number;
  recidive_bonus: number;
  penalty: number;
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
  is_blocked: boolean;
  has_penalty: boolean;
  watchlist_match: boolean;
}

export interface MatchOver6WithAI extends MatchOver6 {
  ai_confirm: string;
  ai_score: string;
  ai_conseil: string;
  final_verdict: string;
}

// ============================================================
// DONNÉES EMPIRIQUES — 3 SAISONS
// ============================================================

const HISTORICAL_RATES: Record<string, number> = {
  Burnley: 0.066,
  "West Ham": 0.0654,
  Liverpool: 0.0642,
  Spurs: 0.0577,
  "London Reds": 0.0472,
  Brighton: 0.0467,
  Brentford: 0.0459,
  "A. Villa": 0.0377,
  Sunderland: 0.0374,
  "C. Palace": 0.037,
  Everton: 0.0288,
  Wolverhampton: 0.0283,
  "N. Forest": 0.0278,
  Leeds: 0.0278,
  "London Blues": 0.0187,
  Newcastle: 0.0187,
  "Manchester Blue": 0.0185,
  Bournemouth: 0.0093,
  Fulham: 0.0092,
  "Manchester Red": 0.0,
};

const WATCHLIST_STABLE = new Set([
  "Burnley",
  "West Ham",
  "Liverpool",
  "Spurs",
  "Brighton",
  "Brentford",
]);

const BLOCKED_TEAMS = new Set(["Manchester Red"]);

const PENALTY_TEAMS = new Set([
  "Bournemouth",
  "Fulham",
  "London Blues",
  "Manchester Blue",
]);

const SCORE_CORRECTIONS: Record<string, number> = {
  "4-2": 1.4,
  "5-1": 1.3,
  "1-5": 1.3,
  "2-4": 1.2,
  "6-0": 1.0,
  "0-6": 1.0,
  "3-3": 0.35,
};

const BASE_RATE = 0.035;

// ============================================================
// PATTERNS W/D/L EMPIRIQUES — VALIDÉS SUR 3 SAISONS
// ============================================================
// Taux de conversion vers Over6 par pattern (observé sur 3 saisons)
// Base rate = 3.5% → tout au-dessus est un signal positif

const PATTERN_RATES: Record<string, number> = {
  // Patterns 3 matchs — les plus fiables
  WDD: 0.143, // 4x base rate — SIGNAL FORT (stagnation post-victoire)
  DLD: 0.074, // 2x base rate — signal moyen (irrégularité)
  LLW: 0.067, // 2x base rate — SIGNAL FORT (rebond explosif)
  LDL: 0.061, // 1.7x base rate — signal moyen (tournent en rond)
  DLW: 0.06, // 1.7x base rate — signal moyen
  LDD: 0.059, // signal moyen
  WWL: 0.045, // signal faible (chute après série)
  LWL: 0.043, // signal faible
  DWW: 0.043, // signal faible
  DLL: 0.046, // signal faible
  // Patterns 2 matchs — backup si <3 matchs dispo
  DD: 0.071, // signal moyen
  LW: 0.054, // signal faible
  WL: 0.039, // bruit
  LL: 0.036, // bruit
};

// Équipes récidivistes prouvées (≥3 récidives sur 3 saisons)
const RECIDIVE_TEAMS = new Set([
  "West Ham", // 5 récidives sur 7 Over6 = 71%
  "Liverpool", // 4 récidives
  "Burnley", // 4 récidives — pattern LLW dominant
  "Spurs", // 3 récidives
]);

// ============================================================
// MATH — POISSON + CORRECTIONS EMPIRIQUES
// ============================================================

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
  const safe = total || 1;
  for (const k of Object.keys(map)) map[k] /= safe;
  return map;
}

function computePoissonOver6Corrected(home_xg: number, away_xg: number) {
  const raw = enumerateVFL(home_xg, away_xg);
  const corrected: Record<string, number> = {};
  for (const sc of OVER6_SCORES) {
    corrected[sc] = (raw[sc] ?? 0) * (SCORE_CORRECTIONS[sc] ?? 1.0);
  }
  const sumCorrected = Object.values(corrected).reduce((s, v) => s + v, 0);
  const rawOver6Total = OVER6_SCORES.reduce((s, sc) => s + (raw[sc] ?? 0), 0);
  const top6_scores: { score: string; prob: number }[] = [];
  for (const sc of OVER6_SCORES) {
    const share = sumCorrected > 0 ? corrected[sc] / sumCorrected : 1 / 7;
    top6_scores.push({ score: sc, prob: share * rawOver6Total });
  }
  top6_scores.sort((a, b) => b.prob - a.prob);
  return {
    over6_prob: Math.min(1, Math.max(0, rawOver6Total)),
    top6_scores,
    dominant_score: top6_scores[0]?.score ?? "4-2",
  };
}

// ============================================================
// XG — recalibré pour équipes explosives
// ============================================================

function computeTeamStats(matches: Match[]) {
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
  return stats;
}

function computeXG(home: string, away: string, matches: Match[]) {
  if (!matches.length) return { home_xg: 1.4, away_xg: 1.2 };
  const stats = computeTeamStats(matches);
  const n = matches.length;
  const lgH = Math.max(
    0.1,
    matches.reduce((s, m) => s + (m.home_goals ?? 0), 0) / n,
  );
  const lgA = Math.max(
    0.1,
    matches.reduce((s, m) => s + (m.away_goals ?? 0), 0) / n,
  );
  const hS = stats[home] ?? { m: 1, gs: lgH, gc: lgA };
  const aS = stats[away] ?? { m: 1, gs: lgA, gc: lgH };
  const hm = Math.max(hS.m, 1),
    am = Math.max(aS.m, 1);

  // v4 : boost XG pour équipes historiquement explosives
  const homeHistRate = HISTORICAL_RATES[home] ?? BASE_RATE;
  const awayHistRate = HISTORICAL_RATES[away] ?? BASE_RATE;
  const homeExplosiveBoost = homeHistRate > BASE_RATE * 1.5 ? 1.15 : 1.0;
  const awayExplosiveBoost = awayHistRate > BASE_RATE * 1.5 ? 1.15 : 1.0;

  const home_xg = Math.max(
    0.3,
    lgH * (hS.gs / hm / lgH) * (aS.gc / am / lgH) * 1.1 * homeExplosiveBoost,
  );
  const away_xg = Math.max(
    0.3,
    lgA * (aS.gs / am / lgA) * (hS.gc / hm / lgA) * awayExplosiveBoost,
  );
  return { home_xg, away_xg };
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
// TEAM DNA v4 — avec patterns WDL et récidive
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
    wdl_pattern: "",
    pattern_signal: 0,
    last_over6_gap: -1,
    recidive_score: 0,
  };
}

export function buildTeamDna(teamName: string, matches: Match[]): TeamDna {
  const teamMatches = matches
    .filter((m) => m.home === teamName || m.away === teamName)
    .sort((a, b) => (a.day ?? 0) - (b.day ?? 0));

  if (!teamMatches.length) return neutralDna(teamName);

  const games6 = teamMatches.filter(isTotal6).map((m) => {
    const isHome = m.home === teamName;
    const { hg, ag } = getGoals(m);
    const ts = isHome ? hg : ag,
      os = isHome ? ag : hg;
    return {
      teamWon: ts > os,
      isDraw: ts === os,
      teamLost: ts < os,
      scoreStr: `${ts}-${os}`,
    };
  });

  const n = teamMatches.length;
  const total6_count = games6.length;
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

  // ── Taux hybride historique + courant ──────────────────────────────────────
  const historical_rate = HISTORICAL_RATES[teamName] ?? total6_count / n;
  const total6_rate =
    total6_count >= 5
      ? (total6_count / n) * 0.6 + historical_rate * 0.4
      : historical_rate * 0.7 + (total6_count / n) * 0.3;

  // ── Profil ADN ─────────────────────────────────────────────────────────────
  let profile: DnaProfile = "NEUTRAL";
  if (total6_rate >= 0.05) {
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

  // ── PATTERN W/D/L — derniers 3 matchs ─────────────────────────────────────
  const last3 = reversed.slice(0, 3).reverse(); // ordre chronologique
  const last2 = reversed.slice(0, 2).reverse();

  const getResult = (m: Match): string => {
    const isHome = m.home === teamName;
    const { hg, ag } = getGoals(m);
    const gs = isHome ? hg : ag,
      gc = isHome ? ag : hg;
    return gs > gc ? "W" : gs < gc ? "L" : "D";
  };

  const wdl_pattern =
    last3.length >= 3
      ? last3.map(getResult).join("")
      : last2.length >= 2
        ? last2.map(getResult).join("")
        : reversed.slice(0, 1).map(getResult).join("");

  // Score du pattern vs base rate
  const patternRate = PATTERN_RATES[wdl_pattern] ?? BASE_RATE;
  const patternLift = patternRate / BASE_RATE; // 1.0 = neutre, 4.0 = WDD
  const pattern_signal =
    patternLift >= 3.5
      ? 4 // WDD
      : patternLift >= 1.8
        ? 3 // LLW, DLD, LDL
        : patternLift >= 1.4
          ? 2 // DLW, LDD
          : patternLift >= 1.1
            ? 1 // signal faible
            : 0;

  // ── RÉCIDIVE — gap depuis le dernier Over6 ─────────────────────────────────
  // Chercher l'index du dernier Over6 dans la séquence inversée
  let last_over6_gap = -1; // -1 = jamais eu Over6
  for (let i = 0; i < reversed.length; i++) {
    if (isTotal6(reversed[i])) {
      last_over6_gap = i; // nombre de matchs depuis le dernier Over6
      break;
    }
  }

  // Score de récidive
  // gap=0 signifie que le DERNIER match était Over6 (très forte récidive possible)
  // gap<=5 : récidive rapide prouvée (Liverpool J9→J10, West Ham J20→J21)
  // gap 6-12 : récidive medium
  // gap > 12 ou jamais : signal faible
  const recidive_score =
    last_over6_gap === -1
      ? 0
      : last_over6_gap <= 2
        ? RECIDIVE_TEAMS.has(teamName)
          ? 3
          : 2
        : last_over6_gap <= 5
          ? RECIDIVE_TEAMS.has(teamName)
            ? 3
            : 2
          : last_over6_gap <= 12
            ? RECIDIVE_TEAMS.has(teamName)
              ? 2
              : 1
            : 0;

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
    wdl_pattern,
    pattern_signal,
    last_over6_gap,
    recidive_score,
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
// PHASE DE LIGUE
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
// EFFET CLUSTER
// ============================================================

function detectCluster(day: number, matches: Match[]): boolean {
  return matches.filter((m) => m.day === day && isTotal6(m)).length >= 1;
}

// ============================================================
// MOTEUR PRINCIPAL v4
// ============================================================

export function analyseOver6(
  home: string,
  away: string,
  matches: Match[],
  dnaRegistry?: Record<string, TeamDna>,
  currentDay?: number,
): MatchOver6 {
  // ── RÈGLE 1 : Blocage absolu ──────────────────────────────────────────────
  const is_blocked = BLOCKED_TEAMS.has(home) || BLOCKED_TEAMS.has(away);
  if (is_blocked) {
    return {
      home,
      away,
      over6_prob_poisson: 0,
      top6_scores: OVER6_SCORES.map((sc) => ({ score: sc, prob: 0 })),
      dominant_score: "4-2",
      context_score: 0,
      context_breakdown: {
        h2h: 0,
        home_dna: 0,
        away_dna: 0,
        streak_bonus: 0,
        league_phase: 0,
        watchlist_bonus: 0,
        pattern_bonus: 0,
        recidive_bonus: 0,
        penalty: 0,
      },
      over6_prob_final: 0,
      home_dna: neutralDna(home),
      away_dna: neutralDna(away),
      combined_profile: "BLOCKED",
      dna_signal: "FAIBLE",
      verdict: "SKIP",
      should_play: false,
      advice: `SKIP ABSOLU — ${BLOCKED_TEAMS.has(home) ? home : away} : 0% Over6 sur 3 saisons (105 matchs).`,
      is_blocked: true,
      has_penalty: false,
      watchlist_match: false,
    };
  }

  // ── XG et Poisson ─────────────────────────────────────────────────────────
  const { home_xg, away_xg } = computeXG(home, away, matches);
  const poisson_result = computePoissonOver6Corrected(home_xg, away_xg);
  const over6_prob_poisson = poisson_result.over6_prob;

  const h2h = computeH2H(home, away, matches);
  const homeDna = dnaRegistry?.[home] ?? buildTeamDna(home, matches);
  const awayDna = dnaRegistry?.[away] ?? buildTeamDna(away, matches);
  const phase = detectPhase(matches);

  // ── RÈGLE 2 : Pénalité ────────────────────────────────────────────────────
  const has_penalty = PENALTY_TEAMS.has(home) || PENALTY_TEAMS.has(away);
  const penalty_mult = has_penalty ? 0.5 : 1.0;

  // ── RÈGLE 3 : Watchlist stable ────────────────────────────────────────────
  const watchlist_match =
    WATCHLIST_STABLE.has(home) || WATCHLIST_STABLE.has(away);
  const both_watchlist =
    WATCHLIST_STABLE.has(home) && WATCHLIST_STABLE.has(away);
  // v4 : multiplicateurs corrigés (was trop timides)
  const watchlist_mult = both_watchlist ? 1.5 : watchlist_match ? 1.25 : 1.0;
  const watchlist_bonus_score = both_watchlist
    ? 2.0
    : watchlist_match
      ? 1.0
      : 0;

  // ── RÈGLE 4 : Historique équipe ───────────────────────────────────────────
  const homeRate = HISTORICAL_RATES[home] ?? BASE_RATE;
  const awayRate = HISTORICAL_RATES[away] ?? BASE_RATE;
  const avgRate = (homeRate + awayRate) / 2;
  const hist_bonus = Math.max(0, (avgRate - BASE_RATE) / BASE_RATE);
  // v4 : max +60% (was +30%)
  const hist_mult = 1 + Math.min(hist_bonus * 0.8, 0.6);

  // ── RÈGLE 5 (NEW) : Pattern W/D/L ─────────────────────────────────────────
  // WDD=14.3% (4x), LLW=6.7% (2x), LDL=6.1% (1.7x)
  const homePatternRate = PATTERN_RATES[homeDna.wdl_pattern] ?? BASE_RATE;
  const awayPatternRate = PATTERN_RATES[awayDna.wdl_pattern] ?? BASE_RATE;
  const maxPatternRate = Math.max(homePatternRate, awayPatternRate);
  const patternLift = maxPatternRate / BASE_RATE;
  // Bonus pattern : si WDD (4x) → +40% sur prob finale
  const pattern_mult =
    patternLift >= 3.5
      ? 1.4
      : patternLift >= 1.8
        ? 1.2
        : patternLift >= 1.4
          ? 1.1
          : 1.0;
  const pattern_bonus_score = homeDna.pattern_signal + awayDna.pattern_signal;

  // ── RÈGLE 6 (NEW) : Récidive ──────────────────────────────────────────────
  // Équipes récidivistes + gap court → bonus fort
  const maxRecidiveScore = Math.max(
    homeDna.recidive_score,
    awayDna.recidive_score,
  );
  // Récidive rapide (gap ≤ 5) pour équipes prouvées (West Ham, Liverpool, Burnley, Spurs) = ×1.3
  const recidive_mult =
    maxRecidiveScore >= 3
      ? 1.3
      : maxRecidiveScore === 2
        ? 1.15
        : maxRecidiveScore === 1
          ? 1.05
          : 1.0;
  const recidive_bonus_score = maxRecidiveScore;

  // ── Score contextuel ──────────────────────────────────────────────────────
  let h2h_score = 0;
  if (h2h.count > 0) {
    if (h2h.over6_rate >= 0.5) h2h_score = 3.0;
    else if (h2h.over6_rate >= 0.3) h2h_score = 2.0;
    else if (h2h.avg_goals >= 4.5) h2h_score = 1.5;
    else if (h2h.avg_goals >= 3.5) h2h_score = 1.0;
  } else {
    const lgAvg =
      matches.length > 0
        ? matches.reduce(
            (s, m) => s + (m.home_goals ?? 0) + (m.away_goals ?? 0),
            0,
          ) / matches.length
        : 2.5;
    h2h_score = lgAvg >= 3.5 ? 1.0 : 0.5;
  }

  let home_dna_s = 0;
  if (homeDna.profile === "CANNON" || homeDna.profile === "SIEVE")
    home_dna_s = Math.min(2.5, homeDna.dna_score * 0.4);
  else if (homeDna.profile === "CHAOS")
    home_dna_s = Math.min(1.5, homeDna.dna_score * 0.3);

  let away_dna_s = 0;
  if (awayDna.profile === "CANNON" || awayDna.profile === "SIEVE")
    away_dna_s = Math.min(2.5, awayDna.dna_score * 0.4);
  else if (awayDna.profile === "CHAOS")
    away_dna_s = Math.min(1.5, awayDna.dna_score * 0.3);

  const streak_bonus_s =
    homeDna.is_on_fire && awayDna.is_on_fire
      ? 1.5
      : homeDna.is_on_fire || awayDna.is_on_fire
        ? 1.0
        : homeDna.streak_last10 + awayDna.streak_last10 >= 4
          ? 0.5
          : 0;

  const league_phase_s =
    phase === "EXPLOSION" ? 0.5 : phase === "CHAOTIC" ? 0.3 : 0;

  const context_score = parseFloat(
    Math.min(
      10,
      h2h_score +
        home_dna_s +
        away_dna_s +
        streak_bonus_s +
        league_phase_s +
        watchlist_bonus_score +
        Math.min(2, pattern_bonus_score * 0.25) +
        Math.min(1.5, recidive_bonus_score * 0.5),
    ).toFixed(2),
  );

  // ── Effet cluster ─────────────────────────────────────────────────────────
  const cluster_active =
    currentDay != null && detectCluster(currentDay, matches);
  const cluster_mult = cluster_active ? 1.15 : 1.0;

  // ── Probabilité finale v4 ─────────────────────────────────────────────────
  // v4 : context_mult augmenté (was 0.5, now 0.7)
  const context_mult = (context_score / 10) * 0.7;
  const over6_raw =
    over6_prob_poisson *
    (1 + context_mult) *
    hist_mult *
    watchlist_mult *
    pattern_mult *
    recidive_mult *
    cluster_mult *
    penalty_mult;
  const over6_prob_final = Math.min(
    0.92,
    Math.max(0, parseFloat(over6_raw.toFixed(4))),
  );

  // ── Signal ADN ────────────────────────────────────────────────────────────
  const both_dna = homeDna.total6_rate > 0.05 && awayDna.total6_rate > 0.05;
  const strong_dna = homeDna.dna_score >= 4 || awayDna.dna_score >= 4;
  const strong_pattern =
    homeDna.pattern_signal >= 3 || awayDna.pattern_signal >= 3;
  const dna_signal: "FORT" | "POSSIBLE" | "FAIBLE" =
    (both_dna && strong_dna) || strong_pattern
      ? "FORT"
      : both_dna ||
          strong_dna ||
          homeDna.pattern_signal >= 2 ||
          awayDna.pattern_signal >= 2
        ? "POSSIBLE"
        : "FAIBLE";

  // ── Scores finaux (ajustement profil ADN) ─────────────────────────────────
  let top6 = [...poisson_result.top6_scores];
  if (homeDna.profile === "CANNON" && awayDna.profile === "SIEVE")
    top6 = top6.map((s) => ({
      ...s,
      prob: ["4-2", "5-1"].includes(s.score) ? s.prob * 1.2 : s.prob,
    }));
  else if (homeDna.profile === "SIEVE" && awayDna.profile === "CANNON")
    top6 = top6.map((s) => ({
      ...s,
      prob: ["2-4", "1-5"].includes(s.score) ? s.prob * 1.2 : s.prob,
    }));
  else if (homeDna.profile === "CHAOS" || awayDna.profile === "CHAOS")
    top6 = top6.map((s) => ({
      ...s,
      prob: s.score === "3-3" ? s.prob * 0.8 : s.prob,
    }));

  top6.sort((a, b) => b.prob - a.prob);
  const sumT6 = top6.reduce((s, x) => s + x.prob, 0);
  top6 =
    sumT6 > 0
      ? top6.map((s) => ({
          ...s,
          prob: parseFloat(((s.prob / sumT6) * over6_prob_final).toFixed(4)),
        }))
      : top6.map((s) => ({ ...s, prob: 0 }));
  const dominant_score = top6[0]?.score ?? "4-2";

  // ── Verdict — seuils recalibrés ────────────────────────────────────────────
  const verdict: "BANKER" | "PLAY" | "RISKY" | "SKIP" =
    over6_prob_final >= 0.25
      ? "BANKER"
      : over6_prob_final >= 0.14
        ? "PLAY"
        : over6_prob_final >= 0.1
          ? "RISKY"
          : "SKIP";

  // ── Conseil ───────────────────────────────────────────────────────────────
  const pctF = (over6_prob_final * 100).toFixed(1);
  const pctP = (over6_prob_poisson * 100).toFixed(1);
  const fire = homeDna.is_on_fire
    ? `🔥${home}`
    : awayDna.is_on_fire
      ? `🔥${away}`
      : "";
  const penFlag = has_penalty ? " ⚠️pénalisé" : "";
  const watchFlag = watchlist_match ? " ★watchlist" : "";
  const clusterFlag = cluster_active ? " 🔥cluster" : "";

  // Signaux pattern
  const homePatFlag =
    homeDna.pattern_signal >= 3
      ? ` [${homeDna.wdl_pattern}→${(homePatternRate * 100).toFixed(0)}%]`
      : "";
  const awayPatFlag =
    awayDna.pattern_signal >= 3
      ? ` [${awayDna.wdl_pattern}→${(awayPatternRate * 100).toFixed(0)}%]`
      : "";
  const recFlag =
    maxRecidiveScore >= 2
      ? ` ↩️récidive(gap${Math.min(homeDna.last_over6_gap >= 0 ? homeDna.last_over6_gap : 99, awayDna.last_over6_gap >= 0 ? awayDna.last_over6_gap : 99)})`
      : "";

  const advice =
    verdict === "SKIP"
      ? `SKIP — ${pctF}% (Poisson ${pctP}%).${penFlag} Score: ${dominant_score}.`
      : verdict === "RISKY"
        ? `RISKY — ${pctF}%. ${dominant_score}.${watchFlag}${homePatFlag}${awayPatFlag}${fire} Mise réduite.`
        : verdict === "PLAY"
          ? `PLAY — ${pctF}%. Score: ${dominant_score}.${watchFlag}${homePatFlag}${awayPatFlag}${recFlag}${clusterFlag}${fire}`
          : `BANKER — ${pctF}% (Poisson ${pctP}%). Score: ${dominant_score}.${watchFlag}${homePatFlag}${awayPatFlag}${recFlag}${clusterFlag}${fire} ${homeDna.profile}+${awayDna.profile}.`;

  return {
    home,
    away,
    over6_prob_poisson: parseFloat(over6_prob_poisson.toFixed(4)),
    top6_scores: top6,
    dominant_score,
    context_score,
    context_breakdown: {
      h2h: parseFloat(h2h_score.toFixed(2)),
      home_dna: parseFloat(home_dna_s.toFixed(2)),
      away_dna: parseFloat(away_dna_s.toFixed(2)),
      streak_bonus: parseFloat(streak_bonus_s.toFixed(2)),
      league_phase: parseFloat(league_phase_s.toFixed(2)),
      watchlist_bonus: parseFloat(watchlist_bonus_score.toFixed(2)),
      pattern_bonus: parseFloat(
        Math.min(2, pattern_bonus_score * 0.25).toFixed(2),
      ),
      recidive_bonus: parseFloat(
        Math.min(1.5, recidive_bonus_score * 0.5).toFixed(2),
      ),
      penalty: has_penalty ? -0.5 : 0,
    },
    over6_prob_final,
    home_dna: homeDna,
    away_dna: awayDna,
    combined_profile: `${homeDna.profile} vs ${awayDna.profile}`,
    dna_signal,
    verdict,
    should_play: over6_prob_final >= 0.1,
    advice,
    is_blocked: false,
    has_penalty,
    watchlist_match,
  };
}

// ============================================================
// PROMPT IA v4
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
    analyseOver6(f.home, f.away, matches, dnaRegistry, day),
  );
  const playable = results.filter((r) => r.should_play).length;
  const blocked = results.filter((r) => r.is_blocked).length;
  const penalized = results.filter((r) => r.has_penalty).length;

  console.log(`\n${"═".repeat(70)}`);
  console.log(
    `  OVER6 ENGINE v4 — J${day} | ${fixtures.length} matchs | Phase: ${phase}`,
  );
  console.log(
    `  AvgGoals: ${leagueAvg} | Jouables: ${playable} | Bloqués: ${blocked} | Pénalisés: ${penalized}`,
  );
  console.log(`${"═".repeat(70)}`);
  results.forEach((r, i) => {
    const fire = r.home_dna.is_on_fire
      ? "🔥H"
      : r.away_dna.is_on_fire
        ? "🔥A"
        : "  ";
    const block = r.is_blocked
      ? " 🚫"
      : r.has_penalty
        ? " ⚠️"
        : r.watchlist_match
          ? " ★"
          : "";
    const hPat =
      r.home_dna.pattern_signal >= 3 ? `[${r.home_dna.wdl_pattern}]` : "   ";
    const aPat =
      r.away_dna.pattern_signal >= 3 ? `[${r.away_dna.wdl_pattern}]` : "   ";
    const recH =
      r.home_dna.recidive_score >= 2
        ? `↩g${r.home_dna.last_over6_gap}`
        : "    ";
    const recA =
      r.away_dna.recidive_score >= 2
        ? `↩g${r.away_dna.last_over6_gap}`
        : "    ";
    console.log(
      `  [${i + 1}] ${r.home.padEnd(16)} ${hPat}${recH} vs ${r.away.padEnd(16)} ${aPat}${recA}` +
        ` P:${(r.over6_prob_poisson * 100).toFixed(1)}%` +
        ` F:${(r.over6_prob_final * 100).toFixed(1)}%` +
        ` ${r.verdict.padEnd(6)} ${r.dominant_score}${block} ${fire}`,
    );
  });
  console.log(`${"═".repeat(70)}\n`);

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
        // v4 : nouveaux champs pattern et récidive
        home_pattern: r.home_dna.wdl_pattern,
        away_pattern: r.away_dna.wdl_pattern,
        home_pattern_signal: r.home_dna.pattern_signal,
        away_pattern_signal: r.away_dna.pattern_signal,
        home_recidive: r.home_dna.recidive_score,
        away_recidive: r.away_dna.recidive_score,
        home_gap: r.home_dna.last_over6_gap,
        away_gap: r.away_dna.last_over6_gap,
        fire_h: r.home_dna.is_on_fire,
        fire_a: r.away_dna.is_on_fire,
        ctx: parseFloat(r.context_score.toFixed(1)),
        verdict: r.verdict,
        blocked: r.is_blocked,
        penalized: r.has_penalty,
        watchlist: r.watchlist_match,
        ai_confirm: "CONFIRME",
        ai_score: r.dominant_score,
        ai_conseil: "",
      });
    })
    .join(",\n");

  return `Expert VFL. Max 6 buts/match. Over5.5 = Total exactement 6. Base rate = 3.5%.
7 scores possibles: 3-3,4-2,2-4,5-1,1-5,6-0,0-6.
Empirique 3 saisons (37 cas): 4-2=32%, 1-5+5-1=38%, 2-4=16%, 3-3=5% seulement.
Phase=${phase} | AvgButs=${leagueAvg} | J${day} | ${playable}/${fixtures.length} jouables.

RÈGLES ABSOLUES:
- blocked=true → SKIP sans exception
- penalized=true → prob déjà ×0.5, être conservateur
- watchlist=true → signal historique sur 3 saisons
VERDICT: over6_prob>=0.25→BANKER | >=0.14→PLAY | >=0.10→RISKY | <0.10→SKIP
SCORES: favoriser 4-2/5-1/1-5, éviter 3-3 (rare), 2-4 possible si SIEVE vs CANNON

PATTERNS W/D/L VALIDÉS 3 SAISONS:
- home_pattern/away_pattern_signal=4 → WDD (14.3% Over6 = 4x base rate) — SIGNAL TRÈS FORT
- signal=3 → LLW(6.7%) ou DLD(7.4%) ou LDL(6.1%) — SIGNAL FORT
- signal=2 → DLW/LDD — signal moyen
- recidive>=2 → équipe récidiviste connue (West Ham/Liverpool/Burnley/Spurs), gap court
  → home_gap/away_gap = nb matchs depuis le dernier Over6

LOGIQUE DE CONFIRMATION:
- Si pattern_signal>=3 ET recidive>=2 → fort signal, confirme PLAY ou BANKER
- Si pattern_signal>=3 ET watchlist=true → signal très fort
- Si recidive>=2 ET gap<=5 → récidive rapide probable (Liverpool a refait en 1 match!)
- CORRIGE si over6_prob semble sous-estimé pour ces combinaisons

REMPLIS exactement ces 3 champs par objet:
"ai_confirm":"CONFIRME"|"CORRIGE"|"NEUTRE"
"ai_score": score parmi 7 (ex:"4-2")
"ai_conseil": 1 phrase courte

JSON uniquement, ${fixtures.length} objets dans "predictions", aucun texte avant/après.

{"day":${day},"phase":"${phase}","predictions":[
${matchesJson}
]}`;
}

// ============================================================
// MERGE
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
    const computed = analyseOver6(f.home, f.away, matches, dnaRegistry, day);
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
    const ai_confirm = computed.is_blocked
      ? "NEUTRE"
      : typeof ai.ai_confirm === "string"
        ? ai.ai_confirm
        : "NEUTRE";
    const ai_score =
      typeof ai.ai_score === "string" ? ai.ai_score : computed.dominant_score;
    const ai_conseil =
      typeof ai.ai_conseil === "string" ? ai.ai_conseil : computed.advice;
    const final_verdict = computed.is_blocked
      ? "SKIP"
      : ai_confirm === "CORRIGE" && typeof ai.verdict === "string" && ai.verdict
        ? ai.verdict
        : computed.verdict;
    return { ...computed, ai_confirm, ai_score, ai_conseil, final_verdict };
  });

  return {
    day,
    phase,
    league_avg_goals: parseFloat(leagueAvg.toFixed(2)),
    total_matches: predictions.length,
    playable_count: predictions.filter((p) => p.should_play && !p.is_blocked)
      .length,
    predictions,
  };
}
