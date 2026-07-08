export interface PostListItem {
  id: string;
  title: string;
  subtitle: string | null;
  excerpt: string | null;
  category: string;
  author: string;
  imageUrl: string | null;
  featured: boolean;
  readTime: number;
  views: number;
  aiGenerated: boolean;
  createdAt: string;
}

export interface PostFull extends PostListItem {
  content: string;
  updatedAt: string;
}

export interface GeneratedArticle {
  title: string;
  subtitle: string;
  category: string;
  author: string;
  readTime: number;
  excerpt: string;
  content: string;
}

export const CATEGORIES = [
  "All",
  "Politics",
  "Technology",
  "Culture",
  "Business",
  "Science",
  "Opinion",
  "World",
] as const;

export type Category = (typeof CATEGORIES)[number];
