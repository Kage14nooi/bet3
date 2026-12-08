import { NextResponse } from "next/server";
import { runAudit } from "@/lib/audit/report";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Audit du générateur : calculs côté serveur, lecture seule de Neon, résultat mis en cache 1 h. ?refresh=1 recalcule, ?perms=N règle les permutations (50 à 1000). */
export async function GET(req: Request) {
  try {
    const u = new URL(req.url);
    const perms = u.searchParams.get("perms");
    const report = await runAudit({ perms: perms ? Number(perms) : undefined, refresh: u.searchParams.get("refresh") === "1" });
    return NextResponse.json(report);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erreur lors de l'audit.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
