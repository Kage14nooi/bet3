// Test EN AVANT : on predit les matchs a venir AVANT le coup d'envoi, on enregistre,
// puis on compare aux vrais scores. Aucun des matchs n'est connu au moment de predire.
//   npx tsx --env-file=.env.local scripts/forward-test.ts predict <fichier.json>
//   npx tsx --env-file=.env.local scripts/forward-test.ts compare <fichier.json>
import fs from "node:fs";
import { predictSeason1X2 } from "../lib/predict1X2";
import { predictWithCoefficients } from "../lib/ml/core";
import { loadLatestStudy, loadPlayedMatches } from "../lib/ml/store";
import { alertsForFixtures, type FixtureAlertHit } from "../lib/ml/patterns";
import { fetchUpcomingFixtures } from "../lib/sportyApi";

type Sel = "home" | "draw" | "away";
const SELS: Sel[] = ["home", "draw", "away"];
const LABEL: Record<Sel, string> = { home: "1", draw: "X", away: "2" };
const argmax = (p: Record<Sel, number>): Sel => SELS.reduce((a, b) => (p[b] > p[a] ? b : a), "home" as Sel);
const pc = (v: number) => `${Math.round(v * 100)}%`;

interface Saved {
  savedAt: string;
  round: number;
  scheduledAt: string;
  seasonId?: string;
  alertHits?: (FixtureAlertHit & { round: number; seasonId?: string })[];
  rows: {
    home: string;
    away: string;
    odds: { home: number | null; draw: number | null; away: number | null };
    market: Record<Sel, number>;
    predire: { pick: Sel; probs: Record<Sel, number>; score: string; total: number };
    ml: { pick: Sel; probs: Record<Sel, number> } | null;
    consensus: { pick: Sel; prob: number; sure: boolean };
  }[];
}

async function predict(file: string): Promise<Saved> {
  const played = await loadPlayedMatches();
  const fixtures = (await fetchUpcomingFixtures()).filter((f) => f.round === undefined || true);
  const round = Math.min(...fixtures.map((f) => f.round));
  const target = fixtures.filter((f) => f.round === round);

  const history = played.map((m, i) => ({ day: i, home: m.home, away: m.away, home_goals: m.hg, away_goals: m.ag }));
  const p1 = predictSeason1X2(history as never, target, round);

  const latest = await loadLatestStudy();
  const coeffs = latest?.result.model_coefficients;
  const ml = coeffs
    ? predictWithCoefficients(
        played,
        target.map((f) => ({ matchId: f.matchId, round: f.round, scheduledAt: f.scheduledAt, seasonId: f.seasonId, home: f.home, away: f.away, odds: f.odds })),
        coeffs,
      )
    : [];

  const rows: Saved["rows"] = p1.predictions.map((p) => {
    const m = ml.find((x) => x.home === p.home && x.away === p.away);
    const market = (p.marketProbabilities ?? p.modelProbabilities) as Record<Sel, number>;
    const sources: Record<Sel, number>[] = [market, p.modelProbabilities as Record<Sel, number>];
    if (m?.mlProbabilities) sources.push(m.mlProbabilities);
    const avg = { home: 0, draw: 0, away: 0 } as Record<Sel, number>;
    for (const s of sources) for (const k of SELS) avg[k] += s[k] / sources.length;
    const pick = argmax(avg);
    return {
      home: p.home,
      away: p.away,
      odds: p.odds,
      market,
      predire: {
        pick: p.predictedWinner,
        probs: p.modelProbabilities as Record<Sel, number>,
        score: p.mostLikelyScore,
        total: p.predictedTotalGoals ?? 0,
      },
      ml: m?.mlProbabilities && m.pick ? { pick: m.pick, probs: m.mlProbabilities } : null,
      consensus: { pick, prob: avg[pick], sure: avg[pick] >= 0.6 },
    };
  });
  rows.sort((a, b) => b.consensus.prob - a.consensus.prob);

  // Schemas / opportunites suivis par chaque match (regles de l etude, resultats inconnus).
  const alertHits = alertsForFixtures(
    played,
    target.map((f) => ({ home: f.home, away: f.away, round: f.round, seasonId: f.seasonId, odds: f.odds })),
    latest?.result.patterns?.alerts ?? [],
  ).map((h) => ({ ...h, round, seasonId: target[0].seasonId }));
  const saved: Saved = { savedAt: new Date().toISOString(), round, scheduledAt: target[0].scheduledAt, seasonId: target[0].seasonId, alertHits, rows };
  fs.writeFileSync(file, JSON.stringify(saved, null, 2));

  console.log(`PRÉDICTIONS — round ${round} — coup d'envoi ${new Date(saved.scheduledAt).toLocaleTimeString("fr-FR")} — enregistrées ${new Date(saved.savedAt).toLocaleTimeString("fr-FR")}`);
  console.log("match".padEnd(32), "cotes 1/X/2".padEnd(17), "Prédire", "PrédiML", "Consensus      score  buts");
  for (const r of rows) {
    const o = r.odds;
    console.log(
      `${(r.home + " - " + r.away).padEnd(32)} ${[o.home, o.draw, o.away].map((v) => (v ?? 0).toFixed(2)).join("/").padEnd(16)} ` +
        `${LABEL[r.predire.pick].padEnd(7)} ${(r.ml ? LABEL[r.ml.pick] : "-").padEnd(7)} ` +
        `${LABEL[r.consensus.pick]} ${pc(r.consensus.prob).padEnd(4)} ${r.consensus.sure ? "★SÛR " : "     "} ${r.predire.score.padEnd(6)} ${r.predire.total}`,
    );
  }
  return saved;
}

