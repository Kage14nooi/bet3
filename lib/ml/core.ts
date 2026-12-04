// Etude ML walk-forward : le jeu est-il battable au-dela de ses cotes ?
// Fonctions pures (aucun acces base) : utilisees par scripts/ml-run.ts (GitHub
// Actions). L'application Vercel ne fait que LIRE le resultat (lib/ml/store.ts).
//
// Regle d'or : toutes les variables viennent du PASSE uniquement.

import { scanPatterns, type PatternReport } from "./patterns";
import { analyzeSeasons, type SeasonReport } from "./seasons";
import { buildTrack, type TrackReport } from "./track";
import { analyzePhase, type PhaseReport } from "./phases";
import { analyzeDrawLead, type DrawLead } from "./drawLead";

export interface PlayedMatch {
  t: number; // heure du round (ms)
  round: number;
  home: string;
  away: string;
  hg: number;
  ag: number;
  odds: [number, number, number] | null; // cotes d'ouverture 1/X/2
  season?: string; // identifiant de saison (les effets d'equipe sont mesures PAR saison)
}

export const FEATURE_NAMES = [
  "ln(p1/pX) marche",
  "ln(p2/pX) marche",
  "marge bookmaker",
  "taux favoris gagnants (5 derniers rounds)",
  "taux de nuls (5 derniers rounds)",
  "buts moyens (5 derniers rounds)",
  "forme domicile (pts/5 matchs)",
  "forme exterieur (pts/5 matchs)",
  "forme domicile sur toute la saison (pts/match)",
  "forme exterieur sur toute la saison (pts/match)",
  "ecart domicile vs cotes cette saison",
  "ecart exterieur vs cotes cette saison",
] as const;

// Groupes de variables pour mesurer l'utilite et la redondance de chacun.
const FEATURE_GROUPS: { name: string; cols: number[] }[] = [
  { name: "Cotes seules", cols: [0, 1, 2] },
  { name: "+ phases (5 derniers rounds)", cols: [0, 1, 2, 3, 4, 5] },
  { name: "+ forme sur 5 matchs", cols: [0, 1, 2, 6, 7] },
  { name: "+ forme sur toute la saison", cols: [0, 1, 2, 8, 9] },
  { name: "+ écart de la saison vs cotes", cols: [0, 1, 2, 10, 11] },
  { name: "Tout", cols: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] },
];

export interface StudyResult {
  generatedAt: string;
  matchesPlayed: number;
  matchesWithOdds: number;
  nTest: number;
  minTrain: number;
  smokeTest: boolean;
  market: { accuracy: number; logLoss: number };
  model: { accuracy: number; logLoss: number };
  randomLogLoss: number;
  favoriteRoiPct: number;
  valueBets: { edge: number; n: number; hitRatePct: number | null; roiPct: number | null };
  over5: { modelLogLoss: number; baseLogLoss: number; baseRatePct: number };
  calibration: { range: string; expectedPct: number; actualPct: number; n: number }[];
  phases: { rounds: number; autocorrelation: number | null; noiseBound: number | null };
  topScores: { score: string; n: number }[];
  accuracyMarginPts: number; // +- 95 %
  patterns?: PatternReport | null; // chasse aux schemas exploitables (voir patterns.ts)
  seasons?: SeasonReport | null; // les effets d'equipe durent-ils ? (voir seasons.ts)
  track?: TrackReport | null; // suivi reel hors echantillon (voir track.ts)
  phase?: PhaseReport | null; // phase du jeu : stable, instable, explosion de buts (voir phases.ts)
  drawLead?: DrawLead | null; // piste "jeu egal -> nul" (voir drawLead.ts)
  featureAblation?: { name: string; accuracy: number; logLoss: number; n: number }[];
  redundantPairs?: { a: string; b: string; corr: number }[];
  validated: boolean;
  verdict: string;
  model_coefficients: {
    features: string[];
    mu: number[];
    sd: number[];
    W: number[][];
  } | null;
}

const OUTCOMES = 3;
const EDGE = 1.08;
const REFIT_EVERY = 5;
const MIN_TRAIN_DEFAULT = 400;
const SMOKE_THRESHOLD = 500;

