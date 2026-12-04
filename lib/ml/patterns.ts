// Chasse aux schemas exploitables, avec garde-fous statistiques.
//
// Tester beaucoup d'hypotheses fait apparaitre des "decouvertes" par pur hasard
// (a 5 %, 1 test sur 20). On protege donc l'analyse :
//  1. DECOUVERTE sur les 60 % de matchs les plus anciens,
//  2. CONFIRMATION sur les 40 % recents (jamais utilises pour decouvrir),
//  3. correction de Bonferroni sur le nombre total d'hypotheses testees.
// Un schema n'est "confirme" que s'il est significatif en decouverte ET dans le
// meme sens en confirmation.
import type { PlayedMatch } from "./core";
import { addResult, rankTeams, type Acc } from "./standings";

export interface PatternFinding {
  family: string;
  label: string;
  n: number;
  observed: number; // % (binaire) ou buts (moyenne)
  expected: number;
  unit: "%" | "buts";
  z: number;
  pBonferroni: number;
  zDiscovery: number | null;
  zConfirm: number | null;
  roiPct: number | null; // rendement si on avait mise a chaque fois (binaire avec cotes)
  confirmed: boolean;
}

export type AlertLevel = "opportunity" | "solid" | "watch";

export interface PatternAlert {
  level: AlertLevel;
  family: string;
  label: string;
  n: number;
  observed: number;
  expected: number;
  unit: "%" | "buts";
  z: number;
  roiPct: number | null;
  pBonferroni: number;
  note: string;
}

export interface PatternReport {
  tested: number;
  significantRaw: number; // |z| >= 1.96 sans correction
  confirmedCount: number;
  expectedFalsePositives: number; // ~ 5 % des hypotheses
  findings: PatternFinding[]; // les plus marquants (|z| decroissant)
  alerts: PatternAlert[]; // ce qui merite attention (opportunite, constat solide, a surveiller)
}

interface PRow {
  m: PlayedMatch;
  res: 0 | 1 | 2;
  total: number;
  hour: number; // heure locale Madagascar (UTC+3)
  p: [number, number, number] | null; // proba marche normalisees
  odds: [number, number, number] | null;
  prevGoals: number | null; // buts moyens du round precedent
  prevFav: number | null; // taux de favoris gagnants du round precedent
  hPrev: number | null; // total de buts du match precedent de l'equipe a domicile
  aPrev: number | null; // idem pour l'equipe a l'exterieur
  h5: number; // nb de matchs a >= 5 buts parmi les 5 derniers de l'equipe a domicile
  a5: number;
  hSeq: string; // 3 derniers resultats de l'equipe a domicile, du plus ancien au plus recent (W/D/L)
  aSeq: string;
  hRank: number | null; // place au classement de la saison AVANT le match (1 = leader)
  aRank: number | null;
  hGames: number; // matchs deja joues dans la saison
  aGames: number;
  nTeams: number;
  hSurp: string; // derniere surprise de l equipe a domicile : UL (battue en favorite), UW (a battu plus fort), FD (tenue en echec en favorite)
  aSurp: string;
  hClimb: number | null; // places gagnees (+) ou perdues (-) au classement sur les 5 derniers rounds
  aClimb: number | null;
  inst5: number | null; // instabilite des favoris sur les 5 derniers rounds (z ; > 0 = favoris en difficulte)
  goals5: number | null; // ecart de buts des 5 derniers rounds vs la saison (z ; > 0 = explosion)
}

type Pick =
  | { event: boolean; p: number; odds?: number }
  | null;

type Hyp =
  | { family: string; label: string; kind: "binary"; pick: (r: PRow) => Pick }
  | { family: string; label: string; kind: "mean"; pick: (r: PRow) => { value: number } | null };

const MIN_N = 30;

const mean = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

function erfc(x: number): number {
  // Abramowitz-Stegun 7.1.26
  const t = 1 / (1 + 0.3275911 * x);
  const y =
    t *
    (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) *
    Math.exp(-x * x);
  return y;
}
const pTwoSided = (z: number) => Math.min(1, erfc(Math.abs(z) / Math.SQRT2));

function fact(n: number): number {
  return n <= 1 ? 1 : n * fact(n - 1);
}
const poisson = (l: number, k: number) => (l ** k * Math.exp(-l)) / fact(k);

