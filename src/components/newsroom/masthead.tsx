"use client";

import { motion } from "framer-motion";
import { Newspaper, Feather } from "lucide-react";
import { formatDate, editionLabel } from "@/lib/format";
import { fadeUp, staggerContainer, viewportOnce } from "@/lib/motion";

export function Masthead() {
  const today = new Date();
  return (
    <motion.header
      variants={staggerContainer(0.06)}
      initial="hidden"
      animate="visible"
      className="relative pt-6 sm:pt-8 pb-4 px-4 sm:px-6 lg:px-10"
    >
      {/* Top meta row */}
      <motion.div
        variants={fadeUp}
        className="flex items-center justify-between text-[0.7rem] sm:text-xs uppercase tracking-[0.18em] text-muted-foreground font-sans mb-3"
      >
        <span className="hidden sm:inline">{formatDate(today.toISOString())}</span>
        <span className="sm:hidden">{formatDate(today.toISOString(), { weekday: undefined, year: undefined })}</span>
        <span className="hidden md:inline italic font-serif normal-case tracking-normal text-foreground/60">
          &ldquo;All the news that&apos;s fit to illuminate.&rdquo;
        </span>
        <span>{editionLabel(today)}</span>
      </motion.div>

      {/* Double rule above title */}
      <div className="border-t-2 border-foreground/80" />
      <div className="border-t border-foreground/30 mt-[2px]" />

      {/* Title block */}
      <motion.div
        variants={fadeUp}
        className="flex flex-col items-center text-center pt-3 pb-2"
      >
        <div className="flex items-center gap-3 text-primary">
          <Feather className="hidden sm:block h-5 w-5 rotate-12" />
          <Newspaper className="h-6 w-6 sm:hidden" />
          <span className="font-sans text-[0.65rem] sm:text-xs uppercase tracking-[0.35em] text-primary/80">
            Established MMXXV
          </span>
          <Feather className="hidden sm:block h-5 w-5 -rotate-12" />
        </div>
        <h1 className="font-display font-black tracking-tight leading-[0.95] text-foreground text-5xl sm:text-7xl lg:text-8xl mt-1">
          The Amber Gazette
        </h1>
        <p className="mt-2 font-sans text-[0.62rem] sm:text-xs uppercase tracking-[0.3em] text-muted-foreground">
          A Daily Journal of Ideas, News &amp; the Hours Between
        </p>
      </motion.div>

      {/* Double rule below title */}
      <div className="border-t border-foreground/30" />
      <div className="border-t-2 border-foreground/80 mt-[2px]" />
    </motion.header>
  );
}
