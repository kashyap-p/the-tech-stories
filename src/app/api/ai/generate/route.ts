import { NextRequest, NextResponse } from "next/server";
import { generateArticle } from "@/lib/ai";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const topic = String(body?.topic ?? "").trim();
    const tone = String(body?.tone ?? "").trim() || undefined;
    const category = String(body?.category ?? "").trim() || undefined;

    if (!topic || topic.length < 3) {
      return NextResponse.json(
        { error: "Please provide a topic of at least a few words." },
        { status: 400 }
      );
    }

    const article = await generateArticle(topic, { tone, category });
    return NextResponse.json({ article });
  } catch (err) {
    console.error("[POST /api/ai/generate] error", err);
    const msg = err instanceof Error ? err.message : String(err);
    const hint =
      msg.includes("Configuration file not found") || msg.includes(".z-ai-config")
        ? "AI credentials are not configured on this host. Set ZAI_API_KEY and ZAI_BASE_URL environment variables to enable the AI newsroom."
        : "The newsroom AI could not complete the draft. Please try again.";
    return NextResponse.json({ error: hint }, { status: 500 });
  }
}
