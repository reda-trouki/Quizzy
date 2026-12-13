import "server-only";

import { eq } from "drizzle-orm";

import { db } from "@/server/db/client";
import { userBadges } from "@/server/db/schema";

export async function getUserBadgeIds(userId: string) {
  const rows = await db.select({ id: userBadges.badgeId, earnedAt: userBadges.earnedAt }).from(userBadges).where(eq(userBadges.userId, userId));
  return new Map(rows.map((r) => [r.id, r.earnedAt]));
}
