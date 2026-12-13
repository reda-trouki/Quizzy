import Link from "next/link";

import { Logo } from "@/components/brand/logo";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t-2 border-foreground bg-card">
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-col gap-2">
          <Logo />
          <p className="text-muted-foreground">Make a quiz. Share it. Top the board.</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 font-bold">
          <Link href="/explore">Explore</Link>
          <Link href="/create">Create</Link>
          <Link href="/join">Join with a code</Link>
          <Link href="/leaderboard">Leaderboard</Link>
        </nav>
      </div>
    </footer>
  );
}
