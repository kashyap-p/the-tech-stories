import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { fallbackPosts } from "@/lib/seed-data";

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

  const dbPosts = await db.post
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
      // Read-only / ephemeral filesystem (e.g. Vercel serverless). Fall back to
      // bundled static seed data so the homepage always renders.
      console.error("[GET /api/posts] db error", err);
      return null;
    });

  // Use DB rows when available; otherwise fall back to the static seed,
  // applying the same category / search filters in-memory.
  let posts;
  if (dbPosts && dbPosts.length > 0) {
    posts = dbPosts;
  } else {
    posts = fallbackPosts();
    if (category && category !== "All") {
      posts = posts.filter((p) => p.category === category);
    }
    if (q) {
      const needle = q.toLowerCase();
      posts = posts.filter(
        (p) =>
          p.title.toLowerCase().includes(needle) ||
          (p.subtitle ?? "").toLowerCase().includes(needle) ||
          (p.excerpt ?? "").toLowerCase().includes(needle)
      );
    }
    posts = posts.slice(0, limit);
  }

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

    const payload = {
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
    };

    try {
      const post = await db.post.create({ data: payload });
      return NextResponse.json({ post }, { status: 201 });
    } catch (dbErr) {
      // Read-only filesystem (Vercel serverless): return a transient post
      // object so the client UI flow completes. It won't persist on Vercel,
      // but works fully on the local dev server.
      console.error("[POST /api/posts] db write failed", dbErr);
      const transient = {
        id: `ai-${Date.now()}`,
        ...payload,
        views: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      return NextResponse.json({ post: transient }, { status: 201 });
    }
  } catch (err) {
    console.error("[POST /api/posts] error", err);
    return NextResponse.json(
      { error: "Failed to create post" },
      { status: 500 }
    );
  }
}
