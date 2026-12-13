import { Play, Users } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { DIFFICULTY_LABEL, getCategory, type Difficulty } from "@/lib/categories";
import { formatCompact } from "@/lib/format";
import { cn } from "@/lib/utils";

export type QuizCardProps = {
  slug: string;
  title: string;
  description: string;
  category: string;
  difficulty: Difficulty;
  plays: number;
  questionCount: number;
  authorName: string;
  status?: "draft" | "published";
};

export function QuizCard({ quiz }: { quiz: QuizCardProps }) {
  const category = getCategory(quiz.category);
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border-2 border-foreground bg-card shadow-sticker transition-[transform,box-shadow] duration-150 focus-within:-translate-y-1 hover:-translate-y-1 hover:shadow-sticker-lg motion-reduce:transition-none">
      <div className={cn("flex items-center justify-between gap-2 border-b-2 border-foreground px-5 py-3", category.surface)}>
        <span className="font-display text-lg font-bold">{category.label}</span>
        <Badge variant="default">{DIFFICULTY_LABEL[quiz.difficulty]}</Badge>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="text-2xl leading-tight font-bold">
          {/* The whole card is clickable through this link's ::after overlay. */}
          <Link href={`/quiz/${quiz.slug}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-offset-4">
            {quiz.title}
          </Link>
        </h3>
        <p className="line-clamp-2 text-muted-foreground">{quiz.description || "No description yet."}</p>
        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 text-sm font-bold text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Play className="size-4" aria-hidden="true" />
            {quiz.questionCount} questions
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="size-4" aria-hidden="true" />
            {formatCompact(quiz.plays)} plays
          </span>
          {quiz.status === "draft" && <Badge variant="accent">Draft</Badge>}
        </div>
        <p className="text-sm font-bold">by {quiz.authorName}</p>
      </div>
    </article>
  );
}
