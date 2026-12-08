// Etude des "schemas" : suites de resultats des deux equipes (symetriques / complementaires), changements de phase,
// retour des gros totaux (5 et 6 buts) selon l'equipe, l'adversaire et le temps ecoule.
// Cibles : 1X2 (domicile / nul / exterieur) et total de buts >= 5 (Multi-Buts "superieur a 4") et >= 6.
// Chaque signal est compare a ce que les COTES annoncent (hasard calibre), valide sur 2 moities du temps, avec correction Bonferroni.
//   npx tsx --env-file=.env.local scripts/study-patterns.ts          (lecture seule, colonnes legeres)
//   STUDY_SYNTH=1 npx tsx scripts/study-patterns.ts                  (test sans reseau)
import { neon } from "@neondatabase/serverless";

interface M { t: number; h: string; a: string; o: [number, number, number] | null; o4: number | null; hg: number; ag: number }

function synth(): M[] {
  const T = Array.from({ length: 20 }, (_, i) => "T" + i); const out: M[] = []; let t = Date.UTC(2026, 0, 1);
  for (let se = 0; se < 40; se++) for (let r = 0; r < 38; r++) { t += 120000;
    const sh = [...T].sort(() => Math.random() - 0.5);
    for (let k = 0; k < 10; k++) out.push({ t, h: sh[k], a: sh[10 + k], o: [2.6667, 4, 2.6667], o4: 5.3333, hg: Math.floor(Math.random() * 4), ag: Math.floor(Math.random() * 4) }); }
  return out;
}
async function load(): Promise<M[]> {
  if (process.env.STUDY_SYNTH) return synth();
  const sql = neon(process.env.DATABASE_URL!);
  const rows = await sql`SELECT round_starts_at t, home_team h, away_team a, opening_odds_home o1, opening_odds_draw ox, opening_odds_away o2,
    home_goals hg, away_goals ag, markets->'Multi-Buts'->>'Le total de buts est supérieur à 4' o4
    FROM vfl_matches WHERE home_goals IS NOT NULL AND away_goals IS NOT NULL ORDER BY round_starts_at, home_team, away_team`;
  return rows.map((x) => ({ t: new Date(x.t as string).getTime(), h: String(x.h), a: String(x.a),
    o: x.o1 && x.ox && x.o2 ? [Number(x.o1), Number(x.ox), Number(x.o2)] : null, o4: x.o4 ? Number(x.o4) : null, hg: Number(x.hg), ag: Number(x.ag) }));
}

const erf = (x: number) => { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x);
  return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); };
const pOne = (z: number) => 0.5 * (1 - erf(z / Math.SQRT2));
function zBonf(m: number) { let lo = 0, hi = 12; for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (pOne(mid) > 0.05 / m) lo = mid; else hi = mid; } return hi; }

const OUT = ["V", "N", "D", "T5", "T6"] as const; // V = victoire du cote concerne, N = nul, D = defaite ; pour les signaux "match" : V=domicile
type Out = (typeof OUT)[number];
interface H { n: number; hit: number; exp: number; v: number }
interface Acc { n: number; hit: number; exp: number; v: number; roi: number; roiN: number; h: [H, H] }
const mk = (): Acc => ({ n: 0, hit: 0, exp: 0, v: 0, roi: 0, roiN: 0, h: [{ n: 0, hit: 0, exp: 0, v: 0 }, { n: 0, hit: 0, exp: 0, v: 0 }] });
const book = new Map<string, Acc>();
const add = (sig: string, o: Out, y: number, p: number, odds: number | null, half: 0 | 1) => {
  const key = sig + "§" + o; let a = book.get(key); if (!a) { a = mk(); book.set(key, a); }
  a.n++; a.hit += y; a.exp += p; a.v += p * (1 - p); const hh = a.h[half]; hh.n++; hh.hit += y; hh.exp += p; hh.v += p * (1 - p);
  if (odds) { a.roi += y ? odds - 1 : -1; a.roiN++; }
};

