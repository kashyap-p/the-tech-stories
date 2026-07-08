"use client";

import { motion } from "framer-motion";
import {
  Landmark,
  Cpu,
  Palette,
  TrendingUp,
  FlaskConical,
  Quote,
  Globe2,
  Newspaper,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

const CATEGORY_META: Record<
  string,
  { icon: LucideIcon; from: string; to: string; glyph: string }
> = {
  Politics: {
    icon: Landmark,
    from: "from-amber-700/85",
    to: "to-amber-900/90",
    glyph: "§",
  },
  Technology: {
    icon: Cpu,
    from: "from-amber-500/80",
    to: "to-amber-800/90",
    glyph: "¶",
  },
  Culture: {
    icon: Palette,
    from: "from-amber-400/80",
    to: "to-amber-700/90",
    glyph: "‡",
  },
  Business: {
    icon: TrendingUp,
    from: "from-amber-600/80",
    to: "to-amber-900/90",
    glyph: "¤",
  },
  Science: {
    icon: FlaskConical,
    from: "from-amber-500/75",
    to: "to-amber-800/90",
    glyph: "※",
  },
  Opinion: {
    icon: Quote,
    from: "from-amber-600/80",
    to: "to-amber-900/95",
    glyph: "“",
  },
  World: {
    icon: Globe2,
    from: "from-amber-500/80",
    to: "to-amber-800/90",
    glyph: "⊕",
  },
  General: {
    icon: Newspaper,
    from: "from-amber-500/75",
    to: "to-amber-800/90",
    glyph: "✦",
  },
};

export function getCategoryMeta(category: string) {
  return CATEGORY_META[category] ?? CATEGORY_META.General;
}

interface StoryImageProps {
  category: string;
  variant?: "lead" | "feature" | "card";
  className?: string;
  aiGenerated?: boolean;
}

export function StoryImage({
  category,
  variant = "card",
  className = "",
  aiGenerated = false,
}: StoryImageProps) {
  const meta = getCategoryMeta(category);
  const Icon = meta.icon;

  const heights =
    variant === "lead"
      ? "h-56 sm:h-72 lg:h-80"
      : variant === "feature"
        ? "h-40 sm:h-44"
        : "h-36 sm:h-40";

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${meta.from} ${meta.to} ${heights} ${className}`}
      aria-hidden="true"
    >
      {/* Engraving lines */}
      <div
        className="absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(135deg, rgba(255,255,255,0.6) 0px, rgba(255,255,255,0.6) 1px, transparent 1px, transparent 7px)",
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, rgba(0,0,0,0.7) 0px, rgba(0,0,0,0.7) 1px, transparent 1px, transparent 11px)",
        }}
      />

      {/* Giant glyph */}
      <motion.span
        initial={{ opacity: 0, scale: 1.3, rotate: -6 }}
        whileInView={{ opacity: 0.5, scale: 1, rotate: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="absolute -right-2 -bottom-6 font-display font-black text-white/40 select-none"
        style={{ fontSize: variant === "lead" ? "16rem" : "9rem", lineHeight: 1 }}
      >
        {meta.glyph}
      </motion.span>

      {/* Icon badge */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="absolute top-3 left-3 flex items-center gap-2"
      >
        <div className="grid place-items-center h-8 w-8 rounded-full bg-white/15 backdrop-blur-sm border border-white/25">
          <Icon className="h-4 w-4 text-white" />
        </div>
      </motion.div>

      {/* AI tag */}
      {aiGenerated && (
        <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-white/85 text-amber-900 text-[0.6rem] font-sans font-bold uppercase tracking-wider">
          AI Draft
        </div>
      )}

      {/* Bottom gradient for text legibility if needed */}
      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/40 to-transparent" />
    </div>
  );
}