type Tally = { predire: number; ml: number; mlN: number; favori: number; consensus: number; sureN: number; sureOk: number; total: number; score: number; n: number };
async function compare(file: string): Promise<Tally | null> {
  const saved: Saved = JSON.parse(fs.readFileSync(file, "utf8"));
  const res: any = await (
    await fetch("https://hg-event-api-prod.sporty-tech.net/api/instantleagues/8035/results?skip=0&take=80", {
      headers: { Referer: "https://bet261.mg/", Origin: "https://bet261.mg", "User-Agent": "Mozilla/5.0" },
    })
  ).json();
  const round = (res.rounds ?? []).find((r: any) => r.roundNumber === saved.round && r.expectedStart === saved.scheduledAt);
  if (!round) return null;

  type Out = { home: string; away: string; hg: number; ag: number };
  const outs: Out[] = round.matches.map((m: any) => {
    const [a, b] = String(m.score).split(":").map(Number);
    return { home: m.homeTeam.name, away: m.awayTeam.name, hg: a, ag: b };
  });
  const result = (o: Out): Sel => (o.hg > o.ag ? "home" : o.hg === o.ag ? "draw" : "away");

  const tally = { predire: 0, ml: 0, mlN: 0, favori: 0, consensus: 0, sureN: 0, sureOk: 0, total: 0, score: 0, n: 0 };
  console.log(`COMPARAISON — round ${saved.round}`);
  console.log("match".padEnd(32), "score ", "Prédire   PrédiML   Consensus");
  for (const r of saved.rows) {
    const o = outs.find((x) => x.home === r.home && x.away === r.away);
    if (!o) continue;
    const act = result(o);
    const ok = (s: Sel) => (s === act ? "✔" : "✘");
    tally.n++;
    const fav = argmax(r.market);
    if (r.predire.pick === act) tally.predire++;
    if (r.ml) { tally.mlN++; if (r.ml.pick === act) tally.ml++; }
    if (fav === act) tally.favori++;
    if (r.consensus.pick === act) tally.consensus++;
    if (r.consensus.sure) { tally.sureN++; if (r.consensus.pick === act) tally.sureOk++; }
    if (r.predire.total === o.hg + o.ag) tally.total++;
    if (r.predire.score === `${o.hg}-${o.ag}`) tally.score++;
    console.log(
      `${(r.home + " - " + r.away).padEnd(32)} ${`${o.hg}-${o.ag}`.padEnd(5)} ` +
        `${LABEL[r.predire.pick]} ${ok(r.predire.pick)}      ${r.ml ? LABEL[r.ml.pick] + " " + ok(r.ml.pick) : "-  "}      ` +
        `${LABEL[r.consensus.pick]} ${ok(r.consensus.pick)}${r.consensus.sure ? " ★" : ""}   (prévu ${r.predire.score}, ${r.predire.total} buts / réel ${o.hg + o.ag})`,
    );
  }
  console.log("---");
  console.log(`Prédire   : ${tally.predire}/${tally.n}`);
  console.log(`PrédiML   : ${tally.ml}/${tally.mlN}`);
  console.log(`Favori    : ${tally.favori}/${tally.n}`);
  console.log(`Consensus : ${tally.consensus}/${tally.n}`);
  console.log(`Picks SÛRS (>=60%) : ${tally.sureOk}/${tally.sureN}`);
  console.log(`Total de buts exact : ${tally.total}/${tally.n} | score exact : ${tally.score}/${tally.n}`);
  return tally;
}

