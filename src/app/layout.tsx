import type { Metadata } from "next";
import { Geist, Geist_Mono, Playfair_Display, Newsreader } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/theme-provider";
import { QueryProvider } from "@/components/query-provider";
import { IntroOverlay } from "@/components/newsroom/intro-overlay";
import { CursorGlow } from "@/components/newsroom/cursor-glow";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
  display: "swap",
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "The Tech Stories — AI-Powered Newsroom",
  description:
    "A newspaper-style tech blog with a warm amber palette, cinematic Framer Motion animations, and an AI newsroom for automatic article generation and summarization.",
  keywords: [
    "tech blog",
    "newspaper",
    "AI writing",
    "summarization",
    "Framer Motion",
    "Next.js",
    "amber",
  ],
  authors: [{ name: "The Tech Stories" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "The Tech Stories",
    description: "AI-powered newspaper-style tech blog with warm amber design.",
    siteName: "The Tech Stories",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} ${newsreader.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <QueryProvider>
            <CursorGlow />
            {children}
            <Toaster />
            <IntroOverlay />
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
