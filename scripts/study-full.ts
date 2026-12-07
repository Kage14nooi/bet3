// Etude complete de l'archive sous tous les angles (tourne dans GitHub Actions, pas sur le PC).
// Protocole : 3 periodes chronologiques (decouverte 60 % / validation 20 % / test final 20 %),
// correction des tests multiples (Bonferroni), rapport JSON enregistre dans Neon (table study_reports).
//   npx tsx scripts/study-full.ts
import { neon } from "@neondatabase/serverless";

// ---------- chargement ----------
interface M {
  s: string; r: number; t: number; h: string; a: string;
  o: [number, number, number] | null; hg: number; ag: number;
  mk: Record<string, Record<string, number>> | null;
  sp: 0 | 1 | 2; // periode (0 decouverte, 1 validation, 2 final)
}

function synth(): M[] {
  const teams=Array.from({length:20},(_,i)=>"T"+i); const out: M[]=[]; let t=Date.UTC(2026,0,1);
  for(let se=0;se<8;se++)for(let r=1;r<=38;r++){t+=120000;for(let k=0;k<10;k++){const h=teams[k],a=teams[10+k];const hg=Math.floor(Math.random()*4),ag=Math.floor(Math.random()*3);out.push({s:"S"+se,r,t,h,a,o:[2.1,3.3,3.4],hg,ag,mk:{"+/-":{"< 2.5":1.9,"> 2.5":1.8},"G/NG":{Non:1.9,Oui:1.8},"Multi-Buts":{"Le total de buts est de 1, 2 ou 3":1.5,"Le total de buts est supérieur à 4":5.5},"Score exact":{"1-0":9,"1-1":9.8},"Total de buts":{"2":4.2}},sp:0});}}
  return out;
}
async function load(): Promise<M[]> {
  if (process.env.STUDY_SYNTH) return synth();
  const sql = neon(process.env.DATABASE_URL!);
  const rows = await sql`
    SELECT season_id s, round_number r, round_starts_at t, home_team h, away_team a,
           opening_odds_home o1, opening_odds_draw ox, opening_odds_away o2,
           home_goals hg, away_goals ag, markets m
    FROM vfl_matches WHERE home_goals IS NOT NULL AND away_goals IS NOT NULL
    ORDER BY round_starts_at, home_team, away_team`;
  return rows.map((x) => ({
    s: String(x.s), r: Number(x.r), t: new Date(x.t as string).getTime(), h: String(x.h), a: String(x.a),
    o: x.o1 && x.ox && x.o2 ? [Number(x.o1), Number(x.ox), Number(x.o2)] : null,
    hg: Number(x.hg), ag: Number(x.ag), mk: (x.m as M["mk"]) ?? null, sp: 0,
  }));
}

// ---------- stats ----------
const erf = (x: number) => { // Abramowitz-Stegun
  const s = Math.sign(x); x = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * x);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return s * y;
};
const pOneSided = (z: number) => 0.5 * (1 - erf(z / Math.SQRT2));
function zBonf(m: number) { // seuil z unilateral pour alpha=0.05/m
  const target = 0.05 / m; let lo = 0, hi = 10;
  for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (pOneSided(mid) > target) lo = mid; else hi = mid; }
  return hi;
}

interface Acc { n: number; hits: number; sp: number; sp2: number; sumP: number; sumPq: number; pn: number; sumO: number }
const newAcc = (): Acc => ({ n: 0, hits: 0, sp: 0, sp2: 0, sumP: 0, sumPq: 0, pn: 0, sumO: 0 });
function add(a: Acc, o: number, p: number, hit: boolean) {
  const pr = hit ? o - 1 : -1;
  a.n++; if (hit) a.hits++; a.sp += pr; a.sp2 += pr * pr; a.sumO += o;
  if (Number.isFinite(p)) { a.sumP += p; a.sumPq += p * (1 - p); a.pn++; }
}
const roi = (a: Acc) => (a.n ? a.sp / a.n : 0);
function tstat(a: Acc) {
  if (a.n < 2) return 0;
  const mean = a.sp / a.n; const v = a.sp2 / a.n - mean * mean;
  return v > 0 ? mean / Math.sqrt(v / a.n) : 0;
}
const zcal = (a: Acc) => (a.pn > 5 && a.sumPq > 0 ? (a.hits - a.sumP) / Math.sqrt(a.sumPq) : 0);
const pc = (x: number, d = 1) => (x * 100).toFixed(d);
const merge = (a: Acc, b: Acc): Acc => ({ n: a.n + b.n, hits: a.hits + b.hits, sp: a.sp + b.sp, sp2: a.sp2 + b.sp2, sumP: a.sumP + b.sumP, sumPq: a.sumPq + b.sumPq, pn: a.pn + b.pn, sumO: a.sumO + b.sumO });