const sw = (s: string) => s.replace(/[WL]/g, (c) => (c === "W" ? "l" : "w")).toUpperCase();
const rev = (s: string) => [...s].reverse().join("");
const bucket = (g: number | null) => (g === null ? "jamais" : g < 5 ? "0-4" : g < 10 ? "5-9" : g < 20 ? "10-19" : g < 40 ? "20-39" : "40+");
const same = (s: string) => new Set(s).size === 1;

interface TS { res: string[]; tot: number[]; since5: number | null; since6: number | null }
async function main() {
  const t0 = Date.now(); const M = await load();
  console.log(`Matchs : ${M.length}`);
  // normalisation des probas 1X2 et calibrage T5/T6
  const px = (m: M) => { if (!m.o) return null; const q = m.o.map((x) => 1 / x); const s = q[0] + q[1] + q[2]; return q.map((x) => x / s); };
  let s5 = 0, sp5 = 0, s6 = 0, n4 = 0;
  for (const m of M) { const y5 = m.hg + m.ag >= 5 ? 1 : 0, y6 = m.hg + m.ag >= 6 ? 1 : 0; s6 += y6; if (m.o4) { s5 += y5; sp5 += 1 / m.o4; n4++; } }
  const c5 = sp5 ? s5 / sp5 : 1; const rate5 = M.filter((m) => m.hg + m.ag >= 5).length / M.length;
  const p5of = (m: M) => Math.min(0.9, m.o4 ? c5 / m.o4 : rate5);
  let sumP5 = 0; for (const m of M) sumP5 += p5of(m); const r65 = s6 / sumP5;
  const p6of = (m: M) => Math.min(0.9, p5of(m) * r65);
  console.log(`Taux total>=5 : ${(100 * rate5).toFixed(2)} %, total>=6 : ${(100 * s6 / M.length).toFixed(2)} %`);

  const st = new Map<string, TS>(); const get = (t: string) => { let s = st.get(t); if (!s) { s = { res: [], tot: [], since5: null, since6: null }; st.set(t, s); } return s; };
  const meet = new Map<string, { n: number; n5: number; n6: number }>();
  const N = M.length; let idx = 0;
  for (const m of M) {
    const half: 0 | 1 = idx++ < N / 2 ? 0 : 1;
    const A = get(m.h), B = get(m.a); const tot = m.hg + m.ag;
    const p = px(m); const y5 = tot >= 5 ? 1 : 0, y6 = tot >= 6 ? 1 : 0; const p5 = p5of(m), p6 = p6of(m);
    const rh = m.hg > m.ag ? "W" : m.hg === m.ag ? "D" : "L"; const ra = rh === "W" ? "L" : rh === "L" ? "W" : "D";
    const pk = [m.h, m.a].sort().join("|"); const mt = meet.get(pk) ?? { n: 0, n5: 0, n6: 0 };
    const lastN = (s: TS, k: number) => (s.res.length >= k ? s.res.slice(-k).join("") : null);
    // ---------- signaux "match" (cote domicile / exterieur)
    const sigs: string[] = [];
    for (const k of [2, 3]) { const a = lastN(A, k), b = lastN(B, k); if (a && b) sigs.push(`suite${k}:${a}|${b}`); }
    for (const k of [3, 4, 5, 6]) {
      const a = lastN(A, k), b = lastN(B, k); if (!a || !b) continue;
      if (b === sw(a)) sigs.push(`miroir${k}`);
      if (b === sw(a) && k === 4) sigs.push(`miroir4:${a}`);
      if (b === sw(a) && k === 3) sigs.push(`miroir3:${a}`);
      if (b === a && k >= 3) sigs.push(`identique${k}`);
      if (b === rev(a) && !same(a)) sigs.push(`inverse${k}`);
      if (b === rev(sw(a)) && !same(a)) sigs.push(`inverse-miroir${k}`);
      if (a === rev(a) && !same(a)) sigs.push(`palindromeDom${k}`);
      if (b === rev(b) && !same(b)) sigs.push(`palindromeExt${k}`);
    }
    // gros totaux : retour apres un total >= 6 / >= 5
    const g6A = A.since6, g6B = B.since6, g5A = A.since5, g5B = B.since5;
    sigs.push(`ecart6:${bucket(g6A)}|${bucket(g6B)}`, `ecart5:${bucket(g5A)}|${bucket(g5B)}`);
    sigs.push(`ecart6dom:${bucket(g6A)}`, `ecart6ext:${bucket(g6B)}`);
    sigs.push(`h2h5:${Math.min(mt.n5, 2)}`, `h2h6:${Math.min(mt.n6, 2)}`);
    const t5A = A.tot.slice(-5).filter((x) => x >= 5).length, t5B = B.tot.slice(-5).filter((x) => x >= 5).length;
    sigs.push(`nb5sur5:${Math.min(t5A, 2)}-${Math.min(t5B, 2)}`);
    const lt = (s: TS) => (s.tot.length ? Math.min(6, s.tot[s.tot.length - 1]) : -1);
    if (lt(A) >= 0 && lt(B) >= 0) sigs.push(`dernierTotal:${lt(A)}|${lt(B)}`, `dernierTotal6:${lt(A) >= 6 ? 1 : 0}${lt(B) >= 6 ? 1 : 0}`);
    if (p) for (const sg of sigs) {
      add("M|" + sg, "V", m.hg > m.ag ? 1 : 0, p[0], m.o![0], half); add("M|" + sg, "N", m.hg === m.ag ? 1 : 0, p[1], m.o![1], half); add("M|" + sg, "D", m.hg < m.ag ? 1 : 0, p[2], m.o![2], half);
    }
    for (const sg of sigs) { add("M|" + sg, "T5", y5, p5, m.o4, half); add("M|" + sg, "T6", y6, p6, null, half); }
    // ---------- signaux "equipe" (changements de phase), du point de vue de chaque equipe
    const team = (name: string, s: TS, venue: "dom" | "ext", res: string, pw: number | null, pd: number | null, pl: number | null, oW: number | null, oD: number | null, oL: number | null) => {
      const l2 = lastN(s, 2), l1 = lastN(s, 1), l3 = lastN(s, 3); const list: string[] = [];
      for (const scope of [name, "TOUTES"]) {
        for (const vn of [venue, "*"]) {
          const pre = `E|${scope}|${vn}|`;
          if (l2) list.push(pre + "t2:" + l2);
          if (l1) list.push(pre + "t1:" + l1);
          if (l3 && scope === "TOUTES") list.push(pre + "t3:" + l3);
          list.push(pre + "ecart6:" + bucket(s.since6));
          list.push(pre + "ecart5:" + bucket(s.since5));
          if (s.tot.length) list.push(pre + "dernierTotal:" + Math.min(6, s.tot[s.tot.length - 1]));
        }
      }
      if (pw !== null) for (const sg of list) {
        add(sg, "V", res === "W" ? 1 : 0, pw, oW, half); add(sg, "N", res === "D" ? 1 : 0, pd!, oD, half); add(sg, "D", res === "L" ? 1 : 0, pl!, oL, half);
      }
      for (const sg of list) { add(sg, "T5", y5, p5, m.o4, half); add(sg, "T6", y6, p6, null, half); }
    };
    team(m.h, A, "dom", rh, p ? p[0] : null, p ? p[1] : null, p ? p[2] : null, m.o ? m.o[0] : null, m.o ? m.o[1] : null, m.o ? m.o[2] : null);
    team(m.a, B, "ext", ra, p ? p[2] : null, p ? p[1] : null, p ? p[0] : null, m.o ? m.o[2] : null, m.o ? m.o[1] : null, m.o ? m.o[0] : null);
    // mise a jour des historiques
    for (const [s, r] of [[A, rh], [B, ra]] as [TS, string][]) {
      s.res.push(r); s.tot.push(tot);
      s.since5 = tot >= 5 ? 0 : s.since5 === null ? null : s.since5 + 1; s.since6 = tot >= 6 ? 0 : s.since6 === null ? null : s.since6 + 1;
    }
    mt.n++; if (tot >= 5) mt.n5++; if (tot >= 6) mt.n6++; meet.set(pk, mt);
  }
  // ---------- analyse
  interface R { key: string; n: number; hit: number; exp: number; z: number; z1: number; z2: number; roi: number | null }
  const zz = (h: { hit: number; exp: number; v: number }) => (h.v > 0 ? (h.hit - h.exp) / Math.sqrt(h.v) : 0);
  const res: R[] = [];
  for (const [key, a] of book) {
    const nonHit = a.n - a.hit, expNon = a.n - a.exp;
    if (a.n < 60 || a.exp < 5 || expNon < 5 || a.hit < 0 || nonHit < 0) continue;
    res.push({ key, n: a.n, hit: a.hit, exp: a.exp, z: zz(a), z1: zz(a.h[0]), z2: zz(a.h[1]), roi: a.roiN ? (100 * a.roi) / a.roiN : null });
  }
  const m = res.length; const zB = zBonf(m);
  console.log(`\nTests valides : ${m}. Seuil Bonferroni : |z| > ${zB.toFixed(2)}. Faux positifs attendus a |z|>2 : ${(m * 2 * pOne(2)).toFixed(0)} ; a |z|>3 : ${(m * 2 * pOne(3)).toFixed(1)}.`);
  const sorted = [...res].sort((a, b) => Math.abs(b.z) - Math.abs(a.z));
  const line = (r: R) => { const [sg, o] = r.key.split("§"); return `${r.z >= 0 ? "+" : ""}${r.z.toFixed(2)} | ${sg} -> ${o} : ${r.hit} sur ${r.n} (attendu ${r.exp.toFixed(1)}), moities z=${r.z1.toFixed(1)}/${r.z2.toFixed(1)}${r.roi !== null ? `, ROI ${r.roi.toFixed(0)}%` : ""}`; };
  const coherent = (r: R) => Math.sign(r.z1) === Math.sign(r.z2) && Math.abs(r.z1) >= 1.64 && Math.abs(r.z2) >= 1.64;
  console.log("\n=== 25 plus forts ecarts (tous) ===");
  sorted.slice(0, 25).forEach((r) => console.log("  " + (coherent(r) ? "[2 moities OK] " : "") + line(r)));
  const surv = sorted.filter((r) => Math.abs(r.z) > zB && coherent(r));
  console.log(`\n=== Survivants (Bonferroni + 2 moities de meme sens) : ${surv.length} ===`);
  surv.forEach((r) => console.log("  " + line(r)));
  const cons = sorted.filter((r) => coherent(r) && Math.abs(r.z) > 3.0);
  console.log(`\n=== Coherents sur les 2 moities avec |z|>3 : ${cons.length} (a surveiller, non prouves) ===`);
  cons.slice(0, 30).forEach((r) => console.log("  " + line(r)));
  // familles: ce que valent les schemas annonces par l'utilisateur
  console.log("\n=== Schemas demandes (miroir / complementaire) ===");
  for (const r of res.filter((x) => /^M\|(miroir\d|identique\d|inverse\d|inverse-miroir\d|palindrome)/.test(x.key.split("§")[0]) && !/:/.test(x.key.split("§")[0].replace(/^M\|/, ""))).sort((a, b) => a.key.localeCompare(b.key))) console.log("  " + line(r));
  console.log("\n=== Gros totaux : retour apres un total 5/6, adversaire deja vu avec 5/6, ecart de temps ===");
  for (const r of res.filter((x) => /^(M\|(h2h[56]:|ecart[56]dom|ecart[56]ext|nb5sur5|dernierTotal6)|E\|TOUTES\|\*\|ecart[56])/.test(x.key) && /§T[56]$/.test(x.key)).sort((a, b) => a.key.localeCompare(b.key))) console.log("  " + line(r));
  console.log(`\nDuree${((Date.now() - t0) / 1000).toFixed(1)} s`);
}
main().catch((e) => { console.error(e); process.exit(1); });