function buildRows(matches: PlayedMatch[]): PRow[] {
  const sorted = [...matches].sort((a, b) => a.t - b.t || a.home.localeCompare(b.home));
  const rows: PRow[] = sorted.map((m) => {
    const res = m.hg > m.ag ? 0 : m.hg === m.ag ? 1 : 2;
    let p: PRow["p"] = null;
    if (m.odds) {
      const q = m.odds.map((o) => 1 / o);
      const s = q[0] + q[1] + q[2];
      p = [q[0] / s, q[1] / s, q[2] / s];
    }
    return {
      m,
      res,
      total: m.hg + m.ag,
      hour: (new Date(m.t).getUTCHours() + 3) % 24,
      p,
      odds: m.odds,
      prevGoals: null,
      prevFav: null,
      hPrev: null,
      aPrev: null,
      h5: 0,
      a5: 0,
      hSeq: "",
      aSeq: "",
      hRank: null,
      aRank: null,
      hGames: 0,
      aGames: 0,
      nTeams: 0,
      hSurp: "",
      aSurp: "",
      hClimb: null,
      aClimb: null,
      inst5: null,
      goals5: null,
    } as PRow;
  });

  // Contexte du round precedent (buts moyens, favoris gagnants).
  const groups: PRow[][] = [];
  for (const r of rows) {
    const g = groups.at(-1);
    if (g && g[0].m.t === r.m.t) g.push(r);
    else groups.push([r]);
  }
  for (let i = 1; i < groups.length; i++) {
    const prev = groups[i - 1];
    const goals = mean(prev.map((r) => r.total));
    const withP = prev.filter((r) => r.p);
    const fav = withP.length
      ? mean(withP.map((r) => (r.res === r.p!.indexOf(Math.max(...r.p!)) ? 1 : 0)))
      : null;
    for (const r of groups[i]) {
      r.prevGoals = goals;
      r.prevFav = fav;
    }
  }
  // Recidive : ce que chaque equipe vient de faire (ses totaux de buts precedents).
  const lastTotals = new Map<string, number[]>();
  const lastResults = new Map<string, string>(); // W/D/L des derniers matchs de chaque equipe
  const tables = new Map<string, Map<string, Acc>>(); // classement courant de chaque saison
  const lastSurprise = new Map<string, string>();
  const rankHist = new Map<string, number[]>(); // place de chaque equipe round apres round (par saison)
  const phaseStats = new Map<string, { failures: number; expected: number; variance: number; n: number; goals: number; matches: number }[]>();
  for (const g of groups) {
    // Classement de la saison AVANT ce round (aucune info du futur).
    const season = g[0].m.season ?? "s0";
    // Phase des 5 derniers rounds de la saison (instabilite des favoris, buts), avant ce round.
    const phaseZ: { inst: number | null; goals: number | null } = { inst: null, goals: null };
    {
      const hist = phaseStats.get(season) ?? [];
      const last5 = hist.slice(-5);
      if (last5.length >= 3) {
        const fails = last5.reduce((a, s) => a + s.failures, 0);
        const exp = last5.reduce((a, s) => a + s.expected, 0);
        const vr = last5.reduce((a, s) => a + s.variance, 0);
        if (vr > 0) phaseZ.inst = (fails - exp) / Math.sqrt(vr);
        const allGoals = hist.reduce((a, s) => a + s.goals, 0);
        const allMatches = hist.reduce((a, s) => a + s.matches, 0);
        const g5 = last5.reduce((a, s) => a + s.goals, 0);
        const m5 = last5.reduce((a, s) => a + s.matches, 0);
        if (allMatches > m5 && m5 > 0) phaseZ.goals = (g5 / m5 - allGoals / allMatches) / (1.75 / Math.sqrt(m5));
      }
    }
    const tbl = tables.get(season) ?? new Map<string, Acc>();
    tables.set(season, tbl);
    const ranks = new Map(rankTeams(tbl).map((team, i) => [team, i + 1] as const));
    for (const [team, rank] of ranks) {
      const key = `${season}|${team}`;
      const list = rankHist.get(key) ?? [];
      list.push(rank);
      rankHist.set(key, list);
    }
    const climb = (team: string): number | null => {
      const h = rankHist.get(`${season}|${team}`) ?? [];
      return h.length >= 6 ? h[h.length - 6] - h[h.length - 1] : null;
    };
    for (const r of g) {
      r.hSurp = lastSurprise.get(r.m.home) ?? "";
      r.aSurp = lastSurprise.get(r.m.away) ?? "";
      r.hClimb = climb(r.m.home);
      r.aClimb = climb(r.m.away);
      r.inst5 = phaseZ.inst;
      r.goals5 = phaseZ.goals;
      r.hRank = ranks.get(r.m.home) ?? null;
      r.aRank = ranks.get(r.m.away) ?? null;
      r.hGames = tbl.get(r.m.home)?.played ?? 0;
      r.aGames = tbl.get(r.m.away)?.played ?? 0;
      r.nTeams = ranks.size;
      r.hSeq = lastResults.get(r.m.home) ?? "";
      r.aSeq = lastResults.get(r.m.away) ?? "";
      const hl = lastTotals.get(r.m.home) ?? [];
      const al = lastTotals.get(r.m.away) ?? [];
      r.hPrev = hl.at(-1) ?? null;
      r.aPrev = al.at(-1) ?? null;
      r.h5 = hl.slice(-5).filter((x) => x >= 5).length;
      r.a5 = al.slice(-5).filter((x) => x >= 5).length;
    }
    for (const r of g) {
      for (const t of [r.m.home, r.m.away]) {
        const list = lastTotals.get(t) ?? [];
        list.push(r.total);
        lastTotals.set(t, list);
      }
      const homeChar = r.res === 0 ? "W" : r.res === 1 ? "D" : "L";
      const awayChar = r.res === 2 ? "W" : r.res === 1 ? "D" : "L";
      lastResults.set(r.m.home, ((lastResults.get(r.m.home) ?? "") + homeChar).slice(-3));
      lastResults.set(r.m.away, ((lastResults.get(r.m.away) ?? "") + awayChar).slice(-3));
      addResult(tbl, r.m.home, r.m.hg, r.m.ag);
      addResult(tbl, r.m.away, r.m.ag, r.m.hg);
      // Surprise du match (selon les cotes d'ouverture) pour chaque equipe.
      const flag = (pWin: number, won: boolean, drew: boolean, lost: boolean) =>
        lost && pWin >= 0.55 ? "UL" : won && pWin <= 0.3 ? "UW" : drew && pWin >= 0.55 ? "FD" : "";
      if (r.p) {
        lastSurprise.set(r.m.home, flag(r.p[0], r.res === 0, r.res === 1, r.res === 2));
        lastSurprise.set(r.m.away, flag(r.p[2], r.res === 2, r.res === 1, r.res === 0));
      } else {
        lastSurprise.set(r.m.home, "");
        lastSurprise.set(r.m.away, "");
      }
    }
    // Phase : statistiques de ce round (favoris en echec, buts) pour les fenetres de 5 rounds.
    {
      let failures = 0, expected = 0, variance = 0, n = 0, goals = 0;
      for (const r of g) {
        goals += r.total;
        if (!r.p) continue;
        const fav = r.p.indexOf(Math.max(...r.p));
        if (fav === 1) continue;
        n++;
        expected += 1 - r.p[fav];
        variance += r.p[fav] * (1 - r.p[fav]);
        if (r.res !== fav) failures++;
      }
      const list = phaseStats.get(season) ?? [];
      list.push({ failures, expected, variance, n, goals, matches: g.length });
      phaseStats.set(season, list);
    }
  }
  return rows;
}

