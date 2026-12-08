// Module E : dependances entre matchs d'une journee, entre journees, entre saisons, et effet des resultats precedents.
// L'ordre d'affichage des 10 matchs d'une journee n'est pas suppose etre un ordre de generation : aucun test ne l'utilise.
import { mkTest, type Ctx, type ModuleOut } from "../context";
import type { ScreenItem } from "../screen";
import { screenTests } from "../screenTests";
import { mean, pearson, shuffle, sum } from "../stats";
import type { AuditTest, ChartSeries } from "../types";

const twoSided = (obs: number, nulls: number[]) => {
  const up = (1 + nulls.filter((x) => x >= obs).length) / (nulls.length + 1);
  const lo = (1 + nulls.filter((x) => x <= obs).length) / (nulls.length + 1);
  return Math.min(1, 2 * Math.min(up, lo));
};

export function runDependencies(ctx: Ctx, screen: ScreenItem[]): ModuleOut {
  const tests: AuditTest[] = [];
  const charts: ChartSeries[] = [];
  const rows = ctx.rows.filter((r) => r.z);
  if (rows.length < 500) return { tests, charts };
  const xs: { id: string; label: string; f: (i: number) => number }[] = [
    { id: "dom", label: "victoire à domicile (écart aux cotes)", f: (i) => (rows[i].z as number[])[0] },
    { id: "nul", label: "nul (écart aux cotes)", f: (i) => (rows[i].z as number[])[1] },
    { id: "buts", label: "total de buts (centré-réduit)", f: (i) => (rows[i].tot - ctx.muTot) / ctx.sdTot },
  ];

  // groupes de matchs par journee, en positions dans `rows` (aucun ordre suppose a l'interieur d'une journee)
  const rd: { s: string; ids: number[] }[] = [];
  { const map = new Map<string, { s: string; ids: number[] }>(); rows.forEach((r, i) => { const k = r.s + "#" + r.r; let g = map.get(k); if (!g) { g = { s: r.s, ids: [] }; map.set(k, g); rd.push(g); } g.ids.push(i); }); }

  // ---------- 1. dependance entre matchs d'une meme journee : variance de la somme par journee, permutation a l'interieur de la saison
  {
    const nat = new Map<string, number[]>();
    const sizesBySeason = new Map<string, number[]>();
    for (const g of rd) { const a = nat.get(g.s) ?? []; a.push(...g.ids); nat.set(g.s, a); const z = sizesBySeason.get(g.s) ?? []; z.push(g.ids.length); sizesBySeason.set(g.s, z); }
    const stat = (perm: Map<string, number[]>, f: (i: number) => number) => {
      let s = 0, n = 0;
      for (const [sid, idx] of perm) {
        let off = 0;
        for (const size of sizesBySeason.get(sid) as number[]) { let t = 0; for (let k = 0; k < size; k++) t += f(idx[off + k]); s += (t * t) / size; n++; off += size; }
      }
      return s / n;
    };
    const obs = xs.map((x) => stat(nat, x.f));
    const nulls: number[][] = xs.map(() => []);
    const work = new Map([...nat].map(([k, v]) => [k, [...v]]));
    for (let b = 0; b < ctx.perms; b++) { for (const v of work.values()) shuffle(v, ctx.rng); xs.forEach((x, k) => nulls[k].push(stat(work, x.f))); }
    xs.forEach((x, k) => tests.push(mkTest({ id: `dep:intra-journee:${x.id}`, module: "dependencies", family: "dep-intra", ctx, n: rows.length,
      title: `Matchs d'une même journée · ${x.label}`, hypothesis: `Les 10 matchs d'une journée ne partagent aucun effet commun sur « ${x.label} » (la somme par journée a la variance attendue).`,
      statLabel: "moyenne de (somme)²/10", statistic: obs[k], p: twoSided(obs[k], nulls[k]),
      params: `valeur attendue sous indépendance ≈ ${mean(nulls[k]).toFixed(3)} · matchs permutés à l'intérieur de chaque saison`, permutationBased: true,
      limits: "Détecte un effet commun à toute la journée (ex. journée à beaucoup de buts). Ne suppose aucun ordre entre les 10 matchs ; ne peut pas dire dans quel ordre ils sont générés." })));
  }

  // ---------- 2. dependance entre journees successives (retards 1 et 2), permutation des journees dans la saison
  {
    const bySeason = new Map<string, number[][]>();
    for (const g of rd) { const a = bySeason.get(g.s) ?? []; a.push(g.ids); bySeason.set(g.s, a); }
    for (const x of xs) {
      const means = new Map<string, number[]>();
      for (const [s, list] of bySeason) means.set(s, list.map((ids) => mean(ids.map(x.f))));
      for (const lag of [1, 2]) {
        const stat = (m: Map<string, number[]>) => { let num = 0, den = 0; for (const a of m.values()) { const mu = mean(a); for (let i = 0; i < a.length; i++) { den += (a[i] - mu) ** 2; if (i >= lag) num += (a[i] - mu) * (a[i - lag] - mu); } } return num / den; };
        const obs = stat(means);
        const work = new Map([...means].map(([k, v]) => [k, [...v]]));
        const nulls: number[] = [];
        for (let b = 0; b < ctx.perms; b++) { for (const v of work.values()) shuffle(v, ctx.rng); nulls.push(stat(work)); }
        tests.push(mkTest({ id: `dep:inter-journees:${x.id}:${lag}`, module: "dependencies", family: "dep-inter", ctx, n: sum([...means.values()].map((a) => a.length)),
          title: `Journées successives (retard ${lag}) · ${x.label}`, hypothesis: `La moyenne de « ${x.label} » d'une journée ne dépend pas de celle ${lag === 1 ? "de la journée précédente" : "d'il y a 2 journées"}.`,
          statLabel: "autocorrélation groupée", statistic: obs, p: twoSided(obs, nulls), params: `journées permutées à l'intérieur de chaque saison · attendu ≈ ${mean(nulls).toFixed(3)}`, permutationBased: true,
          limits: "Teste la persistance d'un effet de journée ; la fin d'une saison et le début de la suivante ne sont pas reliés." }));
      }
    }
  }

  // ---------- 3. dépendance entre saisons : la force résiduelle d'une équipe persiste-t-elle d'une saison à la suivante ?
  {
    const seasonsList = ctx.seasons.filter((s) => s.played >= 300).map((s) => s.id);
    const tsPts = new Map<string, Map<string, number[]>>(); // saison -> équipe -> écarts
    const tsTot = new Map<string, Map<string, number[]>>();
    const tsT5 = new Map<string, Map<string, number[]>>();
    const r4 = ctx.rows.filter((r) => r.o4 && r.o4 > 1);
    const c5 = r4.length ? r4.reduce((a, r) => a + (r.tot >= 5 ? 1 : 0), 0) / r4.reduce((a, r) => a + 1 / (r.o4 as number), 0) : 0;
    for (const r of rows) {
      if (!r.p) continue;
      const p = r.p;
      for (const side of [0, 1] as const) {
        const team = side === 0 ? r.h : r.a;
        const win = side === 0 ? r.hg > r.ag : r.ag > r.hg;
        const e = (side === 0 ? p[0] : p[2]) + 0.5 * p[1];
        const list: (readonly [Map<string, Map<string, number[]>>, number])[] = [[tsPts, (win ? 1 : r.hg === r.ag ? 0.5 : 0) - e], [tsTot, r.tot - ctx.muTot]];
        if (r.o4 && r.o4 > 1) list.push([tsT5, (r.tot >= 5 ? 1 : 0) - c5 / r.o4]);
        for (const [m, v] of list) {
          const s = m.get(r.s) ?? new Map<string, number[]>(); const a = s.get(team) ?? []; a.push(v); s.set(team, a); m.set(r.s, s);
        }
      }
    }
    for (const [id, m, label, structural] of [["points", tsPts, "points gagnés − attendus", undefined], ["buts", tsTot, "total de buts moyen (brut)", "une équipe garde d'une saison à l'autre sa force offensive et défensive, donc son niveau de buts. La question utile est de savoir si les cotes le prennent déjà en compte (test suivant)."], ["t5", tsT5, "total ≥ 5 buts moins la probabilité de la cote Multi-Buts", undefined]] as const) {
      const pairs: [number, number][][] = [];
      for (let i = 1; i < seasonsList.length; i++) {
        const a = m.get(seasonsList[i - 1]), b = m.get(seasonsList[i]);
        if (!a || !b) continue;
        const list: [number, number][] = [];
        for (const [team, va] of a) { const vb = b.get(team); if (vb && va.length >= 20 && vb.length >= 20) list.push([mean(va), mean(vb)]); }
        if (list.length >= 10) pairs.push(list);
      }
      if (!pairs.length) continue;
      const stat = (ps: [number, number][][]) => pearson(ps.flatMap((l) => l.map((x) => x[0])), ps.flatMap((l) => l.map((x) => x[1])));
      const obs = stat(pairs);
      const nulls: number[] = [];
      for (let b = 0; b < ctx.perms; b++) {
        const sh = pairs.map((l) => { const second = shuffle(l.map((x) => x[1]), ctx.rng); return l.map((x, i) => [x[0], second[i]] as [number, number]); });
        nulls.push(stat(sh));
      }
      tests.push(mkTest({ id: `dep:inter-saisons:${id}`, module: "dependencies", family: "dep-saisons", ctx, n: sum(pairs.map((l) => l.length)),
        title: `Entre saisons · ${label} par équipe`, hypothesis: `Une équipe qui dépasse ses cotes (${label}) une saison ne tend pas à le refaire la saison suivante.`,
        statLabel: "corrélation de Pearson", statistic: obs, p: twoSided(obs, nulls), params: `${pairs.length} paires de saisons consécutives · équipes permutées à l'intérieur de chaque saison`, permutationBased: true,
        limits: "Suppose que les équipes gardent leur nom d'une saison à l'autre ; la force réelle d'une équipe est inconnue (les cotes la contiennent peut-être déjà).", structural }));
    }
  }

  // ---------- 4. effet du résultat précédent et du total précédent (criblage en 3 étapes chronologiques)
  tests.push(...screenTests(screen, "dependencies", ctx, ["prev", "prevtot"]));
  return { tests, charts };
}