// ---------- selections d'un match ----------
interface Sel { id: string; mkt: string; p: number; o: number; hit: boolean; core: boolean }
const cap = (o: number) => o >= 99.9; // cotes plafonnees a 100 : sans valeur

function selections(m: M): { sels: Sel[]; groups: Record<string, Sel[]> } {
  const tot = m.hg + m.ag; const sels: Sel[] = []; const groups: Record<string, Sel[]> = {};
  const put = (grp: string, id: string, o: number, hit: boolean, core = false, exclusive = true) => {
    if (!Number.isFinite(o) || o <= 1.0 || cap(o)) return;
    const s: Sel = { id, mkt: grp, p: exclusive ? 1 / o : NaN, o, hit, core };
    sels.push(s); (groups[grp] ??= []).push(s);
  };
  if (m.o) {
    put("1X2", "1X2|1", m.o[0], m.hg > m.ag, true); put("1X2", "1X2|X", m.o[1], m.hg === m.ag, true);
    put("1X2", "1X2|2", m.o[2], m.hg < m.ag, true);
  }
  const mk = m.mk;
  if (mk) {
    for (const [k, o] of Object.entries(mk["Total de buts"] ?? {})) put("TOT", `TOT|${k}`, o, tot === Number(k));
    for (const [k, o] of Object.entries(mk["G/NG"] ?? {})) {
      const yes = /oui/i.test(k); put("GNG", `GNG|${yes ? "Oui" : "Non"}`, o, yes ? m.hg > 0 && m.ag > 0 : !(m.hg > 0 && m.ag > 0), true);
    }
    for (const [k, o] of Object.entries(mk["+/-"] ?? {})) {
      const mm = k.match(/([<>])\s*(\d+(?:\.\d+)?)/); if (!mm) continue;
      const line = Number(mm[2]); const over = mm[1] === ">";
      put(`OU${line}`, `OU${line}|${over ? "Plus" : "Moins"}`, o, over ? tot > line : tot < line, line === 2.5);
    }
    for (const [k, o] of Object.entries(mk["Multi-Buts"] ?? {})) {
      let hit: boolean;
      const sup = k.match(/sup[ée]rieur [àa] (\d+)/i);
      if (sup) hit = tot > Number(sup[1]);
      else { const nums = (k.match(/\d+/g) ?? []).map(Number); if (!nums.length) continue; hit = nums.includes(tot); }
      put("MULTI", `MULTI|${k.replace("Le total de buts est ", "")}`, o, hit, false, false);
    }
    for (const [k, o] of Object.entries(mk["Score exact"] ?? {})) {
      const mm = k.match(/^(\d+)-(\d+)$/); if (!mm) continue;
      put("SCORE", `SCORE|${k}`, o, Number(mm[1]) === m.hg && Number(mm[2]) === m.ag);
    }
  }
  // normalisation par groupe exclusif (retire la marge)
  for (const g of Object.keys(groups)) {
    const arr = groups[g]; if (g === "MULTI") continue;
    if (g.startsWith("OU")) { // Plus/Moins : paire
      const sum = arr.reduce((s, x) => s + x.p, 0); if (arr.length === 2) for (const x of arr) x.p /= sum; else for (const x of arr) x.p = NaN;
      continue;
    }
    if (g === "GNG") { const sum = arr.reduce((s, x) => s + x.p, 0); if (arr.length === 2) for (const x of arr) x.p /= sum; else for (const x of arr) x.p = NaN; continue; }
    const sum = arr.reduce((s, x) => s + x.p, 0);
    if (g === "SCORE" || g === "TOT") { for (const x of arr) x.p = NaN; continue; } // marche partiel (cotes plafonnees) : pas de normalisation fiable
    for (const x of arr) x.p /= sum;
  }
  return { sels, groups };
}

