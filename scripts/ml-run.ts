// Entrainement + evaluation, puis enregistrement dans Neon (table ml_runs).
// Lance par GitHub Actions (.github/workflows/train-ml.yml) ; manuellement :
//   npx tsx --env-file=.env.local scripts/ml-run.ts
import { runStudy } from "../lib/ml/core";
import { loadPlayedMatches, saveStudy } from "../lib/ml/store";

async function main() {
  const matches = await loadPlayedMatches();
  const result = runStudy(matches, process.env.MIN_TRAIN ? Number(process.env.MIN_TRAIN) : undefined);

  const pct = (v: number) => `${(100 * v).toFixed(1)}%`;
  console.log(`${result.matchesPlayed} matchs joues, ${result.matchesWithOdds} avec cotes, ${result.nTest} testes`);
  if (result.nTest) {
    console.log(`marche : ${pct(result.market.accuracy)}  log loss ${result.market.logLoss.toFixed(4)}`);
    console.log(`modele : ${pct(result.model.accuracy)}  log loss ${result.model.logLoss.toFixed(4)}`);
  }
  console.log(`valide : ${result.validated} | ${result.verdict}`);
  if (result.patterns) {
    const p = result.patterns;
    console.log(
      `schemas : ${p.tested} hypotheses, ${p.significantRaw} significatives (hasard attendu ~${p.expectedFalsePositives}), ${p.confirmedCount} confirmees`,
    );
  }

  await saveStudy(result);
  console.log("Resultat enregistre dans ml_runs.");
}

main().then(
  () => process.exit(0),
  (error) => {
    console.error(error);
    process.exit(1);
  },
);
