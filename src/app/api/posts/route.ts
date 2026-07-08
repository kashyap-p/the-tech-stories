import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const q = searchParams.get("q")?.trim();
  const limit = Math.min(50, Number(searchParams.get("limit")) || 50);

  const where: {
    published: boolean;
    category?: string;
    OR?: Array<{
      title?: { contains: string };
      content?: { contains: string };
      subtitle?: { contains: string };
    }>;
  } = { published: true };

  if (category && category !== "All") {
    where.category = category;
  }

  if (q) {
    where.OR = [
      { title: { contains: q } },
      { subtitle: { contains: q } },
      { content: { contains: q } },
    ];
  }

  const posts = await db.post
    .findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: limit,
      select: {
        id: true,
        title: true,
        subtitle: true,
        excerpt: true,
        category: true,
        author: true,
        imageUrl: true,
        featured: true,
        readTime: true,
        views: true,
        aiGenerated: true,
        createdAt: true,
      },
    })
    .catch((err) => {
      // On read-only / ephemeral filesystems (e.g. Vercel serverless cold start
      // before the bundled SQLite is writable), surface a soft failure rather
      // than crashing the homepage. The client treats an empty list gracefully.
      console.error("[GET /api/posts] db error", err);
      return [];
    });

  return NextResponse.json({ posts });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const required = ["title", "content"];
    for (const k of required) {
      if (!body?.[k] || typeof body[k] !== "string") {
        return NextResponse.json(
          { error: `Missing field: ${k}` },
          { status: 400 }
        );
      }
    }

    const post = await db.post.create({
      data: {
        title: String(body.title).slice(0, 200),
        subtitle: body.subtitle ? String(body.subtitle).slice(0, 300) : null,
        content: String(body.content),
        excerpt: body.excerpt ? String(body.excerpt).slice(0, 400) : null,
        category: body.category ? String(body.category) : "General",
        author: body.author ? String(body.author).slice(0, 100) : "Staff Writer",
        imageUrl: body.imageUrl ? String(body.imageUrl) : null,
        featured: Boolean(body.featured),
        readTime: Number(body.readTime) || 5,
        published: body.published !== false,
        aiGenerated: Boolean(body.aiGenerated),
      },
    });

    return NextResponse.json({ post }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/posts] error", err);
    return NextResponse.json(
      { error: "Failed to create post" },
      { status: 500 }
    );
  }
}