const mean = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const result = (m: PlayedMatch) => (m.hg > m.ag ? 0 : m.hg === m.ag ? 1 : 2);

function softmax(W: number[][], z: number[]): number[] {
  const s = W.map((w) => w.reduce((a, c, j) => a + c * z[j], 0));
  const mx = Math.max(...s);
  const e = s.map((v) => Math.exp(v - mx));
  const t = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / t);
}

export interface FittedModel {
  W: number[][];
  mu: number[];
  sd: number[];
  predict: (x: number[]) => number[];
}

// Regression logistique multinomiale (L2), descente de gradient.
export function fit(X: number[][], y: number[], K: number, iters = 500, lr = 0.2, l2 = 1.0): FittedModel {
  const d = X[0].length;
  const mu = Array(d).fill(0);
  const sd = Array(d).fill(1);
  for (let j = 0; j < d; j++) {
    mu[j] = mean(X.map((r) => r[j]));
    sd[j] = Math.sqrt(mean(X.map((r) => (r[j] - mu[j]) ** 2))) || 1;
  }
  const Z = X.map((r) => [1, ...r.map((v, j) => (v - mu[j]) / sd[j])]);
  const W: number[][] = Array.from({ length: K }, () => Array(d + 1).fill(0));
  for (let it = 0; it < iters; it++) {
    const G: number[][] = Array.from({ length: K }, () => Array(d + 1).fill(0));
    for (let i = 0; i < Z.length; i++) {
      const pr = softmax(W, Z[i]);
      for (let k = 0; k < K; k++) {
        const e = pr[k] - (y[i] === k ? 1 : 0);
        for (let j = 0; j <= d; j++) G[k][j] += e * Z[i][j];
      }
    }
    for (let k = 0; k < K; k++)
      for (let j = 0; j <= d; j++)
        W[k][j] -= lr * (G[k][j] / Z.length + (j ? (l2 * W[k][j]) / Z.length : 0));
  }
  return {
    W,
    mu,
    sd,
    predict: (x) => softmax(W, [1, ...x.map((v, j) => (v - mu[j]) / sd[j])]),
  };
}

interface Row {
  m: PlayedMatch;
  x: number[];
  p: number[]; // proba marche normalisees
}

interface RecentRound {
  favHit: number;
  draw: number;
  goals: number;
}

// Etat d'une equipe DANS une saison (repart de zero a chaque nouvelle saison :
// un effet qui disparait a la saison suivante est ainsi "oublie" automatiquement).
interface TeamSeasonState {
  pts: number[];
  resid: number[]; // points reels - points attendus par les cotes
}

const seasonOf = (m: PlayedMatch) => m.season ?? "s0";
const stateKey = (season: string, team: string) => `${season}|${team}`;

function seasonFeatures(state: Map<string, TeamSeasonState>, season: string, team: string): [number, number] {
  const s = state.get(stateKey(season, team));
  const n = s?.pts.length ?? 0;
  const pts = ((s ? s.pts.reduce((a, b) => a + b, 0) : 0) + 1.4 * 5) / (n + 5); // retrecie vers 1,4 pt/match
  const nr = s?.resid.length ?? 0;
  const resid = (s ? s.resid.reduce((a, b) => a + b, 0) : 0) / (nr + 10); // retrecie vers 0
  return [pts, resid];
}

