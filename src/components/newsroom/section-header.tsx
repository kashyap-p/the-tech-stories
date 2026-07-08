"use client";

import { motion } from "framer-motion";
import { fadeUp, viewportOnce } from "@/lib/motion";

export function SectionHeader({
  label,
  kicker,
  align = "left",
}: {
  label: string;
  kicker?: string;
  align?: "left" | "center";
}) {
  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
      className={`mb-5 ${align === "center" ? "text-center" : ""}`}
    >
      <div className="flex items-center gap-3">
        {align === "left" && <span className="h-px flex-1 bg-foreground/25" />}
        <div className={align === "center" ? "flex flex-col items-center" : ""}>
          {kicker && (
            <span className="font-sans text-[0.62rem] uppercase tracking-[0.3em] text-primary/80">
              {kicker}
            </span>
          )}
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-foreground">
            {label}
          </h2>
        </div>
        <span className="h-px flex-1 bg-foreground/25" />
      </div>
    </motion.div>
  );
}
