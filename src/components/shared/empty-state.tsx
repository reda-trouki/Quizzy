import type { ReactNode } from "react";

import { Bloop, type BloopMood } from "@/components/brand/bloop";
import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  description,
  action,
  mood = "confused",
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  mood?: BloopMood;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center gap-4 rounded-3xl border-2 border-dashed border-foreground/40 bg-card/60 px-6 py-12 text-center", className)}>
      <Bloop mood={mood} className="w-24" />
      <h2 className="text-2xl font-bold">{title}</h2>
      {description && <p className="max-w-md text-muted-foreground">{description}</p>}
      {action}
    </div>
  );
}
