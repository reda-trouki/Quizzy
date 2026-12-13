import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { signup } from "@/features/auth/actions";
import { AuthForm } from "@/features/auth/components/auth-form";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { getCurrentUser } from "@/server/auth/session";

export const metadata: Metadata = { title: "Sign up" };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await getCurrentUser()) redirect("/");
  const { next } = await searchParams;
  return (
    <AuthShell title="Create your account" subtitle="Free forever. Takes ten seconds.">
      <AuthForm mode="signup" action={signup} next={next} />
    </AuthShell>
  );
}
