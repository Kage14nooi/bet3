// "Pistes a gros gain" : on repere les strategies a grosse cote (>= 4) qui ont l'air gagnantes sur les 3 periodes, on les FIGE (table Neon
// candidate_signals), puis a chaque relance on les juge uniquement sur les matchs jou es APRES la date de gel (vrai test hors echantillon).
// Signaux : uniquement ceux calculables en direct a partir des cotes du match (pour pouvoir les afficher sur les matchs a venir).
//   npx tsx scripts/study-candidates.ts            (1re fois : gel ; ensuite : suivi)   FORCE_REFREEZE=1 pour refiger   STUDY_SYNTH=1 pour tester
import { neon } from "@neondatabase/serverless";

interface M { s: string; r: number; t: number; h: string; a: string; o: [number, number, number] | null; hg: number; ag: number; mk: Record<string, Record<string, number>> | null; tot: number }
function synth(): M[] {
  const out: M[] = []; let t = Date.UTC(2026, 0, 1); const teams = Array.from({ length: 20 }, (_, i) => "T" + i);
  const pk = [0.05, 0.13, 0.22, 0.25, 0.2, 0.12, 0.03]; const odds = pk.map((p) => 1 / (p * 1.12));
  for (let se = 0; se < 8; se++) for (let r = 1; r <= 38; r++) { t += 120000; for (let k = 0; k < 10; k++) { let u = Math.random(), tot = 0; while (tot < 6 && u > pk[tot]) { u -= pk[tot]; tot++; } const hg = Math.floor(tot / 2), ag = tot - hg;
    const c = (a: number) => Math.round(a * 100) / 100;
    out.push({ s: "S" + se, r, t, h: teams[(k + r) % 20], a: teams[(k + r + 7) % 20], o: [2.1 + Math.random(), 3.3, 3.4 + Math.random()], hg, ag, tot: 0,
      mk: { "+/-": { "< 1.5": 5.7, "> 1.5": 1.13, "< 2.5": 2.5, "> 2.5": 1.5, "< 3.5": 1.49, "> 3.5": 2.57 }, "G/NG": { Non: 1.96, Oui: 1.82 }, "Total de buts": Object.fromEntries(odds.map((o, i) => [String(i), c(o)])),
        "Score exact": { "1-0": 10.9, "1-1": 9.8, "2-1": 11.2 } } }); } }
  return out;
}
async function load(): Promise<M[]> {
  if (process.env.STUDY_SYNTH) return synth();
  const sql = neon(process.env.DATABASE_URL!);
  const rows = await sql`SELECT season_id s, round_number r, round_starts_at t, home_team h, away_team a, opening_odds_home o1, opening_odds_draw ox, opening_odds_away o2,
    home_goals hg, away_goals ag, markets m FROM vfl_matches WHERE home_goals IS NOT NULL AND away_goals IS NOT NULL ORDER BY round_starts_at, home_team, away_team`;
  return rows.map((x) => ({ s: String(x.s), r: Number(x.r), t: new Date(x.t as string).getTime(), h: String(x.h), a: String(x.a), o: x.o1 && x.ox && x.o2 ? [Number(x.o1), Number(x.ox), Number(x.o2)] : null, hg: Number(x.hg), ag: Number(x.ag), mk: (x.m as M["mk"]) ?? null, tot: 0 }));
}

