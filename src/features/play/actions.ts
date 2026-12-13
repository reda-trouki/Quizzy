"use server";

import { and, eq, inArray } from "drizzle-orm";
import { z } from "zod";

import { isCorrect, shuffle } from "@/lib/game/answers";
import { evaluateBadges } from "@/lib/game/badges";
import { scoreAnswer, xpForAttempt } from "@/lib/game/scoring";
import { dayKey, nextStreak } from "@/lib/game/streak";
import { getCurrentUser } from "@/server/auth/session";
import { db } from "@/server/db/client";
import { attemptAnswers, attempts, questions, quizzes, userBadges, users, type Question } from "@/server/db/schema";
import { newId } from "@/server/lib/ids";
import { rateLimit } from "@/server/lib/rate-limit";

import type { NextResult, PlayQuestion, StartResult, SubmitResult } from "./types";

/** Extra time allowed on top of a question's limit for network latency. */
const GRACE_MS = 1500;

const nicknameSchema = z.string().trim().min(2, "Pick a nickname with 2+ characters.").max(20, "Keep your nickname under 20 characters.");

const toPlayQuestion = (q: Question): PlayQuestion => ({
  id: q.id, type: q.type, prompt: q.prompt, options: q.options, timeLimit: q.timeLimit, points: q.points,
});

function describeAnswer(q: Question): string {
  if (q.type === "type") return Array.isArray(q.answer) ? (q.answer[0] ?? "") : "";
  return typeof q.answer === "number" ? (q.options[q.answer] ?? "") : "";
}

export async function startAttempt(slug: string, nickname: string): Promise<StartResult> {
  const user = await getCurrentUser();
  const limit = rateLimit(`start:${user?.id ?? nickname.toLowerCase()}`, 60, 60 * 60 * 1000);
  if (!limit.ok) return { ok: false, message: "You're playing very fast. Take a breather and try again soon." };

  let name = user?.name;
  if (!name) {
    const parsed = nicknameSchema.safeParse(nickname);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Pick a nickname." };
    name = parsed.data;
  }

  const [quiz] = await db.select().from(quizzes)
    .where(and(eq(quizzes.slug, slug), eq(quizzes.status, "published"))).limit(1);
  if (!quiz) return { ok: false, message: "This quiz isn't available." };

  const rows = await db.select().from(questions).where(eq(questions.quizId, quiz.id));
  if (rows.length === 0) return { ok: false, message: "This quiz has no questions yet." };

  const ordered = shuffle(rows);
  const now = new Date();
  const attemptId = newId();
  await db.insert(attempts).values({
    id: attemptId,
    quizId: quiz.id,
    userId: user?.id ?? null,
    nickname: name,
    order: ordered.map((q) => q.id),
    questionStartedAt: now,
    xpBefore: user?.xp ?? 0,
    startedAt: now,
  });

  return { ok: true, attemptId, index: 0, total: ordered.length, question: toPlayQuestion(ordered[0] as Question) };
}

async function loadAttempt(attemptId: string) {
  const [attempt] = await db.select().from(attempts).where(eq(attempts.id, attemptId)).limit(1);
  if (!attempt) return null;
  const user = await getCurrentUser();
  if (attempt.userId && attempt.userId !== user?.id) return null;
  return attempt;
}

export async function submitAnswer(attemptId: string, response: string): Promise<SubmitResult> {
  const attempt = await loadAttempt(attemptId);
  if (!attempt || attempt.status !== "playing") return { ok: false, message: "This round has ended." };

  const questionId = attempt.order[attempt.currentIndex];
  if (!questionId) return { ok: false, message: "This round has ended." };
  const [question] = await db.select().from(questions).where(eq(questions.id, questionId)).limit(1);
  if (!question) return { ok: false, message: "That question no longer exists." };

  const [already] = await db.select({ id: attemptAnswers.questionId }).from(attemptAnswers)
    .where(and(eq(attemptAnswers.attemptId, attempt.id), eq(attemptAnswers.questionId, question.id))).limit(1);
  if (already) return { ok: false, message: "You already answered this one." };

  // Time is measured on the server so the client can't claim a faster answer.
  const startedAt = attempt.questionStartedAt?.getTime() ?? Date.now();
  const elapsedMs = Math.max(0, Date.now() - startedAt);
  const timedOut = elapsedMs > question.timeLimit * 1000 + GRACE_MS;
  const given = timedOut ? "" : String(response).slice(0, 200);
  const correct = !timedOut && isCorrect(question.type, question.answer, given);

  const scored = scoreAnswer({
    correct,
    elapsedMs,
    timeLimitSec: question.timeLimit,
    basePoints: question.points,
    streakBefore: attempt.streak,
  });
  const totalScore = attempt.score + scored.points;
  const correctCount = attempt.correctCount + (correct ? 1 : 0);
  const isLast = attempt.currentIndex >= attempt.order.length - 1;

  await db.insert(attemptAnswers).values({
    attemptId: attempt.id,
    questionId: question.id,
    response: given,
    correct,
    elapsedMs,
    points: scored.points,
    speedBonus: scored.speedBonus,
    streakBonus: scored.streakBonus,
  });
  await db.update(attempts).set({ score: totalScore, correctCount, streak: scored.streakAfter }).where(eq(attempts.id, attempt.id));

  if (isLast) await completeAttempt(attempt.id);

  return {
    ok: true,
    feedback: {
      correct,
      timedOut,
      correctAnswer: describeAnswer(question),
      explanation: question.explanation,
      points: scored.points,
      speedBonus: scored.speedBonus,
      streakBonus: scored.streakBonus,
      totalScore,
      streak: scored.streakAfter,
      isLast,
    },
  };
}

