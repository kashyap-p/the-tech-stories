import { db } from "@/lib/db";
import { getZAI } from "@/lib/ai";

/**
 * Newsletter digest generator + email renderers.
 *
 * Flow:
 *  1. Fetch published posts from the last 36 hours (Prisma).
 *  2. Ask the LLM (via getZAI()) to act as the morning editor of "The Tech Stories"
 *     and produce a JSON briefing.
 *  3. Tolerantly parse the response (strip code fences, slice the JSON object).
 *  4. Render an inline-styled, table-based HTML email (amber theme, serif heads)
 *     plus a plain-text fallback.
 */

export interface DigestItem {
  title: string;
  summary: string;
}

export interface Digest {
  headline: string;
  intro: string;
  items: DigestItem[];
  signoff: string;
}

const HOURS_WINDOW_HOURS = 36;

/**
 * Pull recently published posts (last 36h), newest first.
 * Returns empty array if none — caller can still generate a "today in tech" briefing.
 */
async function fetchRecentPosts() {
  const since = new Date(Date.now() - HOURS_WINDOW_HOURS * 60 * 60 * 1000);
  try {
    const posts = await db.post.findMany({
      where: {
        published: true,
        createdAt: { gte: since },
      },
      orderBy: { createdAt: "desc" },
      take: 12,
      select: {
        id: true,
        title: true,
        excerpt: true,
        category: true,
        author: true,
        createdAt: true,
      },
    });
    return posts;
  } catch (err) {
    console.error("[newsletter] fetchRecentPosts failed", err);
    return [];
  }
}

/**
 * Tolerant JSON extraction — strip ``` fences, slice between first { and last }.
 */
function extractJson(raw: string): string {
  const cleaned = raw
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start >= 0 && end > start) return cleaned.slice(start, end + 1);
  return cleaned;
}

function safeString(v: unknown, fallback = ""): string {
  return typeof v === "string" && v.trim().length > 0 ? v : fallback;
}

/**
 * Generate a single morning digest. Uses getZAI() to talk to the LLM.
 * Throws if the LLM call itself blows up; never throws on parse errors
 * (a fallback digest is returned instead so callers always get something).
 */
export async function generateDigest(): Promise<Digest> {
  const posts = await fetchRecentPosts();

  const zai = await getZAI();

  const system = [
    "You are the morning editor of 'The Tech Stories', a warm, friendly daily tech newspaper.",
    "Your voice is concise, curious, and humane — like a smart friend briefing a friend over coffee.",
    "Always respond with a SINGLE valid JSON object and nothing else — no markdown fences, no commentary.",
  ].join(" ");

  let user: string;
  if (posts.length > 0) {
    const listing = posts
      .map(
        (p, i) =>
          `${i + 1}. "${p.title}" (${p.category}) — ${p.excerpt ?? ""}`.trim()
      )
      .join("\n");
    user = `Here are the stories we published in the last 36 hours:\n\n${listing}\n\nProduce a warm morning briefing that greets the reader, then summarises the most consequential 3-6 of these stories as discrete items.
Return JSON with EXACTLY these keys:
{
  "headline": "a punchy morning headline (max 80 chars)",
  "intro": "a 2-3 sentence warm greeting mentioning the date vibe",
  "items": [ { "title": "short item headline", "summary": "1-2 sentence summary" } ],  // 3-6 items, drawn from the stories above
  "signoff": "a friendly sign-off line"
}`;
  } else {
    user = `We have no freshly published stories today. Produce a warm "Today in Tech" briefing instead — pick 3-6 of the most consequential tech stories a reader should know about this morning (be specific, name companies/products, no fabrication of fake URLs).
Return JSON with EXACTLY these keys:
{
  "headline": "a punchy morning headline (max 80 chars)",
  "intro": "a 2-3 sentence warm greeting mentioning the date vibe",
  "items": [ { "title": "short item headline", "summary": "1-2 sentence summary" } ],  // 3-6 items
  "signoff": "a friendly sign-off line"
}`;
  }

  let raw = "";
  try {
    const completion = await zai.chat.completions.create({
      messages: [
        { role: "assistant", content: system },
        { role: "user", content: user },
      ],
      thinking: { type: "disabled" },
    });
    raw = completion.choices[0]?.message?.content ?? "";
  } catch (err) {
    console.error("[newsletter] LLM call failed", err);
    throw new Error(
      "Failed to reach the AI model while generating the digest."
    );
  }

  let parsed: {
    headline?: unknown;
    intro?: unknown;
    items?: unknown;
    signoff?: unknown;
  };

  try {
    parsed = JSON.parse(extractJson(raw));
  } catch {
    // Last-ditch fallback so the pipeline never hard-fails on a malformed reply.
    console.error("[newsletter] JSON parse failed; raw:", raw.slice(0, 500));
    return {
      headline: "Today in Tech — Morning Edition",
      intro:
        "Good morning. Our editorial desk is still drafting today's briefing — please stand by.",
      items: [
        {
          title: "Briefing in progress",
          summary:
            "The morning digest is being prepared. Check back shortly for the full edition.",
        },
      ],
      signoff: "— The Tech Stories editorial team",
    };
  }

  let items: DigestItem[] = [];
  if (Array.isArray(parsed.items)) {
    items = parsed.items
      .map((it) => {
        if (it && typeof it === "object") {
          const obj = it as { title?: unknown; summary?: unknown };
          return {
            title: safeString(obj.title, "Untitled"),
            summary: safeString(obj.summary, ""),
          };
        }
        return null;
      })
      .filter((x): x is DigestItem => x !== null)
      .slice(0, 6);
  }
  if (items.length === 0) {
    items = [
      {
        title: "Today at a glance",
        summary: safeString(parsed.intro, "No items were returned by the model."),
      },
    ];
  }

  return {
    headline: safeString(parsed.headline, "The Tech Stories — Morning Edition"),
    intro: safeString(parsed.intro, ""),
    items,
    signoff: safeString(parsed.signoff, "— The Tech Stories"),
  };
}

