"use client";

import { motion } from "framer-motion";
import { Radio } from "lucide-react";

const HEADLINES = [
  "Markets steady as central banks signal a patient hold",
  "A telescope glimpses a wetter world than astronomers expected",
  "Generative models enter the editorial workflow — quietly",
  "The long-form lead stages an unlikely comeback",
  "Parliament debates whether every law should carry an expiry date",
  "A capital city decides, at last, to listen to its river",
];

export function Ticker() {
  const items = [...HEADLINES, ...HEADLINES];
  return (
    <div className="bg-foreground text-background border-y border-foreground/80 overflow-hidden">
      <div className="flex items-stretch">
        <div className="flex items-center gap-2 px-3 sm:px-4 bg-primary text-primary-foreground font-sans text-[0.62rem] sm:text-xs font-bold uppercase tracking-[0.2em] shrink-0">
          <motion.span
            animate={{ scale: [1, 1.25, 1], opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
            className="inline-block"
          >
            <Radio className="h-3.5 w-3.5" />
          </motion.span>
          <span className="hidden sm:inline">Live</span>
        </div>
        <div className="relative flex-1 overflow-hidden">
          <div className="flex whitespace-nowrap animate-ticker py-1.5">
            {items.map((h, i) => (
              <span
                key={i}
                className="font-serif text-xs sm:text-sm italic px-6 flex items-center gap-3"
              >
                <span className="text-primary font-sans not-italic text-[0.6rem] uppercase tracking-widest">
                  Bulletin
                </span>
                {h}
                <span className="text-primary/70">◆</span>
              </span>
            ))}
          </div>
          {/* edge fades */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-foreground to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-foreground to-transparent" />
        </div>
      </div>
    </div>
  );
}
