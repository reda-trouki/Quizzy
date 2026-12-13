import Link from "next/link";

import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="Quizzy home"
      className={cn("inline-flex items-center gap-2 font-display text-3xl font-bold tracking-tight", className)}
    >
      <span
        aria-hidden="true"
        className="grid size-10 -rotate-6 place-items-center rounded-xl border-2 border-foreground bg-accent text-2xl shadow-sticker-sm"
      >
        ?
      </span>
      Quizzy
    </Link>
  );
}
