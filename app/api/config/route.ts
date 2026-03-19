import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const ENV_PATH = path.resolve(process.cwd(), ".env.local");

// ─── Lire les clés actuelles (masquées) ──────────────────────────────────────
export async function GET() {
  try {
    let groq = "",
      gemini = "";

    if (fs.existsSync(ENV_PATH)) {
      const content = fs.readFileSync(ENV_PATH, "utf-8");
      groq = content.match(/^GROQ_API_KEY=(.*)$/m)?.[1]?.trim() ?? "";
      gemini = content.match(/^GOOGLE_API_KEY=(.*)$/m)?.[1]?.trim() ?? "";
    }

    const mask = (k: string) =>
      k.length > 8
        ? k.slice(0, 4) + "•".repeat(Math.min(k.length - 8, 20)) + k.slice(-4)
        : k
          ? "••••"
          : "";

    return NextResponse.json({
      groq_set: !!groq,
      gemini_set: !!gemini,
      groq_preview: mask(groq),
      gemini_preview: mask(gemini),
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

// ─── Écrire dans .env.local ───────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const { groq_key, gemini_key } = await req.json();

    let content = fs.existsSync(ENV_PATH)
      ? fs.readFileSync(ENV_PATH, "utf-8")
      : "";

    if (groq_key !== undefined && groq_key !== "") {
      content = content.match(/^GROQ_API_KEY=.*$/m)
        ? content.replace(
            /^GROQ_API_KEY=.*$/m,
            `GROQ_API_KEY=${groq_key.trim()}`,
          )
        : content + `\nGROQ_API_KEY=${groq_key.trim()}`;
    }

    if (gemini_key !== undefined && gemini_key !== "") {
      content = content.match(/^GOOGLE_API_KEY=.*$/m)
        ? content.replace(
            /^GOOGLE_API_KEY=.*$/m,
            `GOOGLE_API_KEY=${gemini_key.trim()}`,
          )
        : content + `\nGOOGLE_API_KEY=${gemini_key.trim()}`;
    }

    content = content.replace(/\n{3,}/g, "\n\n").trim() + "\n";
    fs.writeFileSync(ENV_PATH, content, "utf-8");

    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
