import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { login } from "@/features/auth/actions";
import { AuthForm } from "@/features/auth/components/auth-form";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { getCurrentUser } from "@/server/auth/session";

export const metadata: Metadata = { title: "Log in" };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await getCurrentUser()) redirect("/");
  const { next } = await searchParams;
  return (
    <AuthShell title="Welcome back" subtitle="Log in to keep your streak alive.">
      <AuthForm mode="login" action={login} next={next} />
    </AuthShell>
  );
}
