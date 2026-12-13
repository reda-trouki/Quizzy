"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { isAvatarSeed } from "@/lib/avatar";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db/client";
import { users } from "@/server/db/schema";

export async function setShowOnBoards(show: boolean) {
  const user = await requireUser();
  await db.update(users).set({ showOnBoards: Boolean(show) }).where(eq(users.id, user.id));
  revalidatePath("/leaderboard");
  revalidatePath("/profile");
}

export async function setAvatar(seed: string) {
  const user = await requireUser();
  if (!isAvatarSeed(seed)) return { ok: false as const, message: "That look isn't valid." };
  await db.update(users).set({ avatar: seed }).where(eq(users.id, user.id));
  revalidatePath("/", "layout");
  return { ok: true as const };
}
