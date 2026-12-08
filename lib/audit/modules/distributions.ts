// Module C : audit des distributions (buts, scores, 1X2, ecarts), comparaison entre saisons, journees et periodes.
import { mkTest, type Ctx, type ModuleOut, type Row } from "../context";
import { chi2Homogeneity, entropy, jsDivergence, mean, shuffle, sum } from "../stats";
import type { AuditTest, ChartSeries } from "../types";

const cap = (x: number, m: number) => Math.min(x, m);
type Dim = { id: string; label: string; cats: number; f: (r: Row) => number };
const DIMS: Dim[] = [
  { id: "buts-dom", label: "buts à domicile (0 à 6)", cats: 7, f: (r) => cap(r.hg, 6) },
  { id: "buts-ext", label: "buts à l'extérieur (0 à 6)", cats: 7, f: (r) => cap(r.ag, 6) },
  { id: "total", label: "total de buts (0 à 6 et plus)", cats: 7, f: (r) => cap(r.tot, 6) },
  { id: "ecart", label: "écart de buts (−4 à +4)", cats: 9, f: (r) => cap(Math.max(r.hg - r.ag, -4), 4) + 4 },
  { id: "1x2", label: "résultat 1X2", cats: 3, f: (r) => (r.hg > r.ag ? 0 : r.hg === r.ag ? 1 : 2) },
];
const hist = (rows: Row[], d: Dim) => { const h = new Array<number>(d.cats).fill(0); for (const r of rows) h[d.f(r)]++; return h; };

