import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * GET /api/subscribers
 *
 * Lightweight admin-ish endpoint: returns the count and list of active
 * subscribers. Not authenticated for now — wire it behind admin auth later.
 */
export async function GET() {
  try {
    const subscribers = await db.subscriber.findMany({
      where: { active: true },
      select: {
        email: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      count: subscribers.length,
      subscribers,
    });
  } catch (err) {
    console.error("[GET /api/subscribers] error", err);
    return NextResponse.json(
      { error: "Failed to fetch subscribers." },
      { status: 500 }
    );
  }
}