function quantile(values: number[], q: number): number {
  const s = [...values].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(q * s.length))];
}

function buildHypotheses(rows: PRow[]): Hyp[] {
  const hyps: Hyp[] = [];
  const NAMES = ["1", "X", "2"];

  // 1) Cotes : chaque resultat par tranche de cote
  const bands: [number, number][] = [[1, 1.5], [1.5, 2], [2, 3], [3, 5], [5, 100]];
  for (let k = 0; k < 3; k++)
    for (const [lo, hi] of bands)
      hyps.push({
        family: "Cotes",
        label: `${NAMES[k]} avec cote ${lo}–${hi === 100 ? "+" : hi}`,
        kind: "binary",
        pick: (r) =>
          r.p && r.odds && r.odds[k] >= lo && r.odds[k] < hi
            ? { event: r.res === k, p: r.p[k], odds: r.odds[k] }
            : null,
      });

  // 2) Equipes : gagne-t-elle plus/moins que ses cotes ? marque-t-on plus dans ses matchs ?
  const teams = [...new Set(rows.flatMap((r) => [r.m.home, r.m.away]))];
  for (const t of teams) {
    hyps.push({
      family: "Équipes",
      label: `${t} gagne`,
      kind: "binary",
      pick: (r) => {
        if (!r.p || !r.odds) return null;
        if (r.m.home === t) return { event: r.res === 0, p: r.p[0], odds: r.odds[0] };
        if (r.m.away === t) return { event: r.res === 2, p: r.p[2], odds: r.odds[2] };
        return null;
      },
    });
    hyps.push({
      family: "Équipes",
      label: `Buts dans les matchs de ${t}`,
      kind: "mean",
      pick: (r) => (r.m.home === t || r.m.away === t ? { value: r.total } : null),
    });
  }

  // 3) Numero de round dans la saison (tranches de 5)
  for (let start = 1; start <= 36; start += 5) {
    const end = start + 4;
    const inBin = (r: PRow) => r.m.round >= start && r.m.round <= end;
    const tag = `rounds ${start}–${Math.min(end, 38)}`;
    for (let k = 0; k < 3; k++)
      hyps.push({
        family: "Rounds",
        label: `${NAMES[k]} aux ${tag}`,
        kind: "binary",
        pick: (r) => (inBin(r) && r.p && r.odds ? { event: r.res === k, p: r.p[k], odds: r.odds[k] } : null),
      });
    hyps.push({
      family: "Rounds",
      label: `Buts aux ${tag}`,
      kind: "mean",
      pick: (r) => (inBin(r) ? { value: r.total } : null),
    });
  }

  // 4) Heure du coup d'envoi (heure de Madagascar)
  const hours = [...new Set(rows.map((r) => r.hour))].sort((a, b) => a - b);
  for (const h of hours) {
    for (let k = 0; k < 3; k++)
      hyps.push({
        family: "Heures",
        label: `${NAMES[k]} à ${h}h`,
        kind: "binary",
        pick: (r) => (r.hour === h && r.p && r.odds ? { event: r.res === k, p: r.p[k], odds: r.odds[k] } : null),
      });
    hyps.push({
      family: "Heures",
      label: `Buts à ${h}h`,
      kind: "mean",
      pick: (r) => (r.hour === h ? { value: r.total } : null),
    });
  }

  // 5) Series : apres un round tres / peu prolifique, ou avec peu / beaucoup de favoris gagnants
  const prevGoals = rows.map((r) => r.prevGoals).filter((v): v is number => v !== null);
  const prevFav = rows.map((r) => r.prevFav).filter((v): v is number => v !== null);
  if (prevGoals.length > MIN_N) {
    const lo = quantile(prevGoals, 1 / 3);
    const hi = quantile(prevGoals, 2 / 3);
    hyps.push({
      family: "Séries",
      label: "Buts après un round à peu de buts",
      kind: "mean",
      pick: (r) => (r.prevGoals !== null && r.prevGoals <= lo ? { value: r.total } : null),
    });
    hyps.push({
      family: "Séries",
      label: "Buts après un round riche en buts",
      kind: "mean",
      pick: (r) => (r.prevGoals !== null && r.prevGoals >= hi ? { value: r.total } : null),
    });
  }
  if (prevFav.length > MIN_N) {
    const lo = quantile(prevFav, 1 / 3);
    const hi = quantile(prevFav, 2 / 3);
    const fav = (r: PRow) => (r.p ? r.p.indexOf(Math.max(...r.p)) : -1);
    hyps.push({
      family: "Séries",
      label: "Favori gagne après un round où peu de favoris ont gagné",
      kind: "binary",
      pick: (r) =>
        r.prevFav !== null && r.prevFav <= lo && r.p && r.odds
          ? { event: r.res === fav(r), p: r.p[fav(r)], odds: r.odds[fav(r)] }
          : null,
    });
    hyps.push({
      family: "Séries",
      label: "Favori gagne après un round où beaucoup de favoris ont gagné",
      kind: "binary",
      pick: (r) =>
        r.prevFav !== null && r.prevFav >= hi && r.p && r.odds
          ? { event: r.res === fav(r), p: r.p[fav(r)], odds: r.odds[fav(r)] }
          : null,
    });
  }

  // 5b) Recidive : une equipe qui vient de marquer beaucoup (ou de faire 0-0) recommence-t-elle ?
  const base5 = mean(rows.map((r) => (r.total >= 5 ? 1 : 0)));
  const base0 = mean(rows.map((r) => (r.total === 0 ? 1 : 0)));
  const known = (r: PRow) => r.hPrev !== null && r.aPrev !== null;
  const rec: [string, (r: PRow) => boolean, (r: PRow) => boolean, number][] = [
    ["Plus de 4 buts après un match à 5 buts ou plus d'une des équipes", (r) => known(r) && ((r.hPrev ?? 0) >= 5 || (r.aPrev ?? 0) >= 5), (r) => r.total >= 5, base5],
    ["Plus de 4 buts quand les DEUX équipes viennent de faire 5 buts ou plus", (r) => known(r) && (r.hPrev ?? 0) >= 5 && (r.aPrev ?? 0) >= 5, (r) => r.total >= 5, base5],
    ["Plus de 4 buts si une équipe a eu 5 buts ou plus sur ses 5 derniers matchs", (r) => known(r) && (r.h5 >= 1 || r.a5 >= 1), (r) => r.total >= 5, base5],
    ["Plus de 4 buts si aucune équipe n'a eu 5 buts ou plus sur ses 5 derniers", (r) => known(r) && r.h5 === 0 && r.a5 === 0, (r) => r.total >= 5, base5],
    ["0-0 après un 0-0 d'une des équipes", (r) => known(r) && (r.hPrev === 0 || r.aPrev === 0), (r) => r.total === 0, base0],
  ];
  for (const [label, include, event, base] of rec)
    hyps.push({
      family: "Récidive",
      label,
      kind: "binary",
      pick: (r) => (include(r) ? { event: event(r), p: base } : null),
    });

  // 5c) Schemas de victoires / nuls / defaites : l'equipe gagne-t-elle plus (ou moins) que ses
  //     cotes ne l'annoncent apres une serie donnee ? (teste a domicile et a l'exterieur)
  const seqRules: [string, (s: string) => boolean][] = [
    ["vient de gagner 2 fois de suite", (s) => s.endsWith("WW")],
    ["sur une série de 3 victoires", (s) => s === "WWW"],
    ["vient de perdre 2 fois de suite", (s) => s.endsWith("LL")],
    ["sur une série de 3 défaites", (s) => s === "LLL"],
    ["vient de faire match nul", (s) => s.endsWith("D")],
    ["vient de gagner après une défaite", (s) => s.endsWith("LW")],
    ["vient de perdre après une victoire", (s) => s.endsWith("WL")],
    ["sans victoire sur ses 3 derniers", (s) => s.length === 3 && !s.includes("W")],
  ];
  for (const [label, cond] of seqRules)
    for (const side of ["home", "away"] as const)
      hyps.push({
        family: "Séries V/N/D",
        label: `Équipe ${side === "home" ? "à domicile" : "à l'extérieur"} ${label} : gagne`,
        kind: "binary",
        pick: (r) => {
          if (!r.p || !r.odds) return null;
          const seq = side === "home" ? r.hSeq : r.aSeq;
          if (!cond(seq)) return null;
          const k = side === "home" ? 0 : 2;
          return { event: r.res === k, p: r.p[k], odds: r.odds[k] };
        },
      });
  hyps.push({
    family: "Séries V/N/D",
    label: "Nul quand les deux équipes viennent de faire match nul",
    kind: "binary",
    pick: (r) =>
      r.p && r.odds && r.hSeq.endsWith("D") && r.aSeq.endsWith("D")
        ? { event: r.res === 1, p: r.p[1], odds: r.odds[1] }
        : null,
  });
  hyps.push({
    family: "Séries V/N/D",
    label: "Nul quand les deux équipes sont sur 2 victoires de suite",
    kind: "binary",
    pick: (r) =>
      r.p && r.odds && r.hSeq.endsWith("WW") && r.aSeq.endsWith("WW")
        ? { event: r.res === 1, p: r.p[1], odds: r.odds[1] }
        : null,
  });

  // 5d) Classement : haut contre bas du tableau, leader, dernier, ecart de places.
  //     Le classement ne compte qu'apres 8 matchs joues par chaque equipe.
  const ready = (r: PRow) =>
    r.hRank !== null && r.aRank !== null && r.hGames >= 8 && r.aGames >= 8 && r.nTeams >= 10;
  const win = (r: PRow, k: 0 | 2): Pick =>
    r.p && r.odds ? { event: r.res === k, p: r.p[k], odds: r.odds[k] } : null;
  const draw = (r: PRow): Pick =>
    r.p && r.odds ? { event: r.res === 1, p: r.p[1], odds: r.odds[1] } : null;
  const top = (rank: number | null) => rank !== null && rank <= 5;
  const bottom = (rank: number | null, n: number) => rank !== null && rank > n - 5;
  const rankRules: [string, (r: PRow) => Pick][] = [
    ["Haut du tableau (top 5) reçoit un bas du tableau (5 derniers) : domicile gagne", (r) => (ready(r) && top(r.hRank) && bottom(r.aRank, r.nTeams) ? win(r, 0) : null)],
    ["Bas du tableau (5 derniers) reçoit un top 5 : extérieur gagne", (r) => (ready(r) && bottom(r.hRank, r.nTeams) && top(r.aRank) ? win(r, 2) : null)],
    ["Le leader du classement joue à domicile : il gagne", (r) => (ready(r) && r.hRank === 1 ? win(r, 0) : null)],
    ["Le leader du classement joue à l'extérieur : il gagne", (r) => (ready(r) && r.aRank === 1 ? win(r, 2) : null)],
    ["Le dernier du classement joue à domicile : il gagne", (r) => (ready(r) && r.hRank === r.nTeams ? win(r, 0) : null)],
    ["Le dernier du classement joue à l'extérieur : il gagne", (r) => (ready(r) && r.aRank === r.nTeams ? win(r, 2) : null)],
    ["10 places ou plus d'avance pour l'équipe à domicile : elle gagne", (r) => (ready(r) && (r.aRank as number) - (r.hRank as number) >= 10 ? win(r, 0) : null)],
    ["10 places ou plus d'avance pour l'équipe à l'extérieur : elle gagne", (r) => (ready(r) && (r.hRank as number) - (r.aRank as number) >= 10 ? win(r, 2) : null)],
    ["Deux équipes du top 5 se rencontrent : match nul", (r) => (ready(r) && top(r.hRank) && top(r.aRank) ? draw(r) : null)],
    ["Deux équipes du bas du tableau se rencontrent : match nul", (r) => (ready(r) && bottom(r.hRank, r.nTeams) && bottom(r.aRank, r.nTeams) ? draw(r) : null)],
  ];
  for (const [label, pick] of rankRules)
    hyps.push({ family: "Classement", label, kind: "binary", pick });

  // 5e) Coups de theatre : le meilleur battu par le plus faible, jeu egal, montee / chute brutale.
  const surpriseRules: [string, string][] = [
    ["UL", "vient de perdre alors qu'elle était favorite"],
    ["UW", "vient de battre une équipe plus forte (surprise)"],
    ["FD", "vient d'être tenue en échec alors qu'elle était favorite"],
  ];
  for (const [code, label] of surpriseRules)
    for (const side of ["home", "away"] as const)
      hyps.push({
        family: "Surprises",
        label: `Équipe ${side === "home" ? "à domicile" : "à l'extérieur"} ${label} : gagne`,
        kind: "binary",
        pick: (r) => ((side === "home" ? r.hSurp : r.aSurp) === code ? win(r, side === "home" ? 0 : 2) : null),
      });
  for (const side of ["home", "away"] as const)
    for (const [dir, label] of [[1, "a gagné 4 places ou plus en 5 rounds"], [-1, "a perdu 4 places ou plus en 5 rounds"]] as [number, string][])
      hyps.push({
        family: "Surprises",
        label: `Équipe ${side === "home" ? "à domicile" : "à l'extérieur"} qui ${label} : gagne`,
        kind: "binary",
        pick: (r) => {
          const c = side === "home" ? r.hClimb : r.aClimb;
          return c !== null && c * dir >= 4 ? win(r, side === "home" ? 0 : 2) : null;
        },
      });
  hyps.push({
    family: "Jeu égal",
    label: "Cotes 1 et 2 presque identiques (écart < 6 pts) : match nul",
    kind: "binary",
    pick: (r) => (r.p && Math.abs(r.p[0] - r.p[2]) < 0.06 ? draw(r) : null),
  });
  hyps.push({
    family: "Jeu égal",
    label: "Un favori à 70 % ou plus : match nul",
    kind: "binary",
    pick: (r) => (r.p && Math.max(...r.p) >= 0.7 ? draw(r) : null),
  });

  // 5f) Rebond apres un nul ou une defaite : l'equipe "monte-t-elle en fleche" (victoire par 2 buts
  //     ou plus, 3 buts marques ou plus) ou le match explose-t-il (5 ou 6 buts) ?
  const frac = (f: (r: PRow) => boolean) => mean(rows.map((r) => (f(r) ? 1 : 0)));
  const baseTot5b = frac((r) => r.total >= 5);
  const baseTot6 = frac((r) => r.total === 6);
  const baseBig = { home: frac((r) => r.m.hg - r.m.ag >= 2), away: frac((r) => r.m.ag - r.m.hg >= 2) };
  const baseThree = { home: frac((r) => r.m.hg >= 3), away: frac((r) => r.m.ag >= 3) };
  const afterRules: [string, (s: string) => boolean][] = [
    ["vient de faire match nul", (s) => s.endsWith("D")],
    ["vient de faire 2 matchs nuls de suite", (s) => s.endsWith("DD")],
    ["vient de perdre", (s) => s.endsWith("L")],
  ];
  for (const [label, cond] of afterRules)
    for (const side of ["home", "away"] as const) {
      const seqOf = (r: PRow) => (side === "home" ? r.hSeq : r.aSeq);
      const who = side === "home" ? "à domicile" : "à l'extérieur";
      hyps.push({
        family: "Rebond",
        label: `Équipe ${who} ${label} : gagne par 2 buts ou plus`,
        kind: "binary",
        pick: (r) =>
          cond(seqOf(r))
            ? { event: side === "home" ? r.m.hg - r.m.ag >= 2 : r.m.ag - r.m.hg >= 2, p: baseBig[side] }
            : null,
      });
      hyps.push({
        family: "Rebond",
        label: `Équipe ${who} ${label} : marque 3 buts ou plus`,
        kind: "binary",
        pick: (r) =>
          cond(seqOf(r)) ? { event: side === "home" ? r.m.hg >= 3 : r.m.ag >= 3, p: baseThree[side] } : null,
      });
      hyps.push({
        family: "Rebond",
        label: `Équipe ${who} ${label} : match à 5 buts ou plus`,
        kind: "binary",
        pick: (r) => (cond(seqOf(r)) ? { event: r.total >= 5, p: baseTot5b } : null),
      });
      hyps.push({
        family: "Rebond",
        label: `Équipe ${who} ${label} : match à 6 buts`,
        kind: "binary",
        pick: (r) => (cond(seqOf(r)) ? { event: r.total === 6, p: baseTot6 } : null),
      });
    }
  hyps.push({
    family: "Rebond",
    label: "Les deux équipes viennent de faire nul : match à 5 buts ou plus",
    kind: "binary",
    pick: (r) => (r.hSeq.endsWith("D") && r.aSeq.endsWith("D") ? { event: r.total >= 5, p: baseTot5b } : null),
  });

  // 5g) Phases du jeu : apres 5 rounds "instables" (les favoris perdent ou font nul plus que prevu) ou en
  //     "explosion" de buts, que se passe-t-il ensuite ? (fenetre glissante de 5 rounds)
  const favWin = (r: PRow): Pick => {
    if (!r.p || !r.odds) return null;
    const fav = r.p.indexOf(Math.max(...r.p));
    return fav === 1 ? null : { event: r.res === fav, p: r.p[fav], odds: r.odds[fav] };
  };
  hyps.push({
    family: "Phases",
    label: "Le favori gagne après 5 rounds instables (favoris en difficulté)",
    kind: "binary",
    pick: (r) => (r.inst5 !== null && r.inst5 >= 1 ? favWin(r) : null),
  });
  hyps.push({
    family: "Phases",
    label: "Le favori gagne après 5 rounds où les favoris ont été très solides",
    kind: "binary",
    pick: (r) => (r.inst5 !== null && r.inst5 <= -1 ? favWin(r) : null),
  });
  hyps.push({
    family: "Phases",
    label: "Buts après 5 rounds en explosion de buts",
    kind: "mean",
    pick: (r) => (r.goals5 !== null && r.goals5 >= 1 ? { value: r.total } : null),
  });
  hyps.push({
    family: "Phases",
    label: "Buts après 5 rounds en restriction de buts",
    kind: "mean",
    pick: (r) => (r.goals5 !== null && r.goals5 <= -1 ? { value: r.total } : null),
  });

  // 6) Scores et totaux : frequence reelle vs loi de Poisson (hors marche : sans cote)
  const lamH = mean(rows.map((r) => r.m.hg)) || 1.3;
  const lamA = mean(rows.map((r) => r.m.ag)) || 1.1;
  const grid: Record<string, number> = {};
  const totals = Array(7).fill(0);
  let z = 0;
  for (let h = 0; h <= 6; h++)
    for (let a = 0; a + h <= 6; a++) {
      const pr = poisson(lamH, h) * poisson(lamA, a);
      grid[`${h}-${a}`] = pr;
      totals[h + a] += pr;
      z += pr;
    }
  for (const k of Object.keys(grid)) grid[k] /= z;
  for (let i = 0; i <= 6; i++) totals[i] /= z;
  for (const s of ["0-0", "1-0", "0-1", "1-1", "2-0", "0-2", "2-1", "1-2", "2-2", "3-0", "0-3", "3-1", "1-3"])
    hyps.push({
      family: "Scores",
      label: `Score ${s} (vs Poisson)`,
      kind: "binary",
      pick: (r) => ({ event: `${r.m.hg}-${r.m.ag}` === s, p: grid[s] }),
    });
  hyps.push({
    family: "Scores",
    label: "0 but au total (vs Poisson)",
    kind: "binary",
    pick: (r) => ({ event: r.total === 0, p: totals[0] }),
  });
  hyps.push({
    family: "Scores",
    label: "5 buts ou plus (vs Poisson)",
    kind: "binary",
    pick: (r) => ({ event: r.total >= 5, p: totals[5] + totals[6] }),
  });

  return hyps;
}

