"use client";

import { ArrowRight, Flame, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";

import { Bloop } from "@/components/brand/bloop";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

import { nextQuestion, startAttempt, submitAnswer } from "../actions";
import type { AnswerFeedback, PlayQuestion } from "../types";

const OPTION_STYLES = [
  "bg-primary text-primary-foreground",
  "bg-accent text-accent-foreground",
  "bg-success text-success-foreground",
  "bg-secondary text-secondary-foreground",
];
const LETTERS = ["A", "B", "C", "D"];

type Phase = "intro" | "question" | "feedback";

export function Game({ slug, title, totalQuestions, playerName }: { slug: string; title: string; totalQuestions: number; playerName: string | null }) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("intro");
  const [nickname, setNickname] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [question, setQuestion] = useState<PlayQuestion | null>(null);
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const [msLeft, setMsLeft] = useState(0);
  const [pending, startTransition] = useTransition();
  const submittedRef = useRef(false);

  const submit = useCallback(
    (response: string) => {
      if (!attemptId || submittedRef.current) return;
      submittedRef.current = true;
      setChosen(response);
      startTransition(async () => {
        const res = await submitAnswer(attemptId, response);
        if (!res.ok) {
          setError(res.message);
          submittedRef.current = false;
          return;
        }
        setFeedback(res.feedback);
        setPhase("feedback");
      });
    },
    [attemptId],
  );

  // Countdown. The server enforces the real limit; this is only for display and auto-submit.
  useEffect(() => {
    if (phase !== "question" || !question) return;
    const endsAt = Date.now() + question.timeLimit * 1000;
    const timer = setInterval(() => {
      const left = Math.max(0, endsAt - Date.now());
      setMsLeft(left);
      if (left === 0) {
        clearInterval(timer);
        submit("");
      }
    }, 100);
    return () => clearInterval(timer);
  }, [phase, question, submit]);

  // Keyboard shortcuts: 1–4 pick an option.
  useEffect(() => {
    if (phase !== "question" || !question || question.type === "type") return;
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= question.options.length) submit(String(n - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, question, submit]);

  function start() {
    setError(null);
    startTransition(async () => {
      const res = await startAttempt(slug, nickname);
      if (!res.ok) return setError(res.message);
      submittedRef.current = false;
      setAttemptId(res.attemptId);
      setQuestion(res.question);
      setMsLeft(res.question.timeLimit * 1000);
      setIndex(res.index);
      setPhase("question");
    });
  }

  function advance() {
    if (!attemptId || !feedback) return;
    if (feedback.isLast) return router.push(`/results/${attemptId}`);
    setError(null);
    startTransition(async () => {
      const res = await nextQuestion(attemptId);
      if (!res.ok) return setError(res.message);
      submittedRef.current = false;
      setChosen(null);
      setTyped("");
      setFeedback(null);
      setQuestion(res.question);
      setMsLeft(res.question.timeLimit * 1000);
      setIndex(res.index);
      setPhase("question");
    });
  }

  if (phase === "intro") {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-6 text-center">
        <Bloop mood="waiting" />
        <div>
          <h1 className="text-4xl font-bold">{title}</h1>
          <p className="mt-2 text-muted-foreground">
            {totalQuestions} questions. Answer fast and keep a streak for bonus points.
          </p>
        </div>
        {playerName ? (
          <p className="font-bold">
            Playing as <span className="rounded-full bg-accent px-3 py-0.5">{playerName}</span>
          </p>
        ) : (
          <form
            className="flex w-full flex-col gap-2 text-left"
            onSubmit={(e) => {
              e.preventDefault();
              start();
            }}
          >
            <Label htmlFor="nickname">Your nickname</Label>
            <Input id="nickname" value={nickname} onChange={(e) => setNickname(e.target.value)} maxLength={20} autoComplete="nickname" placeholder="Shown on the leaderboard" />
          </form>
        )}
        {error && (
          <p role="alert" className="font-bold text-destructive">
            {error}
          </p>
        )}
        <Button size="lg" onClick={start} disabled={pending}>
          {pending ? "Getting ready…" : "Start!"}
        </Button>
      </div>
    );
  }

  if (!question) return null;
  const secondsLeft = Math.ceil(msLeft / 1000);
  const ratio = msLeft / (question.timeLimit * 1000);
  const locked = phase === "feedback" || pending;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div className="flex items-center justify-between gap-4 font-display text-lg font-bold">
        <span>
          Question {index + 1} of {totalQuestions}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-foreground bg-card px-3 py-0.5">
          <Zap className="size-4" aria-hidden="true" /> {feedback ? feedback.totalScore : "Go!"}
        </span>
      </div>

      <div
        role="timer"
        aria-label={`${secondsLeft} seconds left`}
        className="h-5 overflow-hidden rounded-full border-2 border-foreground bg-card"
      >
        <div
          className={cn("h-full transition-[width] duration-100 ease-linear motion-reduce:transition-none", ratio > 0.3 ? "bg-success" : "bg-accent")}
          style={{ width: `${phase === "feedback" ? 0 : ratio * 100}%` }}
        />
      </div>

      <h1 className="rounded-3xl border-2 border-foreground bg-card p-6 text-center text-3xl leading-snug font-bold shadow-sticker sm:p-10 sm:text-4xl">
        {question.prompt}
      </h1>

      {question.type === "type" ? (
        <form
          className="flex flex-col gap-3 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            submit(typed);
          }}
        >
          <label htmlFor="typed-answer" className="sr-only">
            Your answer
          </label>
          <Input
            id="typed-answer"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            disabled={locked}
            autoComplete="off"
            autoFocus
            placeholder="Type your answer"
            className="h-14 text-xl"
          />
          <Button type="submit" size="lg" disabled={locked || typed.trim() === ""}>
            Lock it in
          </Button>
        </form>
      ) : (
        <ul className={cn("grid gap-4", question.options.length > 2 && "sm:grid-cols-2")}>
          {question.options.map((option, i) => {
            const isChosen = chosen === String(i);
            const isAnswer = phase === "feedback" && feedback?.correctAnswer === option;
            return (
              <li key={i}>
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => submit(String(i))}
                  aria-keyshortcuts={String(i + 1)}
                  className={cn(
                    "flex min-h-20 w-full cursor-pointer items-center gap-4 rounded-2xl border-2 border-foreground p-4 text-left font-display text-xl font-semibold shadow-sticker transition-[transform,box-shadow] enabled:hover:-translate-x-0.5 enabled:hover:-translate-y-0.5 enabled:hover:shadow-sticker-lg motion-reduce:transition-none",
                    OPTION_STYLES[i % 4],
                    phase === "feedback" && !isAnswer && !isChosen && "opacity-40",
                    isAnswer && "ring-4 ring-foreground",
                    isChosen && !isAnswer && phase === "feedback" && "motion-safe:animate-shake",
                  )}
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg border-2 border-foreground bg-card font-bold text-foreground">
                    {LETTERS[i]}
                  </span>
                  <span className="flex-1">{option}</span>
                  {isAnswer && <span className="sr-only">(correct answer)</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {error && (
        <p role="alert" className="text-center font-bold text-destructive">
          {error}
        </p>
      )}

      {phase === "feedback" && feedback && (
        <div
          role="status"
          className={cn(
            "flex flex-col items-center gap-3 rounded-3xl border-2 border-foreground p-6 text-center shadow-sticker",
            feedback.correct ? "bg-success text-success-foreground" : "bg-card",
          )}
        >
          <Bloop mood={feedback.correct ? "cheer" : "oops"} className="w-20" />
          <p className="font-display text-3xl font-bold">
            {feedback.correct ? `+${feedback.points} points!` : feedback.timedOut ? "Time's up!" : "Not quite."}
          </p>
          {feedback.correct && (feedback.speedBonus > 0 || feedback.streakBonus > 0) && (
            <p className="flex flex-wrap items-center justify-center gap-x-4 font-bold">
              {feedback.speedBonus > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Zap className="size-4" aria-hidden="true" /> Speed +{feedback.speedBonus}
                </span>
              )}
              {feedback.streakBonus > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Flame className="size-4" aria-hidden="true" /> Streak ×{feedback.streak - 1} +{feedback.streakBonus}
                </span>
              )}
            </p>
          )}
          {!feedback.correct && <p className="font-bold">Correct answer: {feedback.correctAnswer}</p>}
          {feedback.explanation && <p className="max-w-xl">{feedback.explanation}</p>}
          <Button size="lg" variant="ink" onClick={advance} disabled={pending} autoFocus>
            {feedback.isLast ? "See results" : "Next question"} <ArrowRight aria-hidden="true" />
          </Button>
        </div>
      )}
    </div>
  );
}
