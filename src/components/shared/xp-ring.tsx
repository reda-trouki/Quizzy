import { levelProgress } from "@/lib/game/levels";
import { formatNumber } from "@/lib/format";

/** Level badge with a progress bar toward the next level. */
export function XpBar({ xp }: { xp: number }) {
  const p = levelProgress(xp);
  return (
    <div className="flex items-center gap-3">
      <span
        className="grid size-12 shrink-0 place-items-center rounded-full border-2 border-foreground bg-accent font-display text-xl font-bold shadow-sticker-sm"
        aria-label={`Level ${p.level}`}
      >
        {p.level}
      </span>
      <div className="min-w-0 flex-1">
        <div
          role="progressbar"
          aria-label="Progress to next level"
          aria-valuemin={0}
          aria-valuemax={p.needed}
          aria-valuenow={p.current}
          className="h-3 overflow-hidden rounded-full border-2 border-foreground bg-card"
        >
          <div className="h-full bg-primary" style={{ width: `${Math.round(p.ratio * 100)}%` }} />
        </div>
        <p className="mt-1 text-sm font-bold text-muted-foreground">
          {formatNumber(p.xpToNext)} XP to level {p.level + 1}
        </p>
      </div>
    </div>
  );
}