interface Stat {
  n: number;
  observed: number;
  expected: number;
  z: number;
  roiPct: number | null;
}

function evaluate(h: Hyp, rows: PRow[], baseline: { mean: number; sd: number }): Stat | null {
  if (h.kind === "binary") {
    let n = 0, obs = 0, exp = 0, variance = 0, roi = 0, roiN = 0;
    for (const r of rows) {
      const k = h.pick(r);
      if (!k) continue;
      n++;
      if (k.event) obs++;
      exp += k.p;
      variance += k.p * (1 - k.p);
      if (k.odds) {
        roiN++;
        roi += k.event ? k.odds - 1 : -1;
      }
    }
    if (n === 0 || variance <= 0) return null;
    return {
      n,
      observed: (100 * obs) / n,
      expected: (100 * exp) / n,
      z: (obs - exp) / Math.sqrt(variance),
      roiPct: roiN === n ? (100 * roi) / n : null,
    };
  }
  const values: number[] = [];
  for (const r of rows) {
    const k = h.pick(r);
    if (k) values.push(k.value);
  }
  if (!values.length || baseline.sd <= 0) return null;
  const m = mean(values);
  return {
    n: values.length,
    observed: m,
    expected: baseline.mean,
    z: (m - baseline.mean) / (baseline.sd / Math.sqrt(values.length)),
    roiPct: null,
  };
}

