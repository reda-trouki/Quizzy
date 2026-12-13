"use server";

import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { isAvatarSeed, newAvatarSeed } from "@/lib/avatar";
import { fieldErrors, type FormState } from "@/lib/form-state";
import { hashPassword, verifyPassword } from "@/server/auth/password";
import { createSession, destroySession } from "@/server/auth/session";
import { db } from "@/server/db/client";
import { users } from "@/server/db/schema";
import { newId } from "@/server/lib/ids";
import { rateLimit } from "@/server/lib/rate-limit";

import { loginSchema, signupSchema } from "./schemas";

async function clientKey(scope: string) {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  return `${scope}:${ip}`;
}

/** Only allow same-site relative redirects. */
function safeNext(value: FormDataEntryValue | null): string {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

export async function signup(_prev: FormState, formData: FormData): Promise<FormState> {
  const limit = rateLimit(await clientKey("signup"), 10, 60 * 60 * 1000);
  if (!limit.ok) return { message: "Too many sign-ups from here. Try again later." };

  const parsed = signupSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const { name, email, password } = parsed.data;

  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing) return { fieldErrors: { email: "That email already has an account. Try logging in." } };

  const id = newId();
  const requested = formData.get("avatar");
  const avatar = isAvatarSeed(requested) ? requested : newAvatarSeed();
  await db.insert(users).values({ id, name, email, avatar, passwordHash: await hashPassword(password), createdAt: new Date() });
  await createSession(id);
  redirect(safeNext(formData.get("next")));
}

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const limit = rateLimit(await clientKey("login"), 10, 15 * 60 * 1000);
  if (!limit.ok) return { message: `Too many attempts. Try again in ${Math.ceil(limit.retryAfterSec / 60)} min.` };

  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const [user] = await db.select().from(users).where(eq(users.email, parsed.data.email)).limit(1);
  // Same message for unknown email and wrong password, so accounts can't be probed.
  const valid = user ? await verifyPassword(parsed.data.password, user.passwordHash) : false;
  if (!user || !valid) return { message: "That email and password don't match. Check them and try again." };

  await createSession(user.id);
  redirect(safeNext(formData.get("next")));
}

export async function logout() {
  await destroySession();
  redirect("/");
}
