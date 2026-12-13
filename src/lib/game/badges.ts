/** Badge catalogue and the pure rules that decide when one is earned. */

export const BADGES = [
  { id: "perfect_round", name: "Perfect round", description: "Answer every question correctly.", emoji: "🎯" },
  { id: "speed_demon", name: "Speed demon", description: "Answer 3 questions in under 4 seconds in one round.", emoji: "⚡" },
  { id: "quiz_maker", name: "Quiz maker", description: "Publish your first quiz.", emoji: "🛠️" },
  { id: "streak_7", name: "On fire", description: "Play 7 days in a row.", emoji: "🔥" },
  { id: "quiz_master", name: "Quiz master", description: "Publish 10 quizzes.", emoji: "👑" },
  { id: "night_owl", name: "Night owl", description: "Finish a round between midnight and 5am (UTC).", emoji: "🦉" },
] as const;

export type BadgeId = (typeof BADGES)[number]["id"];

export function getBadge(id: string) {
  return BADGES.find((b) => b.id === id);
}

export type BadgeContext = {
  correctCount?: number;
  questionCount?: number;
  /** Elapsed times in ms of the correct answers in the finished round. */
  correctElapsedMs?: number[];
  dailyStreak?: number;
  publishedQuizCount?: number;
  finishedAt?: Date;
};

export const FAST_ANSWER_MS = 4000;

export function evaluateBadges(ctx: BadgeContext): BadgeId[] {
  const earned: BadgeId[] = [];
  if (ctx.questionCount && ctx.questionCount > 0 && ctx.correctCount === ctx.questionCount) {
    earned.push("perfect_round");
  }
  if ((ctx.correctElapsedMs ?? []).filter((ms) => ms < FAST_ANSWER_MS).length >= 3) {
    earned.push("speed_demon");
  }
  if ((ctx.publishedQuizCount ?? 0) >= 1) earned.push("quiz_maker");
  if ((ctx.publishedQuizCount ?? 0) >= 10) earned.push("quiz_master");
  if ((ctx.dailyStreak ?? 0) >= 7) earned.push("streak_7");
  if (ctx.finishedAt && ctx.finishedAt.getUTCHours() < 5) earned.push("night_owl");
  return earned;
}
