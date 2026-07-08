import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sendEmail, isEmailConfigured } from "@/lib/email";

export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function welcomeHtml(email: string): string {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8" /><title>Welcome to The Tech Stories</title></head>
<body style="margin:0;padding:0;background-color:#faf5ec;font-family:Georgia,'Times New Roman',serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#faf5ec;">
    <tr><td align="center" style="padding:24px 12px;">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;background-color:#ffffff;border:1px solid #ecd9b8;border-top:4px solid #b45309;">
        <tr><td align="center" style="padding:22px 24px 14px 24px;border-bottom:3px double #b45309;">
          <div style="font-size:13px;letter-spacing:0.32em;text-transform:uppercase;color:#92400e;">The Tech Stories</div>
          <div style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#a98c63;margin-top:4px;">Morning Edition</div>
        </td></tr>
        <tr><td style="padding:26px 28px 10px 28px;">
          <h1 style="font-size:26px;line-height:1.25;color:#1f1300;margin:0;">You're on the list.</h1>
        </td></tr>
        <tr><td style="padding:6px 28px 22px 28px;">
          <p style="font-size:16px;line-height:1.6;color:#5b4632;margin:0;font-style:italic;">
            Good morning. From tomorrow, your first Morning Edition will arrive at dawn —
            one considered dispatch, no noise, just the stories our small editorial team
            thought worth your morning.
          </p>
        </td></tr>
        <tr><td style="padding:14px 28px 22px 28px;">
          <p style="font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:#8a7355;margin:0;">
            Subscribed as <strong style="color:#1f1300;">${email}</strong>.
            &nbsp;&middot;&nbsp;
            <a href="https://your-app.vercel.app/api/subscribe?unsubscribe=${encodeURIComponent(
              email
            )}" style="color:#b45309;text-decoration:underline;">Unsubscribe</a>
          </p>
        </td></tr>
      </table>
      <p style="font-family:Arial,Helvetica,sans-serif;font-size:11px;color:#a98c63;margin:14px 0 0 0;">Delivered warm, every morning.</p>
    </td></tr>
  </table>
</body></html>`;
}

function welcomeText(email: string): string {
  return [
    "THE TECH STORIES — MORNING EDITION",
    "",
    "You're on the list.",
    "",
    "Good morning. From tomorrow, your first Morning Edition will arrive at dawn —",
    "one considered dispatch, no noise, just the stories our small editorial team",
    "thought worth your morning.",
    "",
    `Subscribed as: ${email}`,
    `Unsubscribe: https://your-app.vercel.app/api/subscribe?unsubscribe=${encodeURIComponent(
      email
    )}`,
  ].join("\n");
}

function unsubscribeHtml(email: string): string {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><title>Unsubscribed — The Tech Stories</title></head>
<body style="margin:0;padding:0;background-color:#faf5ec;font-family:Georgia,'Times New Roman',serif;-webkit-text-size-adjust:100%;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#faf5ec;min-height:100%;">
    <tr><td align="center" style="padding:60px 16px;">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;width:100%;background-color:#ffffff;border:1px solid #ecd9b8;border-top:4px solid #b45309;">
        <tr><td align="center" style="padding:28px 24px 14px 24px;border-bottom:3px double #b45309;">
          <div style="font-size:13px;letter-spacing:0.32em;text-transform:uppercase;color:#92400e;">The Tech Stories</div>
          <div style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#a98c63;margin-top:4px;">Morning Edition</div>
        </td></tr>
        <tr><td style="padding:34px 30px 10px 30px;" align="center">
          <h1 style="font-size:28px;line-height:1.2;color:#1f1300;margin:0;">You've been unsubscribed.</h1>
        </td></tr>
        <tr><td style="padding:8px 30px 26px 30px;" align="center">
          <p style="font-size:16px;line-height:1.6;color:#5b4632;margin:0;font-style:italic;">
            We're sorry to see you go. The address
            <strong style="color:#1f1300;font-style:normal;">${email}</strong>
            will no longer receive the Morning Edition.
          </p>
        </td></tr>
        <tr><td style="padding:0 30px 30px 30px;" align="center">
          <p style="font-family:Georgia,'Times New Roman',serif;font-size:15px;color:#1f1300;margin:0;">
            Changed your mind? Just subscribe again any time on the homepage.
          </p>
        </td></tr>
      </table>
      <p style="font-family:Arial,Helvetica,sans-serif;font-size:11px;color:#a98c63;margin:14px 0 0 0;">The Tech Stories &mdash; delivered warm, every morning.</p>
    </td></tr>
  </table>
</body></html>`;
}

/**
 * POST /api/subscribe  { email }
 *  - validates, upserts a Subscriber (active:true), best-effort welcome email.
 */
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const email =
    typeof body === "object" && body !== null && "email" in body
      ? String((body as { email: unknown }).email).trim().toLowerCase()
      : "";

  if (!email || !EMAIL_RE.test(email)) {
    return NextResponse.json(
      { error: "A valid email address is required." },
      { status: 400 }
    );
  }

  try {
    await db.subscriber.upsert({
      where: { email },
      update: { active: true },
      create: { email, active: true },
    });
  } catch (err) {
    console.error("[POST /api/subscribe] db error", err);
    // On a read-only filesystem (e.g. Vercel serverless), we can't persist the
    // subscriber, but we still send the welcome email if mail is configured and
    // return success so the UX doesn't break. The address is logged server-side.
    if (isEmailConfigured()) {
      try {
        await sendEmail({
          to: email,
          subject: "Welcome to The Tech Stories — your morning awaits",
          html: welcomeHtml(email),
          text: welcomeText(email),
        });
      } catch (e) {
        console.error("[POST /api/subscribe] welcome email failed", e);
      }
    }
    return NextResponse.json({ ok: true, persisted: false });
  }

  // Best-effort welcome email — never fail the subscription on email errors.
  if (isEmailConfigured()) {
    try {
      await sendEmail({
        to: email,
        subject: "Welcome to The Tech Stories — your morning awaits",
        html: welcomeHtml(email),
        text: welcomeText(email),
      });
    } catch (err) {
      console.error("[POST /api/subscribe] welcome email failed", err);
    }
  }

  return NextResponse.json({ ok: true });
}

/**
 * GET /api/subscribe?unsubscribe=<email>
 *  - sets active=false, returns a small HTML "unsubscribed" page.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const raw = searchParams.get("unsubscribe")?.trim().toLowerCase() ?? "";

  if (!raw || !EMAIL_RE.test(raw)) {
    return new Response(
      "<!doctype html><meta charset='utf-8'><title>Invalid link</title>" +
        "<body style='font-family:Georgia,serif;background:#faf5ec;padding:40px;text-align:center;'>" +
        "<h1 style='color:#92400e;'>Invalid unsubscribe link</h1>" +
        "<p style='color:#5b4632;'>The link you followed appears to be malformed.</p></body>",
      { status: 400, headers: { "content-type": "text/html; charset=utf-8" } }
    );
  }

  try {
    await db.subscriber.updateMany({
      where: { email: raw },
      data: { active: false },
    });
  } catch (err) {
    console.error("[GET /api/subscribe] unsubscribe db error", err);
    // Still show the page — we don't want to leak DB errors to the user.
  }

  return new Response(unsubscribeHtml(raw), {
    status: 200,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}
