import { NextRequest, NextResponse } from "next/server";
import { fetchUpcomingFixtures } from "@/lib/sportyApi";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const parentEventCategoryId =
    searchParams.get("parentEventCategoryId") ?? "8035";

  try {
    const fixtures = await fetchUpcomingFixtures(parentEventCategoryId);
    return NextResponse.json({ fixtures });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Erreur de chargement des matchs.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}