export async function nextQuestion(attemptId: string): Promise<NextResult> {
  const attempt = await loadAttempt(attemptId);
  if (!attempt || attempt.status !== "playing") return { ok: false, message: "This round has ended." };

  const nextIndex = attempt.currentIndex + 1;
  const nextId = attempt.order[nextIndex];
  if (!nextId) return { ok: false, message: "No more questions." };

  // Only advance once the current question has been answered.
  const currentId = attempt.order[attempt.currentIndex] as string;
  const [answered] = await db.select({ id: attemptAnswers.questionId }).from(attemptAnswers)
    .where(and(eq(attemptAnswers.attemptId, attempt.id), eq(attemptAnswers.questionId, currentId))).limit(1);
  if (!answered) return { ok: false, message: "Answer the current question first." };

  const [question] = await db.select().from(questions).where(eq(questions.id, nextId)).limit(1);
  if (!question) return { ok: false, message: "That question no longer exists." };

  await db.update(attempts).set({ currentIndex: nextIndex, questionStartedAt: new Date() }).where(eq(attempts.id, attempt.id));
  return { ok: true, index: nextIndex, question: toPlayQuestion(question) };
}

/** Finalise a round: XP, daily streak, badges and the quiz's play count. */
async function completeAttempt(attemptId: string) {
  const [attempt] = await db.select().from(attempts).where(eq(attempts.id, attemptId)).limit(1);
  if (!attempt || attempt.status === "completed") return;

  const answers = await db.select().from(attemptAnswers).where(eq(attemptAnswers.attemptId, attemptId));
  const finishedAt = new Date();
  const total = attempt.order.length;
  const xpEarned = xpForAttempt(attempt.score, attempt.correctCount, total);
  const newBadges: string[] = [];

  if (attempt.userId) {
    const userId = attempt.userId;
    const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (user) {
      const streak = nextStreak({ streak: user.streak, lastPlayedOn: user.lastPlayedOn }, dayKey(finishedAt));
      const earned = evaluateBadges({
        correctCount: attempt.correctCount,
        questionCount: total,
        correctElapsedMs: answers.filter((a) => a.correct).map((a) => a.elapsedMs),
        dailyStreak: streak.streak,
        finishedAt,
      });
      const have = earned.length
        ? await db.select({ id: userBadges.badgeId }).from(userBadges)
            .where(and(eq(userBadges.userId, userId), inArray(userBadges.badgeId, earned)))
        : [];
      const owned = new Set(have.map((b) => b.id));
      for (const id of earned) if (!owned.has(id)) newBadges.push(id);

      await db.update(users).set({
        xp: user.xp + xpEarned, streak: streak.streak, lastPlayedOn: streak.lastPlayedOn,
      }).where(eq(users.id, userId));
      for (const badgeId of newBadges) {
        await db.insert(userBadges).values({ userId, badgeId, earnedAt: finishedAt }).onConflictDoNothing();
      }
    }
  }

  await db.update(attempts).set({
    status: "completed",
    completedAt: finishedAt,
    durationMs: answers.reduce((sum, a) => sum + a.elapsedMs, 0),
    xpEarned: attempt.userId ? xpEarned : 0,
    badgesEarned: newBadges,
  }).where(eq(attempts.id, attemptId));

  const [quiz] = await db.select({ plays: quizzes.plays }).from(quizzes).where(eq(quizzes.id, attempt.quizId)).limit(1);
  if (quiz) await db.update(quizzes).set({ plays: quiz.plays + 1 }).where(eq(quizzes.id, attempt.quizId));
}
