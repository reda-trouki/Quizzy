import { Check, Flame, RotateCcw, X } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Bloop } from "@/components/brand/bloop";
import { XpBar } from "@/components/shared/xp-ring";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShareDialog } from "@/features/quizzes/components/share-dialog";
import { getAttemptResult } from "@/features/play/queries";
import { getBadge } from "@/lib/game/badges";
import { formatDuration, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Results" };

export default async function ResultsPage({ params }: { params: Promise<{ attemptId: string }> }) {
  const { attemptId } = await params;
  const result = await getAttemptResult(attemptId);
  if (!result) notFound();
  const { attempt, quiz, review, rank } = result;

  const total = attempt.order.length;
  const ratio = attempt.correctCount / total;
  const mood = ratio >= 0.8 ? "cheer" : ratio >= 0.4 ? "happy" : "oops";
  const headline = ratio === 1 ? "Perfect round!" : ratio >= 0.8 ? "Brilliant!" : ratio >= 0.4 ? "Nice work!" : "Good effort!";
  const badges = attempt.badgesEarned.map((id) => getBadge(id)).filter(Boolean);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <section className="flex flex-col items-center gap-4 rounded-3xl border-2 border-foreground bg-card p-8 text-center shadow-sticker">
        <Bloop mood={mood} className="w-28 motion-safe:animate-pop" />
        <h1 className="text-5xl font-bold">{headline}</h1>
        <p className="text-muted-foreground">
          {attempt.nickname} on <Link href={`/quiz/${quiz.slug}`} className="font-bold underline decoration-2 underline-offset-4">{quiz.title}</Link>
        </p>
        <dl className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Score", value: formatNumber(attempt.score) },
            { label: "Correct", value: `${attempt.correctCount}/${total}` },
            { label: "Rank", value: `#${rank}` },
            { label: "Time", value: formatDuration(attempt.durationMs) },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl border-2 border-foreground bg-secondary p-3">
              <dt className="text-sm font-extrabold">{s.label}</dt>
              <dd className="font-display text-3xl font-bold">{s.value}</dd>
            </div>
          ))}
        </dl>
        {attempt.userId ? (
          <div className="flex w-full max-w-sm flex-col gap-2">
            <p className="font-bold">+{attempt.xpEarned} XP earned</p>
            <XpBar xp={attempt.xpBefore + attempt.xpEarned} />
          </div>
        ) : (
          <p className="rounded-xl border-2 border-dashed border-foreground/40 px-4 py-3 font-bold">
            <Link href="/signup" className="underline decoration-2 underline-offset-4">Create a free account</Link> to earn XP and badges.
          </p>
        )}
        {badges.length > 0 && (
          <ul aria-label="New badges" className="flex flex-wrap justify-center gap-2">
            {badges.map((b) => b && (
              <li key={b.id}>
                <Badge variant="accent"><span aria-hidden="true">{b.emoji}</span> {b.name}</Badge>
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild size="lg"><Link href={`/quiz/${quiz.slug}/play`}><RotateCcw aria-hidden="true" /> Play again</Link></Button>
          <ShareDialog slug={quiz.slug} title={quiz.title} />
          <Button asChild variant="outline" size="lg"><Link href="/explore">More quizzes</Link></Button>
        </div>
      </section>

      <section aria-labelledby="review-title" className="flex flex-col gap-4">
        <h2 id="review-title" className="text-3xl font-bold">Review</h2>
        <ol className="flex flex-col gap-3">
          {review.map((r) => {
            const correctText = r.type === "type" ? (Array.isArray(r.answer) ? r.answer[0] : "") : r.options[Number(r.answer)];
            const given = r.type === "type" ? r.response : r.response === "" ? "" : r.options[Number(r.response)];
            return (
              <li key={r.position} className={cn("flex gap-4 rounded-2xl border-2 border-foreground p-4", r.correct ? "bg-success/20" : "bg-destructive/10")}>
                <span className={cn("grid size-9 shrink-0 place-items-center rounded-full border-2 border-foreground", r.correct ? "bg-success" : "bg-destructive text-white")}>
                  {r.correct ? <Check className="size-5" aria-label="Correct" /> : <X className="size-5" aria-label="Wrong" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{r.position + 1}. {r.prompt}</p>
                  {!r.correct && (
                    <p className="text-sm font-bold">
                      You said: {given || "no answer"} · Answer: {correctText}
                    </p>
                  )}
                  {r.explanation && <p className="text-sm text-muted-foreground">{r.explanation}</p>}
                </div>
                <span className="inline-flex items-center gap-1 font-display font-bold">
                  {r.correct && <Flame className="size-4" aria-hidden="true" />}+{r.points}
                </span>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