// ---------- main ----------
async function main() {
  const t0 = Date.now();
  const all = await load();
  const withOdds = all.filter((m) => m.o);
  // coupes chronologiques sur les matchs avec cotes
  const n = withOdds.length; const c1 = Math.floor(n * 0.6), c2 = Math.floor(n * 0.8);
  withOdds.forEach((m, i) => (m.sp = i < c1 ? 0 : i < c2 ? 1 : 2));
  const T1 = withOdds[c1].t, T2 = withOdds[c2].t;
  const data = all.filter((m) => m.o); // seule population utilisee
  const hasMk = data.filter((m) => m.mk).length;
  const seasons = [...new Set(data.map((m) => m.s))];
  const unparsed = new Map<string, number>();

  // ---- pre-calculs de contexte ----
  // forme par equipe dans la saison (avant le match), classement, stats de manche
  type TeamState = { res: string[]; gf: number[]; ga: number[]; pts: number; gd: number; played: number };
  const bySeason = new Map<string, M[]>();
  for (const m of data) (bySeason.get(m.s) ?? bySeason.set(m.s, []).get(m.s)!).push(m);
  const ctxOf = new Map<M, string[]>();
  const roundStats = new Map<string, { mean: number; draws: number; homeW: number; n: number }>(); // cle saison|round
  for (const m of data) {
    const k = `${m.s}|${m.r}`; const rs = roundStats.get(k) ?? { mean: 0, draws: 0, homeW: 0, n: 0 };
    rs.mean += m.hg + m.ag; rs.n++; if (m.hg === m.ag) rs.draws++; if (m.hg > m.ag) rs.homeW++; roundStats.set(k, rs);
  }
  const allRoundMeans = [...roundStats.values()].filter((r) => r.n >= 8).map((r) => r.mean / r.n).sort((a, b) => a - b);
  const q1 = allRoundMeans[Math.floor(allRoundMeans.length / 3)], q2 = allRoundMeans[Math.floor((2 * allRoundMeans.length) / 3)];
  // marge 1X2 & attentes
  const ovrs = data.map((m) => 1 / m.o![0] + 1 / m.o![1] + 1 / m.o![2]).sort((a, b) => a - b);
  const oq = [ovrs[Math.floor(ovrs.length * 0.25)], ovrs[Math.floor(ovrs.length * 0.5)], ovrs[Math.floor(ovrs.length * 0.75)]];
  for (const [season, ms] of bySeason) {
    const st = new Map<string, TeamState>();
    const get = (t: string) => st.get(t) ?? st.set(t, { res: [], gf: [], ga: [], pts: 0, gd: 0, played: 0 }).get(t)!;
    // matchs groupes par round (ordre chronologique deja garanti)
    const byRound = new Map<number, M[]>();
    for (const m of ms) (byRound.get(m.r) ?? byRound.set(m.r, []).get(m.r)!).push(m);
    const rounds = [...byRound.keys()].sort((a, b) => a - b);
    let prev: M[] | null = null;
    for (const r of rounds) {
      const rm = byRound.get(r)!;
      const rank = [...st.entries()].sort((a, b) => b[1].pts - a[1].pts || b[1].gd - a[1].gd).map(([t]) => t);
      for (const m of rm) {
        const c: string[] = [];
        const hs = get(m.h), as = get(m.a);
        const streak = (ts: TeamState) => {
          if (!ts.res.length) return null; const last = ts.res[ts.res.length - 1]; let k = 0;
          for (let i = ts.res.length - 1; i >= 0 && ts.res[i] === last; i--) k++; return `${last}${Math.min(k, 4)}`;
        };
        const sh = streak(hs), sa = streak(as);
        if (sh) c.push(`HSTREAK:${sh}`); if (sa) c.push(`ASTREAK:${sa}`);
        if (sh && sa) c.push(`BOTHSTREAK:${sh[0]}v${sa[0]}`);
        if (hs.gf.length) {
          const lg = hs.gf[hs.gf.length - 1], lc = hs.ga[hs.ga.length - 1];
          if (lg === 0) c.push("H:lastScored0"); if (lc === 0) c.push("H:lastClean"); if (lg + lc >= 5) c.push("H:lastBig"); if (lg + lc <= 1) c.push("H:lastLow");
          if (lg - lc >= 3) c.push("H:lastWin3+"); if (lc - lg >= 3) c.push("H:lastLose3+");
        }
        if (as.gf.length) {
          const lg = as.gf[as.gf.length - 1], lc = as.ga[as.ga.length - 1];
          if (lg === 0) c.push("A:lastScored0"); if (lc === 0) c.push("A:lastClean"); if (lg + lc >= 5) c.push("A:lastBig"); if (lg + lc <= 1) c.push("A:lastLow");
          if (lg - lc >= 3) c.push("A:lastWin3+"); if (lc - lg >= 3) c.push("A:lastLose3+");
        }
        const form5 = (ts: TeamState) => { const l = ts.res.slice(-5); return l.length >= 5 ? l.filter((x) => x === "W").length : -1; };
        const fh = form5(hs), fa = form5(as);
        if (fh >= 0) c.push(`HFORM5W:${fh >= 4 ? "4-5" : fh >= 2 ? "2-3" : "0-1"}`);
        if (fa >= 0) c.push(`AFORM5W:${fa >= 4 ? "4-5" : fa >= 2 ? "2-3" : "0-1"}`);
        if (rank.length >= 10 && hs.played >= 5 && as.played >= 5) {
          const rh = rank.indexOf(m.h) + 1, ra = rank.indexOf(m.a) + 1;
          const zone = (x: number) => (x <= 4 ? "top" : x >= rank.length - 3 ? "bot" : "mid");
          c.push(`RANK:${zone(rh)}v${zone(ra)}`);
          const gap = rh - ra; c.push(`RANKGAP:${gap <= -10 ? "<=-10" : gap <= -4 ? "-9..-4" : gap < 4 ? "-3..3" : gap < 10 ? "4..9" : ">=10"}`);
        }
        if (prev && prev.length >= 8) {
          const mean = prev.reduce((s, x) => s + x.hg + x.ag, 0) / prev.length;
          const dr = prev.filter((x) => x.hg === x.ag).length, hw = prev.filter((x) => x.hg > x.ag).length;
          c.push(`PREVTOT:${mean < q1 ? "low" : mean < q2 ? "mid" : "high"}`);
          c.push(`PREVDRAWS:${dr <= 1 ? "0-1" : dr <= 3 ? "2-3" : "4+"}`);
          c.push(`PREVHOMEW:${hw <= 3 ? "0-3" : hw <= 5 ? "4-5" : "6+"}`);
        }
        ctxOf.set(m, c);
      }
      for (const m of rm) { // maj etat apres la manche
        const hs = get(m.h), as = get(m.a);
        const hr = m.hg > m.ag ? "W" : m.hg === m.ag ? "D" : "L", ar = m.hg < m.ag ? "W" : m.hg === m.ag ? "D" : "L";
        hs.res.push(hr); as.res.push(ar); hs.gf.push(m.hg); hs.ga.push(m.ag); as.gf.push(m.ag); as.ga.push(m.hg);
        hs.pts += hr === "W" ? 3 : hr === "D" ? 1 : 0; as.pts += ar === "W" ? 3 : ar === "D" ? 1 : 0;
        hs.gd += m.hg - m.ag; as.gd += m.ag - m.hg; hs.played++; as.played++;
      }
      prev = rm;
    }
  }

  // ---- accumulateurs d'hypotheses ----
  const cells = new Map<string, { fam: string; acc: [Acc, Acc, Acc] }>();
  const bet = (fam: string, key: string, sp: number, s: Sel) => {
    let c = cells.get(key); if (!c) { c = { fam, acc: [newAcc(), newAcc(), newAcc()] }; cells.set(key, c); }
    add(c.acc[sp], s.o, s.p, s.hit);
  };
  const pbin = (p: number) => (Number.isFinite(p) ? `p${Math.min(Math.floor(p * 20) * 5, 95)}` : "pNA");
  const obin = (o: number) => (o < 1.2 ? "o<1.2" : o < 1.4 ? "o1.2-1.4" : o < 1.7 ? "o1.4-1.7" : o < 2 ? "o1.7-2" : o < 2.5 ? "o2-2.5" : o < 3.5 ? "o2.5-3.5" : o < 5 ? "o3.5-5" : o < 10 ? "o5-10" : "o10+");

  // ladder (precision en choisissant le favori de chaque marche au-dessus d'un seuil)
  const THR = [0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9];
  const ladder = new Map<string, Acc[][]>(); // famille -> [seuil][periode]
  const ladd = (fam: string, p: number, o: number, hit: boolean, sp: number) => {
    let L = ladder.get(fam); if (!L) { L = THR.map(() => [newAcc(), newAcc(), newAcc()]); ladder.set(fam, L); }
    THR.forEach((th, i) => { if (p >= th) add(L![i][sp], o, p, hit); });
  };

  for (const m of data) {
    const { sels, groups } = selections(m);
    const ctx = ctxOf.get(m) ?? [];
    const hr = new Date(m.t).getUTCHours(), dow = new Date(m.t).getUTCDay(), min = new Date(m.t).getUTCMinutes();
    const ovr = 1 / m.o![0] + 1 / m.o![1] + 1 / m.o![2];
    const oq4 = ovr < oq[0] ? "Q1" : ovr < oq[1] ? "Q2" : ovr < oq[2] ? "Q3" : "Q4";
    const ps = [1 / m.o![0], 1 / m.o![1], 1 / m.o![2]].map((x) => x / ovr);
    const order = [0, 1, 2].sort((a, b) => ps[b] - ps[a]);
    const gap = ps[order[0]] - ps[order[1]];
    const side = ["H", "D", "A"][order[0]];
    const gapBin = Math.min(Math.floor(gap * 100 / 4) * 4, 40);
    const exp = groups["TOT"] ? null : null; void exp;
    const base = [
      `hour:${hr}`, `dow:${dow}`, `minute10:${Math.floor(min / 10)}`, `round:${m.r}`, `rbucket:${Math.floor((m.r - 1) / 5)}`,
      `ovr1x2:${oq4}`, `fav:${side}|gap${gapBin}`, `favside:${side}`,
      `teamH:${m.h}`, `teamA:${m.a}`, `team:${m.h}`, `team:${m.a}`, `pair:${m.h}>${m.a}`,
      `odds:${m.o!.join("/")}`,
      ...ctx,
    ];
    // contexts x selections coeur
    const coreSels = sels.filter((s) => s.core);
    for (const s of sels) {
      bet("Calibration", `cal|${s.id}|${pbin(s.p)}`, m.sp, s);
      bet("CotesBande", `odd|${s.id}|${obin(s.o)}`, m.sp, s);
    }
    for (const c of base) {
      const fam = c.startsWith("hour") ? "Heures" : c.startsWith("dow") ? "Jours" : c.startsWith("minute") ? "Minute" :
        c.startsWith("round") || c.startsWith("rbucket") ? "Rounds" : c.startsWith("ovr") ? "Marge" :
        c.startsWith("fav") ? "FormeDuMarche" : c.startsWith("team") ? "Equipes" : c.startsWith("pair") ? "Duels" :
        c.startsWith("odds:") ? "CotesExactes" : c.includes("STREAK") ? "Series" : c.includes("RANK") ? "Classement" :
        c.startsWith("PREV") ? "RoundPrecedent" : "ContexteMatch";
      for (const s of coreSels) bet(fam, `${c}|${s.id}`, m.sp, s);
    }
    // marge par marche : selection favorite du marche selon la marge (qualite de cote)
    for (const [g, arr] of Object.entries(groups)) {
      if (g === "MULTI" || g === "SCORE" || g === "TOT") continue;
      const fav = arr.reduce((a, b) => (b.p > a.p ? b : a));
      if (!Number.isFinite(fav.p)) continue;
      ladd(`${g} favori du marche`, fav.p, fav.o, fav.hit, m.sp);
    }
    // multi-buts : favori brut
    if (groups["MULTI"]) { const fav = groups["MULTI"].reduce((a, b) => (b.o < a.o ? b : a)); ladd("MULTI plus petite cote", 1 / fav.o, fav.o, fav.hit, m.sp); }
    // double chance derivee (cotes theoriques avec 6 % de marge)
    const dc = [["1X", ps[0] + ps[1], m.hg >= m.ag], ["X2", ps[1] + ps[2], m.hg <= m.ag], ["12", ps[0] + ps[2], m.hg !== m.ag]] as const;
    const bestDc = dc.reduce((a, b) => (b[1] > a[1] ? b : a));
    ladd("Double chance (cote theorique)", bestDc[1], 0.94 / bestDc[1], bestDc[2], m.sp);
    for (const [name, p, hit] of dc) bet("DoubleChance", `dc|${name}|${pbin(p)}`, m.sp, { id: name, mkt: "DC", p, o: 0.94 / p, hit, core: false });
    // Dernier angle : favori 1X2 combine a la ligne +/-2.5 et a la marge
    const fav1 = groups["1X2"]?.reduce((a, b) => (b.p > a.p ? b : a));
    if (fav1) {
      const ou = groups["OU2.5"]; const un = ou?.find((x) => x.id.endsWith("Moins"))?.p;
      for (const s of [fav1]) {
        bet("Combines", `combo|fav${s.id.slice(-1)}|${oq4}|${pbin(s.p)}`, m.sp, s);
        if (un !== undefined) bet("Combines", `combo|fav${s.id.slice(-1)}|U25${un > 0.5 ? "y" : "n"}|${pbin(s.p)}`, m.sp, s);
      }
    }
  }
  void unparsed;

  // ---- evaluation des hypotheses ----
  interface Hyp { fam: string; key: string; nd: number; nv: number; nf: number; roiD: number; roiV: number; roiF: number; tD: number; tV: number; tF: number; tDV: number; tAll: number; accD: number; accV: number; accF: number; zcD: number; zcV: number; zcF: number; avgO: number; pExp: number }
  const hyps: Hyp[] = [];
  for (const [key, c] of cells) {
    const [d, v, f] = c.acc; if (d.n < 30) continue;
    const dv = merge(d, v); const al = merge(dv, f);
    hyps.push({
      fam: c.fam, key, nd: d.n, nv: v.n, nf: f.n, roiD: roi(d), roiV: roi(v), roiF: roi(f), tD: tstat(d), tV: tstat(v), tF: tstat(f), tDV: tstat(dv), tAll: tstat(al),
      accD: d.hits / d.n, accV: v.n ? v.hits / v.n : 0, accF: f.n ? f.hits / f.n : 0, zcD: zcal(d), zcV: zcal(v), zcF: zcal(f), avgO: al.sumO / al.n, pExp: al.pn ? al.sumP / al.pn : NaN,
    });
  }
  const m = hyps.length; const zB = zBonf(m);
  const fmt = (h: Hyp) => ({
    fam: h.fam, hyp: h.key, n: [h.nd, h.nv, h.nf], hit: [pc(h.accD), pc(h.accV), pc(h.accF)].map(Number), cote: Number(h.avgO.toFixed(2)),
    roi: [pc(h.roiD), pc(h.roiV), pc(h.roiF)].map(Number), t: [h.tD, h.tV, h.tF].map((x) => Number(x.toFixed(2))), tDV: Number(h.tDV.toFixed(2)), tAll: Number(h.tAll.toFixed(2)),
  });
  // profit : decouvert -> valide -> final
  const profitPromising = hyps.filter((h) => h.tD >= 2.5 && h.roiV > 0 && h.tV >= 1 && h.nv >= 15).sort((a, b) => b.tDV - a.tDV);
  const profitConfirmed = profitPromising.filter((h) => h.roiF > 0 && h.nf >= 15 && h.tAll >= zB);
  const profitBonferroniDV = hyps.filter((h) => h.tDV >= zB && h.roiV > 0).sort((a, b) => b.tDV - a.tDV);
  // calibration (utile pour predire meme sans profit) : ecart hits-attendu stable de signe sur 3 periodes
  const calStable = hyps.filter((h) => Number.isFinite(h.pExp) && Math.abs(h.zcD) >= 3 && Math.sign(h.zcD) === Math.sign(h.zcV) && Math.abs(h.zcV) >= 1.5 && h.nv >= 15)
    .sort((a, b) => Math.abs(b.zcD) + Math.abs(b.zcV) - (Math.abs(a.zcD) + Math.abs(a.zcV)))
    .map((h) => ({ ...fmt(h), zcal: [h.zcD, h.zcV, h.zcF].map((x) => Number(x.toFixed(2))), attendu: Number(pc(h.pExp)), sens: h.zcD > 0 ? "plus souvent que la cote" : "moins souvent que la cote" }));
  const famCount: Record<string, number> = {};
  for (const h of hyps) famCount[h.fam] = (famCount[h.fam] ?? 0) + 1;
  // faux positifs attendus sans aucun vrai effet : P(t>=2.5)*m
  const expectedFalse = m * pOneSided(2.5);

  // echelle de precision
  const ladderOut = [...ladder.entries()].map(([fam, L]) => ({
    fam,
    rows: THR.map((th, i) => {
      const [d, v, f] = L[i]; const all = merge(merge(d, v), f);
      return { seuil: th, n: all.n, precision: all.n ? Number(pc(all.hits / all.n)) : null, parPeriode: [d, v, f].map((a) => (a.n ? Number(pc(a.hits / a.n)) : null)), coteMoy: all.n ? Number((all.sumO / all.n).toFixed(2)) : null, roi: all.n ? Number(pc(roi(all))) : null };
    }).filter((r) => r.n >= 30),
  }));

  // ---- tests speciaux ----
  const special: Record<string, unknown> = {};
  // 1. repetition de resultats entre saisons (meme duel, meme round)
  {
    const byKey = new Map<string, number[]>();
    for (const x of data) (byKey.get(`${x.h}>${x.a}`) ?? byKey.set(`${x.h}>${x.a}`, []).get(`${x.h}>${x.a}`)!).push(x.hg * 10 + x.ag);
    let same = 0, pairs = 0; const freq = new Map<number, number>(); let tot = 0;
    for (const x of data) { freq.set(x.hg * 10 + x.ag, (freq.get(x.hg * 10 + x.ag) ?? 0) + 1); tot++; }
    let exp = 0; for (const f of freq.values()) exp += (f / tot) ** 2;
    for (const arr of byKey.values()) for (let i = 0; i < arr.length; i++) for (let j = i + 1; j < arr.length; j++) { pairs++; if (arr[i] === arr[j]) same++; }
    special.memeDuelMemeScore = { paires: pairs, identiques: Number(pc(same / pairs, 2)), attenduHasard: Number(pc(exp, 2)) };
  }
  // 2. autocorrelation par round (buts moyens, nuls, victoires domicile)
  {
    const series = new Map<string, { mean: number; dr: number; hw: number; n: number; r: number }[]>();
    for (const [k, rs] of roundStats) { const [s, r] = k.split("|"); if (rs.n < 8) continue; (series.get(s) ?? series.set(s, []).get(s)!).push({ mean: rs.mean / rs.n, dr: rs.draws / rs.n, hw: rs.homeW / rs.n, n: rs.n, r: Number(r) }); }
    const ac = (key: "mean" | "dr" | "hw", lag: number) => {
      const xs: number[] = [], ys: number[] = [];
      for (const arr of series.values()) { arr.sort((a, b) => a.r - b.r); for (let i = lag; i < arr.length; i++) { if (arr[i].r - arr[i - lag].r !== lag) continue; xs.push(arr[i - lag][key]); ys.push(arr[i][key]); } }
      const n = xs.length; if (n < 30) return null;
      const mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
      let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; syy += (ys[i] - my) ** 2; }
      const r = sxy / Math.sqrt(sxx * syy); return { n, r: Number(r.toFixed(3)), z: Number((r * Math.sqrt(n)).toFixed(2)) };
    };
    special.autocorrelationManches = { buts: [1, 2, 3].map((l) => ac("mean", l)), nuls: [1, 2, 3].map((l) => ac("dr", l)), victoiresDomicile: [1, 2, 3].map((l) => ac("hw", l)) };
    // surdispersion : variance observee des buts moyens par manche vs variance attendue
    const means = [...series.values()].flat().map((x) => x.mean); const mu = means.reduce((a, b) => a + b, 0) / means.length;
    const varObs = means.reduce((a, b) => a + (b - mu) ** 2, 0) / means.length;
    const goalsVar = data.reduce((a, x) => a + (x.hg + x.ag - mu) ** 2, 0) / data.length;
    special.surdispersionManches = { varianceObservee: Number(varObs.toFixed(4)), varianceAttendueSiIndependant: Number((goalsVar / 10).toFixed(4)), ratio: Number((varObs / (goalsVar / 10)).toFixed(3)) };
  }
  // 3. cotes exactes repetees : le jeu reutilise-t-il les memes cotes pour des resultats differents ?
  {
    const grp = new Map<string, number[]>();
    for (const x of data) { const k = x.o!.join("/"); (grp.get(k) ?? grp.set(k, []).get(k)!).push(x.hg > x.ag ? 0 : x.hg === x.ag ? 1 : 2); }
    const big = [...grp.entries()].filter(([, v]) => v.length >= 40);
    special.cotesExactesRepetees = { combinaisonsDistinctes: grp.size, avecAuMoins40Matchs: big.length };
  }
  // 4. dependance score precedent du meme duel
  {
    const last = new Map<string, M>(); let nn = 0, sameRes = 0, sameDraw = 0; const resOf = (x: M) => (x.hg > x.ag ? 0 : x.hg === x.ag ? 1 : 2);
    const f = [0, 0, 0]; for (const x of data) f[resOf(x)]++; const pr = f.map((v) => v / data.length); const expSame = pr.reduce((a, b) => a + b * b, 0);
    for (const x of data) { const k = `${x.h}>${x.a}`; const p = last.get(k); if (p) { nn++; if (resOf(p) === resOf(x)) sameRes++; } last.set(k, x); }
    special.memeDuelMemeResultat = { n: nn, observe: Number(pc(sameRes / nn)), attenduHasard: Number(pc(expSame)), z: Number(((sameRes / nn - expSame) / Math.sqrt((expSame * (1 - expSame)) / nn)).toFixed(2)) }; void sameDraw;
  }
  // 5. repartition globale
  special.global = (() => {
    const g = { n: data.length, home: 0, draw: 0, away: 0, tot: 0, o25: 0, btts: 0 };
    for (const x of data) { if (x.hg > x.ag) g.home++; else if (x.hg === x.ag) g.draw++; else g.away++; g.tot += x.hg + x.ag; if (x.hg + x.ag > 2.5) g.o25++; if (x.hg && x.ag) g.btts++; }
    return { n: g.n, home: Number(pc(g.home / g.n)), draw: Number(pc(g.draw / g.n)), away: Number(pc(g.away / g.n)), butsMoy: Number((g.tot / g.n).toFixed(3)), over25: Number(pc(g.o25 / g.n)), btts: Number(pc(g.btts / g.n)) };
  })();

  const report = {
    generatedAt: new Date().toISOString(), secondes: Math.round((Date.now() - t0) / 1000),
    donnees: { matchsAvecCotes: data.length, avecMarches: hasMk, saisons: seasons.length, decouverte: c1, validation: c2 - c1, final: n - c2, finDecouverte: new Date(T1).toISOString(), finValidation: new Date(T2).toISOString() },
    protocole: { hypothesesTestees: m, seuilBonferroniZ: Number(zB.toFixed(2)), fauxPositifsAttendusSansAucunEffet_t25: Number(expectedFalse.toFixed(1)), parFamille: famCount },
    profit: {
      confirmesTroisPeriodes: profitConfirmed.slice(0, 40).map(fmt),
      prometteurs: profitPromising.slice(0, 60).map(fmt),
      nbPrometteurs: profitPromising.length, nbConfirmes: profitConfirmed.length,
      bonferroniDecouverteValidation: profitBonferroniDV.slice(0, 30).map(fmt),
    },
    calibrationStable: { nb: calStable.length, top: calStable.slice(0, 60) },
    echellePrecision: ladderOut,
    tests: special,
  };
  console.log(JSON.stringify(report, null, 1).slice(0, 60000));
  if (process.env.STUDY_SYNTH) return;
  const sql = neon(process.env.DATABASE_URL!);
  await sql`CREATE TABLE IF NOT EXISTS study_reports (id BIGSERIAL PRIMARY KEY, generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), report JSONB NOT NULL)`;
  await sql`INSERT INTO study_reports (report) VALUES (${JSON.stringify(report)}::jsonb)`;
  console.log("Rapport enregistre dans Neon (study_reports).");
}
main().then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });
