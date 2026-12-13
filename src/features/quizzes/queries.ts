import "server-only";

import { and, asc, desc, eq, or, sql } from "drizzle-orm";

import { db } from "@/server/db/client";
import { attempts, questions, quizzes, users } from "@/server/db/schema";

const questionCount = sql<number>`(select count(*) from ${questions} where ${questions.quizId} = ${quizzes.id})`;

const cardColumns = {
  id: quizzes.id,
  slug: quizzes.slug,
  title: quizzes.title,
  description: quizzes.description,
  category: quizzes.category,
  difficulty: quizzes.difficulty,
  status: quizzes.status,
  visibility: quizzes.visibility,
  plays: quizzes.plays,
  createdAt: quizzes.createdAt,
  authorId: quizzes.authorId,
  authorName: users.name,
  questionCount,
};

export type QuizCardData = Awaited<ReturnType<typeof listPublicQuizzes>>[number];

export type QuizSort = "popular" | "newest";

export async function listPublicQuizzes(opts: { q?: string; category?: string; sort?: QuizSort; limit?: number } = {}) {
  const filters = [eq(quizzes.status, "published"), eq(quizzes.visibility, "public")];
  const term = opts.q?.trim();
  if (term) {
    const pattern = `%${term.replace(/[%_\\]/g, "\\$&")}%`;
    const match = or(
      sql`${quizzes.title} like ${pattern} escape '\\'`,
      sql`${quizzes.description} like ${pattern} escape '\\'`,
    );
    if (match) filters.push(match);
  }
  if (opts.category) filters.push(eq(quizzes.category, opts.category));

  return db
    .select(cardColumns)
    .from(quizzes)
    .innerJoin(users, eq(users.id, quizzes.authorId))
    .where(and(...filters))
    .orderBy(opts.sort === "newest" ? desc(quizzes.createdAt) : desc(quizzes.plays), desc(quizzes.createdAt))
    .limit(opts.limit ?? 24);
}

export async function listUserQuizzes(userId: string) {
  return db
    .select(cardColumns)
    .from(quizzes)
    .innerJoin(users, eq(users.id, quizzes.authorId))
    .where(eq(quizzes.authorId, userId))
    .orderBy(desc(quizzes.updatedAt));
}

export async function getQuizBySlug(slug: string) {
  const [row] = await db
    .select(cardColumns)
    .from(quizzes)
    .innerJoin(users, eq(users.id, quizzes.authorId))
    .where(eq(quizzes.slug, slug))
    .limit(1);
  return row ?? null;
}

export async function getQuizWithQuestions(slug: string) {
  const quiz = await getQuizBySlug(slug);
  if (!quiz) return null;
  const rows = await db.select().from(questions).where(eq(questions.quizId, quiz.id)).orderBy(asc(questions.position));
  return { quiz, questions: rows };
}

/** Best completed score per player for one quiz. Players who hid themselves are excluded. */
export async function getQuizLeaderboard(quizId: string, limit = 10) {
  const rows = await db
    .select({
      nickname: attempts.nickname,
      userId: attempts.userId,
      score: attempts.score,
      durationMs: attempts.durationMs,
      completedAt: attempts.completedAt,
      showOnBoards: users.showOnBoards,
      avatar: users.avatar,
    })
    .from(attempts)
    .leftJoin(users, eq(users.id, attempts.userId))
    .where(and(eq(attempts.quizId, quizId), eq(attempts.status, "completed")))
    .orderBy(desc(attempts.score), asc(attempts.durationMs))
    .limit(200);

  const seen = new Set<string>();
  const out: typeof rows = [];
  for (const row of rows) {
    if (row.userId && row.showOnBoards === false) continue;
    const key = row.userId ?? `guest:${row.nickname.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(row);
    if (out.length >= limit) break;
  }
  return out;
}

export async function getQuizStats(quizId: string) {
  const [totals] = await db
    .select({
      plays: sql<number>`count(*)`,
      avgScore: sql<number>`coalesce(round(avg(${attempts.score})), 0)`,
      avgDurationMs: sql<number>`coalesce(round(avg(${attempts.durationMs})), 0)`,
      players: sql<number>`count(distinct coalesce(${attempts.userId}, ${attempts.nickname}))`,
    })
    .from(attempts)
    .where(and(eq(attempts.quizId, quizId), eq(attempts.status, "completed")));

  const perQuestion = await db.all<{ id: string; position: number; prompt: string; answered: number; correct: number }>(sql`
    select q.id as id, q.position as position, q.prompt as prompt,
           count(a.question_id) as answered,
           coalesce(sum(a.correct), 0) as correct
    from questions q
    left join attempt_answers a on a.question_id = q.id
    where q.quiz_id = ${quizId}
    group by q.id
    order by q.position
  `);

  return { totals: totals ?? { plays: 0, avgScore: 0, avgDurationMs: 0, players: 0 }, perQuestion };
}