export function scanPatterns(matches: PlayedMatch[]): PatternReport | null {
  const rows = buildRows(matches);
  if (rows.length < 100) return null;

  const hyps = buildHypotheses(rows);
  const cut = Math.floor(rows.length * 0.6);
  const discovery = rows.slice(0, cut);
  const confirm = rows.slice(cut);

  const base = (rs: PRow[]) => {
    const t = rs.map((r) => r.total);
    const m = mean(t);
    return { mean: m, sd: Math.sqrt(mean(t.map((v) => (v - m) ** 2))) };
  };
  const bAll = base(rows), bD = base(discovery), bC = base(confirm);

  const results: { h: Hyp; all: Stat; d: Stat | null; c: Stat | null }[] = [];
  for (const h of hyps) {
    const all = evaluate(h, rows, bAll);
    if (!all || all.n < MIN_N) continue;
    // Decouverte / confirmation : pour un test binaire (souvent base sur les cotes, qui n'existent
    // que pour les matchs recents), on coupe les cas CONCERNES 60/40 dans le temps, pas tous les matchs.
    let d: Stat | null;
    let c: Stat | null;
    if (h.kind === "mean") {
      d = evaluate(h, discovery, bD);
      c = evaluate(h, confirm, bC);
    } else {
      const included = rows.filter((r) => h.pick(r) !== null);
      const k = Math.floor(included.length * 0.6);
      d = evaluate(h, included.slice(0, k), bD);
      c = evaluate(h, included.slice(k), bC);
    }
    results.push({ h, all, d, c });
  }

  const M = results.length;
  let significantRaw = 0;
  let confirmedCount = 0;
  const findings: PatternFinding[] = results.map(({ h, all, d, c }) => {
    const zd = d && d.n >= 10 ? d.z : null;
    const zc = c && c.n >= 10 ? c.z : null;
    const confirmed =
      zd !== null && zc !== null && Math.abs(zd) >= 1.96 && Math.sign(zd) === Math.sign(zc) && Math.abs(zc) >= 1.65;
    if (Math.abs(all.z) >= 1.96) significantRaw++;
    if (confirmed) confirmedCount++;
    return {
      family: h.family,
      label: h.label,
      n: all.n,
      observed: all.observed,
      expected: all.expected,
      unit: h.kind === "binary" ? "%" : "buts",
      z: all.z,
      pBonferroni: Math.min(1, pTwoSided(all.z) * M),
      zDiscovery: zd,
      zConfirm: zc,
      roiPct: all.roiPct,
      confirmed,
    };
  });

  findings.sort((a, b) => Number(b.confirmed) - Number(a.confirmed) || Math.abs(b.z) - Math.abs(a.z));
  // Alertes : 3 niveaux, du plus au moins fort.
  //  - opportunity : confirme sur des matchs recents ET rendement positif si on avait parie
  //  - solid       : effet confirme et solide apres correction, mais pas directement pariable
  //  - watch       : pas confirme, mais ecart net (|z| >= 2), meme sens sur les deux periodes
  //                  et rendement positif : a surveiller quand les donnees augmentent
  const alerts: PatternAlert[] = [];
  for (const f of findings) {
    const sameSign =
      f.zDiscovery !== null && f.zConfirm !== null && Math.sign(f.zDiscovery) === Math.sign(f.zConfirm);
    const base = {
      family: f.family,
      label: f.label,
      n: f.n,
      observed: f.observed,
      expected: f.expected,
      unit: f.unit,
      z: f.z,
      roiPct: f.roiPct,
      pBonferroni: f.pBonferroni,
    };
    if (f.confirmed && f.roiPct !== null && f.roiPct > 0)
      alerts.push({ ...base, level: "opportunity", note: "Confirmé sur des matchs récents et rentable : à vérifier encore avec plus de données avant de miser." });
    else if (f.confirmed && f.roiPct === null && f.pBonferroni < 0.05)
      alerts.push({ ...base, level: "solid", note: "Effet réel (résiste à la correction), mais on ne peut pas miser dessus directement : à tester avec les marchés de buts." });
    else if (
      !f.confirmed &&
      Math.abs(f.z) >= 2 &&
      sameSign &&
      Math.min(Math.abs(f.zDiscovery ?? 0), Math.abs(f.zConfirm ?? 0)) >= 1 &&
      (f.roiPct === null || (f.z > 0 ? f.roiPct > 0 : f.roiPct < 0))
    )
      alerts.push({ ...base, level: "watch", note: "Pas encore confirmé (trop peu de cas) : écart net et de même sens sur les deux périodes. À surveiller." });
  }
  const order: Record<AlertLevel, number> = { opportunity: 0, solid: 1, watch: 2 };
  // A niveau egal : d'abord ce sur quoi on peut miser (avec rendement), puis les constats sur les buts.
  alerts.sort(
    (a, b) =>
      order[a.level] - order[b.level] ||
      Number(b.roiPct !== null) - Number(a.roiPct !== null) ||
      Math.abs(b.z) - Math.abs(a.z),
  );


  return {
    tested: M,
    significantRaw,
    confirmedCount,
    expectedFalsePositives: Math.round(M * 0.05 * 10) / 10,
    findings: findings.slice(0, 15),
    alerts: alerts.slice(0, 8),
  };
}

