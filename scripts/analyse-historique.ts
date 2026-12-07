// Analyse descriptive complete de l'historique (repartition, equipes, confrontations, stabilite).
// Requetes agregees dans Neon (petits resultats) -> docs/ANALYSE-HISTORIQUE.md + docs/analyse/*.csv
//   npx tsx --env-file=.env.local scripts/analyse-historique.ts
import fs from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);
const pc = (x: number, d = 1) => (x * 100).toFixed(d) + " %";
const f2 = (x: number, d = 2) => Number(x).toFixed(d);
const md = (head: string[], rows: (string | number)[][]) => [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.join(" | ")} |`)].join("\n");
const out: string[] = []; const P = (s = "") => out.push(s);
const erf = (x: number) => { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); };
const corr = (X: number[], Y: number[]) => { const n = X.length, mx = X.reduce((a, b) => a + b, 0) / n, my = Y.reduce((a, b) => a + b, 0) / n; let a = 0, b = 0, c = 0; for (let i = 0; i < n; i++) { a += (X[i] - mx) * (Y[i] - my); b += (X[i] - mx) ** 2; c += (Y[i] - my) ** 2; } return a / Math.sqrt(b * c); };

async function main() {
  const dir = path.join("docs", "analyse"); fs.mkdirSync(dir, { recursive: true });
  const G: any = (await sql`SELECT count(*)::int n, min(round_starts_at) d0, max(round_starts_at) d1,
    count(DISTINCT season_id)::int seasons,
    sum((home_goals>away_goals)::int)::int hw, sum((home_goals=away_goals)::int)::int dr, sum((home_goals<away_goals)::int)::int aw,
    avg(home_goals)::float hgm, avg(away_goals)::float agm, avg(home_goals+away_goals)::float tm, stddev(home_goals+away_goals)::float ts,
    sum(((home_goals+away_goals)%2=0)::int)::int even, sum((home_goals%2=0)::int)::int heven, sum((away_goals%2=0)::int)::int aeven,
    percentile_cont(0.5) WITHIN GROUP (ORDER BY home_goals+away_goals)::float med,
    to_timestamp(percentile_cont(0.5) WITHIN GROUP (ORDER BY extract(epoch from round_starts_at)))::text tmed
    FROM vfl_matches WHERE home_goals IS NOT NULL AND away_goals IS NOT NULL`)[0];
  const n = G.n; const tmed = G.tmed as string;
  const tot: any[] = await sql`SELECT (home_goals+away_goals) k, count(*)::int c FROM vfl_matches WHERE home_goals IS NOT NULL GROUP BY 1 ORDER BY 1`;
  const diff: any[] = await sql`SELECT (home_goals-away_goals) k, count(*)::int c FROM vfl_matches WHERE home_goals IS NOT NULL GROUP BY 1 ORDER BY 1`;
  const scores: any[] = await sql`SELECT home_goals hg, away_goals ag, count(*)::int c FROM vfl_matches WHERE home_goals IS NOT NULL GROUP BY 1,2 ORDER BY 3 DESC`;
  const gh: any[] = await sql`SELECT home_goals k, count(*)::int c FROM vfl_matches WHERE home_goals IS NOT NULL GROUP BY 1 ORDER BY 1`;
  const ga: any[] = await sql`SELECT away_goals k, count(*)::int c FROM vfl_matches WHERE home_goals IS NOT NULL GROUP BY 1 ORDER BY 1`;

  P("# Analyse approfondie de l'historique"); P();
  P(`Source : archive Neon, **${n.toLocaleString("fr-FR")} matchs joues**, ${G.seasons} saisons, du ${new Date(G.d0).toISOString().slice(0, 16).replace("T", " ")} au ${new Date(G.d1).toISOString().slice(0, 16).replace("T", " ")} (UTC). Genere par \`scripts/analyse-historique.ts\`.`); P();
  P("## A. Repartition des resultats"); P();
  P(md(["Indicateur", "Valeur"], [
    ["Victoires a domicile", `${G.hw} (${pc(G.hw / n)})`], ["Matchs nuls", `${G.dr} (${pc(G.dr / n)})`], ["Victoires a l'exterieur", `${G.aw} (${pc(G.aw / n)})`],
    ["Buts par match (moyenne)", `${f2(G.tm, 3)} (domicile ${f2(G.hgm, 3)} / exterieur ${f2(G.agm, 3)})`], ["Mediane des buts", f2(G.med, 1)], ["Ecart-type des buts", f2(G.ts, 3)],
    ["Total de buts pair / impair", `${pc(G.even / n)} / ${pc(1 - G.even / n)}`], ["Buts domicile pairs", pc(G.heven / n)], ["Buts exterieur pairs", pc(G.aeven / n)],
  ])); P();
  P("**Total de buts par match**"); P();
  const cum = (() => { let s = 0; return tot.map((r) => (s += r.c) / n); })();
  P(md(["Buts", "Matchs", "Frequence", "Cumul"], tot.map((r, i) => [r.k, r.c, pc(r.c / n), pc(cum[i])]))); P();
  P("Aucun match ne depasse 6 buts : le jeu tronque le total a 6."); P();
  P("**Buts de chaque equipe (une equipe seule)**"); P();
  const ks = [...new Set([...gh.map((r) => r.k), ...ga.map((r) => r.k)])].sort((a: number, b: number) => a - b);
  P(md(["Buts", "Domicile", "Exterieur"], ks.map((k) => [k, pc((gh.find((r) => r.k === k)?.c ?? 0) / n), pc((ga.find((r) => r.k === k)?.c ?? 0) / n)]))); P();
  P("**Ecart de buts (domicile - exterieur)**"); P();
  const pos = (lo: number, hi: number) => diff.filter((r) => r.k >= lo && r.k <= hi).reduce((s, r) => s + r.c, 0);
  const neg = (lo: number, hi: number) => diff.filter((r) => -r.k >= lo && -r.k <= hi).reduce((s, r) => s + r.c, 0);
  P(md(["Resultat", "Matchs", "Frequence"], [
    ["Victoire domicile par 1 but", pos(1, 1), pc(pos(1, 1) / n)], ["Victoire domicile par 2 buts", pos(2, 2), pc(pos(2, 2) / n)], ["Victoire domicile par 3 buts ou plus", pos(3, 9), pc(pos(3, 9) / n)],
    ["Nul", pos(0, 0), pc(pos(0, 0) / n)],
    ["Victoire exterieur par 1 but", neg(1, 1), pc(neg(1, 1) / n)], ["Victoire exterieur par 2 buts", neg(2, 2), pc(neg(2, 2) / n)], ["Victoire exterieur par 3 buts ou plus", neg(3, 9), pc(neg(3, 9) / n)],
  ])); P();
  P("**Repartition des scores exacts**"); P();
  P(md(["Score", "Matchs", "Frequence"], scores.map((r) => [`${r.hg}-${r.ag}`, r.c, pc(r.c / n, 2)]))); P();

  // ---- B. equipes ----
  const T: any[] = await sql`WITH t AS (
      SELECT home_team team, 'D' v, home_goals gf, away_goals ga, (round_starts_at < ${tmed}::timestamptz) h1 FROM vfl_matches WHERE home_goals IS NOT NULL
      UNION ALL SELECT away_team, 'E', away_goals, home_goals, (round_starts_at < ${tmed}::timestamptz) FROM vfl_matches WHERE home_goals IS NOT NULL)
    SELECT team, v, count(*)::int n, sum((gf>ga)::int)::int w, sum((gf=ga)::int)::int d, sum((gf<ga)::int)::int l, sum(gf)::int gf, sum(ga)::int ga,
      stddev(gf-ga)::float sd_diff, stddev(gf+ga)::float sd_tot,
      sum(CASE WHEN h1 THEN (gf>ga)::int END)::int w1, sum(CASE WHEN h1 THEN 1 END)::int n1,
      sum(CASE WHEN NOT h1 THEN (gf>ga)::int END)::int w2, sum(CASE WHEN NOT h1 THEN 1 END)::int n2,
      sum(CASE WHEN h1 THEN gf END)::int gf1, sum(CASE WHEN NOT h1 THEN gf END)::int gf2
    FROM t GROUP BY 1,2`;
  const TS: any[] = await sql`WITH t AS (SELECT home_team team, home_goals gf, away_goals ga FROM vfl_matches WHERE home_goals IS NOT NULL
      UNION ALL SELECT away_team, away_goals, home_goals FROM vfl_matches WHERE home_goals IS NOT NULL)
    SELECT team, stddev(CASE WHEN gf>ga THEN 3 WHEN gf=ga THEN 1 ELSE 0 END)::float sd_pts, stddev(gf-ga)::float sd_diff, stddev(gf)::float sd_gf, stddev(ga)::float sd_ga FROM t GROUP BY 1`;
  const TSC: any[] = await sql`WITH t AS (SELECT home_team team, home_goals gf, away_goals ga FROM vfl_matches WHERE home_goals IS NOT NULL
      UNION ALL SELECT away_team, away_goals, home_goals FROM vfl_matches WHERE home_goals IS NOT NULL)
    SELECT team, gf, ga, count(*)::int c FROM t GROUP BY 1,2,3`;
  const teams = [...new Set(T.map((r) => r.team as string))].sort();
  const tt = teams.map((t) => {
    const d = T.find((r) => r.team === t && r.v === "D"), e = T.find((r) => r.team === t && r.v === "E"); const n0 = d.n + e.n; const w = d.w + e.w, dr = d.d + e.d, l = d.l + e.l; const gf = d.gf + e.gf, ga = d.ga + e.ga; const sdv = TS.find((r) => r.team === t);
    return { t, n: n0, w, d: dr, l, gf, ga, pts: (3 * w + dr) / n0, dD: d, dE: e, sdv, w1: (d.w1 + e.w1) / (d.n1 + e.n1), w2: (d.w2 + e.w2) / (d.n2 + e.n2) };
  }).sort((a, b) => b.pts - a.pts);
  P("## B. Analyse des equipes"); P();
  P("### Classement statistique (tous matchs, toutes saisons)"); P();
  P(md(["#", "Equipe", "Matchs", "V", "N", "D", "% V", "% N", "% D", "Pts/match", "Buts pour", "Buts contre", "Diff/match"],
    tt.map((x, i) => [i + 1, x.t, x.n, x.w, x.d, x.l, pc(x.w / x.n), pc(x.d / x.n), pc(x.l / x.n), f2(x.pts), f2(x.gf / x.n), f2(x.ga / x.n), f2((x.gf - x.ga) / x.n)]))); P();
  P("### Domicile et exterieur"); P();
  P(md(["Equipe", "% V dom", "% N dom", "% V ext", "% N ext", "Buts pour dom", "Buts contre dom", "Buts pour ext", "Buts contre ext", "Avantage dom (pts/match)"],
    tt.map((x) => [x.t, pc(x.dD.w / x.dD.n), pc(x.dD.d / x.dD.n), pc(x.dE.w / x.dE.n), pc(x.dE.d / x.dE.n), f2(x.dD.gf / x.dD.n), f2(x.dD.ga / x.dD.n), f2(x.dE.gf / x.dE.n), f2(x.dE.ga / x.dE.n),
      f2((3 * x.dD.w + x.dD.d) / x.dD.n - (3 * x.dE.w + x.dE.d) / x.dE.n)]))); P();
  P("### Regularite et variabilite (ecart-type : plus il est bas, plus l'equipe est reguliere)"); P();
  P(md(["Equipe", "Ecart-type points", "Ecart-type diff. buts", "Ecart-type buts marques", "Ecart-type buts encaisses"], tt.map((x) => [x.t, f2(x.sdv.sd_pts), f2(x.sdv.sd_diff), f2(x.sdv.sd_gf), f2(x.sdv.sd_ga)]))); P();
  P("### Distribution des scores par equipe (3 scores les plus frequents, de son point de vue : buts pour-buts contre)"); P();
  P(md(["Equipe", "Score 1", "Score 2", "Score 3", "0 but marque", "4+ buts marques"], tt.map((x) => {
    const rows = TSC.filter((r) => r.team === x.t).sort((a, b) => b.c - a.c); const top = rows.slice(0, 3).map((r) => `${r.gf}-${r.ga} (${pc(r.c / x.n)})`);
    const z = rows.filter((r) => r.gf === 0).reduce((s, r) => s + r.c, 0), h = rows.filter((r) => r.gf >= 4).reduce((s, r) => s + r.c, 0);
    return [x.t, top[0], top[1], top[2], pc(z / x.n), pc(h / x.n)];
  }))); P();
  // comparaison : chi2 d'heterogeneite des taux de victoire entre equipes + stabilite entre 2 moities
  const pbar = tt.reduce((s, x) => s + x.w, 0) / tt.reduce((s, x) => s + x.n, 0);
  const chi = tt.reduce((s, x) => s + (x.w - x.n * pbar) ** 2 / (x.n * pbar * (1 - pbar)), 0);
  const stab = corr(tt.map((x) => x.w1), tt.map((x) => x.w2));
  const stabG = corr(tt.map((x) => (x.dD.gf1 + x.dE.gf1) / (x.dD.n1 + x.dE.n1)), tt.map((x) => (x.dD.gf2 + x.dE.gf2) / (x.dD.n2 + x.dE.n2)));
  P("### Comparaison des equipes entre elles"); P();
  P(`- Heterogeneite des taux de victoire entre equipes : chi2 = ${f2(chi, 1)} pour ${tt.length - 1} degres de liberte (au hasard, on attendrait ~${tt.length - 1}) -> ${chi > 2 * (tt.length - 1) ? "**les equipes ont des forces tres differentes**" : "peu de differences"}.`);
  P(`- Ecart entre la meilleure et la moins bonne equipe : ${f2(tt[0].pts)} contre ${f2(tt[tt.length - 1].pts)} points par match.`);
  P(`- Stabilite : correlation des taux de victoire des equipes entre la 1re et la 2e moitie de l'historique = **${f2(stab, 3)}** ; des buts marques = **${f2(stabG, 3)}** (proche de 1 = la force des equipes ne change pas).`); P();

  // ---- C. confrontations ----
  const PR: any[] = await sql`SELECT home_team h, away_team a, count(*)::int n, sum((home_goals>away_goals)::int)::int hw, sum((home_goals=away_goals)::int)::int dr, sum((home_goals<away_goals)::int)::int aw,
      sum(home_goals)::int hg, sum(away_goals)::int ag,
      sum(CASE WHEN round_starts_at < ${tmed}::timestamptz THEN (home_goals>away_goals)::int END)::int hw1, sum(CASE WHEN round_starts_at < ${tmed}::timestamptz THEN 1 END)::int n1,
      sum(CASE WHEN round_starts_at >= ${tmed}::timestamptz THEN (home_goals>away_goals)::int END)::int hw2, sum(CASE WHEN round_starts_at >= ${tmed}::timestamptz THEN 1 END)::int n2,
      avg(CASE WHEN opening_odds_home IS NOT NULL THEN (1/opening_odds_home)/(1/opening_odds_home+1/opening_odds_draw+1/opening_odds_away) END)::float ep1,
      avg(CASE WHEN opening_odds_home IS NOT NULL THEN (1/opening_odds_away)/(1/opening_odds_home+1/opening_odds_draw+1/opening_odds_away) END)::float ep2
    FROM vfl_matches WHERE home_goals IS NOT NULL GROUP BY 1,2`;
  const PS: any[] = await sql`SELECT home_team h, away_team a, home_goals hg, away_goals ag, count(*)::int c FROM vfl_matches WHERE home_goals IS NOT NULL GROUP BY 1,2,3,4`;
  const hAll = G.hw / n, dAll = G.dr / n;
  P("## C. Analyse des confrontations"); P();
  P(`${PR.length} duels distincts (domicile -> exterieur), ${f2(n / PR.length, 1)} rencontres en moyenne chacun.`); P();
  // heterogeneite au-dela de la force des equipes : residu vs proba attendue des cotes
  let zs: number[] = []; for (const p of PR) if (p.ep1 && p.n >= 20) { const e = p.ep1; zs.push((p.hw - p.n * e) / Math.sqrt(p.n * e * (1 - e))); }
  const chiPair = zs.reduce((s, z) => s + z * z, 0);
  P(`- Les duels s'ecartent-ils de ce que predisent les cotes ? chi2 = ${f2(chiPair, 1)} pour ${zs.length} duels (attendu ~${zs.length}) -> ratio ${f2(chiPair / zs.length, 2)} (1 = rien de particulier au-dela de la force des equipes).`);
  const chiRaw = PR.reduce((s, p) => s + (p.hw - p.n * hAll) ** 2 / (p.n * hAll * (1 - hAll)), 0);
  P(`- Sans tenir compte de la force des equipes : ratio ${f2(chiRaw / PR.length, 2)} (les duels different surtout parce que les equipes n'ont pas la meme force).`);
  const stabP = corr(PR.filter((p) => p.n1 >= 8 && p.n2 >= 8).map((p) => p.hw1 / p.n1), PR.filter((p) => p.n1 >= 8 && p.n2 >= 8).map((p) => p.hw2 / p.n2));
  P(`- Stabilite d'un duel entre les deux moities de l'historique : correlation des taux de victoire domicile = **${f2(stabP, 3)}** (sur ${PR.filter((p) => p.n1 >= 8 && p.n2 >= 8).length} duels).`); P();
  // ordre domicile/exterieur : A recoit B vs B recoit A
  const key = (h: string, a: string) => `${h}>${a}`; const map = new Map(PR.map((p) => [key(p.h, p.a), p]));
  let ord = 0, ordN = 0; const ordRows: (string | number)[][] = [];
  for (const p of PR) { const q = map.get(key(p.a, p.h)); if (!q || p.h > p.a) continue; ord++; ordN += p.n + q.n;
    // equipe h : points moyens a domicile vs a l'exterieur dans ce duel
    const pH = (3 * p.hw + p.dr) / p.n, pA = (3 * q.aw + q.dr) / q.n; ordRows.push([`${p.h} / ${p.a}`, f2(pH), f2(pA), f2(pH - pA), p.n, q.n]); }
  const adv = ordRows.map((r) => Number(r[3])); const meanAdv = adv.reduce((a, b) => a + b, 0) / adv.length;
  P(`- **Ordre domicile/exterieur** : sur ${ord} paires d'equipes, l'equipe qui recoit prend en moyenne **${f2(meanAdv)} point de plus par match** que quand elle se deplace chez le meme adversaire (avantage du terrain). Paires ou l'ecart est le plus grand / le plus petit :`); P();
  ordRows.sort((a, b) => Number(b[3]) - Number(a[3]));
  P(md(["Paire (A / B)", "Pts/match A recoit B", "Pts/match A chez B", "Ecart", "Matchs A-B", "Matchs B-A"], [...ordRows.slice(0, 5), ...ordRows.slice(-5)])); P();
  // scores entre deux equipes : les plus frequents globalement par duel
  const pairTop = new Map<string, { s: string; c: number }>(); for (const s of PS) { const k = key(s.h, s.a); const cur = pairTop.get(k); if (!cur || s.c > cur.c) pairTop.set(k, { s: `${s.hg}-${s.ag}`, c: s.c }); }
  const resRows = PR.map((p) => ({ ...p, top: pairTop.get(key(p.h, p.a))! })).sort((a, b) => b.hw / b.n - a.hw / a.n);
  P("**Duels les plus et les moins favorables a l'equipe qui recoit (taux de victoire a domicile)**"); P();
  const fmtP = (p: any) => [`${p.h} - ${p.a}`, p.n, pc(p.hw / p.n), pc(p.dr / p.n), pc(p.aw / p.n), f2((p.hg + p.ag) / p.n), `${p.top.s} (${p.top.c}x)`];
  P(md(["Duel", "Matchs", "% V dom", "% N", "% V ext", "Buts/match", "Score le plus frequent"], [...resRows.slice(0, 8).map(fmtP), ...resRows.slice(-8).map(fmtP)])); P();
  P("Remarque : avec 30 a 60 rencontres par duel, les ecarts extremes sont en grande partie du hasard ; voir le test chi2 ci-dessus.");
  P();

  // ---- stabilite par periode ----
  const Q: any[] = await sql`SELECT q, count(*)::int n, sum((home_goals>away_goals)::int)::int hw, sum((home_goals=away_goals)::int)::int dr, sum((home_goals<away_goals)::int)::int aw,
      avg(home_goals+away_goals)::float tm, sum(((home_goals+away_goals)>2)::int)::int o25, sum(((home_goals+away_goals)>=5)::int)::int o4, min(round_starts_at)::text d0, max(round_starts_at)::text d1
    FROM (SELECT *, ntile(6) OVER (ORDER BY round_starts_at) q FROM vfl_matches WHERE home_goals IS NOT NULL) x GROUP BY q ORDER BY q`;
  P("## D. Stabilite dans le temps (l'historique decoupe en 6 periodes egales)"); P();
  P(md(["Periode", "Du", "Au", "Matchs", "% V dom", "% N", "% V ext", "Buts/match", "% +2,5 buts", "% 5 buts et +"], Q.map((r) => [r.q, r.d0.slice(0, 10), r.d1.slice(0, 10), r.n, pc(r.hw / r.n), pc(r.dr / r.n), pc(r.aw / r.n), f2(r.tm, 3), pc(r.o25 / r.n), pc(r.o4 / r.n)]))); P();
  const Hs = Q.map((r) => r.hw / r.n); const sdH = Math.sqrt(Hs.reduce((s, v) => s + (v - hAll) ** 2, 0) / Hs.length); const expSd = Math.sqrt((hAll * (1 - hAll)) / (n / 6));
  P(`Variation du taux de victoire a domicile entre periodes : ecart-type observe ${pc(sdH, 2)} contre ${pc(expSd, 2)} attendu par pur hasard -> ${sdH < 1.8 * expSd ? "**stable**" : "variable"}.`); P();
  P("## Ce qu'il faut retenir"); P();
  P(`- Le jeu est equilibre et stable : ${pc(G.hw / n)} / ${pc(G.dr / n)} / ${pc(G.aw / n)}, ${f2(G.tm, 2)} buts par match, jamais plus de 6.`);
  P(`- Les equipes ont de vraies differences de force, stables dans le temps (correlation ${f2(stab, 2)}), et un avantage du terrain d'environ ${f2(meanAdv)} point par match.`);
  P("- Ces differences sont deja integrees dans les cotes : les etudes de profit (voir `docs/AVANCEMENT.md`) montrent qu'aucune ne bat la marge du jeu.");
  fs.writeFileSync(path.join("docs", "ANALYSE-HISTORIQUE.md"), out.join("\n") + "\n");
  // CSV detailles
  fs.writeFileSync(path.join(dir, "equipes.csv"), ["equipe,matchs,v,n,d,pts_match,buts_pour,buts_contre,sd_points,sd_diff"].concat(tt.map((x) => [x.t, x.n, x.w, x.d, x.l, f2(x.pts, 3), f2(x.gf / x.n, 3), f2(x.ga / x.n, 3), f2(x.sdv.sd_pts, 3), f2(x.sdv.sd_diff, 3)].join(","))).join("\n"));
  fs.writeFileSync(path.join(dir, "confrontations.csv"), ["domicile,exterieur,matchs,v_dom,nuls,v_ext,buts_dom,buts_ext"].concat(PR.map((p) => [p.h, p.a, p.n, p.hw, p.dr, p.aw, p.hg, p.ag].join(","))).join("\n"));
  fs.writeFileSync(path.join(dir, "scores.csv"), ["score,matchs,frequence"].concat(scores.map((r) => `${r.hg}-${r.ag},${r.c},${(r.c / n).toFixed(5)}`)).join("\n"));
  console.log(`OK : docs/ANALYSE-HISTORIQUE.md (${out.length} lignes) + docs/analyse/*.csv`);
  process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });
