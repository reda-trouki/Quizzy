import { UserAvatar } from "@/components/shared/user-avatar";
import { formatDuration, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

export type LeaderboardEntry = { name: string; avatar?: string | null; value: string; sub?: string; highlight?: boolean };

const MEDALS = ["bg-accent", "bg-cat-other", "bg-cat-history"];

export function LeaderboardList({ entries, label }: { entries: LeaderboardEntry[]; label: string }) {
  return (
    <ol aria-label={label} className="flex flex-col gap-3">
      {entries.map((entry, i) => (
        <li
          key={`${entry.name}-${i}`}
          className={cn(
            "flex items-center gap-4 rounded-2xl border-2 border-foreground px-4 py-3 shadow-sticker-sm",
            entry.highlight ? "bg-secondary" : "bg-card",
          )}
        >
          <span
            className={cn(
              "grid size-10 shrink-0 place-items-center rounded-full border-2 border-foreground font-display text-lg font-bold",
              MEDALS[i] ?? "bg-card",
            )}
          >
            <span className="sr-only">Rank </span>
            {i + 1}
          </span>
          <UserAvatar name={entry.name} seed={entry.avatar} className="size-14" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-lg font-bold">
              {entry.name}
              {entry.highlight && <span className="ml-2 text-sm font-extrabold">(you)</span>}
            </p>
            {entry.sub && <p className="text-sm font-bold text-muted-foreground">{entry.sub}</p>}
          </div>
          <span className="font-display text-xl font-bold">{entry.value}</span>
        </li>
      ))}
    </ol>
  );
}

export { formatDuration, formatNumber };
