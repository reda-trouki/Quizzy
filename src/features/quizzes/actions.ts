"use server";

import { and, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { type FormState } from "@/lib/form-state";
import { evaluateBadges } from "@/lib/game/badges";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db/client";
import { attemptAnswers, attempts, questions, quizzes, userBadges } from "@/server/db/schema";
import { newId, newQuizCode } from "@/server/lib/ids";

import { MIN_QUESTIONS_TO_PUBLISH, saveQuizSchema, type SaveQuizInput } from "./schemas";

export async function createQuiz() {
  const user = await requireUser();
  const now = new Date();

  for (let attempt = 0; attempt < 5; attempt++) {
    const slug = newQuizCode();
    try {
      await db.insert(quizzes).values({
        id: newId(), slug, authorId: user.id, title: "Untitled quiz", createdAt: now, updatedAt: now,
      });
      redirect(`/quiz/${slug}/edit`);
    } catch (error) {
      // redirect() throws a control-flow error that must propagate; only retry slug collisions.
      if (error instanceof Error && /unique/i.test(error.message)) continue;
      throw error;
    }
  }
  throw new Error("Could not allocate a quiz code");
}

export type SaveResult = FormState & { slug?: string };

export async function saveQuiz(slug: string, input: SaveQuizInput, publish: boolean): Promise<SaveResult> {
  const user = await requireUser();

  const [quiz] = await db.select().from(quizzes).where(and(eq(quizzes.slug, slug), eq(quizzes.authorId, user.id))).limit(1);
  if (!quiz) return { message: "That quiz doesn't exist or isn't yours." };

  const parsed = saveQuizSchema.safeParse(input);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    const path = first?.path ?? [];
    const where = path[0] === "questions" && typeof path[1] === "number" ? `Question ${path[1] + 1}: ` : "";
    // Keys the builder understands: a details field name, or `q<index>` for a question.
    const mapped: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] === "questions" && typeof issue.path[1] === "number" ? `q${issue.path[1]}` : String(issue.path[1] ?? "form");
      if (!(key in mapped)) mapped[key] = issue.message;
    }
    return { message: `${where}${first?.message ?? "Check the form."}`, fieldErrors: mapped };
  }
  const { details, questions: qs } = parsed.data;

  if (publish && qs.length < MIN_QUESTIONS_TO_PUBLISH) {
    const missing = MIN_QUESTIONS_TO_PUBLISH - qs.length;
    return { message: `Add ${missing} more question${missing === 1 ? "" : "s"} to publish (minimum ${MIN_QUESTIONS_TO_PUBLISH}).` };
  }

  const rows = qs.map((q, position) => ({
    id: newId(),
    quizId: quiz.id,
    position,
    type: q.type,
    prompt: q.prompt,
    options: q.type === "tf" ? ["True", "False"] : q.type === "mcq" ? q.options : [],
    answer: q.type === "type" ? q.accepted.filter(Boolean) : q.correctIndex,
    timeLimit: q.timeLimit,
    points: q.points,
    explanation: q.explanation,
  }));

  await db.transaction(async (tx) => {
    // Replacing questions would orphan answers of past attempts, so editing a published
    // quiz resets its history. Delete explicitly instead of relying on FK cascades.
    const oldQuestions = await tx.select({ id: questions.id }).from(questions).where(eq(questions.quizId, quiz.id));
    const oldIds = oldQuestions.map((q) => q.id);
    if (oldIds.length > 0) await tx.delete(attemptAnswers).where(inArray(attemptAnswers.questionId, oldIds));
    await tx.delete(questions).where(eq(questions.quizId, quiz.id));
    if (rows.length > 0) await tx.insert(questions).values(rows);
    await tx
      .update(quizzes)
      .set({ ...details, status: publish ? "published" : quiz.status, updatedAt: new Date() })
      .where(eq(quizzes.id, quiz.id));
  });

  if (publish) {
    const published = await db.select({ id: quizzes.id }).from(quizzes)
      .where(and(eq(quizzes.authorId, user.id), eq(quizzes.status, "published")));
    for (const badge of evaluateBadges({ publishedQuizCount: published.length })) {
      await db.insert(userBadges).values({ userId: user.id, badgeId: badge, earnedAt: new Date() }).onConflictDoNothing();
    }
  }

  revalidatePath("/explore");
  revalidatePath("/");
  revalidatePath(`/quiz/${slug}`);
  return { ok: true, slug, message: publish ? "Published! Your quiz is live." : "Draft saved." };
}

export async function unpublishQuiz(slug: string) {
  const user = await requireUser();
  await db.update(quizzes).set({ status: "draft", updatedAt: new Date() })
    .where(and(eq(quizzes.slug, slug), eq(quizzes.authorId, user.id)));
  revalidatePath("/explore");
  revalidatePath(`/quiz/${slug}`);
}

export async function deleteQuiz(slug: string) {
  const user = await requireUser();
  const [quiz] = await db.select({ id: quizzes.id }).from(quizzes)
    .where(and(eq(quizzes.slug, slug), eq(quizzes.authorId, user.id))).limit(1);
  if (!quiz) return;

  await db.transaction(async (tx) => {
    await tx.delete(attemptAnswers).where(inArray(
      attemptAnswers.attemptId,
      tx.select({ id: attempts.id }).from(attempts).where(eq(attempts.quizId, quiz.id)),
    ));
    await tx.delete(attempts).where(eq(attempts.quizId, quiz.id));
    await tx.delete(questions).where(eq(questions.quizId, quiz.id));
    await tx.delete(quizzes).where(eq(quizzes.id, quiz.id));
  });

  revalidatePath("/explore");
  revalidatePath("/profile");
  redirect("/profile?tab=quizzes");
}
