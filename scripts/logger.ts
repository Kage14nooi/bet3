// Archive locale : cotes 1X2 pre-match (premiere + derniere) et score final.
// Usage: npx tsx scripts/logger.ts   (laisser tourner; Ctrl+C pour arreter)
// Sortie: data/archive.json
import fs from "node:fs";
import path from "node:path";

const BASE = "https://hg-event-api-prod.sporty-tech.net/api/instantleagues/8035";
const H = { Referer: "https://bet261.mg/", Origin: "https://bet261.mg", "User-Agent": "Mozilla/5.0" };
const FILE = path.join(__dirname, "..", "data", "archive.json");

type Rec = {
  key: string; round: number; start: string; home: string; away: string;
  firstOdds?: number[]; lastOdds?: number[]; firstAt?: string; lastAt?: string;
  hg?: number; ag?: number;
};
const db: Record<string, Rec> = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, "utf8")) : {};
const save = () => fs.writeFileSync(FILE, JSON.stringify(db));
const get = async (u: string) => (await fetch(u, { headers: H })).json() as Promise<any>;

async function tick() {
  const now = Date.now();
  const up = await get(`${BASE}/matches`);
  for (const r of up.rounds ?? []) {
    if (new Date(r.expectedStart).getTime() <= now) continue; // pas de cote apres le coup d'envoi
    for (const m of r.matches ?? []) {
      const key = `${r.expectedStart}|${m.homeTeam.name}|${m.awayTeam.name}`;
      const mk = m.eventBetTypes?.find((b: any) => b.name.trim().toUpperCase() === "1X2");
      const o = ["1", "X", "2"].map((s) => mk?.eventBetTypeItems.find((i: any) => i.shortName.toUpperCase() === s)?.odds);
      if (o.some((x: any) => !(x > 1))) continue;
      const rec = (db[key] ??= { key, round: r.roundNumber, start: r.expectedStart, home: m.homeTeam.name, away: m.awayTeam.name });
      const at = new Date().toISOString();
      rec.firstOdds ??= o; rec.firstAt ??= at;
      rec.lastOdds = o; rec.lastAt = at;
    }
  }
  const res = await get(`${BASE}/results?skip=0&take=80`);
  for (const r of res.rounds ?? []) {
    for (const m of r.matches ?? []) {
      const rec = db[`${r.expectedStart}|${m.homeTeam.name}|${m.awayTeam.name}`];
      if (rec && rec.hg === undefined && m.score) {
        const [a, b] = m.score.split(":").map(Number);
        rec.hg = a; rec.ag = b;
      }
    }
  }
  save();
  const all = Object.values(db);
  const done = all.filter((x) => x.hg !== undefined && x.firstOdds).length;
  console.log(`${new Date().toLocaleTimeString()}  archive: ${all.length} matchs, ${done} avec cotes+score`);
}

(async () => {
  for (;;) {
    try { await tick(); } catch (e: any) { console.log("erreur:", e.message); }
    await new Promise((r) => setTimeout(r, 40_000));
  }
})();
