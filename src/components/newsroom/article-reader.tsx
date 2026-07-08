"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Loader2,
  Sparkles,
  Clock,
  Eye,
  PenTool,
  Calendar,
  Share2,
  Check,
} from "lucide-react";
import { useReader } from "@/lib/reader-store";
import { usePost, useRegisterView, useSummarize } from "@/lib/hooks";
import { formatDate, formatViews } from "@/lib/format";
import { EASE } from "@/lib/motion";
import { StoryImage } from "./story-image";
import { Markdown } from "./markdown";
import { CategoryPill } from "./category-pill";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function ArticleReader() {
  const { openId, seed, close } = useReader();
  const { data, isLoading } = usePost(openId);
  const registerView = useRegisterView();
  const summarize = useSummarize();
  const [summary, setSummary] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);

  const post = data?.post;

  // Register a view once per open. Track the bump in state so we can reflect
  // it in the UI without reading a ref during render.
  const viewedRef = React.useRef<string | null>(null);
  const [viewBump, setViewBump] = React.useState(0);

  React.useEffect(() => {
    if (openId && viewedRef.current !== openId) {
      viewedRef.current = openId;
      setViewBump(1);
      registerView.mutate(openId);
    }
    if (!openId) {
      viewedRef.current = null;
      setViewBump(0);
    }
  }, [openId, registerView]);

  // Reset summary when switching articles.
  React.useEffect(() => {
    setSummary(null);
  }, [openId]);

  // ESC to close + lock scroll.
  React.useEffect(() => {
    if (!openId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [openId, close]);

  const category = post?.category ?? seed?.category ?? "General";
  const aiGenerated = post?.aiGenerated ?? seed?.aiGenerated ?? false;

  async function runSummary() {
    if (!post?.content) return;
    setSummary(null);
    try {
      const data = await summarize.mutateAsync(post.content);
      setSummary(data.summary);
      toast.success("Summary ready.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Summarisation failed.");
    }
  }

  async function share() {
    if (!post) return;
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share) {
        await navigator.share({ title: post.title, url });
      } else {
        await navigator.clipboard.writeText(`${post.title} — ${url}`);
        toast.success("Link copied to clipboard.");
      }
    } catch {
      /* user cancelled */
    }
  }

  async function copySummary() {
    if (!summary) return;
    await navigator.clipboard.writeText(summary);
    setCopied(true);
    toast.success("Summary copied.");
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <AnimatePresence>
      {openId && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center p-0 sm:p-4 md:p-8 overflow-y-auto custom-scroll"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          role="dialog"
          aria-modal="true"
          aria-label="Article reader"
        >
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-foreground/60 backdrop-blur-sm"
            onClick={close}
          />

          {/* Broadsheet panel */}
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="relative w-full max-w-3xl bg-background shadow-2xl border-x border-foreground/15 my-0 sm:my-4"
          >
            {/* Sticky top bar */}
            <div className="sticky top-0 z-10 flex items-center justify-between px-4 sm:px-8 py-3 bg-background/90 backdrop-blur border-b border-foreground/15">
              <div className="font-sans text-[0.62rem] uppercase tracking-[0.25em] text-primary">
                The Amber Gazette
              </div>
              <div className="flex items-center gap-1">
                {post && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={share}
                    className="rounded-full text-muted-foreground hover:text-primary h-8"
                  >
                    <Share2 className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={close}
                  className="rounded-full h-8 w-8"
                  aria-label="Close article"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="px-4 sm:px-8 lg:px-12 py-6 sm:py-8">
              {isLoading && !post ? (
                <ReaderSkeleton />
              ) : post ? (
                <article>
                  <CategoryPill category={post.category} />
                  <h1 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl leading-[1.05] mt-2 text-foreground">
                    {post.title}
                  </h1>
                  {post.subtitle && (
                    <p className="mt-3 font-serif text-lg sm:text-xl italic text-foreground/70 leading-snug">
                      {post.subtitle}
                    </p>
                  )}

                  <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 pb-4 border-b border-foreground/15 font-sans text-[0.68rem] uppercase tracking-wider text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <PenTool className="h-3.5 w-3.5 text-primary" />
                      {post.author}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(post.createdAt)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {post.readTime} min read
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Eye className="h-3.5 w-3.5" />
                      {formatViews(post.views + viewBump)} reads
                    </span>
                    {post.aiGenerated && (
                      <span className="inline-flex items-center gap-1.5 text-primary">
                        <Sparkles className="h-3.5 w-3.5" /> AI Draft
                      </span>
                    )}
                  </div>

                  {/* Hero illustration */}
                  <div className="mt-5 -mx-4 sm:mx-0">
                    <StoryImage
                      category={category}
                      variant="lead"
                      aiGenerated={aiGenerated}
                      className="!h-48 sm:!h-64"
                    />
                  </div>

                  {/* AI summary drawer */}
                  <div className="mt-6">
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={runSummary}
                        disabled={summarize.isPending}
                        className="rounded-full border-primary/40 text-primary hover:bg-primary/10 font-sans uppercase tracking-wider"
                      >
                        {summarize.isPending ? (
                          <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                        ) : (
                          <Sparkles className="h-4 w-4 mr-1.5" />
                        )}
                        {summary ? "Regenerate summary" : "AI summary"}
                      </Button>
                      {summary && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={copySummary}
                          className="rounded-full text-muted-foreground hover:text-primary"
                        >
                          {copied ? (
                            <Check className="h-3.5 w-3.5 mr-1" />
                          ) : null}
                          {copied ? "Copied" : "Copy"}
                        </Button>
                      )}
                    </div>
                    <AnimatePresence>
                      {summary && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3, ease: EASE }}
                          className="overflow-hidden"
                        >
                          <div className="mt-3 border-l-2 border-primary pl-4 py-1 bg-accent/30">
                            <span className="font-sans text-[0.6rem] uppercase tracking-[0.2em] text-primary">
                              In brief
                            </span>
                            <p className="font-serif text-base italic leading-relaxed text-foreground/85 mt-0.5">
                              {summary}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Body */}
                  <div className="mt-6">
                    <Markdown>{post.content}</Markdown>
                  </div>

                  {/* Footer line */}
                  <div className="mt-10 pt-5 border-t-2 border-foreground/80">
                    <p className="font-serif italic text-sm text-muted-foreground text-center">
                      — End of article. Filed under{" "}
                      <span className="text-primary not-italic font-sans uppercase tracking-wider text-xs">
                        {post.category}
                      </span>{" "}
                      —
                    </p>
                  </div>
                </article>
              ) : (
                <div className="py-20 text-center">
                  <p className="font-serif italic text-muted-foreground">
                    This article could not be found.
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ReaderSkeleton() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="h-3 w-24 bg-foreground/10 rounded" />
      <div className="h-10 w-3/4 bg-foreground/10 rounded" />
      <div className="h-5 w-2/3 bg-foreground/10 rounded" />
      <div className="h-40 w-full bg-foreground/10 rounded" />
      <div className="space-y-2 pt-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="h-3 bg-foreground/10 rounded"
            style={{ width: `${85 + ((i * 7) % 15)}%` }}
          />
        ))}
      </div>
    </div>
  );
}
