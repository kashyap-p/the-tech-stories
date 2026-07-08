"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Wand2,
  FileText,
  Loader2,
  Send,
  Copy,
  Check,
  RefreshCw,
  Newspaper,
  ClipboardPaste,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { CATEGORIES, type GeneratedArticle } from "@/lib/types";
import {
  useGenerateArticle,
  useSummarize,
  useCreatePost,
} from "@/lib/hooks";
import { Markdown } from "./markdown";
import { EASE, fadeUp } from "@/lib/motion";

const TONES = [
  "authoritative yet accessible",
  "wry and knowing",
  "urgent and vivid",
  "measured and analytical",
  "warm and human",
];

const SUGGESTIONS = [
  "The future of the open web",
  "Why cities are redesigning for slow traffic",
  "Inside the quiet revival of the local bookstore",
  "How amateurs are reshaping scientific discovery",
  "The economics of a four-day work week",
];

interface AINewsroomProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}

export function AINewsroom({ open, onOpenChange }: AINewsroomProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden p-0 gap-0 bg-card">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-foreground/15">
          <div className="flex items-center gap-2">
            <div className="grid place-items-center h-9 w-9 rounded-full bg-primary/15 text-primary">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="font-display text-2xl font-bold">
                The AI Newsroom
              </DialogTitle>
              <DialogDescription className="text-muted-foreground">
                Dispatch a draft from the machine desk, or condense any copy
                into a sharp summary.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <Tabs defaultValue="generate" className="w-full">
          <div className="px-6 pt-4">
            <TabsList className="bg-accent/60 rounded-full">
              <TabsTrigger value="generate" className="rounded-full gap-1.5">
                <Wand2 className="h-4 w-4" /> Generate
              </TabsTrigger>
              <TabsTrigger value="summarize" className="rounded-full gap-1.5">
                <FileText className="h-4 w-4" /> Summarise
              </TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="generate" className="mt-0 p-0">
            <GeneratePanel onClose={() => onOpenChange(false)} />
          </TabsContent>
          <TabsContent value="summarize" className="mt-0 p-0">
            <SummarizePanel />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

/* ===================== Generate ===================== */
function GeneratePanel({ onClose }: { onClose: () => void }) {
  const [topic, setTopic] = React.useState("");
  const [tone, setTone] = React.useState(TONES[0]);
  const [category, setCategory] = React.useState("General");
  const [result, setResult] = React.useState<GeneratedArticle | null>(null);

  const generate = useGenerateArticle();
  const createPost = useCreatePost();

  async function run(t?: string) {
    const useTopic = t ?? topic;
    if (!useTopic.trim()) {
      toast.error("Give the desk a topic to work from.");
      return;
    }
    if (t) setTopic(t);
    setResult(null);
    try {
      const data = await generate.mutateAsync({
        topic: useTopic,
        tone,
        category,
      });
      setResult(data.article);
      toast.success("Draft dispatched from the AI desk.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "The desk came back empty.");
    }
  }

  async function publish() {
    if (!result) return;
    try {
      await createPost.mutateAsync({
        title: result.title,
        subtitle: result.subtitle,
        content: result.content,
        excerpt: result.excerpt,
        category: result.category,
        author: result.author,
        readTime: result.readTime,
        featured: false,
        published: true,
        aiGenerated: true,
      });
      toast.success("Published to the front page.");
      onClose();
      setResult(null);
      setTopic("");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not publish.");
    }
  }

  return (
    <div className="px-6 pb-6 max-h-[60vh] overflow-y-auto custom-scroll">
      {/* Inputs */}
      <div className="grid gap-4">
        <div className="grid gap-1.5">
          <Label htmlFor="topic" className="font-sans text-xs uppercase tracking-wider text-muted-foreground">
            Assignment
          </Label>
          <Input
            id="topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !generate.isPending) run();
            }}
            placeholder="e.g. The future of the open web"
            className="rounded-none font-serif text-base"
          />
          <div className="flex flex-wrap gap-1.5 mt-1">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => run(s)}
                disabled={generate.isPending}
                className="px-2.5 py-1 rounded-full border border-foreground/15 text-[0.7rem] font-sans text-muted-foreground hover:text-primary hover:border-primary/40 transition-colors disabled:opacity-50"
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-1.5">
            <Label className="font-sans text-xs uppercase tracking-wider text-muted-foreground">
              Tone
            </Label>
            <Select value={tone} onValueChange={setTone}>
              <SelectTrigger className="rounded-none">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TONES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-1.5">
            <Label className="font-sans text-xs uppercase tracking-wider text-muted-foreground">
              Desk
            </Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="rounded-none">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.filter((c) => c !== "All").map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            onClick={() => run()}
            disabled={generate.isPending}
            className="rounded-none bg-primary text-primary-foreground hover:bg-primary/90 font-sans uppercase tracking-wider"
          >
            {generate.isPending ? (
              <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
            ) : (
              <Wand2 className="h-4 w-4 mr-1.5" />
            )}
            {generate.isPending ? "Dispatching…" : "Dispatch draft"}
          </Button>
          {result && (
            <Button
              variant="outline"
              onClick={() => run()}
              disabled={generate.isPending}
              className="rounded-none font-sans uppercase tracking-wider"
            >
              <RefreshCw className="h-4 w-4 mr-1.5" /> Regenerate
            </Button>
          )}
        </div>
      </div>

      {/* Result */}
      <AnimatePresence mode="wait">
        {result && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="mt-6 border-t border-foreground/15 pt-5"
          >
            <div className="flex items-center gap-2 mb-3">
              <Badge
                variant="outline"
                className="rounded-full border-primary/40 text-primary"
              >
                AI Draft · {result.category}
              </Badge>
              <span className="font-sans text-[0.65rem] uppercase tracking-wider text-muted-foreground">
                by {result.author} · {result.readTime} min read
              </span>
            </div>
            <h3 className="font-display font-bold text-2xl leading-tight text-foreground">
              {result.title}
            </h3>
            {result.subtitle && (
              <p className="mt-1.5 font-serif italic text-foreground/70">
                {result.subtitle}
              </p>
            )}
            <div className="mt-4 max-h-72 overflow-y-auto custom-scroll pr-1 border border-foreground/10 bg-background/50 p-4">
              <Markdown>{result.content}</Markdown>
            </div>
            <div className="mt-4 flex gap-2">
              <Button
                onClick={publish}
                disabled={createPost.isPending}
                className="rounded-none bg-foreground text-background hover:bg-foreground/90 font-sans uppercase tracking-wider"
              >
                {createPost.isPending ? (
                  <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                ) : (
                  <Newspaper className="h-4 w-4 mr-1.5" />
                )}
                Publish to front page
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ===================== Summarize ===================== */
function SummarizePanel() {
  const [text, setText] = React.useState("");
  const [summary, setSummary] = React.useState("");
  const [copied, setCopied] = React.useState(false);
  const summarize = useSummarize();

  async function run() {
    if (text.trim().length < 20) {
      toast.error("Paste at least a paragraph to summarise.");
      return;
    }
    setSummary("");
    try {
      const data = await summarize.mutateAsync(text);
      setSummary(data.summary);
      toast.success("Summary ready.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Summarisation failed.");
    }
  }

  async function paste() {
    try {
      const t = await navigator.clipboard.readText();
      if (t) {
        setText(t);
        toast.info("Pasted from clipboard.");
      }
    } catch {
      toast.error("Clipboard access was blocked.");
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      toast.success("Summary copied.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy.");
    }
  }

  return (
    <div className="px-6 pb-6 max-h-[60vh] overflow-y-auto custom-scroll">
      <div className="grid gap-3">
        <div className="flex items-center justify-between">
          <Label
            htmlFor="sumtext"
            className="font-sans text-xs uppercase tracking-wider text-muted-foreground"
          >
            Source copy
          </Label>
          <Button
            variant="ghost"
            size="sm"
            onClick={paste}
            className="h-7 text-xs text-muted-foreground hover:text-primary"
          >
            <ClipboardPaste className="h-3.5 w-3.5 mr-1" /> Paste
          </Button>
        </div>
        <Textarea
          id="sumtext"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste an article, a report, or your own notes…"
          className="rounded-none min-h-[140px] font-serif text-[0.95rem] leading-relaxed"
        />
        <Button
          onClick={run}
          disabled={summarize.isPending}
          className="rounded-none bg-primary text-primary-foreground hover:bg-primary/90 font-sans uppercase tracking-wider w-fit"
        >
          {summarize.isPending ? (
            <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
          ) : (
            <FileText className="h-4 w-4 mr-1.5" />
          )}
          {summarize.isPending ? "Reading…" : "Summarise"}
        </Button>
      </div>

      <AnimatePresence mode="wait">
        {summary && (
          <motion.div
            key="summary"
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="mt-5 border-l-2 border-primary pl-4 py-1"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="font-sans text-[0.62rem] uppercase tracking-[0.2em] text-primary">
                Editor&apos;s summary
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={copy}
                className="h-7 text-xs text-muted-foreground hover:text-primary"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 mr-1" />
                ) : (
                  <Copy className="h-3.5 w-3.5 mr-1" />
                )}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
            <p className="font-serif text-lg italic leading-relaxed text-foreground/85">
              {summary}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
