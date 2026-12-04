// Etude ML sur l'archive Neon : le jeu est-il battable au-dela de ses cotes ?
// Usage (depuis scripts/collector): node --env-file=../../.env.local ml-train.mjs
//
// Principe : on compare TOUJOURS a la baseline "marche" (cotes normalisees sans marge).
// Un modele n'a de valeur que s'il bat le marche en log loss hors echantillon
// (walk-forward chronologique), et s'il rapporte apres marge sur des paris simules.
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);
const MIN_TRAIN = Number(process.env.MIN_TRAIN ?? 400); // matchs etiquetes avant de tester
const REFIT_EVERY = 5; // rounds
const EDGE = Number(process.env.EDGE ?? 1.08); // p_modele * cote >= EDGE pour parier
const OUT = ["1", "X", "2"];

// ---------- chargement ----------
const rows = await sql`
  SELECT season_id, round_number, round_starts_at, home_team, away_team,
         opening_odds_home oh, opening_odds_draw od, opening_odds_away oa,
         latest_odds_home lh, latest_odds_draw ld, latest_odds_away la,
         home_goals hg, away_goals ag
  FROM vfl_matches WHERE home_goals IS NOT NULL
  ORDER BY round_starts_at, home_team`;
const ms = rows.map((r) => ({
  t: new Date(r.round_starts_at).getTime(), round: r.round_number, home: r.home_team, away: r.away_team,
  hg: r.hg, ag: r.ag, odds: r.oh ? [+r.oh, +r.od, +r.oa] : null, late: r.lh ? [+r.lh, +r.ld, +r.la] : null,
}));
const labeled = ms.filter((m) => m.odds).length;
console.log(`${ms.length} matchs joues en base, ${labeled} avec cotes pre-match`);

// ---------- features (uniquement avec le PASSE) ----------
const res = (m) => (m.hg > m.ag ? 0 : m.hg === m.ag ? 1 : 2);
const byRound = [];
for (const m of ms) {
  const last = byRound.at(-1);
  if (last && last.t === m.t) last.items.push(m); else byRound.push({ t: m.t, items: [m] });
}
const feats = new Map(); // match -> vecteur
const form = {}; // equipe -> derniers resultats (points)
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const recent = []; // stats des rounds precedents
for (const rd of byRound) {
  const prev = recent.slice(-5);
  const phaseFav = prev.length ? mean(prev.map((x) => x.favHit)) : 0.5;
  const phaseDraw = prev.length ? mean(prev.map((x) => x.draw)) : 0.28;
  const phaseGoals = prev.length ? mean(prev.map((x) => x.goals)) : 2.9;
  for (const m of rd.items) {
    if (!m.odds) continue;
    const q = m.odds.map((o) => 1 / o), s = q[0] + q[1] + q[2], p = q.map((x) => x / s);
    const drift = m.late ? [Math.log(m.late[0] / m.odds[0]), Math.log(m.late[2] / m.odds[2])] : [0, 0];
    const f = (n) => mean((form[n] ?? []).slice(-5));
    m.p = p; m.margin = s - 1;
    feats.set(m, [
      Math.log(p[0] / p[1]), Math.log(p[2] / p[1]), s - 1, drift[0], drift[1],
      phaseFav, phaseDraw, phaseGoals, f(m.home), f(m.away),
    ]);
  }
  // mise a jour apres le round
  let fh = 0, dr = 0, g = 0, n = 0;
  for (const m of rd.items) {
    const r = res(m);
    (form[m.home] ??= []).push(r === 0 ? 3 : r === 1 ? 1 : 0);
    (form[m.away] ??= []).push(r === 2 ? 3 : r === 1 ? 1 : 0);
    if (m.odds) { fh += res(m) === m.p.indexOf(Math.max(...m.p)) ? 1 : 0; n++; }
    dr += r === 1 ? 1 : 0; g += m.hg + m.ag;
  }
  recent.push({ favHit: n ? fh / n : 0.5, draw: dr / rd.items.length, goals: g / rd.items.length });
}

// ---------- regression logistique multinomiale (L2) ----------
function fit(X, y, K, { lr = 0.2, iters = 500, l2 = 1.0 } = {}) {
  const d = X[0].length;
  const mu = Array(d).fill(0), sd = Array(d).fill(1);
  for (let j = 0; j < d; j++) { mu[j] = mean(X.map((r) => r[j])); sd[j] = Math.sqrt(mean(X.map((r) => (r[j] - mu[j]) ** 2))) || 1; }
  const Z = X.map((r) => [1, ...r.map((v, j) => (v - mu[j]) / sd[j])]);
  const W = Array.from({ length: K }, () => Array(d + 1).fill(0));
  for (let it = 0; it < iters; it++) {
    const G = Array.from({ length: K }, () => Array(d + 1).fill(0));
    for (let i = 0; i < Z.length; i++) {
      const pr = softmax(W, Z[i]);
      for (let k = 0; k < K; k++) { const e = pr[k] - (y[i] === k ? 1 : 0); for (let j = 0; j <= d; j++) G[k][j] += e * Z[i][j]; }
    }
    for (let k = 0; k < K; k++) for (let j = 0; j <= d; j++) W[k][j] -= (lr * (G[k][j] / Z.length + (j ? (l2 * W[k][j]) / Z.length : 0)));
  }
  return { W, mu, sd, predict: (x) => softmax(W, [1, ...x.map((v, j) => (v - mu[j]) / sd[j])]) };
}
function softmax(W, z) {
  const s = W.map((w) => w.reduce((a, c, j) => a + c * z[j], 0)), mx = Math.max(...s);
  const e = s.map((v) => Math.exp(v - mx)), t = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / t);
}

