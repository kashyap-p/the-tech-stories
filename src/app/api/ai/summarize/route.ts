import { NextRequest, NextResponse } from "next/server";
import { summarizeContent } from "@/lib/ai";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const content = String(body?.content ?? "").trim();

    if (!content || content.length < 20) {
      return NextResponse.json(
        { error: "Provide at least a paragraph of text to summarise." },
        { status: 400 }
      );
    }

    const summary = await summarizeContent(content);
    if (!summary) {
      return NextResponse.json(
        { error: "No summary produced. Try again." },
        { status: 502 }
      );
    }
    return NextResponse.json({ summary });
  } catch (err) {
    console.error("[POST /api/ai/summarize] error", err);
    const msg = err instanceof Error ? err.message : String(err);
    const hint =
      msg.includes("Configuration file not found") || msg.includes(".z-ai-config")
        ? "AI credentials are not configured on this host. Set ZAI_API_KEY and ZAI_BASE_URL environment variables to enable summarisation."
        : "The sub-editor could not summarise the text.";
    return NextResponse.json({ error: hint }, { status: 500 });
  }
}
