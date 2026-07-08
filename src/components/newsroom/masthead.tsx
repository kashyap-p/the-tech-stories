"use client";

import { motion } from "framer-motion";
import { Newspaper, Feather } from "lucide-react";
import { formatDate, editionLabel } from "@/lib/format";
import { useToday } from "@/lib/hooks";
import { fadeUp, staggerContainer } from "@/lib/motion";

export function Masthead() {
  // Auto-updates every minute; rolls the date/edition over at midnight.
  const today = useToday();

  return (
    <motion.header
      variants={staggerContainer(0.06)}
      initial="hidden"
      animate="visible"
      className="relative pt-5 sm:pt-7 pb-3 px-4 sm:px-6 lg:px-10"
    >
      {/* NYT-style top meta row: date left · motto center · edition right */}
      <motion.div
        variants={fadeUp}
        className="flex items-center justify-between gap-2 text-[0.62rem] sm:text-xs uppercase tracking-[0.16em] text-muted-foreground font-sans mb-3"
      >
        <span className="flex items-center gap-2 min-w-0">
          <span className="hidden xs:inline text-primary/80">Today&apos;s Paper</span>
          <span className="hidden sm:inline truncate">{formatDate(today.toISOString())}</span>
          <span className="sm:hidden truncate">
            {formatDate(today.toISOString(), { weekday: undefined, year: undefined })}
          </span>
        </span>
        <span className="hidden md:inline italic font-serif normal-case tracking-normal text-foreground/55 text-center flex-1">
          &ldquo;All the tech that&apos;s fit to print.&rdquo;
        </span>
        <span className="whitespace-nowrap text-primary/80">{editionLabel(today)}</span>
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
          <Feather className="hidden sm:block h-4 w-4 rotate-12" />
          <Newspaper className="h-5 w-5 sm:hidden" />
          <span className="font-sans text-[0.6rem] sm:text-[0.7rem] uppercase tracking-[0.32em] text-primary/80">
            Established 1998
          </span>
          <Feather className="hidden sm:block h-4 w-4 -rotate-12" />
        </div>
        <h1 className="font-display font-black tracking-[-0.015em] leading-[0.92] text-foreground text-[2.6rem] xs:text-5xl sm:text-7xl lg:text-8xl mt-1.5">
          The Tech Stories
        </h1>
        <p className="mt-2 font-sans text-[0.58rem] sm:text-xs uppercase tracking-[0.28em] sm:tracking-[0.3em] text-muted-foreground">
          A Daily Journal of Technology, Ideas &amp; the Hours Between
        </p>
      </motion.div>

      {/* Double rule below title */}
      <div className="border-t border-foreground/30" />
      <div className="border-t-2 border-foreground/80 mt-[2px]" />
    </motion.header>
  );
}
