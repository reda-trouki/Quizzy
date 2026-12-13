import { relations } from "drizzle-orm";
import { index, integer, primaryKey, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

import type { StoredAnswer, QuestionType } from "@/lib/game/answers";

const timestamp = (name: string) => integer(name, { mode: "timestamp_ms" });
const id = () => text("id").primaryKey();

export const users = sqliteTable(
  "users",
  {
    id: id(),
    email: text("email").notNull(),
    name: text("name").notNull(),
    passwordHash: text("password_hash").notNull(),
    /** Seed for the generated avatar. Empty for accounts created before avatars existed. */
    avatar: text("avatar").notNull().default(""),
    xp: integer("xp").notNull().default(0),
    streak: integer("streak").notNull().default(0),
    lastPlayedOn: text("last_played_on"),
    showOnBoards: integer("show_on_boards", { mode: "boolean" }).notNull().default(true),
    createdAt: timestamp("created_at").notNull(),
  },
  (t) => [uniqueIndex("users_email_idx").on(t.email)],
);

export const sessions = sqliteTable(
  "sessions",
  {
    /** SHA-256 of the cookie token. The raw token is never stored. */
    id: id(),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at").notNull(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export const quizzes = sqliteTable(
  "quizzes",
  {
    id: id(),
    /** 6-character public code. Also used as the join code. */
    slug: text("slug").notNull(),
    authorId: text("author_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    category: text("category").notNull().default("other"),
    difficulty: text("difficulty", { enum: ["easy", "medium", "hard"] }).notNull().default("medium"),
    status: text("status", { enum: ["draft", "published"] }).notNull().default("draft"),
    visibility: text("visibility", { enum: ["public", "unlisted"] }).notNull().default("public"),
    plays: integer("plays").notNull().default(0),
    createdAt: timestamp("created_at").notNull(),
    updatedAt: timestamp("updated_at").notNull(),
  },
  (t) => [
    uniqueIndex("quizzes_slug_idx").on(t.slug),
    index("quizzes_author_idx").on(t.authorId),
    index("quizzes_status_idx").on(t.status, t.visibility),
  ],
);

export const questions = sqliteTable(
  "questions",
  {
    id: id(),
    quizId: text("quiz_id").notNull().references(() => quizzes.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    type: text("type").$type<QuestionType>().notNull().default("mcq"),
    prompt: text("prompt").notNull(),
    options: text("options", { mode: "json" }).$type<string[]>().notNull().default([]),
    answer: text("answer", { mode: "json" }).$type<StoredAnswer>().notNull(),
    timeLimit: integer("time_limit").notNull().default(20),
    points: integer("points").notNull().default(100),
    explanation: text("explanation").notNull().default(""),
  },
  (t) => [index("questions_quiz_idx").on(t.quizId, t.position)],
);

export const attempts = sqliteTable(
  "attempts",
  {
    id: id(),
    quizId: text("quiz_id").notNull().references(() => quizzes.id, { onDelete: "cascade" }),
    userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
    nickname: text("nickname").notNull(),
    status: text("status", { enum: ["playing", "completed"] }).notNull().default("playing"),
    /** Shuffled question ids for this attempt. */
    order: text("order", { mode: "json" }).$type<string[]>().notNull(),
    currentIndex: integer("current_index").notNull().default(0),
    questionStartedAt: timestamp("question_started_at"),
    streak: integer("streak").notNull().default(0),
    score: integer("score").notNull().default(0),
    correctCount: integer("correct_count").notNull().default(0),
    xpEarned: integer("xp_earned").notNull().default(0),
    xpBefore: integer("xp_before").notNull().default(0),
    badgesEarned: text("badges_earned", { mode: "json" }).$type<string[]>().notNull().default([]),
    durationMs: integer("duration_ms").notNull().default(0),
    startedAt: timestamp("started_at").notNull(),
    completedAt: timestamp("completed_at"),
  },
  (t) => [
    index("attempts_quiz_idx").on(t.quizId, t.status, t.score),
    index("attempts_user_idx").on(t.userId, t.completedAt),
  ],
);

export const attemptAnswers = sqliteTable(
  "attempt_answers",
  {
    attemptId: text("attempt_id").notNull().references(() => attempts.id, { onDelete: "cascade" }),
    questionId: text("question_id").notNull().references(() => questions.id, { onDelete: "cascade" }),
    response: text("response").notNull(),
    correct: integer("correct", { mode: "boolean" }).notNull(),
    elapsedMs: integer("elapsed_ms").notNull(),
    points: integer("points").notNull(),
    speedBonus: integer("speed_bonus").notNull(),
    streakBonus: integer("streak_bonus").notNull(),
  },
  (t) => [primaryKey({ columns: [t.attemptId, t.questionId] })],
);

export const userBadges = sqliteTable(
  "user_badges",
  {
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    badgeId: text("badge_id").notNull(),
    earnedAt: timestamp("earned_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.badgeId] })],
);

export const quizzesRelations = relations(quizzes, ({ one, many }) => ({
  author: one(users, { fields: [quizzes.authorId], references: [users.id] }),
  questions: many(questions),
}));
export const questionsRelations = relations(questions, ({ one }) => ({
  quiz: one(quizzes, { fields: [questions.quizId], references: [quizzes.id] }),
}));

export type User = typeof users.$inferSelect;
export type Quiz = typeof quizzes.$inferSelect;
export type Question = typeof questions.$inferSelect;
export type Attempt = typeof attempts.$inferSelect;
