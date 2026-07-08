"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Masthead } from "@/components/newsroom/masthead";
import { Ticker } from "@/components/newsroom/ticker";
import { NavBar } from "@/components/newsroom/nav-bar";
import { LeadStory, FeatureCard, StoryCard } from "@/components/newsroom/story-cards";
import { SectionHeader } from "@/components/newsroom/section-header";
import { TrendingSidebar } from "@/components/newsroom/trending-sidebar";
import { Newsletter } from "@/components/newsroom/newsletter";
import { AICTA } from "@/components/newsroom/ai-cta";
import { Footer } from "@/components/newsroom/footer";
import { ArticleReader } from "@/components/newsroom/article-reader";
import { AINewsroom } from "@/components/newsroom/ai-newsroom";
import { GridSkeleton, EmptyState } from "@/components/newsroom/states";
import { usePosts } from "@/lib/hooks";
import { EASE, staggerContainer, fadeUp, viewportOnce } from "@/lib/motion";
import { Library, Quote } from "lucide-react";

export default function Home() {
  const [category, setCategory] = React.useState("All");
  const [query, setQuery] = React.useState("");
  const [newsroomOpen, setNewsroomOpen] = React.useState(false);

  const debouncedQuery = React.useDeferredValue(query);
  const { data, isLoading, isError, refetch } = usePosts(
    category,
    debouncedQuery
  );

  const posts = data?.posts ?? [];
  const isHome = category === "All" && !debouncedQuery.trim();

  // Hero selection: prefer featured, fall back to most recent.
  const featured = posts.filter((p) => p.featured);
  const lead = isHome ? featured[0] ?? posts[0] : null;
  const features = isHome
    ? (featured.length > 1 ? featured.slice(1, 3) : posts.slice(1, 3)).filter(
        (p) => p.id !== lead?.id
      )
    : [];
  const heroIds = new Set([lead?.id, ...features.map((p) => p.id)].filter(Boolean) as string[]);
  const gridPosts = posts.filter((p) => !heroIds.has(p.id));

  const heroLabel =
    category === "All" && !debouncedQuery
      ? "The Lead"
      : `Desk: ${category === "All" ? "All sections" : category}`;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Masthead />
      <Ticker />
      <NavBar
        active={category}
        onCategory={setCategory}
        query={query}
        onQuery={setQuery}
        onOpenNewsroom={() => setNewsroomOpen(true)}
      />

      <main className="flex-1 w-full">
        <div className="px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
          {/* Hero / above the fold */}
          {isHome && (
            <section className="mb-12">
              <SectionHeader label={heroLabel} kicker="Above the fold" />
              {isLoading ? (
                <GridSkeleton />
              ) : lead ? (
                <motion.div
                  variants={staggerContainer(0.1)}
                  initial="hidden"
                  animate="visible"
                  className="grid lg:grid-cols-3 gap-6"
                >
                  <div className="lg:col-span-2">
                    <LeadStory post={lead} />
                  </div>
                  <div className="flex flex-col gap-6">
                    {features.map((p) => (
                      <FeatureCard key={p.id} post={p} />
                    ))}
                    {features.length === 0 && (
                      <div className="border border-dashed border-foreground/20 p-6 text-center font-serif italic text-muted-foreground">
                        More dispatches coming shortly.
                      </div>
                    )}
                  </div>
                </motion.div>
              ) : null}
            </section>
          )}

          {/* Desk label when filtered */}
          {!isHome && (
            <div className="mb-6">
              <SectionHeader
                label={heroLabel}
                kicker={debouncedQuery ? `Searching “${debouncedQuery}”` : "Filtered desk"}
              />
            </div>
          )}

          {/* Main grid + sidebar */}
          {isError ? (
            <div className="border border-dashed border-destructive/40 py-16 text-center">
              <p className="font-serif italic text-muted-foreground">
                The press stalled. Please try again.
              </p>
              <button
                onClick={() => refetch()}
                className="mt-3 font-sans text-xs uppercase tracking-wider text-primary underline"
              >
                Retry
              </button>
            </div>
          ) : isLoading && !isHome ? (
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <GridSkeleton />
              </div>
            </div>
          ) : posts.length === 0 ? (
            <EmptyState query={debouncedQuery} />
          ) : (
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Main column */}
              <div className="lg:col-span-2">
                {isHome && (
                  <SectionHeader label="Latest Edition" kicker="The day's dispatches" />
                )}
                <AnimatePresence mode="popLayout">
                  <motion.div
                    key={`${category}-${debouncedQuery}`}
                    variants={staggerContainer(0.07)}
                    initial="hidden"
                    animate="visible"
                    className="grid sm:grid-cols-2 gap-6"
                  >
                    {(isHome ? gridPosts : posts).map((p) => (
                      <StoryCard key={p.id} post={p} />
                    ))}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Sidebar */}
              <div className="lg:col-span-1 space-y-8">
                <TrendingSidebar posts={posts} />

                {/* Pull-quote panel */}
                <motion.blockquote
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={viewportOnce}
                  className="bg-accent/40 border border-foreground/15 p-6"
                >
                  <Quote className="h-6 w-6 text-primary/60" />
                  <p className="mt-2 font-display italic text-xl sm:text-2xl leading-snug text-foreground">
                    &ldquo;The newsroom which forgets how to be slow risks
                    forgetting, eventually, how to be read at all.&rdquo;
                  </p>
                  <footer className="mt-3 font-sans text-[0.62rem] uppercase tracking-[0.2em] text-muted-foreground">
                    — Marcus Hale, Opinion
                  </footer>
                </motion.blockquote>

                {/* Reading stats */}
                <motion.div
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={viewportOnce}
                  className="border border-foreground/15 bg-card p-5"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <Library className="h-4 w-4 text-primary" />
                    <span className="font-sans text-[0.62rem] uppercase tracking-[0.2em] text-muted-foreground">
                      The reading room
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <Stat label="Stories" value={String(posts.length)} />
                    <Stat
                      label="Editors"
                      value={String(new Set(posts.map((p) => p.author)).size)}
                    />
                    <Stat
                      label="Desks"
                      value={String(new Set(posts.map((p) => p.category)).size)}
                    />
                  </div>
                </motion.div>
              </div>
            </div>
          )}
        </div>

        {/* AI CTA band */}
        <div className="px-4 sm:px-6 lg:px-10 pb-12">
          <AICTA onOpen={() => setNewsroomOpen(true)} />
        </div>

        {/* Newsletter */}
        <Newsletter />
      </main>

      <Footer
        onCategory={setCategory}
        onOpenNewsroom={() => setNewsroomOpen(true)}
      />

      {/* Overlays */}
      <ArticleReader />
      <AINewsroom open={newsroomOpen} onOpenChange={setNewsroomOpen} />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="font-display font-bold text-2xl text-primary">{value}</div>
      <div className="font-sans text-[0.58rem] uppercase tracking-[0.15em] text-muted-foreground mt-0.5">
        {label}
      </div>
    </div>
  );
}
