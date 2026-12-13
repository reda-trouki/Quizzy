import "server-only";

import { and, asc, desc, eq } from "drizzle-orm";

import { getQuizLeaderboard } from "@/features/quizzes/queries";
import { db } from "@/server/db/client";
import { attemptAnswers, attempts, questions, quizzes } from "@/server/db/schema";

export async function getAttemptResult(attemptId: string) {
  const [attempt] = await db.select().from(attempts).where(eq(attempts.id, attemptId)).limit(1);
  if (!attempt || attempt.status !== "completed") return null;

  const [quiz] = await db.select().from(quizzes).where(eq(quizzes.id, attempt.quizId)).limit(1);
  if (!quiz) return null;

  const review = await db
    .select({
      position: questions.position,
      prompt: questions.prompt,
      type: questions.type,
      options: questions.options,
      answer: questions.answer,
      explanation: questions.explanation,
      response: attemptAnswers.response,
      correct: attemptAnswers.correct,
      points: attemptAnswers.points,
      elapsedMs: attemptAnswers.elapsedMs,
    })
    .from(attemptAnswers)
    .innerJoin(questions, eq(questions.id, attemptAnswers.questionId))
    .where(eq(attemptAnswers.attemptId, attempt.id))
    .orderBy(asc(questions.position));

  const board = await getQuizLeaderboard(quiz.id, 200);
  const better = board.filter((row) => row.score > attempt.score).length;
  const rank = better + 1;

  return { attempt, quiz, review, rank, players: board.length };
}

export async function getUserHistory(userId: string, limit = 20) {
  return db
    .select({
      id: attempts.id,
      score: attempts.score,
      correctCount: attempts.correctCount,
      completedAt: attempts.completedAt,
      quizTitle: quizzes.title,
      quizSlug: quizzes.slug,
      category: quizzes.category,
      total: db.$count(questions, eq(questions.quizId, quizzes.id)),
    })
    .from(attempts)
    .innerJoin(quizzes, eq(quizzes.id, attempts.quizId))
    .where(and(eq(attempts.userId, userId), eq(attempts.status, "completed")))
    .orderBy(desc(attempts.completedAt))
    .limit(limit);
}