const pc = (x: number, d = 1) => Number((x * 100).toFixed(d));
interface Ctx { p1: number; pX: number; p2: number; pfav: number; ovr: number; ou15: number; ou25: number; ou35: number; btts: number; expTot: number; round: number; hour: number }
export const SIGNALS: { name: string; f: (c: Ctx) => boolean }[] = [
  { name: "dom>=50%", f: (c) => c.p1 >= 0.5 }, { name: "dom>=60%", f: (c) => c.p1 >= 0.6 }, { name: "dom>=70%", f: (c) => c.p1 >= 0.7 },
  { name: "ext>=40%", f: (c) => c.p2 >= 0.4 }, { name: "ext>=50%", f: (c) => c.p2 >= 0.5 },
  { name: "nul>=28%", f: (c) => c.pX >= 0.28 }, { name: "nul<=22%", f: (c) => c.pX <= 0.22 },
  { name: "favori<45%", f: (c) => c.pfav < 0.45 }, { name: "favori>=60%", f: (c) => c.pfav >= 0.6 }, { name: "favori>=70%", f: (c) => c.pfav >= 0.7 },
  { name: "ecart1-2<10pts", f: (c) => Math.abs(c.p1 - c.p2) < 0.1 }, { name: "ecart1-2>40pts", f: (c) => Math.abs(c.p1 - c.p2) > 0.4 },
  { name: "+1,5>=85%", f: (c) => c.ou15 >= 0.85 }, { name: "+1,5>=90%", f: (c) => c.ou15 >= 0.9 }, { name: "+1,5<80%", f: (c) => c.ou15 < 0.8 },
  { name: "+2,5>=60%", f: (c) => c.ou25 >= 0.6 }, { name: "+2,5<45%", f: (c) => c.ou25 < 0.45 },
  { name: "+3,5>=35%", f: (c) => c.ou35 >= 0.35 }, { name: "+3,5<20%", f: (c) => c.ou35 < 0.2 },
  { name: "BTTS>=55%", f: (c) => c.btts >= 0.55 }, { name: "BTTS<45%", f: (c) => c.btts < 0.45 },
  { name: "marge1X2>=6,5%", f: (c) => c.ovr >= 1.065 }, { name: "marge1X2<=5,5%", f: (c) => c.ovr <= 1.055 },
  { name: "buts attendus>=3,2", f: (c) => c.expTot >= 3.2 }, { name: "buts attendus<=2,7", f: (c) => c.expTot <= 2.7 },
  { name: "round<=8", f: (c) => c.round <= 8 }, { name: "round 9-29", f: (c) => c.round >= 9 && c.round <= 29 }, { name: "round>=30", f: (c) => c.round >= 30 },
  { name: "heure paire", f: (c) => c.hour % 2 === 0 }, { name: "round pair", f: (c) => c.round % 2 === 0 },
];
interface Sel { id: string; o: number; hit: boolean }
function sels(m: M): Sel[] {
  const out: Sel[] = []; const tot = m.tot; const mk = m.mk ?? {}; const ok = (o: number) => Number.isFinite(o) && o > 1.0 && o <= 100;
  if (m.o) { if (ok(m.o[0])) out.push({ id: "1X2|1", o: m.o[0], hit: m.hg > m.ag }); if (ok(m.o[1])) out.push({ id: "1X2|X", o: m.o[1], hit: m.hg === m.ag }); if (ok(m.o[2])) out.push({ id: "1X2|2", o: m.o[2], hit: m.hg < m.ag }); }
  for (const [k, o] of Object.entries(mk["Total de buts"] ?? {})) { const v = Number(k); if (ok(o)) out.push({ id: "TOT|" + k, o, hit: v >= 6 ? tot >= 6 : tot === v }); }
  for (const [k, o] of Object.entries(mk["+/-"] ?? {})) { const q = k.match(/([<>])\s*(\d+(?:\.\d+)?)/); if (!q || !ok(o)) continue; const L = Number(q[2]), ov = q[1] === ">"; out.push({ id: "OU" + L + "|" + (ov ? "Plus" : "Moins"), o, hit: ov ? tot > L : tot < L }); }
  for (const [k, o] of Object.entries(mk["Multi-Buts"] ?? {})) { if (!ok(o)) continue; const sup = k.match(/sup[ée]rieur [àa] (\d+)/i); if (sup) out.push({ id: "MULTI|>" + sup[1], o, hit: tot > Number(sup[1]) }); }
  for (const [k, o] of Object.entries(mk["Score exact"] ?? {})) { const q = k.match(/^(\d+)-(\d+)$/); if (q && ok(o)) out.push({ id: "SCORE|" + k, o, hit: Number(q[1]) === m.hg && Number(q[2]) === m.ag }); }
  return out;
}
function ctxOf(m: M): Ctx | null {
  const mk = m.mk; if (!m.o || !mk) return null; const q = m.o.map((o) => 1 / o); const ov = q[0] + q[1] + q[2];
  const ou = (L: number) => { const a = mk["+/-"]?.[`> ${L}`], b = mk["+/-"]?.[`< ${L}`]; return a > 1 && b > 1 ? (1 / a) / (1 / a + 1 / b) : NaN; };
  const g = mk["G/NG"]; const tt = mk["Total de buts"]; let exp = NaN; if (tt && [0, 1, 2, 3, 4, 5, 6].every((k) => tt[String(k)] > 1)) { const r = [0, 1, 2, 3, 4, 5, 6].map((k) => 1 / tt[String(k)]); const s = r.reduce((a, b) => a + b, 0); exp = r.reduce((a, x, k) => a + (x / s) * k, 0); }
  return { p1: q[0] / ov, pX: q[1] / ov, p2: q[2] / ov, pfav: Math.max(q[0], q[2]) / ov, ovr: ov, ou15: ou(1.5), ou25: ou(2.5), ou35: ou(3.5), btts: g?.Oui > 1 && g?.Non > 1 ? (1 / g.Oui) / (1 / g.Oui + 1 / g.Non) : NaN, expTot: exp, round: m.r, hour: new Date(m.t).getUTCHours() };
}
const nameOf = (cb: number[]) => cb.map((s) => SIGNALS[s].name);
interface Acc { n: number; h: number; sp: number; sp2: number }
const nA = (): Acc => ({ n: 0, h: 0, sp: 0, sp2: 0 });
const add = (a: Acc, o: number, hit: boolean) => { const p = hit ? o - 1 : -1; a.n++; if (hit) a.h++; a.sp += p; a.sp2 += p * p; };
const roi = (a: Acc) => (a.n ? a.sp / a.n : 0);
const tstat = (a: Acc) => { if (a.n < 2) return 0; const mu = a.sp / a.n, v = a.sp2 / a.n - mu * mu; return v > 0 ? mu / Math.sqrt(v / a.n) : 0; };
const ci = (a: Acc) => { if (a.n < 2) return null; const mu = a.sp / a.n, se = Math.sqrt(Math.max(0, a.sp2 / a.n - mu * mu) / a.n); return [pc(mu - 1.96 * se), pc(mu + 1.96 * se)]; };
const fm = (a: Acc) => ({ paris: a.n, gagnes: a.h, reussite: a.n ? pc(a.h / a.n) : null, roi: a.n ? pc(roi(a)) : null, ic95: ci(a) });

