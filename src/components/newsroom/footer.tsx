"use client";

import { motion } from "framer-motion";
import { Feather, Github, Rss } from "lucide-react";
import { CATEGORIES } from "@/lib/types";
import { fadeUp, staggerContainer, viewportOnce } from "@/lib/motion";
import { XLogo } from "./x-logo";

interface FooterProps {
  onCategory: (c: string) => void;
  onOpenNewsroom: () => void;
}

export function Footer({ onCategory, onOpenNewsroom }: FooterProps) {
  const year = new Date().getFullYear();
  return (
    <motion.footer
      variants={staggerContainer(0.08)}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
      className="mt-auto bg-foreground text-background"
    >
      <div className="px-4 sm:px-6 lg:px-10 pt-10 pb-6">
        <div className="grid gap-8 md:grid-cols-4">
          {/* Masthead */}
          <motion.div variants={fadeUp} className="md:col-span-2">
            <div className="flex items-center gap-2 text-primary">
              <Feather className="h-5 w-5 rotate-12" />
              <span className="font-sans text-[0.65rem] uppercase tracking-[0.3em]">
                The Tech Stories
              </span>
            </div>
            <h3 className="font-display font-black text-3xl sm:text-4xl mt-2">
              The Tech Stories
            </h3>
            <p className="mt-3 font-serif italic text-background/65 max-w-sm leading-relaxed">
              A daily journal of technology, ideas, and the hours between.
              Printed on the warmest pixels we could find, and edited by humans
              — aided, on the duller days, by a machine.
            </p>
            <div className="flex items-center gap-2 mt-4">
              <button
                onClick={onOpenNewsroom}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-primary-foreground font-sans text-xs uppercase tracking-wider hover:bg-primary/90 transition-colors"
              >
                <Rss className="h-3.5 w-3.5" /> Visit the AI Newsroom
              </button>
            </div>
          </motion.div>

          {/* Sections */}
          <motion.div variants={fadeUp}>
            <h4 className="font-sans text-[0.62rem] uppercase tracking-[0.25em] text-primary mb-3">
              Sections
            </h4>
            <ul className="space-y-1.5">
              {CATEGORIES.map((c) => (
                <li key={c}>
                  <button
                    onClick={() => onCategory(c)}
                    className="font-serif text-sm text-background/75 hover:text-primary transition-colors"
                  >
                    {c}
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* About + socials */}
          <motion.div variants={fadeUp}>
            <h4 className="font-sans text-[0.62rem] uppercase tracking-[0.25em] text-primary mb-3">
              The Desk
            </h4>
            <ul className="space-y-1.5 font-serif text-sm text-background/75">
              <li>About The Tech Stories</li>
              <li>Our editorial standards</li>
              <li>The AI desk, explained</li>
              <li>Letters to the editor</li>
              <li>Corrections</li>
            </ul>
            <div className="flex items-center gap-3 mt-4">
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                className="grid place-items-center h-8 w-8 rounded-full border border-background/25 text-background/70 hover:text-primary hover:border-primary transition-colors"
                aria-label="Follow The Tech Stories on X"
              >
                <XLogo className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="grid place-items-center h-8 w-8 rounded-full border border-background/25 text-background/70 hover:text-primary hover:border-primary transition-colors"
                aria-label="GitHub"
              >
                <Github className="h-4 w-4" />
              </a>
              <button
                onClick={onOpenNewsroom}
                className="grid place-items-center h-8 w-8 rounded-full border border-background/25 text-background/70 hover:text-primary hover:border-primary transition-colors"
                aria-label="AI Newsroom feed"
              >
                <Rss className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        </div>

        {/* Double rule */}
        <div className="mt-8 border-t border-background/20" />
        <div className="border-t border-background/10 mt-[2px]" />

        <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-2 font-sans text-[0.68rem] uppercase tracking-[0.15em] text-background/50">
          <span>© {year} The Tech Stories. All rights reserved.</span>
          <span className="italic font-serif normal-case tracking-normal text-background/40">
            Set in Playfair &amp; Newsreader. Lit by amber.
          </span>
        </div>
      </div>
    </motion.footer>
  );
}