function buildRows(matches: PlayedMatch[]): {
  rounds: Row[][];
  favRates: number[];
  form: Record<string, number[]>;
  recent: RecentRound[];
  teamSeason: Map<string, TeamSeasonState>;
  lastSeason: string | null;
} {
  const groups: PlayedMatch[][] = [];
  for (const m of [...matches].sort((a, b) => a.t - b.t || a.home.localeCompare(b.home))) {
    const last = groups.at(-1);
    if (last && last[0].t === m.t) last.push(m);
    else groups.push([m]);
  }
  const form: Record<string, number[]> = {};
  const teamSeason = new Map<string, TeamSeasonState>();
  const recent: RecentRound[] = [];
  const rounds: Row[][] = [];
  const favRates: number[] = [];
  const f5 = (n: string) => mean((form[n] ?? []).slice(-5));
  let lastSeason: string | null = null;

  for (const g of groups) {
    const prev = recent.slice(-5);
    const phaseFav = prev.length ? mean(prev.map((r) => r.favHit)) : 0.5;
    const phaseDraw = prev.length ? mean(prev.map((r) => r.draw)) : 0.28;
    const phaseGoals = prev.length ? mean(prev.map((r) => r.goals)) : 2.9;
    const rows: Row[] = [];
    for (const m of g) {
      lastSeason = seasonOf(m);
      if (!m.odds) continue;
      const q = m.odds.map((o) => 1 / o);
      const s = q[0] + q[1] + q[2];
      const p = q.map((v) => v / s);
      const [sPtsH, sResH] = seasonFeatures(teamSeason, seasonOf(m), m.home);
      const [sPtsA, sResA] = seasonFeatures(teamSeason, seasonOf(m), m.away);
      rows.push({
        m,
        p,
        x: [
          Math.log(p[0] / p[1]),
          Math.log(p[2] / p[1]),
          s - 1,
          phaseFav,
          phaseDraw,
          phaseGoals,
          f5(m.home),
          f5(m.away),
          sPtsH,
          sPtsA,
          sResH,
          sResA,
        ],
      });
    }
    if (rows.length) rounds.push(rows);

    let fh = 0, n = 0, dr = 0, goals = 0;
    for (const m of g) {
      const r = result(m);
      const ptsH = r === 0 ? 3 : r === 1 ? 1 : 0;
      const ptsA = r === 2 ? 3 : r === 1 ? 1 : 0;
      (form[m.home] ??= []).push(ptsH);
      (form[m.away] ??= []).push(ptsA);
      const season = seasonOf(m);
      const sh = teamSeason.get(stateKey(season, m.home)) ?? { pts: [], resid: [] };
      const sa = teamSeason.get(stateKey(season, m.away)) ?? { pts: [], resid: [] };
      sh.pts.push(ptsH);
      sa.pts.push(ptsA);
      if (m.odds) {
        const q = m.odds.map((o) => 1 / o);
        const s = q[0] + q[1] + q[2];
        const pd = q[1] / s;
        sh.resid.push(ptsH - (3 * (q[0] / s) + pd));
        sa.resid.push(ptsA - (3 * (q[2] / s) + pd));
      }
      teamSeason.set(stateKey(season, m.home), sh);
      teamSeason.set(stateKey(season, m.away), sa);
      dr += r === 1 ? 1 : 0;
      goals += m.hg + m.ag;
    }
    for (const row of rows) {
      n++;
      if (result(row.m) === row.p.indexOf(Math.max(...row.p))) fh++;
    }
    const fr = n ? fh / n : 0.5;
    recent.push({ favHit: fr, draw: dr / g.length, goals: goals / g.length });
    if (n) favRates.push(fr);
  }
  return { rounds, favRates, form, recent, teamSeason, lastSeason };
}

export interface FixtureInput {
  matchId: number;
  round: number;
  scheduledAt: string;
  home: string;
  away: string;
  seasonId?: string; // saison du match (pour repartir de zero a chaque nouvelle saison)
  odds: { home: number | null; draw: number | null; away: number | null };
}

export interface MlFixturePrediction {
  matchId: number;
  round: number;
  scheduledAt: string;
  home: string;
  away: string;
  odds: FixtureInput["odds"];
  /** null si les cotes 1X2 sont incompletes (le modele en a besoin). */
  mlProbabilities: { home: number; draw: number; away: number } | null;
  marketProbabilities: { home: number; draw: number; away: number } | null;
  pick: "home" | "draw" | "away" | null;
  /** Les deux modeles (ML et marche) choisissent le meme resultat ? */
  agreesWithMarket: boolean | null;
}

