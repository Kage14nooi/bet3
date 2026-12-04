// Piste "jeu egal -> nul" : quand les cotes 1 et 2 sont presque identiques, le match nul sort-il plus
// souvent que ne l'annoncent les cotes ? Suivi detaille, mis a jour a chaque etude.
//
// Cette piste a ete reperee APRES coup parmi ~200 hypotheses : elle n'est donc pas une preuve.
// Le suivi mesure trois choses honnetes : l'effet sur tous les cas, l'effet sur les cas apparus
// DEPUIS la decouverte (seule partie vraiment hors echantillon) et le nombre de matchs qu'il faut
// pour la confirmer avec la rigueur exigee par le nombre de tests effectues.
import type { PlayedMatch } from "./core";

/** Nombre de cas "jeu egal" deja vus au moment ou la piste a ete reperee (2026-12-04). */
const DISCOVERY_CASES = 115;
const GAP = 0.06; // ecart < 6 points entre les probabilites 1 et 2
const TESTS_RUN = 206; // hypotheses testees par le detecteur (correction de Bonferroni)

export interface DrawLeadBin {
  label: string;
  n: number;
  observedPct: number;
  expectedPct: number;
  roiPct: number;
}

export interface GapZone {
  label: string; // ex. "10 à 15 pts"
  minPts: number;
  maxPts: number;
  n: number;
  favWinPct: number; // le favori (1 ou 2 selon les cotes) gagne
  favExpectedPct: number;
  drawPct: number;
  drawExpectedPct: number;
  underdogPct: number; // l'outsider gagne
  tightPct: number; // matchs a un but d'ecart ou moins (nul ou victoire d'un seul but)
  avgMargin: number; // ecart moyen de buts
  /** Le favori gagne dans au moins 65 % des cas : resultat stable. */
  stable: boolean;
  /** Au moins 62 % des matchs se jouent a +/- 1 but : match serre. */
  tight: boolean;
}

export interface DrawLead {
  gapPts: number;
  n: number;
  draws: number;
  observedPct: number;
  expectedPct: number;
  ci95Pct: [number, number];
  z: number;
  avgDrawOdds: number;
  breakEvenPct: number; // taux de nuls necessaire pour ne pas perdre d'argent a cette cote moyenne
  roiPct: number;
  bins: DrawLeadBin[];
  /** Profil de CHAQUE zone d écart de cotes (pas seulement le jeu égal). */
  zones: GapZone[];
  bySeason: { season: string; n: number; observedPct: number; expectedPct: number }[];
  /** Seuls les cas apparus depuis la decouverte sont vraiment hors echantillon. */
  sinceDiscovery: { n: number; draws: number; observedPct: number; expectedPct: number; roiPct: number | null };
  /** Matchs necessaires pour confirmer (z requis apres correction du nombre de tests). */
  confirmation: { requiredZ: number; matchesNeeded: number; matchesLeft: number; casesPerHour: number; hoursLeft: number | null };
  status: "confirmé" | "à surveiller";
}

function wilson(k: number, n: number): [number, number] {
  const z = 1.96;
  const p = k / n;
  const denom = 1 + (z * z) / n;
  const centre = (p + (z * z) / (2 * n)) / denom;
  const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / denom;
  return [centre - half, centre + half];
}

// Inverse approchee de la loi normale (Acklam simplifiee) pour le seuil corrige.
function zForTail(p: number): number {
  // p = probabilite unilaterale ; recherche par dichotomie sur erfc
  let lo = 0, hi = 8;
  const tail = (z: number) => 0.5 * erfc(z / Math.SQRT2);
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (tail(mid) > p) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}
function erfc(x: number): number {
  const t = 1 / (1 + 0.3275911 * x);
  return (
    t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-x * x)
  );
}

