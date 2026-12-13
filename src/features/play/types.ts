import type { QuestionType } from "@/lib/game/answers";

/** A question as sent to the browser. Never includes the answer. */
export type PlayQuestion = {
  id: string;
  type: QuestionType;
  prompt: string;
  options: string[];
  timeLimit: number;
  points: number;
};

export type AnswerFeedback = {
  correct: boolean;
  timedOut: boolean;
  /** Human-readable correct answer. */
  correctAnswer: string;
  explanation: string;
  points: number;
  speedBonus: number;
  streakBonus: number;
  totalScore: number;
  streak: number;
  isLast: boolean;
};

export type StartResult =
  | { ok: true; attemptId: string; index: number; total: number; question: PlayQuestion }
  | { ok: false; message: string };

export type NextResult =
  | { ok: true; index: number; question: PlayQuestion }
  | { ok: false; message: string };

export type SubmitResult = { ok: true; feedback: AnswerFeedback } | { ok: false; message: string };
