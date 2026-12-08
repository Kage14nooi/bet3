// Criblage en 3 etapes chronologiques : exploration (60 %) -> validation (20 %) -> confirmation (20 %).
// Chaque groupe (equipe, numero de round, heure, resultat precedent...) est compare a ce que les cotes annoncent.
// Sert aussi a l'experience "hypothese nulle" : memes tests sur des resultats tires AU HASARD d'apres les cotes.
import type { Row } from "./context";
import { benjaminiHochberg, pTwoSided } from "./stats";
import type { Stage } from "./types";

export type Out = "V" | "N" | "D";
export interface ScreenItem {
  family: "team" | "round" | "hour" | "prev" | "prevtot";
  group: string;
  label: string;
  outcome: Out;
  n: number;
  stages: { explo: Stage; valid: Stage; conf: Stage };
  z: number;
  p: number;
  status: "aucune" | "detectee" | "validee" | "confirmee";
}
interface Acc { label: string; n: number[]; d: number[]; v: number[] }

const OUTS: Out[] = ["V", "N", "D"];
const totBucket = (t: number) => (t <= 1 ? "0-1 but" : t <= 3 ? "2-3 buts" : "4 buts ou plus");
const RES_LABEL = { W: "victoire", D: "nul", L: "défaite" } as const;
const OUT_LABEL: Record<Out, string> = { V: "victoire", N: "nul", D: "défaite" };

/** `res` : resultat 1X2 force (simulation du hasard) ; sinon le resultat reel. */
export function runScreen(rows: Row[], res?: ("H" | "D" | "A")[]): ScreenItem[] {
  const acc = new Map<string, Acc>();
  const add = (family: string, group: string, label: string, seg: number, o: Out, y: number, p: number) => {
    const key = `${family}|${group}|${o}`;
    let a = acc.get(key);
    if (!a) { a = { label, n: [0, 0, 0], d: [0, 0, 0], v: [0, 0, 0] }; acc.set(key, a); }
    a.n[seg]++; a.d[seg] += y - p; a.v[seg] += p * (1 - p);
  };
  rows.forEach((row, i) => {
    if (!row.p) return;
    const r = res ? res[i] : row.hg > row.ag ? "H" : row.hg === row.ag ? "D" : "A";
    const yH = r === "H" ? 1 : 0, yD = r === "D" ? 1 : 0, yA = r === "A" ? 1 : 0;
    const [pH, pD, pA] = row.p;
    const persp = [
      { team: row.h, y: [yH, yD, yA], p: [pH, pD, pA], prev: row.prevH, pt: row.prevTotH },
      { team: row.a, y: [yA, yD, yH], p: [pA, pD, pH], prev: row.prevA, pt: row.prevTotA },
    ];
    const hour = new Date(row.t).getUTCHours();
    persp.forEach((q, side) => {
      OUTS.forEach((o, k) => {
        add("team", q.team, q.team, row.seg, o, q.y[k], q.p[k]);
        if (q.prev) add("prev", q.prev, `après une ${RES_LABEL[q.prev]}`, row.seg, o, q.y[k], q.p[k]);
        if (q.pt !== null) add("prevtot", totBucket(q.pt), `après un match à ${totBucket(q.pt)}`, row.seg, o, q.y[k], q.p[k]);
        if (side === 0) {
          add("round", String(row.r).padStart(2, "0"), `round ${row.r}`, row.seg, o, q.y[k], q.p[k]);
          add("hour", String(hour).padStart(2, "0"), `${hour} h UTC`, row.seg, o, q.y[k], q.p[k]);
        }
      });
    });
  });
  const items: ScreenItem[] = [];
  for (const [key, a] of acc) {
    if (a.n[0] < 30 || a.n[1] < 10 || a.n[2] < 10) continue;
    const [family, group, o] = key.split("|") as [ScreenItem["family"], string, Out];
    const st = (k: number): Stage => { const z = a.v[k] > 0 ? a.d[k] / Math.sqrt(a.v[k]) : 0; return { z, p: pTwoSided(z), n: a.n[k] }; };
    const tn = a.n[0] + a.n[1] + a.n[2];
    const dz = a.d[0] + a.d[1] + a.d[2], vz = a.v[0] + a.v[1] + a.v[2];
    const z = vz > 0 ? dz / Math.sqrt(vz) : 0;
    items.push({ family, group, label: a.label, outcome: o, n: tn, stages: { explo: st(0), valid: st(1), conf: st(2) }, z, p: pTwoSided(z), status: "aucune" });
  }
  // statut par famille : detection par Benjamini-Hochberg (q = 0,10) sur l'exploration, puis validation et confirmation (p < 0,05, meme sens)
  for (const fam of ["team", "round", "hour", "prev", "prevtot"] as const) {
    const list = items.filter((x) => x.family === fam);
    if (!list.length) continue;
    const adj = benjaminiHochberg(list.map((x) => x.stages.explo.p));
    list.forEach((x, i) => {
      if (adj[i] > 0.1) return;
      x.status = "detectee";
      const same = (s: Stage) => Math.sign(s.z) === Math.sign(x.stages.explo.z) && s.p < 0.05;
      if (same(x.stages.valid)) { x.status = "validee"; if (same(x.stages.conf)) x.status = "confirmee"; }
    });
  }
  return items;
}
export const outLabel = (o: Out) => OUT_LABEL[o];
export const countScreen = (items: ScreenItem[]) => ({
  tests: items.length,
  detected: items.filter((x) => x.status !== "aucune").length,
  confirmed: items.filter((x) => x.status === "confirmee").length,
});
