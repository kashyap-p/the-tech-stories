import ZAI from "z-ai-web-dev-sdk";

/**
 * Centralised, reusable ZAI instance for the AI newsroom.
 * z-ai-web-dev-sdk MUST stay on the server side.
 *
 * In the local sandbox, `ZAI.create()` reads credentials from the bundled
 * `.z-ai-config` file. On Vercel (or any external host) that file isn't
 * present, so we construct the client directly from `ZAI_API_KEY` /
 * `ZAI_BASE_URL` env vars when they are set. Set both on Vercel to enable the
 * AI newsroom there.
 */
let _zai: ZAI | null = null;

export async function getZAI() {
  if (!_zai) {
    const envKey = process.env.ZAI_API_KEY;
    const envBase = process.env.ZAI_BASE_URL;
    if (envKey && envBase) {
      // Direct construction bypasses the config-file lookup.
      _zai = new ZAI({ apiKey: envKey, baseUrl: envBase });
    } else {
      // Sandbox path: reads /etc/.z-ai-config (or project/.z-ai-config).
      _zai = await ZAI.create();
    }
  }
  return _zai;
}

export interface GeneratedArticle {
  title: string;
  subtitle: string;
  category: string;
  author: string;
  readTime: number;
  excerpt: string;
  content: string;
}

const CATEGORIES = [
  "Politics",
  "Technology",
  "Culture",
  "Business",
  "Science",
  "Opinion",
  "World",
] as const;

/**
 * Generate a full newspaper article in JSON from a topic / angle.
 * Returns a strongly-typed GeneratedArticle.
 */
export async function generateArticle(
  topic: string,
  opts?: { tone?: string; category?: string }
): Promise<GeneratedArticle> {
  const zai = await getZAI();
  const tone = opts?.tone ?? "authoritative yet accessible";
  const category = opts?.category ?? "General";

  const system = [
    "You are the lead editor of 'The Tech Stories', a prestigious tech newspaper.",
    "You write in a polished journalistic register: clear, vivid, and intellectually honest.",
    `Tone: ${tone}.`,
    "Always respond with a SINGLE valid JSON object and nothing else — no markdown fences, no commentary.",
  ].join(" ");

  const user = `Write an original newspaper article about: "${topic}".
Return JSON with EXACTLY these keys:
{
  "title": "a punchy headline (max 90 chars)",
  "subtitle": "a concise deck/standfirst summarising the angle (max 160 chars)",
  "category": "one of: ${CATEGORIES.join(", ")}",
  "author": "a plausible byline name",
  "readTime": integer minutes (2-9),
  "excerpt": "a 1-2 sentence editorial summary for index cards",
  "content": "the full article in Markdown. Use ## for section headings, include a strong lede, 3-5 body paragraphs, one blockquote, and a closing paragraph. 400-700 words."
}`;

  const completion = await zai.chat.completions.create({
    messages: [
      { role: "assistant", content: system },
      { role: "user", content: user },
    ],
    thinking: { type: "disabled" },
  });

  const raw = completion.choices[0]?.message?.content ?? "";

  // Tolerant JSON extraction (strip fences / surrounding prose).
  const cleaned = raw
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  const slice = start >= 0 && end > start ? cleaned.slice(start, end + 1) : cleaned;

  let parsed: Partial<GeneratedArticle>;
  try {
    parsed = JSON.parse(slice);
  } catch {
    // Fallback: return the raw text as content so the UI never breaks.
    return {
      title: topic.slice(0, 90),
      subtitle: "AI-generated editorial.",
      category,
      author: "Tech Stories AI Desk",
      readTime: 5,
      excerpt: "An AI-drafted article. Please review before publishing.",
      content: raw || "*(The model returned an empty response. Please try again.)*",
    };
  }

  return {
    title: (parsed.title ?? topic).slice(0, 140),
    subtitle: (parsed.subtitle ?? "").slice(0, 220),
    category: CATEGORIES.includes(parsed.category as (typeof CATEGORIES)[number])
      ? (parsed.category as string)
      : category,
    author: (parsed.author ?? "Tech Stories AI Desk").slice(0, 80),
    readTime: Number.isFinite(parsed.readTime)
      ? Math.min(9, Math.max(2, Math.round(parsed.readTime as number)))
      : 5,
    excerpt: (parsed.excerpt ?? "").slice(0, 300),
    content: parsed.content ?? "*(No body returned.)*",
  };
}

/**
 * Produce a crisp editorial summary of arbitrary content.
 */
export async function summarizeContent(content: string): Promise<string> {
  const zai = await getZAI();
  const system = [
    "You are a senior sub-editor at The Tech Stories.",
    "Summarise the provided article into 2-3 crisp sentences (max ~60 words).",
    "Capture the thesis and the most consequential detail. No fluff, no first person.",
  ].join(" ");

  const completion = await zai.chat.completions.create({
    messages: [
      { role: "assistant", content: system },
      { role: "user", content: content.slice(0, 12000) },
    ],
    thinking: { type: "disabled" },
  });

  return (completion.choices[0]?.message?.content ?? "").trim();
}
