import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getQuizBySlug, getQuizStats } from "@/features/quizzes/queries";
import { formatDuration, formatNumber } from "@/lib/format";
import { requireUser } from "@/server/auth/session";

export const metadata: Metadata = { title: "Quiz stats" };

export default async function StatsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [user, quiz] = await Promise.all([requireUser(), getQuizBySlug(slug.toUpperCase())]);
  if (!quiz || quiz.authorId !== user.id) notFound();
  const { totals, perQuestion } = await getQuizStats(quiz.id);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <div>
        <Link href={`/quiz/${quiz.slug}`} className="font-bold underline decoration-2 underline-offset-4">← {quiz.title}</Link>
        <h1 className="mt-2 text-5xl font-bold">Stats</h1>
      </div>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { l: "Rounds", v: formatNumber(totals.plays) },
          { l: "Players", v: formatNumber(totals.players) },
          { l: "Avg score", v: formatNumber(totals.avgScore) },
          { l: "Avg time", v: formatDuration(totals.avgDurationMs) },
        ].map((s) => (
          <div key={s.l} className="rounded-2xl border-2 border-foreground bg-card p-4 shadow-sticker-sm">
            <dt className="text-sm font-extrabold text-muted-foreground">{s.l}</dt>
            <dd className="font-display text-3xl font-bold">{s.v}</dd>
          </div>
        ))}
      </dl>
      <section aria-labelledby="hard-title" className="flex flex-col gap-4">
        <h2 id="hard-title" className="text-3xl font-bold">Question difficulty</h2>
        <p className="text-muted-foreground">Share of players who got each question right. Low bars are your hardest questions.</p>
        <ol className="flex flex-col gap-3">
          {perQuestion.map((q) => {
            const pct = q.answered ? Math.round((q.correct / q.answered) * 100) : 0;
            return (
              <li key={q.id} className="rounded-2xl border-2 border-foreground bg-card p-4">
                <p className="font-bold">{q.position + 1}. {q.prompt}</p>
                <div className="mt-2 flex items-center gap-3">
                  <div className="h-4 flex-1 overflow-hidden rounded-full border-2 border-foreground bg-muted">
                    <div className="h-full bg-success" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-24 text-right font-display font-bold">{q.answered ? `${pct}%` : "No data"}</span>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