export function analyzeDrawLead(matches: PlayedMatch[]): DrawLead | null {
  const rows = matches
    .filter((m) => m.odds)
    .sort((a, b) => a.t - b.t)
    .map((m) => {
      const q = m.odds!.map((o) => 1 / o);
      const s = q[0] + q[1] + q[2];
      const p = q.map((v) => v / s);
      const fav = p[0] >= p[2] ? 0 : 2;
      const res = m.hg > m.ag ? 0 : m.hg === m.ag ? 1 : 2;
      return { t: m.t, season: m.season ?? "s0", pDraw: p[1], drawOdds: m.odds![1], draw: m.hg === m.ag, gap: Math.abs(p[0] - p[2]), favExpected: p[fav], favWin: res === fav, underdogWin: res === 2 - fav && res !== 1, margin: Math.abs(m.hg - m.ag) };
    });
  if (rows.length < 200) return null;

  const eq = rows.filter((r) => r.gap < GAP);
  if (eq.length < 30) return null;

  const stats = (rs: typeof rows) => {
    const n = rs.length;
    const draws = rs.filter((r) => r.draw).length;
    const expected = rs.reduce((a, r) => a + r.pDraw, 0);
    const variance = rs.reduce((a, r) => a + r.pDraw * (1 - r.pDraw), 0);
    const roi = rs.reduce((a, r) => a + (r.draw ? r.drawOdds - 1 : -1), 0) / n;
    return { n, draws, expected, variance, roi, avgOdds: rs.reduce((a, r) => a + r.drawOdds, 0) / n };
  };

  const all = stats(eq);
  const z = (all.draws - all.expected) / Math.sqrt(all.variance);

  const binDefs: [string, number, number][] = [
    ["écart < 3 pts", 0, 0.03],
    ["écart 3 à 6 pts", 0.03, 0.06],
    ["écart 6 à 10 pts", 0.06, 0.1],
    ["écart 10 à 15 pts", 0.1, 0.15],
    ["écart 15 à 25 pts", 0.15, 0.25],
    ["écart 25 pts ou plus", 0.25, 9],
  ];
  const bins: DrawLeadBin[] = binDefs
    .map(([label, lo, hi]) => {
      const rs = rows.filter((r) => r.gap >= lo && r.gap < hi);
      if (!rs.length) return null;
      const s = stats(rs);
      return { label, n: s.n, observedPct: (100 * s.draws) / s.n, expectedPct: (100 * s.expected) / s.n, roiPct: 100 * s.roi };
    })
    .filter((b): b is DrawLeadBin => b !== null);

  // Profil de chaque zone d'ecart de cotes : le resultat est-il stable (le favori gagne) ou serre (+/- 1 but) ?
  const zoneDefs: [number, number][] = [[0, 3], [3, 6], [6, 10], [10, 15], [15, 25], [25, 40], [40, 100]];
  const zones: GapZone[] = zoneDefs
    .map(([lo, hi]) => {
      const rs = rows.filter((r) => r.gap >= lo / 100 && r.gap < hi / 100);
      if (rs.length < 10) return null;
      const n = rs.length;
      const pct = (k: number) => (100 * k) / n;
      const favWinPct = pct(rs.filter((r) => r.favWin).length);
      const tightPct = pct(rs.filter((r) => r.margin <= 1).length);
      return {
        label: hi >= 100 ? `${lo} pts ou plus` : `${lo} à ${hi} pts`,
        minPts: lo,
        maxPts: hi,
        n,
        favWinPct,
        favExpectedPct: (100 * rs.reduce((a, r) => a + r.favExpected, 0)) / n,
        drawPct: pct(rs.filter((r) => r.draw).length),
        drawExpectedPct: (100 * rs.reduce((a, r) => a + r.pDraw, 0)) / n,
        underdogPct: pct(rs.filter((r) => r.underdogWin).length),
        tightPct,
        avgMargin: rs.reduce((a, r) => a + r.margin, 0) / n,
        stable: favWinPct >= 65,
        tight: tightPct >= 62,
      } as GapZone;
    })
    .filter((z): z is GapZone => z !== null);

  const seasonMap = new Map<string, typeof rows>();
  for (const r of eq) seasonMap.set(r.season, [...(seasonMap.get(r.season) ?? []), r]);
  const bySeason = [...seasonMap.entries()].map(([season, rs]) => {
    const s = stats(rs);
    return { season, n: s.n, observedPct: (100 * s.draws) / s.n, expectedPct: (100 * s.expected) / s.n };
  });

  const fresh = eq.slice(DISCOVERY_CASES);
  const fs = fresh.length ? stats(fresh) : null;

  // Matchs necessaires : z exige apres correction du nombre de tests (seuil unilateral 5 % / tests).
  const requiredZ = zForTail(0.05 / TESTS_RUN);
  const pe = all.expected / all.n;
  const excess = Math.max(0.02, (all.draws / all.n - pe) * 0.7); // effet reduit de 30 % par prudence
  const needed = Math.ceil(((requiredZ * Math.sqrt(pe * (1 - pe))) / excess) ** 2);
  const rounds = new Set(rows.map((r) => r.t)).size;
  const casesPerRound = eq.length / rounds;
  const casesPerHour = casesPerRound * 30; // 30 rounds par heure
  const left = Math.max(0, needed - eq.length);

  const [lo, hi] = wilson(all.draws, all.n);
  return {
    gapPts: GAP * 100,
    n: all.n,
    draws: all.draws,
    observedPct: (100 * all.draws) / all.n,
    expectedPct: (100 * all.expected) / all.n,
    ci95Pct: [100 * lo, 100 * hi],
    z,
    avgDrawOdds: all.avgOdds,
    breakEvenPct: 100 / all.avgOdds,
    roiPct: 100 * all.roi,
    bins,
    zones,
    bySeason,
    sinceDiscovery: {
      n: fs?.n ?? 0,
      draws: fs?.draws ?? 0,
      observedPct: fs ? (100 * fs.draws) / fs.n : 0,
      expectedPct: fs ? (100 * fs.expected) / fs.n : 0,
      roiPct: fs ? 100 * fs.roi : null,
    },
    confirmation: {
      requiredZ,
      matchesNeeded: needed,
      matchesLeft: left,
      casesPerHour,
      hoursLeft: left > 0 && casesPerHour > 0 ? left / casesPerHour : left === 0 ? 0 : null,
    },
    status: z >= requiredZ && (fs?.n ?? 0) >= 30 && fs !== null && fs.draws / fs.n > fs.expected / fs.n ? "confirmé" : "à surveiller",
  };
}