async function main() {
  const [mode, file] = process.argv.slice(2);
  if (!file) throw new Error("usage: forward-test.ts predict|compare <fichier.json>");
  if (mode === "predict") await predict(file);
  else if (mode === "auto") {
    // auto <dossier> <nb de rounds> : predit chaque nouveau round avant son depart,
    // compare quand il est joue, puis affiche le bilan cumule.
    // 2e argument : un nombre de rounds, ou "season" = jusqu'a la fin de la saison en cours.
    const arg = process.argv[4] ?? "6";
    const untilSeasonEnd = arg === "season";
    const target = untilSeasonEnd ? Number.POSITIVE_INFINITY : Number(arg);
    let season0: string | undefined;
    let seasonOver = false;
    fs.mkdirSync(file, { recursive: true });
    const sum: Tally = { predire: 0, ml: 0, mlN: 0, favori: 0, consensus: 0, sureN: 0, sureOk: 0, total: 0, score: 0, n: 0 };
    const pending: string[] = [];
    const seen = new Set<number>();
    const delays: number[] = [];
    let done = 0;
    while (done < target && !(seasonOver && pending.length === 0)) {
      if (seen.size < target && !seasonOver) {
        const tmp = `${file}/tmp.json`;
        try {
          await predict(tmp);
          const s: Saved = JSON.parse(fs.readFileSync(tmp, "utf8"));
          season0 ??= s.seasonId;
          if (untilSeasonEnd && s.seasonId !== season0) {
            seasonOver = true; // une nouvelle saison a commence : on arrete de predire
          } else if (!seen.has(s.round)) {
            seen.add(s.round);
            delays.push((new Date(s.savedAt).getTime() - new Date(s.scheduledAt).getTime()) / 1000);
            fs.copyFileSync(tmp, `${file}/round-${s.round}.json`);
            pending.push(`${file}/round-${s.round}.json`);
          }
        } catch (e) {
          console.log("predict erreur:", e instanceof Error ? e.message : e);
        }
      }
      for (const p of [...pending]) {
        // Le dernier round (38) d'une saison n'est jamais publie par l'API des resultats :
        // des que la saison suivante demarre, les scores de l'ancienne disparaissent.
        if (seasonOver && /round-38\.json$/.test(p)) {
          pending.splice(pending.indexOf(p), 1);
          console.log("Round 38 : scores jamais publies par l'API (fin de saison), non comparable.");
          continue;
        }
        const t = await compare(p);
        if (!t) continue;
        pending.splice(pending.indexOf(p), 1);
        done++;
        for (const k of Object.keys(sum) as (keyof Tally)[]) sum[k] += t[k];
      }
      if (done < target) await new Promise((r) => setTimeout(r, 25_000));
    }
    const f = (a: number, b: number) => `${a}/${b} (${b ? Math.round((100 * a) / b) : 0}%)`;
    console.log("=========== BILAN CUMULE ===========");
    console.log(`Rounds testes : ${done} (${sum.n} matchs) | prediction faite ${Math.min(...delays).toFixed(0)}s a ${Math.max(...delays).toFixed(0)}s apres l'heure de depart annoncee`);
    console.log(`Predire   : ${f(sum.predire, sum.n)}`);
    console.log(`PrediML   : ${f(sum.ml, sum.mlN)}`);
    console.log(`Favori    : ${f(sum.favori, sum.n)}`);
    console.log(`Consensus : ${f(sum.consensus, sum.n)}`);
    console.log(`Picks SURS (>=60%) : ${f(sum.sureOk, sum.sureN)}`);
    console.log(`Total de buts exact : ${f(sum.total, sum.n)} | score exact : ${f(sum.score, sum.n)}`);
  } else if (mode === "compare") {
    const done = await compare(file);
    if (!done) {
      console.log("Round pas encore terminé dans l'API des résultats.");
      process.exit(2);
    }
  }
}
main().then(
  () => process.exit(0),
  (e) => {
    console.error(e);
    process.exit(1);
  },
);
