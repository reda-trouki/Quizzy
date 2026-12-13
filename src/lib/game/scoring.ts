/** Pure scoring rules. Everything here is deterministic and unit-tested. */

export const STREAK_BONUS_STEP = 10;
export const STREAK_BONUS_CAP = 5;
export const SPEED_BONUS_RATIO = 0.5;

export type ScoreInput = {
  correct: boolean;
  /** Time the player took to answer, in milliseconds. */
  elapsedMs: number;
  /** Time allowed for the question, in seconds. */
  timeLimitSec: number;
  /** Base points for the question. */
  basePoints: number;
  /** Consecutive correct answers *before* this one. */
  streakBefore: number;
};

export type ScoreResult = {
  points: number;
  speedBonus: number;
  streakBonus: number;
  /** Streak after this answer. */
  streakAfter: number;
};

export function scoreAnswer(input: ScoreInput): ScoreResult {
  if (!input.correct) {
    return { points: 0, speedBonus: 0, streakBonus: 0, streakAfter: 0 };
  }
  const limitMs = Math.max(1, input.timeLimitSec * 1000);
  const remaining = Math.min(1, Math.max(0, 1 - input.elapsedMs / limitMs));
  const speedBonus = Math.round(input.basePoints * SPEED_BONUS_RATIO * remaining);
  const streakBonus = Math.min(input.streakBefore, STREAK_BONUS_CAP) * STREAK_BONUS_STEP;
  return {
    points: input.basePoints + speedBonus + streakBonus,
    speedBonus,
    streakBonus,
    streakAfter: input.streakBefore + 1,
  };
}

/** XP awarded for a finished attempt: the score earned, plus a completion bonus. */
export function xpForAttempt(score: number, correctCount: number, questionCount: number): number {
  const completion = 25;
  const perfect = questionCount > 0 && correctCount === questionCount ? 50 : 0;
  return Math.round(score / 10) + completion + perfect;
}
