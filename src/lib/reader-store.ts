"use client";

import { create } from "zustand";
import type { PostListItem, PostFull } from "@/lib/types";

interface ReaderState {
  openId: string | null;
  seed: PostListItem | null; // list item used while full post loads
  open: (post: PostListItem) => void;
  openFull: (post: PostFull) => void;
  close: () => void;
}

export const useReader = create<ReaderState>((set) => ({
  openId: null,
  seed: null,
  open: (post) => set({ openId: post.id, seed: post }),
  openFull: (post) =>
    set({ openId: post.id, seed: post as unknown as PostListItem }),
  close: () => set({ openId: null, seed: null }),
}));
