import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { predictSeason1X2 } from "@/lib/predict1X2";

const requestSchema = z.object({
  day: z.number().int().positive(),
  matches: z
    .array(
      z.object({
        day: z.number().int(),
        home: z.string().min(1),
        away: z.string().min(1),
        home_goals: z.number().int().nonnegative(),
        away_goals: z.number().int().nonnegative(),
      }),
    )
    .min(10),
  fixtures: z
    .array(
      z.object({
        matchId: z.number().int(),
        seasonId: z.string().min(1),
        round: z.number().int().positive(),
        scheduledAt: z.string().datetime({ offset: true }),
        home: z.string().min(1),
        away: z.string().min(1),
        odds: z.object({
          home: z.number().gt(1).nullable(),
          draw: z.number().gt(1).nullable(),
          away: z.number().gt(1).nullable(),
        }),
      }),
    )
    .min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Payload invalide." },
        { status: 400 },
      );
    }

    const result = predictSeason1X2(
      parsed.data.matches,
      parsed.data.fixtures,
      parsed.data.day,
    );
    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur de prediction 1X2.";
    return NextResponse.json({ error: message }, { status: 422 });
  }
}
