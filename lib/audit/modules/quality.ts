// Module A : qualite des donnees (controles deterministes, pas de test d'hypothese).
import type { Ctx } from "../context";
import { mean } from "../stats";
import type { Check } from "../types";

export interface QualityOut { checks: Check[]; missingMatches: number; duplicates: number; rounds: number; problems: number }

export function runQuality(ctx: Ctx): QualityOut {
  const raw = ctx.raw;
  const checks: Check[] = [];
  const push = (id: string, label: string, value: string, expected: string, status: Check["status"], detail: string) =>
    checks.push({ id, label, value, expected, status, detail });

  // --- saisons
  const bySeason = new Map<string, typeof raw>();
  for (const m of raw) { const a = bySeason.get(m.s) ?? []; a.push(m); bySeason.set(m.s, a); }
  const st = (s: string) => ctx.seasons.find((x) => x.id === s)?.status ?? "inconnu";
  const nonActive = [...bySeason.keys()].filter((s) => st(s) !== "active");
  const complete = nonActive.filter((s) => (bySeason.get(s) as typeof raw).length === 380 && new Set((bySeason.get(s) as typeof raw).map((m) => m.r)).size === 38);
  const truncated = nonActive.filter((s) => !complete.includes(s));
  push("seasons", "Saisons présentes", `${bySeason.size}`, "—", "info",
    `${complete.length} complètes (38 journées, 380 matchs), ${truncated.length} incomplètes, ${bySeason.size - nonActive.length} en cours.`);
  push("seasons-complete", "Saisons complètes (38 journées × 10 matchs)", `${complete.length} sur ${nonActive.length}`, "toutes", truncated.length ? "warn" : "ok",
    truncated.length ? `Saisons tronquées (début de l'historique récupéré à la collecte) : ${truncated.map((s) => `${s} (${new Set((bySeason.get(s) as typeof raw).map((m) => m.r)).size} journées)`).join(", ")}. Elles sont analysées mais exclues des comparaisons entre saisons.` : "Aucune saison tronquée.");

  // --- journées
  const byRound = new Map<string, typeof raw>();
  for (const m of raw) { const k = m.s + "#" + m.r; const a = byRound.get(k) ?? []; a.push(m); byRound.set(k, a); }
  const badRounds = [...byRound.entries()].filter(([, v]) => v.length !== 10);
  push("round-size", "Matchs par journée", badRounds.length ? `${badRounds.length} journées ≠ 10` : "10 partout", "10", badRounds.length ? "error" : "ok",
    badRounds.length ? badRounds.slice(0, 5).map(([k, v]) => `${k} : ${v.length}`).join(", ") : `${byRound.size} journées vérifiées.`);

  // --- équipe jouant deux fois dans la même journée
  let twice = 0;
  for (const v of byRound.values()) { const seen = new Set<string>(); for (const m of v) { if (seen.has(m.h) || seen.has(m.a) || m.h === m.a) twice++; seen.add(m.h); seen.add(m.a); } }
  push("team-once", "Chaque équipe joue une fois par journée", twice ? `${twice} anomalies` : "oui", "oui", twice ? "error" : "ok", "Détecte une équipe présente deux fois dans une même journée.");

  // --- doublons
  const keySeen = new Set<string>(); let dupKeys = 0;
  for (const m of raw) { const k = `${m.s}|${m.r}|${m.h}|${m.a}`; if (keySeen.has(k)) dupKeys++; keySeen.add(k); }
  const pairSeen = new Map<string, number>(); let dupPairs = 0;
  for (const m of raw) { const k = `${m.s}|${m.h}|${m.a}`; const c = (pairSeen.get(k) ?? 0) + 1; pairSeen.set(k, c); if (c === 2) dupPairs++; }
  const duplicates = dupKeys + dupPairs;
  push("dups", "Doublons de matchs", duplicates ? `${duplicates}` : "0", "0", duplicates ? "error" : "ok",
    `${dupKeys} clé (saison, journée, équipes) répétée, ${dupPairs} même rencontre (domicile, extérieur) jouée plusieurs fois dans une saison.`);

  // --- matchs manquants
  const expectedPerSeason = 380;
  let missing = 0;
  for (const s of nonActive) missing += Math.max(0, expectedPerSeason - (bySeason.get(s) as typeof raw).length);
  let gapRounds = 0;
  for (const [s, v] of bySeason) { const rs = [...new Set(v.map((m) => m.r))].sort((a, b) => a - b); for (let i = 1; i < rs.length; i++) gapRounds += rs[i] - rs[i - 1] - 1; void s; }
  push("missing", "Matchs manquants (saisons non en cours, 380 attendus)", `${missing}`, "0", missing ? "warn" : "ok",
    `Presque tout vient des saisons tronquées. Trous à l'intérieur d'une saison (journées absentes entre la première et la dernière) : ${gapRounds}.`);
  const teamsOff = [...bySeason.entries()].filter(([, v]) => new Set(v.flatMap((m) => [m.h, m.a])).size !== 20).length;
  push("teams", "20 équipes par saison", teamsOff ? `${teamsOff} saisons ≠ 20` : "oui", "20", teamsOff ? "warn" : "ok", "Nombre d'équipes distinctes par saison.");

  // --- chronologie
  let nonMono = 0; const gaps: number[] = [];
  for (const v of bySeason.values()) {
    const rt = new Map<number, number>();
    for (const m of v) rt.set(m.r, m.t);
    const rs = [...rt.keys()].sort((a, b) => a - b);
    for (let i = 1; i < rs.length; i++) { const d = (rt.get(rs[i]) as number) - (rt.get(rs[i - 1]) as number); if (d <= 0) nonMono++; else if (rs[i] - rs[i - 1] === 1) gaps.push(d); }
  }
  const sortedGaps = [...gaps].sort((a, b) => a - b); const med = sortedGaps[Math.floor(sortedGaps.length / 2)] || 1;
  const irregular = gaps.filter((g) => g > 3 * med).length;
  push("chrono", "Chronologie des journées", nonMono ? `${nonMono} inversions` : "croissante", "croissante", nonMono ? "error" : "ok", `Dans chaque saison, l'heure de la journée doit augmenter avec son numéro.`);
  push("round-interval", "Intervalle entre journées", `médiane ${(med / 60000).toFixed(1)} min, ${irregular} écarts > 3× la médiane`, "régulier", irregular > gaps.length * 0.02 ? "warn" : "ok",
    "Écart entre deux journées consécutives : des trous indiquent des interruptions de la collecte ou du jeu.");

  // --- scores
  const played = raw.filter((m) => m.hg !== null && m.ag !== null);
  const neg = played.filter((m) => (m.hg as number) < 0 || (m.ag as number) < 0 || !Number.isInteger(m.hg as number) || !Number.isInteger(m.ag as number)).length;
  const over6 = played.filter((m) => (m.hg as number) + (m.ag as number) > 6).length;
  const max6 = played.filter((m) => (m.hg as number) + (m.ag as number) === 6).length;
  push("scores", "Scores valides (entiers ≥ 0)", neg ? `${neg} invalides` : "tous valides", "tous", neg ? "error" : "ok", `${played.length} matchs joués.`);
  push("cap6", "Plafond de 6 buts au total", over6 ? `${over6} matchs au-dessus de 6` : "jamais dépassé", "≤ 6", over6 ? "warn" : "ok",
    `${max6} matchs à exactement 6 buts : le plafond limite la queue de distribution (les tests regroupent « 6 et plus »).`);
  const unplayedOld = raw.filter((m) => m.hg === null && m.t < Date.now() - 3 * 3600_000).length;
  push("unplayed", "Matchs passés sans résultat", `${unplayedOld}`, "0", unplayedOld > 20 ? "warn" : "ok", `${raw.length - played.length} matchs sans résultat au total (à venir ou résultat non capté).`);

  // --- cotes
  const withOdds = played.filter((m) => m.o);
  const badOdds = withOdds.filter((m) => (m.o as number[]).some((x) => !(x > 1))).length;
  const margins = withOdds.filter((m) => (m.o as number[]).every((x) => x > 1)).map((m) => (m.o as number[]).reduce((s, x) => s + 1 / x, 0) - 1);
  const badMargin = margins.filter((x) => x < 0 || x > 0.25).length;
  push("odds-missing", "Matchs joués sans cotes", `${played.length - withOdds.length}`, "0", played.length - withOdds.length > played.length * 0.1 ? "warn" : "info",
    `${withOdds.length} matchs joués avec cotes 1X2. Les matchs sans cotes sont exclus des tests qui en ont besoin.`);
  push("odds-valid", "Cotes valides (> 1) et marge plausible", badOdds + badMargin ? `${badOdds} cotes ≤ 1, ${badMargin} marges hors [0 %, 25 %]` : "oui", "oui", badOdds + badMargin ? "error" : "ok",
    `Marge moyenne ${(100 * mean(margins)).toFixed(2)} %.`);
  const same = withOdds.filter((m) => m.oLatest && m.oLatest.every((x, i) => x === (m.o as number[])[i])).length;
  push("odds-open-latest", "Cotes d'ouverture = dernières cotes", `${same} sur ${withOdds.length}`, "—", "info",
    "Si elles sont toujours identiques, la base ne contient aucune évolution des cotes : on ne peut pas savoir quand la cote a été relevée.");
  const stamped = withOdds.filter((m) => m.oddsAt !== null);
  const before = stamped.filter((m) => (m.oddsAt as number) <= m.t).length;
  push("odds-before", "Cotes relevées avant le coup d'envoi", stamped.length ? `${before} sur ${stamped.length} horodatées` : "aucune horodatée", "toutes", stamped.length && before === stamped.length ? "ok" : "warn",
    stamped.length < withOdds.length ? `${withOdds.length - stamped.length} matchs n'ont pas d'horodatage de cote : la disponibilité avant le match ne peut pas être prouvée pour eux.` : "L'horodatage est écrit à chaque enregistrement qui contient des cotes (y compris à la saisie du résultat) : il date la dernière écriture, pas la capture de la cote. Il ne prouve donc pas que la cote était disponible avant le match.");

  const problems = checks.filter((c) => c.status === "error" || c.status === "warn").length;
  return { checks, missingMatches: missing, duplicates, rounds: byRound.size, problems };
}
