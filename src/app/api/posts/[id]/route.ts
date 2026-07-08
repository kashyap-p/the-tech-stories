import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { fallbackPost } from "@/lib/seed-data";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const post = await db.post.findUnique({ where: { id } }).catch((err) => {
    console.error("[GET /api/posts/[id]] db error", err);
    return null;
  });
  if (post) {
    return NextResponse.json({ post });
  }
  // Fallback to bundled static seed (read-only filesystems like Vercel).
  const seedPost = fallbackPost(id);
  if (seedPost) {
    return NextResponse.json({ post: seedPost });
  }
  return NextResponse.json({ error: "Not found" }, { status: 404 });
}