// ---------------------------------------------------------------------------
// Alertes appliquees aux MATCHS A VENIR : quels cas de figure repere par l'etude
// concernent chacun des matchs du prochain round ?
// ---------------------------------------------------------------------------
export interface FixtureAlertInput {
  home: string;
  away: string;
  round: number;
  seasonId?: string;
  odds: { home: number | null; draw: number | null; away: number | null };
}

export interface FixtureAlertHit {
  home: string;
  away: string;
  level: AlertLevel;
  family: string;
  label: string;
  observed: number;
  expected: number;
  unit: "%" | "buts";
  z: number;
  roiPct: number | null;
  n: number;
  note: string;
}

/**
 * Rejoue les memes regles que l'etude sur les matchs a venir (dont on connait les cotes et
 * l'historique, pas le resultat) et renvoie, pour chaque alerte active, les matchs concernes.
 */
export function alertsForFixtures(
  matches: PlayedMatch[],
  fixtures: FixtureAlertInput[],
  alerts: PatternAlert[],
): FixtureAlertHit[] {
  if (!fixtures.length || !alerts.length || matches.length < 100) return [];
  const lastT = Math.max(...matches.map((m) => m.t));
  const lastSeason = [...matches].sort((a, b) => b.t - a.t)[0].season;
  const futureT = lastT + 60_000;
  const pseudo: PlayedMatch[] = fixtures.map((f) => ({
    t: futureT,
    round: f.round,
    home: f.home,
    away: f.away,
    hg: 0, // resultat inconnu : jamais utilise, seules les variables d'avant-match comptent
    ag: 0,
    odds:
      f.odds.home && f.odds.draw && f.odds.away && f.odds.home > 1 && f.odds.draw > 1 && f.odds.away > 1
        ? [f.odds.home, f.odds.draw, f.odds.away]
        : null,
    season: f.seasonId ?? lastSeason,
  }));

  const rows = buildRows([...matches, ...pseudo]);
  const hyps = buildHypotheses(rows);
  const futureRows = rows.filter((r) => r.m.t === futureT);

  const hits: FixtureAlertHit[] = [];
  for (const a of alerts) {
    const h = hyps.find((x) => x.family === a.family && x.label === a.label);
    if (!h) continue;
    const matched = futureRows.filter((r) => h.pick(r) !== null);
    // Une alerte qui s'applique a (presque) tous les matchs est generale (ex. un score plus ou moins
    // frequent que prevu) : elle ne dit rien de precis sur un match, on ne l'attache pas aux matchs.
    if (futureRows.length >= 4 && matched.length >= futureRows.length - 1) continue;
    for (const r of matched) {
      hits.push({
        home: r.m.home,
        away: r.m.away,
        level: a.level,
        family: a.family,
        label: a.label,
        observed: a.observed,
        expected: a.expected,
        unit: a.unit,
        z: a.z,
        roiPct: a.roiPct,
        n: a.n,
        note: a.note,
      });
    }
  }
  return hits;
}

