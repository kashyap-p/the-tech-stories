import type { PostFull, PostListItem } from "./types";
import seed from "./seed-data.json";

/**
 * Static fallback data (bundled at build time) used when the SQLite database is
 * unavailable — e.g. on Vercel's read-only serverless filesystem, where Prisma
 * cannot open/write the `file:` database. This keeps the deployed site fully
 * readable (homepage, article reader, search, category filter) even though
 * writes (view counts, new AI posts, subscribers) do not persist there.
 */
const SEED = seed as PostFull[];

function toListItem(p: PostFull): PostListItem {
  const { content, updatedAt, ...rest } = p;
  void content;
  void updatedAt;
  return rest;
}

export function fallbackPosts(): PostListItem[] {
  return SEED.map(toListItem);
}

export function fallbackPost(id: string): PostFull | null {
  return SEED.find((p) => p.id === id) ?? null;
}
