"use client";

import { motion } from "framer-motion";
import { Flame, TrendingUp } from "lucide-react";
import type { PostListItem } from "@/lib/types";
import { CompactItem } from "./story-cards";
import { staggerContainer, viewportOnce } from "@/lib/motion";

export function TrendingSidebar({ posts }: { posts: PostListItem[] }) {
  const sorted = [...posts].sort((a, b) => b.views - a.views).slice(0, 5);
  return (
    <motion.aside
      variants={staggerContainer(0.08)}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
      className="bg-card border border-foreground/15 p-5 sm:p-6 shadow-sm"
    >
      <div className="flex items-center gap-2 mb-1">
        <Flame className="h-5 w-5 text-primary" />
        <h3 className="font-display font-bold text-xl text-foreground">
          Most Read
        </h3>
      </div>
      <p className="font-sans text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground mb-3">
        This week&apos;s headlines, by readership
      </p>
      <div className="border-t-2 border-foreground/80 pt-1">
        {sorted.length === 0 ? (
          <p className="py-6 text-center font-serif italic text-muted-foreground text-sm">
            No stories yet.
          </p>
        ) : (
          sorted.map((p, i) => <CompactItem key={p.id} post={p} rank={i + 1} />)
        )}
      </div>

      <div className="mt-5 pt-4 border-t border-foreground/10">
        <div className="flex items-center gap-2 mb-2">
          <TrendingUp className="h-4 w-4 text-primary" />
          <span className="font-sans text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground">
            Editor&apos;s pulse
          </span>
        </div>
        <p className="font-serif italic text-sm text-foreground/70 leading-relaxed">
          The Tech Stories favours the slow lead and the long view. Speed will
          come
          and go; the story is what remains.
        </p>
      </div>
    </motion.aside>
  );
}
