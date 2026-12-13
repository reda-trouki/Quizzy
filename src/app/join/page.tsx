import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { Bloop } from "@/components/brand/bloop";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getQuizBySlug } from "@/features/quizzes/queries";
import { normalizeCode } from "@/server/lib/ids";

export const metadata: Metadata = { title: "Join with a code" };

export default async function JoinPage({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  const { code } = await searchParams;
  const normalized = code ? normalizeCode(code) : "";
  let error: string | undefined;

  if (normalized) {
    const quiz = await getQuizBySlug(normalized);
    if (quiz && quiz.status === "published") redirect(`/quiz/${quiz.slug}`);
    error = `We couldn't find a quiz with code "${normalized}". Check the code and try again.`;
  }

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-6 text-center">
      <Bloop mood={error ? "confused" : "waiting"} />
      <div>
        <h1 className="text-4xl font-bold">Got a code?</h1>
        <p className="mt-2 text-muted-foreground">Type the 6-character code a friend shared with you.</p>
      </div>
      <form action="/join" className="flex w-full flex-col gap-4 text-left">
        <Label htmlFor="code">Quiz code</Label>
        <Input
          id="code"
          name="code"
          defaultValue={normalized}
          placeholder="e.g. SOLAR7"
          maxLength={12}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "code-error" : undefined}
          className="h-14 text-center font-display text-2xl tracking-[0.3em] uppercase"
        />
        {error && (
          <p id="code-error" role="alert" className="font-bold text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" size="lg">
          Find quiz <ArrowRight aria-hidden="true" />
        </Button>
      </form>
    </div>
  );
}