interface Cand { bet: string; signals: string[] }
// Cherche les pistes sur les donnees <= cutoff (periodes 60/20/20 de ces donnees) : ROI > 0 sur les 3 periodes, t groupe >= 2.
function scan(D: M[], ctxs: Ctx[], entries: Map<string, { o: number; h: boolean }>[], permute: boolean): { cand: Cand; stats: Acc[]; t: number }[] {
  const n = D.length; const c1 = Math.floor(n * 0.6), c2 = Math.floor(n * 0.8); const spOf = (i: number) => (i < c1 ? 0 : i < c2 ? 1 : 2);
  const cnt = new Map<string, { n: number; h: number }>(); for (const e of entries) for (const [id, v] of e) { const c = cnt.get(id) ?? { n: 0, h: 0 }; c.n++; c.h += v.h ? 1 : 0; cnt.set(id, c); }
  const bets = [...cnt.entries()].filter(([, c]) => c.n >= 300 && c.h >= 25).map(([id]) => id).sort();
  const perm = Array.from({ length: n }, (_, i) => i); if (permute) for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  const mask = SIGNALS.map((s) => ctxs.map((c) => s.f(c)));
  const combos: number[][] = [[]]; for (let a = 0; a < SIGNALS.length; a++) { combos.push([a]); for (let b = a + 1; b < SIGNALS.length; b++) { combos.push([a, b]); for (let c = b + 1; c < SIGNALS.length; c++) combos.push([a, b, c]); } }
  const found: { cand: Cand; stats: Acc[]; t: number }[] = [];
  for (const cb of combos) {
    const idx: number[] = []; for (let i = 0; i < n; i++) if (cb.every((s) => mask[s][i])) idx.push(i); if (idx.length < 150) continue;
    for (const b of bets) { const st = [nA(), nA(), nA()]; for (const i of idx) { const v = entries[permute ? perm[i] : i].get(b); if (v) add(st[spOf(i)], v.o, v.h); }
      if (st.some((x) => x.n < 40 || x.h < 3)) continue; if (st.some((x) => roi(x) <= 0)) continue; const tot = st.reduce((a, x) => ({ n: a.n + x.n, h: a.h + x.h, sp: a.sp + x.sp, sp2: a.sp2 + x.sp2 }), nA());
      const t = tstat(tot); if (t >= 2 && tot.h >= 20 && cb.length > 0) found.push({ cand: { bet: b, signals: nameOf(cb) }, stats: [...st, tot], t }); }
  }
  return found.sort((a, b) => b.t - a.t);
}

