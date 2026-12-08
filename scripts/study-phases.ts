// Etude des "phases" : le jeu change-t-il de comportement par periodes (regulier / irregulier) ?
// 1) Surdispersion : les ecarts aux cotes sur des fenetres de rounds varient-ils plus que le hasard ne le permet ?
// 2) Persistance : une fenetre "anormale" est-elle suivie d'une fenetre anormale dans le meme sens ?
// 3) Position dans la saison et heure : le comportement depend-il du round (1 a 38) ou de l'heure ?
// 4) Les schemas miroir marchent-ils mieux en phase reguliere ?
// Cibles : 1X2 (domicile, nul, exterieur, favori) et total >= 5 / >= 6, toujours contre les cotes.
//   npx tsx --env-file=.env.local scripts/study-phases.ts      (lecture seule)   |   STUDY_SYNTH=1 pour tester sans reseau
import { neon } from "@neondatabase/serverless";

interface M { s: string; r: number; t: number; h: string; a: string; o: [number, number, number] | null; o4: number | null; hg: number; ag: number }
function synth(): M[] {
  const T = Array.from({ length: 20 }, (_, i) => "T" + i); const out: M[] = []; let t = Date.UTC(2026, 0, 1);
  for (let se = 0; se < 60; se++) for (let r = 1; r <= 38; r++) { t += 120000; const sh = [...T].sort(() => Math.random() - 0.5);
    for (let k = 0; k < 10; k++) out.push({ s: "S" + se, r, t, h: sh[k], a: sh[10 + k], o: [2.6667, 4, 2.6667], o4: 5.3333, hg: Math.floor(Math.random() * 4), ag: Math.floor(Math.random() * 4) }); }
  return out;
}
async function load(): Promise<M[]> {
  if (process.env.STUDY_SYNTH) return synth();
  const sql = neon(process.env.DATABASE_URL!);
  const rows = await sql`SELECT season_id s, round_number r, round_starts_at t, home_team h, away_team a, opening_odds_home o1, opening_odds_draw ox, opening_odds_away o2,
    home_goals hg, away_goals ag, markets->'Multi-Buts'->>'Le total de buts est supérieur à 4' o4
    FROM vfl_matches WHERE home_goals IS NOT NULL AND away_goals IS NOT NULL AND opening_odds_home IS NOT NULL ORDER BY round_starts_at, home_team, away_team`;
  return rows.map((x) => ({ s: String(x.s), r: Number(x.r), t: new Date(x.t as string).getTime(), h: String(x.h), a: String(x.a),
    o: [Number(x.o1), Number(x.ox), Number(x.o2)], o4: x.o4 ? Number(x.o4) : null, hg: Number(x.hg), ag: Number(x.ag) }));
}
const erf = (x: number) => { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x);
  return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); };
const pOne = (z: number) => 0.5 * (1 - erf(z / Math.SQRT2));
function zBonf(m: number) { let lo = 0, hi = 12; for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (pOne(mid) > 0.05 / m) lo = mid; else hi = mid; } return hi; }
const mean = (a: number[]) => a.reduce((s, x) => s + x, 0) / (a.length || 1);
const variance = (a: number[]) => { const m = mean(a); return mean(a.map((x) => (x - m) ** 2)); };
const corr = (a: number[], b: number[]) => { const ma = mean(a), mb = mean(b); let sab = 0, sa = 0, sb = 0; a.forEach((x, i) => { sab += (x - ma) * (b[i] - mb); sa += (x - ma) ** 2; sb += (b[i] - mb) ** 2; }); return sab / Math.sqrt(sa * sb || 1); };

const METRICS = ["dom", "nul", "ext", "fav", "T5", "T6"] as const; type Met = (typeof METRICS)[number];
interface Ob { y: number; p: number }
interface Row { m: M; ob: Record<Met, Ob>; z: number }

const sw = (s: string) => s.replace(/[WL]/g, (c) => (c === "W" ? "l" : "w")).toUpperCase();

