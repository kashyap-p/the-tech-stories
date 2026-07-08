"use client";

import { motion } from "framer-motion";
import { Newspaper } from "lucide-react";

export function GridSkeleton() {
  return (
    <div className="grid md:grid-cols-3 gap-6">
      <div className="md:col-span-2 space-y-4 animate-pulse">
        <div className="h-64 bg-foreground/10 rounded" />
        <div className="h-3 w-24 bg-foreground/10 rounded" />
        <div className="h-10 w-3/4 bg-foreground/10 rounded" />
        <div className="h-5 w-2/3 bg-foreground/10 rounded" />
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-3 bg-foreground/10 rounded"
              style={{ width: `${85 + ((i * 7) % 15)}%` }}
            />
          ))}
        </div>
      </div>
      <div className="space-y-4 animate-pulse">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-28 bg-foreground/10 rounded" />
        ))}
      </div>
    </div>
  );
}

export function EmptyState({ query }: { query?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="border border-dashed border-foreground/20 py-20 text-center"
    >
      <div className="grid place-items-center h-14 w-14 mx-auto rounded-full bg-accent text-primary mb-4">
        <Newspaper className="h-7 w-7" />
      </div>
      <h3 className="font-display font-bold text-2xl text-foreground">
        No dispatches on this desk
      </h3>
      <p className="mt-2 font-serif italic text-muted-foreground max-w-md mx-auto">
        {query
          ? `Nothing matched “${query}”. Try another phrase, or dispatch a fresh AI draft from the newsroom.`
          : "This section is quiet for the moment. Try another desk, or commission a piece from the AI newsroom."}
      </p>
    </motion.div>
  );
}