/* -------------------------------------------------------------------------- */
/*                              Email rendering                               */
/* -------------------------------------------------------------------------- */

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Inline-styled, table-based HTML email — maximally compatible with Gmail,
 * Outlook, Apple Mail. Warm amber accents (#b45309 / #92400e), serif headings.
 *
 * `year` is used in the footer copyright. `host` is used to build the
 * unsubscribe link (defaults to a placeholder if unset).
 */
export function renderDigestHtml(
  digest: Digest,
  year: number,
  host?: string,
  email?: string
): string {
  const base = host
    ? `https://${host.replace(/\/+$/, "")}`
    : "https://your-app.vercel.app";
  const unsub = email
    ? `${base}/api/subscribe?unsubscribe=${encodeURIComponent(email)}`
    : `${base}/api/subscribe?unsubscribe=your@email.com`;

  const itemsRows = digest.items
    .map(
      (it, i) => `
        <tr>
          <td style="padding:18px 0;border-bottom:1px solid #f1e4d2;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td width="44" valign="top" style="font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:bold;color:#b45309;line-height:1;padding-top:2px;">${i + 1}.</td>
                <td valign="top" style="padding-left:6px;">
                  <div style="font-family:Georgia,'Times New Roman',serif;font-size:18px;font-weight:bold;color:#1f1300;line-height:1.35;margin:0 0 6px 0;">${escapeHtml(it.title)}</div>
                  <div style="font-family:Georgia,'Times New Roman',serif;font-size:15px;line-height:1.55;color:#5b4632;margin:0;">${escapeHtml(it.summary)}</div>
                </td>
              </tr>
            </table>
          </td>
        </tr>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <title>${escapeHtml(digest.headline)}</title>
</head>
<body style="margin:0;padding:0;background-color:#faf5ec;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">

  <!-- Outer wrapper: warm paper background -->
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#faf5ec;">
    <tr>
      <td align="center" style="padding:24px 12px;">

        <!-- Masthead -->
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;background-color:#ffffff;border:1px solid #ecd9b8;border-top:4px solid #b45309;">
          <tr>
            <td align="center" style="padding:22px 24px 14px 24px;border-bottom:3px double #b45309;">
              <div style="font-family:Georgia,'Times New Roman',serif;font-size:13px;letter-spacing:0.32em;text-transform:uppercase;color:#92400e;">The Tech Stories</div>
              <div style="font-family:Georgia,'Times New Roman',serif;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#a98c63;margin-top:4px;">Morning Edition</div>
            </td>
          </tr>

          <!-- Headline -->
          <tr>
            <td style="padding:26px 28px 6px 28px;">
              <h1 style="font-family:Georgia,'Times New Roman',serif;font-size:28px;line-height:1.2;color:#1f1300;margin:0;font-weight:bold;">${escapeHtml(digest.headline)}</h1>
            </td>
          </tr>

          <!-- Intro -->
          <tr>
            <td style="padding:8px 28px 22px 28px;">
              <p style="font-family:Georgia,'Times New Roman',serif;font-size:16px;line-height:1.6;color:#5b4632;margin:0;font-style:italic;">${escapeHtml(digest.intro)}</p>
            </td>
          </tr>

          <!-- Items -->
          <tr>
            <td style="padding:0 28px 8px 28px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                ${itemsRows}
              </table>
            </td>
          </tr>

          <!-- Sign-off -->
          <tr>
            <td style="padding:18px 28px 26px 28px;">
              <p style="font-family:Georgia,'Times New Roman',serif;font-size:15px;line-height:1.6;color:#1f1300;margin:0;">${escapeHtml(digest.signoff)}</p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:18px 28px 22px 28px;background-color:#fbf3e3;border-top:1px solid #ecd9b8;">
              <p style="font-family:Georgia,'Times New Roman',serif;font-size:12px;line-height:1.6;color:#8a7355;margin:0 0 8px 0;">
                You're receiving this because you subscribed to The Tech Stories.
              </p>
              <p style="font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:#8a7355;margin:0;">
                <a href="${escapeHtml(unsub)}" style="color:#b45309;text-decoration:underline;">Unsubscribe</a>
                &nbsp;&middot;&nbsp;
                &copy; ${year} The Tech Stories
              </p>
            </td>
          </tr>
        </table>

        <p style="font-family:Arial,Helvetica,sans-serif;font-size:11px;color:#a98c63;margin:14px 0 0 0;">Delivered warm, every morning.</p>

      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Plain-text fallback. Uses ASCII bullet points and 70-ish-char wrapping.
 */
export function renderDigestText(digest: Digest, year: number): string {
  const lines: string[] = [];
  lines.push("==================================================");
  lines.push("  THE TECH STORIES  —  MORNING EDITION");
  lines.push("==================================================");
  lines.push("");
  lines.push(digest.headline);
  lines.push("");
  lines.push(digest.intro);
  lines.push("");
  lines.push("--------------------------------------------------");
  digest.items.forEach((it, i) => {
    lines.push(`${i + 1}. ${it.title}`);
    lines.push(`   ${it.summary}`);
    lines.push("");
  });
  lines.push("--------------------------------------------------");
  lines.push(digest.signoff);
  lines.push("");
  lines.push(`You're receiving this because you subscribed to The Tech Stories.`);
  lines.push(`Unsubscribe: https://your-app.vercel.app/api/subscribe?unsubscribe=your@email.com`);
  lines.push(`(c) ${year} The Tech Stories`);
  return lines.join("\n");
}
