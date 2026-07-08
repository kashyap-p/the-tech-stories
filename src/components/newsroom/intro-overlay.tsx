"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Feather } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * A ~3-second cinematic intro that plays on every page load / refresh.
 * Sequence: ink veil → amber rule draws → "EST. 1998" → name reveal →
 * tagline → hold → split-lift away to reveal the paper.
 *
 * Press Escape or click to skip.
 */
export function IntroOverlay() {
  const [done, setDone] = React.useState(false);
  const [exiting, setExiting] = React.useState(false);

  // Skip handler.
  React.useEffect(() => {
    if (done) return;
    const skip = () => setExiting(true);
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") skip();
    });
    // Start the exit at ~3.0s; the AnimatePresence exit transition adds ~0.55s.
    const t = window.setTimeout(() => setExiting(true), 3000);
    return () => window.clearTimeout(t);
  }, [done]);

  // Lock scroll while the intro is visible.
  React.useEffect(() => {
    if (done) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [done]);

  return (
    <AnimatePresence onExitComplete={() => setDone(true)}>
      {!exiting && !done && (
        <motion.div
          key="intro"
          className="fixed inset-0 z-[100] overflow-hidden bg-foreground text-background"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: EASE }}
          onClick={() => setExiting(true)}
          role="dialog"
          aria-label="Intro"
        >
          {/* Paper grain */}
          <div
            className="absolute inset-0 opacity-[0.06] pointer-events-none"
            style={{
              backgroundImage:
                "repeating-linear-gradient(0deg, rgba(255,255,255,0.8) 0px, rgba(255,255,255,0.8) 1px, transparent 1px, transparent 3px)",
            }}
          />

          {/* Two panels that lift apart on exit (broadsheet split) */}
          <motion.div
            className="absolute inset-x-0 top-0 h-1/2 bg-foreground"
            initial={{ y: 0 }}
            exit={{ y: "-101%" }}
            transition={{ duration: 0.55, ease: EASE, delay: 0.05 }}
          />
          <motion.div
            className="absolute inset-x-0 bottom-0 h-1/2 bg-foreground"
            initial={{ y: 0 }}
            exit={{ y: "101%" }}
            transition={{ duration: 0.55, ease: EASE, delay: 0.05 }}
          />

          {/* Center content */}
          <div className="relative h-full w-full flex flex-col items-center justify-center px-6 text-center">
            {/* Drawing amber rule */}
            <motion.div
              className="h-px bg-primary origin-center"
              initial={{ scaleX: 0, width: "0%" }}
              animate={{ width: "min(420px, 80vw)", scaleX: 1 }}
              transition={{ duration: 0.7, ease: EASE, delay: 0.15 }}
            />

            {/* EST. 1998 */}
            <motion.div
              className="mt-5 flex items-center gap-3 text-primary"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE, delay: 0.45 }}
            >
              <Feather className="h-4 w-4 rotate-12" />
              <span className="font-sans text-[0.62rem] sm:text-xs uppercase tracking-[0.4em]">
                Established 1998
              </span>
              <Feather className="h-4 w-4 -rotate-12" />
            </motion.div>

            {/* Name reveal — clip wipe */}
            <motion.h1
              className="font-display font-black tracking-[-0.02em] leading-[0.9] text-4xl sm:text-6xl lg:text-7xl mt-3 overflow-hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, ease: EASE, delay: 0.6 }}
            >
              <span className="block overflow-hidden">
                <motion.span
                  className="block"
                  initial={{ y: "110%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 0.7, ease: EASE, delay: 0.6 }}
                >
                  The Tech Stories
                </motion.span>
              </span>
            </motion.h1>

            {/* Tagline */}
            <motion.p
              className="mt-4 font-serif italic text-sm sm:text-base text-background/65"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE, delay: 1.2 }}
            >
              A Daily Chronicle of Technology &amp; Ideas
            </motion.p>

            {/* Bottom rule */}
            <motion.div
              className="mt-5 h-px bg-primary/60 origin-center"
              initial={{ scaleX: 0, width: "0%" }}
              animate={{ width: "min(280px, 60vw)", scaleX: 1 }}
              transition={{ duration: 0.6, ease: EASE, delay: 1.5 }}
            />

            {/* Progress / skip hint */}
            <motion.span
              className="absolute bottom-6 left-1/2 -translate-x-1/2 font-sans text-[0.58rem] uppercase tracking-[0.3em] text-background/40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 2 }}
            >
              Loading the press…
            </motion.span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
