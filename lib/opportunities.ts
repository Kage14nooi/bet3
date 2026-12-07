// Opportunites a gros gain : "pistes" reperees dans l'archive (voir docs/AVANCEMENT.md, etudes par equipe et study-longshot).
// ATTENTION : ce ne sont PAS des paris rentables prouves. Elles ont ete choisies parmi des centaines de combinaisons testees ;
// la plupart sont probablement du hasard. Une seule (London Reds gagne 4-0 a l'exterieur) resiste a la correction du nombre de tests,
// et son rendement n'est pas prouve. Le suivi sur de nouveaux matchs dira lesquelles tiennent.

export type OppLevel = "retenue" | "surveiller";

interface Piste {
  id: string;
  title: string;
  score: string; // domicile-exterieur
  level: OppLevel;
  n: number;
  hits: number;
  /** Nombre de fois attendu d'apres les cotes de l'archive (null si inconnu). */
  expected: number | null;
  roiPct: number;
  roiMargin: number; // marge d'erreur (+/- points, intervalle a 95 %)
  why: string;
  test: (m: OppInput) => boolean;
}

export interface OppInput {
  home: string;
  away: string;
  round: number;
  odds: { home: number | null; draw: number | null; away: number | null };
  bttsYes: number | null;
  bttsNo: number | null;
  scoreExact: Record<string, number>;
}

const PISTES: Piste[] = [
  { id: "lr-ext-0-4", title: "London Reds gagne 4-0 à l'extérieur", score: "0-4", level: "retenue", n: 815, hits: 49, expected: 35.2, roiPct: 12, roiMargin: 60,
    why: "Ce score sort 2 fois plus que pour les autres équipes, dans les 3 périodes de l'archive (15, 17 et 17 fois). Seule piste retenue après correction du nombre de tests, mais le gain n'est pas prouvé.",
    test: (m) => m.away === "London Reds" },
  { id: "mr-dom-3-1", title: "Manchester Red gagne 3-1 à domicile", score: "3-1", level: "surveiller", n: 815, hits: 77, expected: 60.2, roiPct: 32, roiMargin: 31,
    why: "Sort plus souvent que prévu (9,4 %), mais rendement choisi parmi 776 combinaisons : probablement du hasard.",
    test: (m) => m.home === "Manchester Red" },
  { id: "lb-dom-1-3", title: "London Blues perd 1-3 à domicile", score: "1-3", level: "surveiller", n: 823, hits: 32, expected: 23.1, roiPct: 29, roiMargin: 61,
    why: "Stable dans les 3 périodes mais la marge d'erreur est énorme (cote moyenne 46).",
    test: (m) => m.home === "London Blues" },
  { id: "lr-ext-1-3", title: "London Reds gagne 3-1 à l'extérieur", score: "1-3", level: "surveiller", n: 815, hits: 71, expected: 59.7, roiPct: 17, roiMargin: 28,
    why: "Positif dans les 3 périodes, mais à moins de 1,2 marge d'erreur de zéro.",
    test: (m) => m.away === "London Reds" },
  { id: "wo-dom-0-0", title: "Wolverhampton fait 0-0 à domicile", score: "0-0", level: "surveiller", n: 812, hits: 67, expected: 57.0, roiPct: 14, roiMargin: 29,
    why: "Positif dans les 3 périodes, mais à environ 1 marge d'erreur de zéro.",
    test: (m) => m.home === "Wolverhampton" },
  { id: "mkt-3-1", title: "Score 3-1 (extérieur ≥ 40 %, BTTS ≥ 55 %, round 30 ou plus)", score: "3-1", level: "surveiller", n: 462, hits: 30, expected: null, roiPct: 90, roiMargin: 70,
    why: "Gagnante dans les 3 périodes de l'archive, mais sélectionnée parmi près de 300 000 stratégies : le hasard en produit de pareilles.",
    test: (m) => {
      const { home, draw, away } = m.odds;
      if (!home || !draw || !away || !m.bttsYes || !m.bttsNo) return false;
      const q = [1 / home, 1 / draw, 1 / away]; const s = q[0] + q[1] + q[2]; const pAway = q[2] / s;
      const a = 1 / m.bttsYes, b = 1 / m.bttsNo; const btts = a / (a + b);
      return pAway >= 0.4 && btts >= 0.55 && m.round >= 30;
    } },
];

export interface Opportunity {
  id: string;
  title: string;
  score: string;
  level: OppLevel;
  odds: number;
  impliedPct: number;
  histRatePct: number;
  n: number;
  hits: number;
  /** Combien de fois plus souvent que la cote ne le suppose (observe / attendu), null si inconnu. */
  ratio: number | null;
  /** Cote tres haute (>= 50) : tranche qui a perdu 52 % en moyenne dans l'archive. */
  highOdds: boolean;
  roiPct: number;
  roiMargin: number;
  why: string;
}

/** Pistes qui s'appliquent a ce match (avec la cote reelle du score a jouer). */
export function computeOpportunities(m: OppInput): Opportunity[] {
  const out: Opportunity[] = [];
  for (const p of PISTES) {
    const odds = m.scoreExact[p.score];
    if (!odds || !p.test(m)) continue;
    out.push({ id: p.id, title: p.title, score: p.score, level: p.level, odds, impliedPct: Math.round((1000 / odds)) / 10, histRatePct: Math.round((1000 * p.hits) / p.n) / 10,
      n: p.n, hits: p.hits, ratio: p.expected ? Math.round((100 * p.hits) / p.expected) / 100 : null, highOdds: odds >= 50, roiPct: p.roiPct, roiMargin: p.roiMargin, why: p.why });
  }
  return out.sort((a, b) => (a.level === b.level ? 0 : a.level === "retenue" ? -1 : 1));
}
