// "3 paris" : pour chaque match, trois paris a forte probabilite dont le taux de reussite historique a ete mesure
// sur ~16 000 matchs (voir docs/RAPPORT-SCIENTIFIQUE.md). Ces paris reussissent souvent mais perdent environ 5 % sur la
// duree (marge du bookmaker) : la page aide a voir, pas a promettre un gain.

export type Sel1x2 = "home" | "draw" | "away";
export type DcKey = "1X" | "X2" | "12";

export interface RawBetMarkets {
  odds: { home: number | null; draw: number | null; away: number | null };
  doubleChance: Partial<Record<DcKey, number>>;
  over15: number | null;
  under15: number | null;
}

/** Taux de reussite historique quand la probabilite du marche est AU MOINS `min` (cumule). */
interface HistRow { min: number; rate: number; n: number }

const HIST_OVER15: HistRow[] = [
  { min: 0, rate: 83.4, n: 15690 },
  { min: 0.75, rate: 84.3, n: 14360 },
  { min: 0.8, rate: 85.8, n: 11185 },
  { min: 0.85, rate: 87.6, n: 6038 },
  { min: 0.9, rate: 89.9, n: 825 },
];
const HIST_DC: HistRow[] = [
  { min: 0, rate: 80.7, n: 16050 },
  { min: 0.75, rate: 83.0, n: 12312 },
  { min: 0.8, rate: 86.7, n: 7089 },
  { min: 0.85, rate: 89.7, n: 4017 },
  { min: 0.9, rate: 92.8, n: 1620 },
];
const HIST_FAV: HistRow[] = [
  { min: 0, rate: 63.6, n: 10083 }, // favori sous 60 % (reference : des 50 %)
  { min: 0.6, rate: 70.1, n: 5792 },
  { min: 0.65, rate: 73.6, n: 4035 },
  { min: 0.7, rate: 77.2, n: 2399 },
  { min: 0.75, rate: 79.3, n: 1331 },
  { min: 0.8, rate: 86.1, n: 490 },
];

const hist = (table: HistRow[], p: number): HistRow => {
  let row = table[0];
  for (const r of table) if (p >= r.min) row = r;
  return row;
};

export type Tone = "green" | "blue" | "amber" | "grey";

export interface SafeBet {
  id: "over15" | "dc" | "fav";
  title: string;
  /** Texte du pari a jouer. */
  pickLabel: string;
  /** Symbole court affiche dans la pastille. */
  badge: string;
  prob: number;
  odds: number | null;
  histRate: number;
  histN: number;
  /** Seuil de probabilite auquel s'applique le taux historique ("au moins 85 %"). */
  histMin: number;
  /** Vrai si le pari atteint le seuil "sur" du pari (le favori exige 60 %). */
  qualifies: boolean;
  tone: Tone;
  note?: string;
}

export interface MatchSafeBets {
  over15: SafeBet | null;
  dc: SafeBet | null;
  fav: SafeBet | null;
}

const toneOf = (rate: number): Tone => (rate >= 80 ? "green" : rate >= 70 ? "blue" : rate >= 60 ? "amber" : "grey");
const DC_LABEL: Record<DcKey, string> = { "1X": "Domicile ou nul (1X)", X2: "Nul ou extérieur (X2)", "12": "Pas de match nul (12)" };

export function computeSafeBets(raw: RawBetMarkets): MatchSafeBets {
  const { home, draw, away } = raw.odds;
  const empty: MatchSafeBets = { over15: null, dc: null, fav: null };
  if (!home || !draw || !away) return empty;
  const q = [1 / home, 1 / draw, 1 / away];
  const s = q[0] + q[1] + q[2];
  const p = { home: q[0] / s, draw: q[1] / s, away: q[2] / s };

  // 1) Plus de 1,5 buts
  let over15: SafeBet | null = null;
  if (raw.over15 && raw.under15) {
    const a = 1 / raw.over15, b = 1 / raw.under15;
    const prob = a / (a + b);
    const h = hist(HIST_OVER15, prob);
    over15 = {
      id: "over15", title: "Plus de 1,5 buts", pickLabel: "Au moins 2 buts dans le match", badge: "+1,5",
      prob, odds: raw.over15, histRate: h.rate, histN: h.n, histMin: h.min, qualifies: true, tone: toneOf(h.rate),
    };
  }

  // 2) Double chance la plus probable
  const dcProb: Record<DcKey, number> = { "1X": p.home + p.draw, X2: p.draw + p.away, "12": p.home + p.away };
  const dcKey = (Object.keys(dcProb) as DcKey[]).reduce((a, b) => (dcProb[b] > dcProb[a] ? b : a));
  const hd = hist(HIST_DC, dcProb[dcKey]);
  const dc: SafeBet = {
    id: "dc", title: "Double chance", pickLabel: DC_LABEL[dcKey], badge: dcKey,
    prob: dcProb[dcKey], odds: raw.doubleChance[dcKey] ?? null, histRate: hd.rate, histN: hd.n, histMin: hd.min, qualifies: true, tone: toneOf(hd.rate),
  };

  // 3) Favori du 1X2 (si 60 % ou plus)
  const favSel: Sel1x2 = p.home >= p.away ? "home" : "away";
  const favProb = p[favSel];
  const qual = favProb >= 0.6;
  const hf = hist(HIST_FAV, favProb);
  const fav: SafeBet = {
    id: "fav", title: "Favori du match", pickLabel: favSel === "home" ? "Victoire de l'équipe à domicile (1)" : "Victoire de l'équipe à l'extérieur (2)",
    badge: favSel === "home" ? "1" : "2", prob: favProb, odds: raw.odds[favSel], histRate: hf.rate, histN: hf.n, histMin: hf.min, qualifies: qual,
    tone: qual ? toneOf(hf.rate) : "grey",
    note: qual ? undefined : "Favori sous 60 % : pas assez sûr (historiquement 64 % de réussite).",
  };
  return { over15, dc, fav };
}
