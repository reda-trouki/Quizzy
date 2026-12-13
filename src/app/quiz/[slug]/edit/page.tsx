import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { QuizBuilder, type DraftQuestion } from "@/features/quizzes/components/quiz-builder";
import { getQuizWithQuestions } from "@/features/quizzes/queries";
import { isCategoryId, type Difficulty } from "@/lib/categories";
import { requireUser } from "@/server/auth/session";

export const metadata: Metadata = { title: "Edit quiz" };

export default async function EditPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await requireUser();
  const data = await getQuizWithQuestions(slug.toUpperCase());
  if (!data || data.quiz.authorId !== user.id) notFound();
  const { quiz, questions } = data;

  const initialQuestions: DraftQuestion[] = questions.map((q) => ({
    key: q.id,
    type: q.type,
    prompt: q.prompt,
    options: q.type === "mcq" ? [...q.options, "", "", "", ""].slice(0, 4) : ["", "", "", ""],
    correctIndex: typeof q.answer === "number" ? q.answer : 0,
    accepted: Array.isArray(q.answer) ? q.answer.join(", ") : "",
    timeLimit: q.timeLimit,
    points: q.points,
    explanation: q.explanation,
  }));

  return (
    <QuizBuilder
      slug={quiz.slug}
      status={quiz.status}
      initialDetails={{
        title: quiz.title === "Untitled quiz" ? "" : quiz.title,
        description: quiz.description,
        // New drafts start as "other", which the picker doesn't offer: fall back to the first category.
        category: isCategoryId(quiz.category) ? quiz.category : "science",
        difficulty: quiz.difficulty as Difficulty,
        visibility: quiz.visibility,
      }}
      initialQuestions={initialQuestions}
    />
  );
}
