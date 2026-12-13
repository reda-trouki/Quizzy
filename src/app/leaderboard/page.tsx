import type { Metadata } from "next";

import { EmptyState } from "@/components/shared/empty-state";
import { LeaderboardList } from "@/components/shared/leaderboard-list";
import { PillNav } from "@/components/ui/pill-nav";
import { getGlobalLeaderboard, type BoardPeriod } from "@/features/leaderboard/queries";
import { levelForXp } from "@/lib/game/levels";
import { formatNumber } from "@/lib/format";
import { getCurrentUser } from "@/server/auth/session";

export const metadata: Metadata = { title: "Leaderboard" };

export default async function LeaderboardPage({ searchParams }: { searchParams: Promise<{ period?: string }> }) {
  const { period: raw } = await searchParams;
  const period: BoardPeriod = raw === "all" ? "all" : "weekly";
  const [rows, user] = await Promise.all([getGlobalLeaderboard(period), getCurrentUser()]);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <h1 className="text-5xl font-bold">Leaderboard</h1>
      <PillNav
        label="Period"
        items={[
          { href: "/leaderboard", label: "This week", active: period === "weekly" },
          { href: "/leaderboard?period=all", label: "All time", active: period === "all" },
        ]}
      />
      <p className="text-muted-foreground">
        {period === "weekly" ? "XP earned since Monday (UTC). Resets every week." : "Total XP across every round played."}
      </p>
      {rows.length === 0 ? (
        <EmptyState mood="waiting" title="Nobody's on the board yet" description="Play a quiz while signed in to claim the top spot." />
      ) : (
        <LeaderboardList
          label="Top players"
          entries={rows.map((r) => ({
            name: r.name,
            avatar: r.avatar,
            value: `${formatNumber(r.xp)} XP`,
            sub: `Level ${levelForXp(r.xp)} · ${r.streak}-day streak`,
            highlight: r.userId === user?.id,
          }))}
        />
      )}
    </div>
  );
}
