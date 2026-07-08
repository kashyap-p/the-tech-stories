"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Sparkles, X, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";
import { CATEGORIES } from "@/lib/types";
import { ThemeToggle } from "./theme-toggle";
import { EASE } from "@/lib/motion";

interface NavBarProps {
  active: string;
  onCategory: (c: string) => void;
  query: string;
  onQuery: (q: string) => void;
  onOpenNewsroom: () => void;
}

function NavList({
  active,
  onCategory,
  onPick,
}: {
  active: string;
  onCategory: (c: string) => void;
  onPick?: () => void;
}) {
  return (
    <nav className="flex items-center gap-1 overflow-x-auto custom-scroll">
      {CATEGORIES.map((c) => {
        const isActive = active === c;
        return (
          <button
            key={c}
            onClick={() => {
              onCategory(c);
              onPick?.();
            }}
            className={`relative px-3 py-1.5 font-sans text-xs sm:text-sm uppercase tracking-[0.12em] whitespace-nowrap transition-colors ${
              isActive
                ? "text-primary"
                : "text-foreground/70 hover:text-foreground"
            }`}
          >
            {c}
            {isActive && (
              <motion.span
                layoutId="nav-underline"
                className="absolute left-2 right-2 -bottom-0.5 h-[2px] bg-primary rounded-full"
                transition={{ duration: 0.35, ease: EASE }}
              />
            )}
          </button>
        );
      })}
    </nav>
  );
}

export function NavBar({
  active,
  onCategory,
  query,
  onQuery,
  onOpenNewsroom,
}: NavBarProps) {
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <div className="sticky top-0 z-40 bg-background/85 backdrop-blur-md border-b border-foreground/15">
      <div className="px-4 sm:px-6 lg:px-10">
        <div className="flex items-center gap-2 sm:gap-3 h-14">
          {/* Mobile menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden rounded-full"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[280px] p-0">
              <SheetTitle className="sr-only">Sections</SheetTitle>
              <div className="p-5">
                <div className="font-display text-2xl font-bold text-primary mb-4">
                  Sections
                </div>
                <div className="flex flex-col gap-1">
                  {CATEGORIES.map((c) => (
                    <SheetClose asChild key={c}>
                      <button
                        onClick={() => onCategory(c)}
                        className={`text-left px-3 py-2.5 rounded-md font-sans text-sm uppercase tracking-wider transition-colors ${
                          active === c
                            ? "bg-accent text-primary"
                            : "hover:bg-accent/60"
                        }`}
                      >
                        {c}
                      </button>
                    </SheetClose>
                  ))}
                </div>
              </div>
            </SheetContent>
          </Sheet>

          <div className="hidden lg:block flex-1 min-w-0">
            <NavList active={active} onCategory={onCategory} />
          </div>

          <div className="flex items-center gap-1 sm:gap-2 ml-auto lg:ml-0">
            {/* Search */}
            <AnimatePresence mode="wait" initial={false}>
              {searchOpen ? (
                <motion.div
                  key="search-input"
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: "auto", opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: EASE }}
                  className="flex items-center"
                >
                  <Input
                    autoFocus
                    value={query}
                    onChange={(e) => onQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        setSearchOpen(false);
                        onQuery("");
                      }
                    }}
                    placeholder="Search The Tech Stories…"
                    className="w-40 sm:w-64 h-9 rounded-full bg-card border-foreground/20 focus-visible:ring-primary"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full ml-1"
                    onClick={() => {
                      setSearchOpen(false);
                      onQuery("");
                    }}
                    aria-label="Close search"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </motion.div>
              ) : (
                <motion.div key="search-btn" className="contents">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full text-foreground/70 hover:text-primary hover:bg-accent"
                    onClick={() => setSearchOpen(true)}
                    aria-label="Search"
                  >
                    <Search className="h-[1.1rem] w-[1.1rem]" />
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>

            <ThemeToggle />

            <Button
              onClick={onOpenNewsroom}
              className="ml-1 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 font-sans text-xs sm:text-sm uppercase tracking-wider shadow-sm"
            >
              <Sparkles className="h-4 w-4 mr-1.5" />
              <span className="hidden sm:inline">AI Newsroom</span>
              <span className="sm:hidden">AI</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