export function runDistributions(ctx: Ctx): ModuleOut {
  const tests: AuditTest[] = [];
  const charts: ChartSeries[] = [];
  const rows = ctx.rows;
  if (rows.length < 400) return { tests, charts };

  // saisons suffisamment fournies (comparaison entre saisons)
  const bySeason = new Map<string, Row[]>();
  for (const r of rows) { const a = bySeason.get(r.s) ?? []; a.push(r); bySeason.set(r.s, a); }
  const seasons = [...bySeason.entries()].filter(([, v]) => v.length >= 300);
  const quarters = [0, 1, 2, 3].map((q) => rows.slice(Math.floor((rows.length * q) / 4), Math.floor((rows.length * (q + 1)) / 4)));
  const byRound = new Map<number, Row[]>();
  for (const r of rows) { const a = byRound.get(r.r) ?? []; a.push(r); byRound.set(r.r, a); }
  const roundGroups = [...byRound.entries()].sort((a, b) => a[0] - b[0]).map(([, v]) => v);

  const groupings: { id: string; label: string; groups: Row[][]; nG: number; lim: string }[] = [
    { id: "saisons", label: "entre saisons", groups: seasons.map(([, v]) => v), nG: seasons.length,
      lim: "Saisons de 300 matchs ou plus seulement (les saisons tronquées de l'historique sont exclues)." },
    { id: "journees", label: "entre numéros de journée (1 à 38)", groups: roundGroups, nG: roundGroups.length,
      lim: "Toutes saisons confondues ; les classes rares sont regroupées pour garder au moins 5 cas attendus par case." },
    { id: "periodes", label: "entre 4 quarts chronologiques", groups: quarters, nG: 4,
      lim: "Quatre tranches de même taille dans l'ordre du temps." },
  ];
  for (const g of groupings) {
    if (g.groups.length < 2) continue;
    for (const d of DIMS) {
      const c = chi2Homogeneity(g.groups.map((x) => hist(x, d)));
      if (!c) continue;
      tests.push(mkTest({ id: `dist:${g.id}:${d.id}`, module: "distributions", family: `dist-${g.id}`, ctx, n: sum(g.groups.map((x) => x.length)),
        title: `${d.label} · ${g.label}`, hypothesis: `La distribution de ${d.label} est la même ${g.label}.`,
        statLabel: `chi² (${c.df} ddl)`, statistic: c.stat, p: c.p, params: `${g.groups.length} groupes · ${c.cols} classes après regroupement des cases rares`, limits: g.lim }));
    }
  }

  // indépendance buts domicile / buts extérieur
  {
    const t = Array.from({ length: 7 }, () => new Array<number>(7).fill(0));
    for (const r of rows) t[cap(r.hg, 6)][cap(r.ag, 6)]++;
    const c = chi2Homogeneity(t);
    if (c) tests.push(mkTest({ id: "dist:independance-buts", module: "distributions", family: "dist-structure", ctx, n: rows.length,
      title: "Buts à domicile et buts à l'extérieur : indépendants ?", hypothesis: "Le nombre de buts de l'équipe à domicile est indépendant de celui de l'équipe à l'extérieur.",
      statLabel: `chi² (${c.df} ddl)`, statistic: c.stat, p: c.p, params: "tableau 7 × 7 (cases rares regroupées)",
      limits: "Une dépendance est normale ici : la force des équipes et le plafond de 6 buts relient mécaniquement les deux scores.",
      structural: "la force des équipes et le plafond de 6 buts au total relient mécaniquement les buts des deux équipes. À lire comme une description du jeu, pas comme un défaut." }));
  }

  // divergence de Jensen-Shannon des saisons au profil moyen (la permutation des étiquettes de saison calibre le biais des petits effectifs)
  if (seasons.length >= 5) {
    const cell = (r: Row) => cap(r.hg, 6) * 7 + cap(r.ag, 6);
    const flat = seasons.flatMap(([, v]) => v);
    const sizes = seasons.map(([, v]) => v.length);
    const stat = (cells: number[]) => {
      const pooled = new Array<number>(49).fill(0);
      for (const c of cells) pooled[c]++;
      let off = 0, js = 0;
      for (const n of sizes) { const h = new Array<number>(49).fill(0); for (let i = off; i < off + n; i++) h[cells[i]]++; js += jsDivergence(h, pooled); off += n; }
      return js / sizes.length;
    };
    const cells = flat.map(cell);
    const obs = stat(cells);
    const work = [...cells];
    const nulls: number[] = [];
    for (let b = 0; b < ctx.perms; b++) { shuffle(work, ctx.rng); nulls.push(stat(work)); }
    tests.push(mkTest({ id: "dist:js-saisons", module: "distributions", family: "dist-structure", ctx, n: flat.length,
      title: "Divergence des saisons au profil moyen des scores", hypothesis: "Les scores exacts de chaque saison ressemblent au profil moyen autant qu'un tirage au hasard parmi tous les matchs.",
      statLabel: "JS moyenne (bits)", statistic: obs, p: (1 + nulls.filter((x) => x >= obs).length) / (nulls.length + 1),
      params: `${seasons.length} saisons · 49 scores possibles · JS moyenne attendue sous permutation ${mean(nulls).toFixed(4)}`, permutationBased: true,
      limits: "Les matchs sont permutés entre saisons (les tailles de saison sont conservées) : le test suppose des matchs interchangeables, ce que les cotes différentes de chaque match contredisent légèrement." }));
    charts.push({
      id: "dist-entropie", module: "distributions", title: "Entropie des scores par saison (bits)", kind: "bar", xLabel: "saison", yLabel: "entropie", keys: ["entropie"],
      data: seasons.map(([id, v], i) => { const h = new Array<number>(49).fill(0); for (const r of v) h[cell(r)]++; return { saison: `S${i + 1}`, entropie: Number(entropy(h).toFixed(3)), id }; }),
      note: "Entropie maximale théorique avec ces scores : 5,6 bits ; la valeur réelle dépend de la force des scores fréquents.",
    });
  }

  // graphiques
  const dh = hist(rows, DIMS[0]), da = hist(rows, DIMS[1]), dt = hist(rows, DIMS[2]);
  charts.push({
    id: "dist-buts", module: "distributions", title: "Distribution des buts (part des matchs, %)", kind: "bar", xLabel: "buts", yLabel: "% des matchs", keys: ["domicile", "extérieur", "total"],
    data: Array.from({ length: 7 }, (_, k) => ({ buts: k === 6 ? "6+" : String(k), domicile: Number(((100 * dh[k]) / rows.length).toFixed(2)), extérieur: Number(((100 * da[k]) / rows.length).toFixed(2)), total: Number(((100 * dt[k]) / rows.length).toFixed(2)) })),
    note: "Le total est plafonné à 6 : la dernière barre regroupe les totaux de 6 et plus.",
  });
  charts.push({
    id: "dist-1x2-saisons", module: "distributions", title: "Résultats 1X2 par saison (%)", kind: "line", xLabel: "saison (ordre du temps)", yLabel: "%", keys: ["domicile", "nul", "extérieur"],
    data: seasons.map(([, v], i) => { const h = hist(v, DIMS[4]); const t = v.length; return { saison: `S${i + 1}`, domicile: Number(((100 * h[0]) / t).toFixed(1)), nul: Number(((100 * h[1]) / t).toFixed(1)), extérieur: Number(((100 * h[2]) / t).toFixed(1)) }; }),
  });
  return { tests, charts };
}