async function main() {
  const t0 = Date.now(); const all = await load(); const D = all.filter((m) => m.o && m.mk); D.forEach((m) => (m.tot = m.hg + m.ag));
  const sql = process.env.STUDY_SYNTH ? null : neon(process.env.DATABASE_URL!);
  if (sql) await sql`CREATE TABLE IF NOT EXISTS candidate_signals (id BIGSERIAL PRIMARY KEY, frozen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), cutoff_at TIMESTAMPTZ NOT NULL, bet TEXT NOT NULL, signals JSONB NOT NULL, freeze_stats JSONB NOT NULL, active BOOLEAN NOT NULL DEFAULT TRUE)`;
  const existing = sql && !process.env.FORCE_REFREEZE ? await sql`SELECT id, cutoff_at, bet, signals, freeze_stats FROM candidate_signals WHERE active ORDER BY id` : [];
  const report: Record<string, unknown> = { generatedAt: new Date().toISOString() };

  if (!existing.length) {
    // ---------- GEL ----------
    const ctxs = D.map((m) => ctxOf(m)!); const entries = D.map((m) => { const mp = new Map<string, { o: number; h: boolean }>(); for (const s of sels(m)) if (s.o >= 4) mp.set(s.id, { o: s.o, h: s.hit }); return mp; });
    const found = scan(D, ctxs, entries, false); const nullRuns = [0, 1, 2, 3, 4].map(() => scan(D, ctxs, entries, true)); const nulls = nullRuns.map((s) => s.length);
    report.meilleurScore_t = { reel: found[0] ? Number(found[0].t.toFixed(2)) : null, hasardPur: nullRuns.map((s) => (s[0] ? Number(s[0].t.toFixed(2)) : null)),
      lecture: "Si le meilleur score reel n'est pas nettement au-dessus du meilleur score du hasard pur, la meilleure piste n'est pas meilleure que ce que la chance produit toute seule." };
    const TOP = found.slice(0, 40); const cutoff = new Date(D[D.length - 1].t).toISOString();
    report.mode = "gel"; report.donnees = { matchs: D.length, dernierMatchGele: cutoff }; report.pistesTrouvees = found.length; report.pistesTrouvees_hasardPur = nulls;
    report.lecture = "Si le hasard pur trouve autant de pistes que les vraies donnees, ces pistes sont probablement du hasard : seul le suivi en direct (matchs apres le gel) tranchera.";
    report.pistesGelees = TOP.map((f) => ({ pari: f.cand.bet, signaux: f.cand.signals, decouverte: fm(f.stats[0]), validation: fm(f.stats[1]), final: fm(f.stats[2]), total: fm(f.stats[3]), t: Number(f.t.toFixed(2)) }));
    if (sql) for (const f of TOP) await sql`INSERT INTO candidate_signals (cutoff_at, bet, signals, freeze_stats) VALUES (${cutoff}::timestamptz, ${f.cand.bet}, ${JSON.stringify(f.cand.signals)}::jsonb, ${JSON.stringify({ decouverte: fm(f.stats[0]), validation: fm(f.stats[1]), final: fm(f.stats[2]), total: fm(f.stats[3]), t: f.t })}::jsonb)`;
  } else {
    // ---------- SUIVI : seulement les matchs apres la date de gel ----------
    const cutoff = new Date(existing[0].cutoff_at as string).getTime(); const F = D.filter((m) => m.t > cutoff);
    const ctxs = F.map((m) => ctxOf(m)!); const ents = F.map((m) => { const mp = new Map<string, { o: number; h: boolean }>(); for (const s of sels(m)) mp.set(s.id, { o: s.o, h: s.hit }); return mp; });
    const idxOf = (nm: string) => SIGNALS.findIndex((s) => s.name === nm);
    const rows = existing.map((c) => { const sg = (c.signals as string[]).map(idxOf); const base = nA(); const st = nA();
      F.forEach((_, i) => { const v = ents[i].get(c.bet as string); if (!v || v.o < 4) return; add(base, v.o, v.h); if (sg.every((s) => s >= 0 && SIGNALS[s].f(ctxs[i]))) add(st, v.o, v.h); });
      const tt = tstat(st); return { pari: c.bet, signaux: c.signals, gel: (c.freeze_stats as { total: unknown; t: number }).total, suivi: fm(st), memeParisSansFiltre: fm(base), t_suivi: Number(tt.toFixed(2)) }; });
    const withN = rows.filter((r) => r.suivi.paris >= 30);
    const pooled = withN.reduce((a, r) => ({ n: a.n + r.suivi.paris, h: a.h + r.suivi.gagnes, sp: a.sp + (r.suivi.roi ?? 0) / 100 * r.suivi.paris, sp2: 0 }), nA());
    report.mode = "suivi"; report.matchsApresGel = F.length; report.dateGel = new Date(cutoff).toISOString(); report.pistesSuivies = rows.length; report.pistesAvecAssez30Paris = withN.length;
    report.roiGroupe = { paris: pooled.n, roi: pooled.n ? pc(pooled.sp / pooled.n) : null, note: "toutes les pistes avec >= 30 paris apres le gel, regroupees (les pistes se recoupent : indicatif)" };
    report.pistesGagnantesApresGel = withN.filter((r) => (r.suivi.roi ?? -1) > 0).length;
    report.detail = rows.sort((a, b) => (b.suivi.roi ?? -999) - (a.suivi.roi ?? -999));
  }
  report.secondes = Math.round((Date.now() - t0) / 1000);
  console.log(JSON.stringify(report, null, 1).slice(0, 50000));
  if (!sql) return;
  await sql`CREATE TABLE IF NOT EXISTS study_reports (id BIGSERIAL PRIMARY KEY, generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), report JSONB NOT NULL)`;
  await sql`INSERT INTO study_reports (report) VALUES (${JSON.stringify({ kind: "candidates", ...report })}::jsonb)`;
  console.log("Rapport candidates enregistre.");
}
main().then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });
