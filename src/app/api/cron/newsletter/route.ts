import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sendEmail, isEmailConfigured } from "@/lib/email";
import {
  generateDigest,
  renderDigestHtml,
  renderDigestText,
  type Digest,
} from "@/lib/newsletter";

export const dynamic = "force-dynamic";

/**
 * Vercel serverless function timeout (seconds). Pro plan supports up to 300;
 * we use 60 for safety across plans. Generating a digest + sending to many
 * subscribers must complete within this window.
 */
export const maxDuration = 60;

/**
 * GET /api/cron/newsletter
 *
 * Triggered daily by Vercel Cron (see vercel.json — 30 3 * * * UTC = 09:00 IST).
 * Vercel automatically sends `Authorization: Bearer ${CRON_SECRET}` when the
 * CRON_SECRET env var is configured.
 *
 * Behaviour:
 *  - Authorize via bearer token. If CRON_SECRET is unset, allow in dev but
 *    log a warning (so local `curl` testing works without configuration).
 *  - Fetch all active subscribers.
 *  - Generate a single AI digest (once) and fan it out to every subscriber.
 *  - If email isn't configured, still return the generated digest so the
 *    pipeline can be verified end-to-end.
 */
export async function GET(req: NextRequest) {
  // --- Authorization -------------------------------------------------------
  const provided = req.headers.get("authorization") ?? "";
  const expected = process.env.CRON_SECRET?.trim();

  if (!expected) {
    if (process.env.NODE_ENV === "production") {
      console.warn(
        "[cron/newsletter] CRON_SECRET is not set in production — refusing to run."
      );
      return NextResponse.json(
        { error: "CRON_SECRET is not configured." },
        { status: 500 }
      );
    }
    console.warn(
      "[cron/newsletter] CRON_SECRET unset in dev — allowing unauthenticated run."
    );
  } else {
    if (provided !== `Bearer ${expected}`) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
  }

  // --- Generate the digest ONCE -------------------------------------------
  let digest: Digest;
  try {
    digest = await generateDigest();
  } catch (err) {
    console.error("[cron/newsletter] generateDigest failed", err);
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Failed to generate digest.",
        emailConfigured: isEmailConfigured(),
      },
      { status: 500 }
    );
  }

  // --- Fan out to subscribers ---------------------------------------------
  let subscribers: { email: string }[] = [];
  try {
    subscribers = await db.subscriber.findMany({
      where: { active: true },
      select: { email: true },
    });
  } catch (err) {
    console.error("[cron/newsletter] subscriber fetch failed", err);
    // We still return the digest so the operator can see what would have sent.
    return NextResponse.json(
      {
        ok: false,
        error: "Failed to read subscribers.",
        emailConfigured: isEmailConfigured(),
        digest,
      },
      { status: 500 }
    );
  }

  const total = subscribers.length;
  const emailConfigured = isEmailConfigured();

  if (!emailConfigured || total === 0) {
    // Nothing to send — but still surface the digest for verification.
    return NextResponse.json({
      ok: true,
      sent: 0,
      failed: 0,
      total,
      emailConfigured,
      digest,
    });
  }

  const dateStr = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Kolkata",
  });
  const subject = `The Tech Stories — Morning Edition, ${dateStr}`;
  const year = new Date().getFullYear();
  const host = req.headers.get("host") ?? undefined;

  let sent = 0;
  let failed = 0;

  // Sequential send to avoid hammering Gmail's SMTP rate limits; for a morning
  // newsletter the subscriber counts are small enough that this fits in 60s.
  for (const s of subscribers) {
    try {
      await sendEmail({
        to: s.email,
        subject,
        html: renderDigestHtml(digest, year, host, s.email),
        text: renderDigestText(digest, year),
      });
      sent += 1;
    } catch (err) {
      console.error(
        `[cron/newsletter] send failed for ${s.email}:`,
        err instanceof Error ? err.message : err
      );
      failed += 1;
    }
  }

  return NextResponse.json({
    ok: true,
    sent,
    failed,
    total,
    emailConfigured,
    digest,
  });
}
