"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { PostListItem, PostFull, GeneratedArticle } from "@/lib/types";

async function jfetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.error) msg = body.error;
    } catch {
      /* ignore */
    }
    throw new Error(msg);
  }
  return res.json() as Promise<T>;
}

export function usePosts(category?: string, q?: string) {
  const params = new URLSearchParams();
  if (category && category !== "All") params.set("category", category);
  if (q) params.set("q", q);
  const key = `/api/posts${params.toString() ? `?${params}` : ""}`;
  return useQuery<{ posts: PostListItem[] }>({
    queryKey: ["posts", category ?? "All", q ?? ""],
    queryFn: () => jfetch(key),
  });
}

export function usePost(id: string | null) {
  return useQuery<{ post: PostFull }>({
    queryKey: ["post", id],
    queryFn: () => jfetch(`/api/posts/${id}`),
    enabled: !!id,
  });
}

export function useRegisterView() {
  return useMutation({
    mutationFn: (id: string) =>
      fetch(`/api/posts/${id}/view`, { method: "POST" }).then((r) => r.json()),
  });
}

export function useGenerateArticle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { topic: string; tone?: string; category?: string }) =>
      jfetch<{ article: GeneratedArticle }>(`/api/ai/generate`, {
        method: "POST",
        body: JSON.stringify(input),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["posts"] });
    },
  });
}

export function useSummarize() {
  return useMutation({
    mutationFn: (content: string) =>
      jfetch<{ summary: string }>(`/api/ai/summarize`, {
        method: "POST",
        body: JSON.stringify({ content }),
      }),
  });
}

export function useCreatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      jfetch<{ post: PostFull }>(`/api/posts`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["posts"] });
    },
  });
}