// ---------------------------------------------------------------------------
// Verification apres coup : que s'est-il passe sur les matchs ou une alerte s'appliquait ?
// ---------------------------------------------------------------------------
export interface AlertOutcome {
  family: string;
  label: string;
  level: AlertLevel;
  home: string;
  away: string;
  kind: "binary" | "mean";
  /** Binaire : l'evenement vise s'est-il produit ? */
  event: boolean | null;
  /** Binaire : probabilite attendue ; moyenne : valeur de reference. */
  expected: number;
  /** Moyenne : valeur observee (ex. total de buts). */
  value: number | null;
  odds: number | null;
}

/**
 * `matches` doit contenir les matchs DEJA JOUES (y compris ceux du test) ; les variables d'avant-match
 * de chaque ligne ne dependent que du passe, donc la meme regle est evaluee sans fuite d'information.
 */
export function evaluateAlertHits(
  matches: PlayedMatch[],
  hits: { home: string; away: string; round: number; seasonId?: string; family: string; label: string; level: AlertLevel; expected: number }[],
): AlertOutcome[] {
  const rows = buildRows(matches);
  const hyps = buildHypotheses(rows);
  const index = new Map(rows.map((r) => [`${r.m.season ?? "s0"}|${r.m.round}|${r.m.home}|${r.m.away}`, r]));
  const out: AlertOutcome[] = [];
  for (const h of hits) {
    const row = index.get(`${h.seasonId ?? "s0"}|${h.round}|${h.home}|${h.away}`);
    const hyp = hyps.find((x) => x.family === h.family && x.label === h.label);
    if (!row || !hyp) continue;
    if (hyp.kind === "binary") {
      const pk = hyp.pick(row);
      if (!pk) continue;
      out.push({ family: h.family, label: h.label, level: h.level, home: h.home, away: h.away, kind: "binary", event: pk.event, expected: pk.p, value: null, odds: pk.odds ?? null });
    } else {
      const pk = hyp.pick(row);
      if (!pk) continue;
      out.push({ family: h.family, label: h.label, level: h.level, home: h.home, away: h.away, kind: "mean", event: null, expected: h.expected, value: pk.value, odds: null });
    }
  }
  return out;
}
