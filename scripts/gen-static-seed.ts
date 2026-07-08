import { db } from "../src/lib/db";
import { writeFileSync } from "fs";

async function main() {
  const posts = await db.post.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true, title: true, subtitle: true, excerpt: true, category: true,
      author: true, imageUrl: true, featured: true, readTime: true, views: true,
      aiGenerated: true, createdAt: true, content: true,
    },
  });
  writeFileSync("src/lib/seed-data.json", JSON.stringify(posts, null, 2));
  console.log(`Wrote ${posts.length} posts to src/lib/seed-data.json`);
}
main().catch((e) => { console.error(e); process.exit(1); }).finally(() => db.$disconnect());