// Applique les coefficients APPRIS a de nouveaux matchs. Memes variables que
// l'entrainement, calculees sur l'historique joue (le passe uniquement).
export function predictWithCoefficients(
  matches: PlayedMatch[],
  fixtures: FixtureInput[],
  coeffs: NonNullable<StudyResult["model_coefficients"]>,
): MlFixturePrediction[] {
  if (coeffs.features.length !== FEATURE_NAMES.length) {
    throw new Error("Le modele est en cours de mise a jour : il sera reentraine au prochain cycle (2 h).");
  }
  const { form, recent, teamSeason, lastSeason } = buildRows(matches);
  const prev = recent.slice(-5);
  const phaseFav = prev.length ? mean(prev.map((r) => r.favHit)) : 0.5;
  const phaseDraw = prev.length ? mean(prev.map((r) => r.draw)) : 0.28;
  const phaseGoals = prev.length ? mean(prev.map((r) => r.goals)) : 2.9;
  const f5 = (n: string) => mean((form[n] ?? []).slice(-5));
  const keys = ["home", "draw", "away"] as const;

  return fixtures.map((f) => {
    const base = {
      matchId: f.matchId,
      round: f.round,
      scheduledAt: f.scheduledAt,
      home: f.home,
      away: f.away,
      odds: f.odds,
    };
    const { home, draw, away } = f.odds;
    if (!home || !draw || !away || home <= 1 || draw <= 1 || away <= 1) {
      return { ...base, mlProbabilities: null, marketProbabilities: null, pick: null, agreesWithMarket: null };
    }
    const q = [1 / home, 1 / draw, 1 / away];
    const s = q[0] + q[1] + q[2];
    const p = q.map((v) => v / s);
    const season = f.seasonId ?? lastSeason ?? "s0";
    const [sPtsH, sResH] = seasonFeatures(teamSeason, season, f.home);
    const [sPtsA, sResA] = seasonFeatures(teamSeason, season, f.away);
    const x = [
      Math.log(p[0] / p[1]),
      Math.log(p[2] / p[1]),
      s - 1,
      phaseFav,
      phaseDraw,
      phaseGoals,
      f5(f.home),
      f5(f.away),
      sPtsH,
      sPtsA,
      sResH,
      sResA,
    ];
    const z = [1, ...x.map((v, j) => (v - coeffs.mu[j]) / coeffs.sd[j])];
    const pr = softmax(coeffs.W, z);
    const pickIdx = pr.indexOf(Math.max(...pr));
    const marketIdx = p.indexOf(Math.max(...p));
    return {
      ...base,
      mlProbabilities: { home: pr[0], draw: pr[1], away: pr[2] },
      marketProbabilities: { home: p[0], draw: p[1], away: p[2] },
      pick: keys[pickIdx],
      agreesWithMarket: pickIdx === marketIdx,
    };
  });
}

// Walk-forward restreint a certaines colonnes : mesure ce que chaque groupe de
// variables apporte (et donc ce qui est redondant).
function walkForwardCols(
  rounds: Row[][],
  cols: number[],
  minTrain: number,
  refitEvery: number,
): { n: number; accuracy: number; logLoss: number } {
  let n = 0, ok = 0, ll = 0;
  let model: FittedModel | null = null;
  let lastFit = -1;
  for (let i = 0; i < rounds.length; i++) {
    const train = rounds.slice(0, i).flat();
    if (train.length < Math.max(minTrain, 10)) continue;
    if (!model || i - lastFit >= refitEvery) {
      model = fit(train.map((r) => cols.map((c) => r.x[c])), train.map((r) => result(r.m)), OUTCOMES, 250);
      lastFit = i;
    }
    for (const r of rounds[i]) {
      const pr = model.predict(cols.map((c) => r.x[c]));
      const a = result(r.m);
      n++;
      ll -= Math.log(Math.max(1e-6, pr[a]));
      if (pr.indexOf(Math.max(...pr)) === a) ok++;
    }
  }
  return { n, accuracy: n ? ok / n : 0, logLoss: n ? ll / n : NaN };
}

function pearsonCols(rows: Row[], a: number, b: number): number {
  const xs = rows.map((r) => r.x[a]), ys = rows.map((r) => r.x[b]);
  const mx = mean(xs), my = mean(ys);
  let c = 0, vx = 0, vy = 0;
  for (let i = 0; i < xs.length; i++) {
    c += (xs[i] - mx) * (ys[i] - my);
    vx += (xs[i] - mx) ** 2;
    vy += (ys[i] - my) ** 2;
  }
  return vx > 0 && vy > 0 ? c / Math.sqrt(vx * vy) : 0;
}

