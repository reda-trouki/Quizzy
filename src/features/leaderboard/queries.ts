import "server-only";

import { and, desc, eq, gte, sql } from "drizzle-orm";

import { weekStart } from "@/lib/game/streak";
import { db } from "@/server/db/client";
import { attempts, users } from "@/server/db/schema";

export type BoardPeriod = "weekly" | "all";

export type BoardRow = {
  userId: string;
  name: string;
  avatar: string;
  xp: number;
  streak: number;
};

/**
 * Weekly: XP earned from rounds completed since Monday 00:00 UTC.
 * All-time: total XP. Players who turned off "show me on boards" are excluded.
 */
export async function getGlobalLeaderboard(period: BoardPeriod, limit = 50): Promise<BoardRow[]> {
  if (period === "all") {
    return db
      .select({ userId: users.id, name: users.name, avatar: users.avatar, xp: users.xp, streak: users.streak })
      .from(users)
      .where(and(eq(users.showOnBoards, true), sql`${users.xp} > 0`))
      .orderBy(desc(users.xp))
      .limit(limit);
  }

  const since = weekStart(new Date());
  const earned = sql<number>`coalesce(sum(${attempts.xpEarned}), 0)`;
  return db
    .select({ userId: users.id, name: users.name, avatar: users.avatar, xp: earned, streak: users.streak })
    .from(attempts)
    .innerJoin(users, eq(users.id, attempts.userId))
    .where(and(eq(attempts.status, "completed"), gte(attempts.completedAt, since), eq(users.showOnBoards, true)))
    .groupBy(users.id)
    .having(sql`${earned} > 0`)
    .orderBy(desc(earned))
    .limit(limit);
}
