import type { Metadata, Viewport } from "next";

import "@fontsource-variable/fredoka";
import "@fontsource-variable/nunito";
import "./globals.css";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: { default: "Quizzy · Make quizzes. Beat your friends.", template: "%s · Quizzy" },
  description: "Create your own quizzes, share them with a link or code, and climb the leaderboard.",
};

export const viewport: Viewport = { themeColor: "#EAF0FF" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:border-2 focus:border-foreground focus:bg-accent focus:px-4 focus:py-2 focus:font-bold"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
          {children}
        </main>
        <SiteFooter />
        <Toaster />
      </body>
    </html>
  );
}
