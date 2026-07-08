"use client";

import { Badge } from "@/components/ui/badge";
import { getCategoryMeta } from "./story-image";

export function CategoryPill({
  category,
  className = "",
}: {
  category: string;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center font-sans text-[0.62rem] sm:text-[0.68rem] font-bold uppercase tracking-[0.18em] text-primary ${className}`}
    >
      {category}
    </span>
  );
}

export function CategoryDot({ category }: { category: string }) {
  const meta = getCategoryMeta(category);
  void meta;
  return <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary" />;
}