export function runStudy(matches: PlayedMatch[], minTrainOverride?: number): StudyResult {
  const { rounds, favRates } = buildRows(matches);
  const all = rounds.flat();
  const total = all.length;
  const over5 = (m: PlayedMatch) => (m.hg + m.ag >= 5 ? 1 : 0);

  let minTrain = minTrainOverride ?? MIN_TRAIN_DEFAULT;
  const smokeTest = total < SMOKE_THRESHOLD;
  if (smokeTest) minTrain = Math.floor(total * 0.5);

  let n = 0, ok = 0, okM = 0, ll = 0, llM = 0, favRoi = 0;
  let bets = 0, hit = 0, roi = 0;
  let o5n = 0, o5ll = 0, o5base = 0;
  let model: FittedModel | null = null;
  let model5: FittedModel | null = null;
  let lastFit = -1;
  const refitEvery = Math.max(REFIT_EVERY, Math.ceil(rounds.length / 20)); // borne le temps de calcul

  for (let i = 0; i < rounds.length; i++) {
    const train = rounds.slice(0, i).flat();
    if (train.length < Math.max(minTrain, 10)) continue;
    if (!model || i - lastFit >= refitEvery) {
      model = fit(train.map((r) => r.x), train.map((r) => result(r.m)), OUTCOMES);
      model5 = fit(train.map((r) => r.x), train.map((r) => over5(r.m)), 2);
      lastFit = i;
    }
    const base5 = Math.min(0.999, Math.max(0.001, mean(train.map((r) => over5(r.m)))));
    for (const r of rounds[i]) {
      const pr = model.predict(r.x);
      const a = result(r.m);
      n++;
      ll -= Math.log(Math.max(1e-6, pr[a]));
      llM -= Math.log(Math.max(1e-6, r.p[a]));
      if (pr.indexOf(Math.max(...pr)) === a) ok++;
      const fav = r.p.indexOf(Math.max(...r.p));
      if (fav === a) okM++;
      favRoi += a === fav ? r.m.odds![fav] - 1 : -1;
      const ev = pr.map((p, k) => p * r.m.odds![k]);
      const best = ev.indexOf(Math.max(...ev));
      if (ev[best] >= EDGE) {
        bets++;
        if (a === best) {
          hit++;
          roi += r.m.odds![best] - 1;
        } else roi -= 1;
      }
      const p5 = model5!.predict(r.x)[1];
      const y5 = over5(r.m);
      o5n++;
      o5ll -= Math.log(Math.max(1e-6, y5 ? p5 : 1 - p5));
      o5base -= Math.log(y5 ? base5 : 1 - base5);
    }
  }

  // Calibration du marche (tranches de probabilite implicite) sur tous les matchs.
  const buckets: Record<string, { n: number; hit: number; p: number }> = {};
  for (const r of all)
    r.p.forEach((p, k) => {
      const lo = Math.floor(p * 10) / 10;
      const key = `${lo.toFixed(1)}-${(lo + 0.1).toFixed(1)}`;
      const b = (buckets[key] ??= { n: 0, hit: 0, p: 0 });
      b.n++;
      b.p += p;
      if (result(r.m) === k) b.hit++;
    });
  const calibration = Object.entries(buckets)
    .sort()
    .map(([range, b]) => ({ range, expectedPct: (100 * b.p) / b.n, actualPct: (100 * b.hit) / b.n, n: b.n }));

  // Phases : autocorrelation (lag 1) du taux de favoris gagnants entre rounds.
  let autocorr: number | null = null;
  let noise: number | null = null;
  if (favRates.length >= 10) {
    const mu = mean(favRates);
    let c = 0, v = 0;
    for (let i = 1; i < favRates.length; i++) c += (favRates[i] - mu) * (favRates[i - 1] - mu);
    favRates.forEach((x) => (v += (x - mu) ** 2));
    autocorr = v ? c / v : null;
    noise = 2 / Math.sqrt(favRates.length);
  }

  const sc: Record<string, number> = {};
  matches.forEach((m) => (sc[`${m.hg}-${m.ag}`] = (sc[`${m.hg}-${m.ag}`] ?? 0) + 1));
  const topScores = Object.entries(sc)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([score, k]) => ({ score, n: k }));

  const llModel = n ? ll / n : NaN;
  const llMarket = n ? llM / n : NaN;
  const roiPct = bets ? (100 * roi) / bets : null;
  const gain = llMarket - llModel;
  const validated = !smokeTest && n >= 500 && gain >= 0.01 && bets >= 200 && (roiPct ?? -1) > 0;

  let verdict: string;
  if (!n) verdict = "Pas assez de donnees pour evaluer le modele.";
  else if (smokeTest)
    verdict = `Donnees insuffisantes (${total} matchs avec cotes, ${SMOKE_THRESHOLD} minimum) : chiffres indicatifs, aucune conclusion possible.`;
  else if (validated)
    verdict = "Le modele bat le marche hors echantillon et ses paris simules sont rentables apres marge : signal a confirmer sur de nouvelles donnees.";
  else if (gain < 0)
    verdict = "Le modele fait moins bien que les cotes du marche : il n'apporte rien. Les cotes restent la meilleure prediction disponible.";
  else
    verdict = "Le modele ne montre pas d'avantage net sur le marche (gain de log loss trop faible ou paris non rentables apres marge).";

  // Utilite et redondance des groupes de variables (meme protocole walk-forward).
  const ablation =
    total >= 40
      ? FEATURE_GROUPS.map((g) => ({
          name: g.name,
          ...walkForwardCols(rounds, g.cols, minTrain, refitEvery),
        }))
      : [];
  const redundant: { a: string; b: string; corr: number }[] = [];
  if (total >= 40) {
    for (let i = 3; i < FEATURE_NAMES.length; i++)
      for (let j = i + 1; j < FEATURE_NAMES.length; j++) {
        const c = pearsonCols(all, i, j);
        if (Math.abs(c) >= 0.6) redundant.push({ a: FEATURE_NAMES[i], b: FEATURE_NAMES[j], corr: c });
      }
    redundant.sort((x, y) => Math.abs(y.corr) - Math.abs(x.corr));
  }

  const coefficients = (() => {
    if (total < 20) return null;
    const m = fit(all.map((r) => r.x), all.map((r) => result(r.m)), OUTCOMES);
    return { features: [...FEATURE_NAMES], mu: m.mu, sd: m.sd, W: m.W };
  })();

  return {
    generatedAt: new Date().toISOString(),
    matchesPlayed: matches.length,
    matchesWithOdds: total,
    nTest: n,
    minTrain,
    smokeTest,
    market: { accuracy: n ? okM / n : 0, logLoss: llMarket },
    model: { accuracy: n ? ok / n : 0, logLoss: llModel },
    randomLogLoss: Math.log(3),
    favoriteRoiPct: n ? (100 * favRoi) / n : 0,
    valueBets: { edge: EDGE, n: bets, hitRatePct: bets ? (100 * hit) / bets : null, roiPct },
    over5: {
      modelLogLoss: o5n ? o5ll / o5n : NaN,
      baseLogLoss: o5n ? o5base / o5n : NaN,
      baseRatePct: (100 * mean(all.map((r) => over5(r.m)))),
    },
    calibration,
    phases: { rounds: favRates.length, autocorrelation: autocorr, noiseBound: noise },
    topScores,
    accuracyMarginPts: n ? 196 * Math.sqrt(0.25 / n) : 0,
    patterns: scanPatterns(matches),
    seasons: analyzeSeasons(matches),
    phase: analyzePhase(matches),
    drawLead: analyzeDrawLead(matches),
    track: (() => {
      try {
        return buildTrack(matches);
      } catch {
        return null;
      }
    })(),
    featureAblation: total >= 40 ? ablation : [],
    redundantPairs: redundant,
    validated,
    verdict,
    model_coefficients: coefficients,
  };
}
