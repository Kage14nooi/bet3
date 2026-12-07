import { neon } from "@neondatabase/serverless";
import { writeFileSync } from "node:fs";
const kind = process.argv[2] ?? "combo";
(async () => {
  const sql = neon(process.env.DATABASE_URL!);
  const t0 = Date.now();
  while (Date.now() - t0 < 25 * 60_000) {
    const r = await sql`SELECT id, generated_at, report FROM study_reports WHERE report->>'kind' = ${kind} AND generated_at > NOW() - INTERVAL '40 minutes' ORDER BY id DESC LIMIT 1`;
    if (r.length) { writeFileSync(process.argv[3] ?? "combo.json", JSON.stringify(r[0].report, null, 1)); console.log("OK", r[0].generated_at); return; }
    await new Promise((x) => setTimeout(x, 20_000));
  }
  console.log("TIMEOUT");
})();
