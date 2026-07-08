"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Clock, Eye, PenTool } from "lucide-react";
import type { PostListItem } from "@/lib/types";
import { useReader } from "@/lib/reader-store";
import { relativeTime, formatViews } from "@/lib/format";
import { fadeUp, EASE, viewportOnce } from "@/lib/motion";
import { StoryImage } from "./story-image";
import { CategoryPill } from "./category-pill";

function Byline({ post }: { post: PostListItem }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-[0.68rem] text-muted-foreground uppercase tracking-wider">
      <span className="inline-flex items-center gap-1">
        <PenTool className="h-3 w-3 text-primary" />
        {post.author}
      </span>
      <span className="inline-flex items-center gap-1">
        <Clock className="h-3 w-3" />
        {post.readTime} min
      </span>
      <span className="inline-flex items-center gap-1">
        <Eye className="h-3 w-3" />
        {formatViews(post.views)}
      </span>
      <span>{relativeTime(post.createdAt)}</span>
    </div>
  );
}

const tap = { scale: 0.99 };

/* ---------------- Lead (hero) ---------------- */
export function LeadStory({ post, index = 0 }: { post: PostListItem; index?: number }) {
  const open = useReader((s) => s.open);
  return (
    <motion.article
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
      whileTap={tap}
      onClick={() => open(post)}
      className="group cursor-pointer"
      role="link"
      aria-label={`Read: ${post.title}`}
    >
      <div className="overflow-hidden border border-foreground/15 bg-card shadow-sm">
        <StoryImage category={post.category} variant="lead" aiGenerated={post.aiGenerated} />
        <div className="p-5 sm:p-7">
          <CategoryPill category={post.category} />
          <h2 className="font-display font-bold leading-[1.05] text-3xl sm:text-4xl lg:text-5xl mt-2 text-foreground group-hover:text-primary transition-colors">
            {post.title}
          </h2>
          {post.subtitle && (
            <p className="mt-3 font-serif text-lg sm:text-xl italic text-foreground/70 leading-snug">
              {post.subtitle}
            </p>
          )}
          {post.excerpt && (
            <p className="mt-4 font-serif text-base sm:text-[1.05rem] text-foreground/80 leading-relaxed drop-cap">
              {post.excerpt}
            </p>
          )}
          <div className="mt-5 pt-4 border-t border-foreground/10">
            <Byline post={post} />
          </div>
        </div>
      </div>
    </motion.article>
  );
}

/* ---------------- Feature (secondary) ---------------- */
export function FeatureCard({ post }: { post: PostListItem }) {
  const open = useReader((s) => s.open);
  return (
    <motion.article
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
      whileTap={tap}
      onClick={() => open(post)}
      className="group cursor-pointer flex flex-col sm:flex-row gap-4 border border-foreground/15 bg-card p-3 sm:p-4 shadow-sm"
      role="link"
      aria-label={`Read: ${post.title}`}
    >
      <div className="sm:w-32 shrink-0 overflow-hidden">
        <StoryImage category={post.category} variant="feature" aiGenerated={post.aiGenerated} className="!h-28 sm:!h-full" />
      </div>
      <div className="flex-1 min-w-0">
        <CategoryPill category={post.category} />
        <h3 className="font-display font-bold text-xl sm:text-2xl leading-tight mt-1 text-foreground group-hover:text-primary transition-colors line-clamp-3">
          {post.title}
        </h3>
        {post.subtitle && (
          <p className="mt-1.5 font-serif text-sm italic text-foreground/65 line-clamp-2">
            {post.subtitle}
          </p>
        )}
        <div className="mt-2">
          <Byline post={post} />
        </div>
      </div>
    </motion.article>
  );
}

/* ---------------- Standard grid card ---------------- */
export function StoryCard({ post }: { post: PostListItem }) {
  const open = useReader((s) => s.open);
  return (
    <motion.article
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
      whileHover={{ y: -4, transition: { duration: 0.2, ease: EASE } }}
      whileTap={tap}
      onClick={() => open(post)}
      className="group cursor-pointer flex flex-col border border-foreground/15 bg-card shadow-sm overflow-hidden h-full"
      role="link"
      aria-label={`Read: ${post.title}`}
    >
      <StoryImage category={post.category} aiGenerated={post.aiGenerated} />
      <div className="p-4 sm:p-5 flex flex-col flex-1">
        <CategoryPill category={post.category} />
        <h3 className="font-display font-bold text-xl sm:text-[1.35rem] leading-tight mt-1.5 text-foreground group-hover:text-primary transition-colors">
          {post.title}
        </h3>
        {post.excerpt && (
          <p className="mt-2 font-serif text-sm text-foreground/70 leading-relaxed line-clamp-3 flex-1">
            {post.excerpt}
          </p>
        )}
        <div className="mt-4 pt-3 border-t border-foreground/10">
          <Byline post={post} />
        </div>
      </div>
    </motion.article>
  );
}

/* ---------------- Compact (sidebar / most read) ---------------- */
export function CompactItem({
  post,
  rank,
}: {
  post: PostListItem;
  rank: number;
}) {
  const open = useReader((s) => s.open);
  return (
    <motion.button
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
      whileHover={{ x: 3, transition: { duration: 0.18, ease: EASE } }}
      onClick={() => open(post)}
      className="group w-full text-left flex gap-3 py-3 border-b border-foreground/10 last:border-0"
    >
      <span className="font-display font-black text-2xl sm:text-3xl text-primary/30 group-hover:text-primary leading-none w-8 shrink-0">
        {rank}
      </span>
      <div className="min-w-0">
        <CategoryPill category={post.category} />
        <h4 className="font-display font-semibold text-sm sm:text-[0.95rem] leading-snug mt-0.5 text-foreground group-hover:text-primary transition-colors line-clamp-2">
          {post.title}
        </h4>
        <div className="mt-1 font-sans text-[0.62rem] uppercase tracking-wider text-muted-foreground">
          {formatViews(post.views)} reads · {post.readTime} min
        </div>
      </div>
    </motion.button>
  );
}