async function main() {
  const M = await load(); console.log(`Matchs : ${M.length}`);
  let s5 = 0, sp5 = 0, s6 = 0; for (const m of M) { if (m.o4) { s5 += m.hg + m.ag >= 5 ? 1 : 0; sp5 += 1 / m.o4; } s6 += m.hg + m.ag >= 6 ? 1 : 0; }
  const c5 = sp5 ? s5 / sp5 : 1, rate5 = M.filter((m) => m.hg + m.ag >= 5).length / M.length;
  const p5of = (m: M) => Math.min(0.9, m.o4 ? c5 / m.o4 : rate5); let sumP5 = 0; for (const m of M) sumP5 += p5of(m); const r65 = s6 / sumP5;
  const rows: Row[] = M.map((m) => {
    const q = m.o!.map((x) => 1 / x); const s = q[0] + q[1] + q[2]; const p = q.map((x) => x / s); const tot = m.hg + m.ag;
    const favHome = p[0] >= p[2]; const pf = Math.max(p[0], p[2]); const favWon = favHome ? m.hg > m.ag : m.ag > m.hg;
    return { m, z: 0, ob: { dom: { y: m.hg > m.ag ? 1 : 0, p: p[0] }, nul: { y: m.hg === m.ag ? 1 : 0, p: p[1] }, ext: { y: m.hg < m.ag ? 1 : 0, p: p[2] },
      fav: { y: favWon ? 1 : 0, p: pf }, T5: { y: tot >= 5 ? 1 : 0, p: p5of(m) }, T6: { y: tot >= 6 ? 1 : 0, p: Math.min(0.9, p5of(m) * r65) } } };
  });
  const zOf = (rs: Row[], k: Met) => { let d = 0, v = 0; for (const r of rs) { d += r.ob[k].y - r.ob[k].p; v += r.ob[k].p * (1 - r.ob[k].p); } return v > 0 ? d / Math.sqrt(v) : 0; };

  // regroupement par round (saison + numero)
  const byRound: Row[][] = []; { let cur: Row[] = [], key = ""; for (const r of rows) { const k = r.m.s + "#" + r.m.r; if (k !== key) { if (cur.length) byRound.push(cur); cur = []; key = k; } cur.push(r); } if (cur.length) byRound.push(cur); }
  console.log(`Rounds : ${byRound.length}`);

  // ---- 1 + 2 : surdispersion et persistance sur fenetres de W rounds
  console.log("\n=== 1. Surdispersion : variance des ecarts (z) par fenetre de W rounds. Hasard pur = 1.00 ===");
  const persist: string[] = [];
  for (const W of [1, 3, 10, 38]) {
    const wins: Row[][] = []; for (let i = 0; i + W <= byRound.length; i += W) wins.push(byRound.slice(i, i + W).flat());
    const k = wins.length; const se = Math.sqrt(2 / (k - 1)); const line: string[] = [];
    for (const met of METRICS) {
      const zs = wins.map((w) => zOf(w, met)); const v = variance(zs); const c = corr(zs.slice(0, -1), zs.slice(1));
      line.push(`${met} ${v.toFixed(2)}${Math.abs(v - 1) > 3 * se ? "*" : ""}`);
      persist.push(`  fenetre ${W} round(s) · ${met} : autocorrelation ${c >= 0 ? "+" : ""}${c.toFixed(3)} (bruit ±${(1.96 / Math.sqrt(k)).toFixed(3)})${Math.abs(c) > 1.96 / Math.sqrt(k) ? "  <== hors bruit" : ""}`);
    }
    console.log(`  fenetre ${String(W).padStart(2)} round(s) · ${k} fenetres : ${line.join(" | ")}   (* = hors hasard a 3 sigmas)`);
  }
  console.log("\n=== 2. Persistance : une fenetre anormale est-elle suivie de la meme anomalie ? ===");
  persist.forEach((l) => console.log(l));

  // ---- 3 : position dans la saison et heure
  console.log("\n=== 3. Position dans la saison (round 1..38) et heure (UTC) : ecarts aux cotes ===");
  const tests: { nom: string; z: number; n: number; z1: number; z2: number }[] = [];
  const half = (rs: Row[]) => [rs.slice(0, rs.length >> 1), rs.slice(rs.length >> 1)];
  const grp = (nom: string, rs: Row[]) => { if (rs.length < 150) return; const [a, b] = half(rs); for (const met of METRICS) tests.push({ nom: `${nom} · ${met}`, z: zOf(rs, met), n: rs.length, z1: zOf(a, met), z2: zOf(b, met) }); };
  const maxR = Math.max(...rows.map((r) => r.m.r));
  for (let r = 1; r <= maxR; r++) grp(`round ${r}`, rows.filter((x) => x.m.r === r));
  for (const [lo, hi] of [[1, 5], [6, 12], [13, 19], [20, 26], [27, 33], [34, 38]]) grp(`rounds ${lo}-${hi}`, rows.filter((x) => x.m.r >= lo && x.m.r <= hi));
  for (let h = 0; h < 24; h++) grp(`heure ${h}h`, rows.filter((x) => new Date(x.m.t).getUTCHours() === h));
  const zB = zBonf(tests.length);
  console.log(`  ${tests.length} tests, seuil Bonferroni |z| > ${zB.toFixed(2)}, faux positifs attendus a |z|>3 : ${(tests.length * 2 * pOne(3)).toFixed(1)}`);
  const top = [...tests].sort((a, b) => Math.abs(b.z) - Math.abs(a.z)).slice(0, 12);
  top.forEach((t) => console.log(`  ${t.z >= 0 ? "+" : ""}${t.z.toFixed(2)} | ${t.nom} (n=${t.n}) moities ${t.z1.toFixed(1)}/${t.z2.toFixed(1)}${Math.abs(t.z) > zB && Math.sign(t.z1) === Math.sign(t.z2) ? "  <== SURVIT" : ""}`));

  // ---- 4 : miroirs selon la phase (reguliere = fenetre precedente de 10 rounds sans anomalie)
  console.log("\n=== 4. Schemas miroir selon la phase (regulier = les 10 rounds precedents ont |z|<1.5 sur dom, nul, T5) ===");
  const st = new Map<string, string[]>(); const res = new Map<string, { n: number; d: number; v: number }>();
  const addr = (key: string, y: number, p: number) => { const a = res.get(key) ?? { n: 0, d: 0, v: 0 }; a.n++; a.d += y - p; a.v += p * (1 - p); res.set(key, a); };
  const phaseOf = (ri: number): "regulier" | "irregulier" | null => { if (ri < 10) return null; const w = byRound.slice(ri - 10, ri).flat();
    return ["dom", "nul", "T5"].every((k) => Math.abs(zOf(w, k as Met)) < 1.5) ? "regulier" : "irregulier"; };
  byRound.forEach((rd, ri) => {
    const ph = phaseOf(ri);
    for (const r of rd) {
      const A = st.get(r.m.h) ?? [], B = st.get(r.m.a) ?? [];
      if (ph) for (const k of [3, 4, 5]) { if (A.length < k || B.length < k) continue; const a = A.slice(-k).join(""), b = B.slice(-k).join("");
        const tags = [`miroir${k}`]; if (b === a) tags.push(`identique${k}`);
        for (const tg of b === sw(a) ? [tags[0]] : b === a ? [tags[1]] : []) for (const met of ["dom", "nul", "ext", "T5", "T6"] as Met[]) addr(`${tg}|${ph}|${met}`, r.ob[met].y, r.ob[met].p); }
      if (ph) for (const met of ["dom", "nul", "ext", "T5", "T6"] as Met[]) addr(`TOUS|${ph}|${met}`, r.ob[met].y, r.ob[met].p);
    }
    for (const r of rd) { const hg = r.m.hg, ag = r.m.ag; const rh = hg > ag ? "W" : hg === ag ? "D" : "L"; const ra = rh === "W" ? "L" : rh === "L" ? "W" : "D";
      st.set(r.m.h, [...(st.get(r.m.h) ?? []), rh].slice(-8)); st.set(r.m.a, [...(st.get(r.m.a) ?? []), ra].slice(-8)); }
  });
  [...res.entries()].sort(([a], [b]) => a.localeCompare(b)).forEach(([k, a]) => console.log(`  ${k.padEnd(34)} n=${String(a.n).padStart(6)}  z=${(a.d / Math.sqrt(a.v)).toFixed(2)}`));
  const nreg = [...Array(byRound.length).keys()].map(phaseOf).filter((x) => x === "regulier").length;
  console.log(`  (rounds en phase reguliere : ${nreg} sur ${byRound.length - 10})`);
}
main().catch((e) => { console.error(e); process.exit(1); });
