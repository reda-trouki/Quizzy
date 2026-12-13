import { BarChart3, Clock, Pencil, Play, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { EmptyState } from "@/components/shared/empty-state";
import { LeaderboardList } from "@/components/shared/leaderboard-list";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShareDialog } from "@/features/quizzes/components/share-dialog";
import { getQuizBySlug, getQuizLeaderboard } from "@/features/quizzes/queries";
import { DIFFICULTY_LABEL, getCategory } from "@/lib/categories";
import { formatCompact, formatDuration, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { getCurrentUser } from "@/server/auth/session";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const quiz = await getQuizBySlug((await params).slug.toUpperCase());
  if (!quiz || quiz.status !== "published") return { title: "Quiz" };
  return { title: quiz.title, description: quiz.description || `Play "${quiz.title}" on Quizzy.` };
}

export default async function QuizPage({ params }: Props) {
  const { slug } = await params;
  const [quiz, user] = await Promise.all([getQuizBySlug(slug.toUpperCase()), getCurrentUser()]);
  if (!quiz) notFound();

  const isOwner = user?.id === quiz.authorId;
  // Drafts are private to their author.
  if (quiz.status === "draft" && !isOwner) notFound();

  const board = await getQuizLeaderboard(quiz.id, 10);
  const category = getCategory(quiz.category);
  const playable = quiz.status === "published" && quiz.questionCount > 0;

  return (
    <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
      <section className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className={cn("rounded-full border-2 border-foreground px-4 py-1 font-display font-semibold", category.surface)}>{category.label}</span>
          <Badge>{DIFFICULTY_LABEL[quiz.difficulty]}</Badge>
          {quiz.status === "draft" && <Badge variant="accent">Draft: only you can see this</Badge>}
        </div>

        <h1 className="text-5xl leading-tight font-bold">{quiz.title}</h1>
        {quiz.description && <p className="max-w-2xl text-xl text-muted-foreground">{quiz.description}</p>}
        <p className="font-bold">
          By <span className="underline decoration-2 underline-offset-4">{quiz.authorName}</span>
        </p>

        <dl className="grid grid-cols-3 gap-3">
          {[
            { icon: Play, label: "Questions", value: String(quiz.questionCount) },
            { icon: Users, label: "Plays", value: formatCompact(quiz.plays) },
            { icon: Clock, label: "Code", value: quiz.slug },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="rounded-2xl border-2 border-foreground bg-card p-4 shadow-sticker-sm">
              <dt className="flex items-center gap-1.5 text-sm font-extrabold text-muted-foreground">
                <Icon className="size-4" aria-hidden="true" /> {label}
              </dt>
              <dd className="font-display text-2xl font-bold">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-wrap gap-3">
          {playable ? (
            <Button asChild size="lg">
              <Link href={`/quiz/${quiz.slug}/play`}>
                <Play aria-hidden="true" /> Play now
              </Link>
            </Button>
          ) : (
            <Button size="lg" disabled>
              Not ready to play
            </Button>
          )}
          {quiz.status === "published" && <ShareDialog slug={quiz.slug} title={quiz.title} />}
          {isOwner && (
            <>
              <Button asChild variant="outline">
                <Link href={`/quiz/${quiz.slug}/edit`}>
                  <Pencil aria-hidden="true" /> Edit
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href={`/quiz/${quiz.slug}/stats`}>
                  <BarChart3 aria-hidden="true" /> Stats
                </Link>
              </Button>
            </>
          )}
        </div>
      </section>

      <section aria-labelledby="board-title" className="flex flex-col gap-4">
        <h2 id="board-title" className="text-3xl font-bold">
          Top scores
        </h2>
        {board.length === 0 ? (
          <EmptyState mood="waiting" title="No scores yet" description="Be the first on the board." className="py-8" />
        ) : (
          <LeaderboardList
            label={`Top scores for ${quiz.title}`}
            entries={board.map((row) => ({
              name: row.nickname,
              avatar: row.avatar,
              value: formatNumber(row.score),
              sub: formatDuration(row.durationMs),
              highlight: Boolean(user && row.userId === user.id),
            }))}
          />
        )}
      </section>
    </div>
  );
}
