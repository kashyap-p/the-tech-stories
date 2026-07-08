"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Mail, Send, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { fadeUp, viewportOnce } from "@/lib/motion";

export function Newsletter() {
  const [email, setEmail] = React.useState("");
  const [done, setDone] = React.useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    setDone(true);
    toast.success("You're on the list. The morning edition awaits.");
    setEmail("");
    setTimeout(() => setDone(false), 3500);
  }

  return (
    <motion.section
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
      className="relative overflow-hidden bg-foreground text-background border border-foreground"
    >
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, rgba(255,255,255,0.6) 0px, rgba(255,255,255,0.6) 1px, transparent 1px, transparent 22px)",
        }}
      />
      <div className="relative px-6 sm:px-10 py-10 sm:py-12 grid md:grid-cols-2 gap-6 items-center">
        <div>
          <div className="flex items-center gap-2 text-primary">
            <Mail className="h-5 w-5" />
            <span className="font-sans text-[0.65rem] uppercase tracking-[0.3em]">
              The Morning Edition
            </span>
          </div>
          <h2 className="font-display font-bold text-3xl sm:text-4xl mt-2 leading-tight">
            Have the day&apos;s worth delivered.
          </h2>
          <p className="mt-3 font-serif italic text-background/70 max-w-md">
            One considered dispatch at dawn. No noise, no algorithm — just the
            stories a small editorial team thought worth your morning.
          </p>
        </div>
        <form onSubmit={submit} className="flex flex-col sm:flex-row gap-3">
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@address.com"
            className="bg-background/10 border-background/25 text-background placeholder:text-background/40 h-12 rounded-none focus-visible:ring-primary"
            aria-label="Email address"
          />
          <Button
            type="submit"
            className="h-12 rounded-none bg-primary text-primary-foreground hover:bg-primary/90 font-sans uppercase tracking-wider shrink-0"
          >
            {done ? (
              <>
                <CheckCircle2 className="h-4 w-4 mr-1.5" /> Subscribed
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-1.5" /> Subscribe
              </>
            )}
          </Button>
        </form>
      </div>
    </motion.section>
  );
}
