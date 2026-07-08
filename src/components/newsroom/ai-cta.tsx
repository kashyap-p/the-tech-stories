"use client";

import { motion } from "framer-motion";
import { Sparkles, ArrowRight, Wand2, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fadeUp, staggerContainer, viewportOnce } from "@/lib/motion";

export function AICTA({ onOpen }: { onOpen: () => void }) {
  return (
    <motion.section
      variants={staggerContainer(0.1)}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
      className="relative overflow-hidden border border-foreground/15 bg-card"
    >
      <div
        className="absolute inset-0 opacity-[0.07] pointer-events-none"
        style={{
          backgroundImage:
            "repeating-linear-gradient(135deg, var(--primary) 0px, var(--primary) 1px, transparent 1px, transparent 14px)",
        }}
      />
      <div className="relative px-6 sm:px-10 py-10 sm:py-12 grid lg:grid-cols-[1.2fr_1fr] gap-8 items-center">
        <motion.div variants={fadeUp}>
          <div className="flex items-center gap-2 text-primary">
            <Sparkles className="h-5 w-5" />
            <span className="font-sans text-[0.62rem] uppercase tracking-[0.3em]">
              The Machine Desk
            </span>
          </div>
          <h2 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl mt-2 leading-[1.05]">
            Commission a draft, or condense a wall of text.
          </h2>
          <p className="mt-3 font-serif text-lg text-foreground/70 max-w-xl leading-relaxed">
            The Tech Stories&apos; AI newsroom writes a complete article from a
            single
            prompt — headline, deck, body and all — and shrinks any copy into a
            two-sentence brief. The desk does the typing; a human still does the
            deciding.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button
              onClick={onOpen}
              className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 font-sans uppercase tracking-wider"
            >
              <Wand2 className="h-4 w-4 mr-1.5" /> Open the newsroom
              <ArrowRight className="h-4 w-4 ml-1.5" />
            </Button>
          </div>
        </motion.div>

        <motion.div
          variants={fadeUp}
          className="grid sm:grid-cols-2 gap-3"
        >
          <div className="border border-foreground/15 bg-background/60 p-5">
            <Wand2 className="h-6 w-6 text-primary" />
            <h3 className="font-display font-bold text-xl mt-2">Generate</h3>
            <p className="font-serif text-sm text-muted-foreground mt-1 leading-relaxed">
              Hand the desk a topic, a tone, and a section. Receive a full
              article, ready to edit or publish.
            </p>
          </div>
          <div className="border border-foreground/15 bg-background/60 p-5">
            <FileText className="h-6 w-6 text-primary" />
            <h3 className="font-display font-bold text-xl mt-2">Summarise</h3>
            <p className="font-serif text-sm text-muted-foreground mt-1 leading-relaxed">
              Paste any article or report. The sub-editor returns a crisp,
              two-sentence editorial summary.
            </p>
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}
