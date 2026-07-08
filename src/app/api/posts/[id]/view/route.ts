import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

// Fire-and-forget view counter (no upsert needed; row always exists).
export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const updated = await db.post.update({
      where: { id },
      data: { views: { increment: 1 } },
      select: { views: true },
    });
    return NextResponse.json({ views: updated.views });
  } catch {
    // Read-only filesystem (Vercel) — silently return 0 so the UI doesn't break.
    return NextResponse.json({ views: 0 });
  }
}