// ---------- walk-forward ----------
const rounds = byRound.map((r) => r.items.filter((m) => m.odds)).filter((r) => r.length);
const total = rounds.flat().length;
let minTrain = MIN_TRAIN;
if (total < MIN_TRAIN + 100) {
  minTrain = Math.floor(total * 0.5);
  console.log(`\n!! Seulement ${total} matchs etiquetes (< ${MIN_TRAIN}+100). Test de fumee uniquement :`);
  console.log("   les chiffres ci-dessous sont du bruit, ne rien conclure. Attendre >= 1500 matchs.\n");
}

const stat = () => ({ n: 0, ok: 0, ll: 0, llM: 0, okM: 0, bets: 0, hit: 0, roi: 0, favRoi: 0, o5: { n: 0, ll: 0, llBase: 0 } });
const S = stat();
let model = null, model5 = null, seen = 0, lastFit = -1;
const o5 = (m) => (m.hg + m.ag >= 5 ? 1 : 0);
for (let i = 0; i < rounds.length; i++) {
  const trainSet = rounds.slice(0, i).flat();
  if (trainSet.length >= minTrain) {
    if (!model || i - lastFit >= REFIT_EVERY) {
      model = fit(trainSet.map((m) => feats.get(m)), trainSet.map(res), 3);
      model5 = fit(trainSet.map((m) => feats.get(m)), trainSet.map(o5), 2);
      lastFit = i;
    }
    const base5 = mean(trainSet.map(o5));
    for (const m of rounds[i]) {
      const x = feats.get(m), pr = model.predict(x), a = res(m);
      S.n++; S.ll -= Math.log(Math.max(1e-6, pr[a])); S.llM -= Math.log(Math.max(1e-6, m.p[a]));
      if (pr.indexOf(Math.max(...pr)) === a) S.ok++;
      if (m.p.indexOf(Math.max(...m.p)) === a) S.okM++;
      const fav = m.p.indexOf(Math.max(...m.p)); S.favRoi += a === fav ? m.odds[fav] - 1 : -1;
      const ev = pr.map((p, k) => p * m.odds[k]), best = ev.indexOf(Math.max(...ev));
      if (ev[best] >= EDGE) { S.bets++; if (a === best) { S.hit++; S.roi += m.odds[best] - 1; } else S.roi -= 1; }
      const p5 = model5.predict(x)[1], y5 = o5(m);
      S.o5.n++; S.o5.ll -= Math.log(Math.max(1e-6, y5 ? p5 : 1 - p5)); S.o5.llBase -= Math.log(y5 ? base5 : 1 - base5);
    }
  }
}

const pc = (a, b) => (b ? `${((100 * a) / b).toFixed(1)}%` : "--");
if (!S.n) { console.log("Pas assez de donnees pour un test."); process.exit(0); }
console.log(`=== Walk-forward sur ${S.n} matchs (entrainement initial ${minTrain}) ===`);
console.log(`Marche  : precision ${pc(S.okM, S.n)}  log loss ${(S.llM / S.n).toFixed(4)}`);
console.log(`Modele  : precision ${pc(S.ok, S.n)}  log loss ${(S.ll / S.n).toFixed(4)}   (< marche = le modele apporte quelque chose)`);
console.log(`Hasard  : log loss ${Math.log(3).toFixed(4)}`);
console.log(`ROI en jouant toujours le favori : ${((100 * S.favRoi) / S.n).toFixed(1)}%  (= cout de la marge)`);
console.log(`Paris "value" (p*cote >= ${EDGE}) : ${S.bets} paris, reussite ${pc(S.hit, S.bets)}, ROI ${S.bets ? ((100 * S.roi) / S.bets).toFixed(1) + "%" : "--"}`);
console.log(`>=5 buts : log loss modele ${(S.o5.ll / S.o5.n).toFixed(4)} vs taux de base ${(S.o5.llBase / S.o5.n).toFixed(4)}`);
const se = Math.sqrt(0.25 / S.n);
console.log(`\nErreur statistique sur la precision : +-${(196 * se).toFixed(1)} points (95%).`);
console.log("Verdict : le modele n'est utile que si son log loss est CLAIREMENT sous celui du marche");
console.log("ET si le ROI des paris value est positif sur plusieurs centaines de paris.");
process.exit(0);
