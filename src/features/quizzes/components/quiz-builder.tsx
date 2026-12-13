"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { CATEGORIES, DIFFICULTIES, DIFFICULTY_LABEL } from "@/lib/categories";
import { cn } from "@/lib/utils";

import { saveQuiz } from "../actions";
import { MAX_QUESTIONS, MIN_QUESTIONS_TO_PUBLISH, type SaveQuizInput } from "../schemas";

type QType = "mcq" | "tf" | "type";
export type DraftQuestion = {
  key: string;
  type: QType;
  prompt: string;
  options: string[];
  correctIndex: number;
  accepted: string;
  timeLimit: number;
  points: number;
  explanation: string;
};
export type DraftDetails = SaveQuizInput["details"];

const TYPE_LABEL: Record<QType, string> = { mcq: "Multiple choice", tf: "True / false", type: "Type the answer" };

let counter = 0;
export const blankQuestion = (): DraftQuestion => ({
  key: `new-${Date.now()}-${counter++}`,
  type: "mcq",
  prompt: "",
  options: ["", "", "", ""],
  correctIndex: 0,
  accepted: "",
  timeLimit: 20,
  points: 100,
  explanation: "",
});

function trimTrailingEmpty(options: string[]) {
  const copy = [...options];
  while (copy.length > 2 && copy[copy.length - 1]?.trim() === "") copy.pop();
  return copy;
}

function toInput(details: DraftDetails, qs: DraftQuestion[]): SaveQuizInput {
  return {
    details,
    questions: qs.map((q) => ({
      type: q.type,
      prompt: q.prompt,
      options: q.type === "mcq" ? trimTrailingEmpty(q.options) : q.type === "tf" ? ["True", "False"] : [],
      correctIndex: q.correctIndex,
      accepted: q.accepted.split(",").map((s) => s.trim()).filter(Boolean),
      timeLimit: q.timeLimit,
      points: q.points,
      explanation: q.explanation,
    })),
  };
}

export function QuizBuilder({
  slug,
  status,
  initialDetails,
  initialQuestions,
}: {
  slug: string;
  status: "draft" | "published";
  initialDetails: DraftDetails;
  initialQuestions: DraftQuestion[];
}) {
  const router = useRouter();
  const [details, setDetails] = useState(initialDetails);
  const [qs, setQs] = useState<DraftQuestion[]>(initialQuestions.length ? initialQuestions : [blankQuestion()]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const [dirty, setDirty] = useState(false);

  const patchDetails = (p: Partial<DraftDetails>) => {
    setDetails((d) => ({ ...d, ...p }));
    setDirty(true);
  };
  const patchQ = (key: string, p: Partial<DraftQuestion>) => {
    setQs((list) => list.map((q) => (q.key === key ? { ...q, ...p } : q)));
    setDirty(true);
  };
  const move = (i: number, dir: -1 | 1) => {
    setQs((list) => {
      const j = i + dir;
      if (j < 0 || j >= list.length) return list;
      const copy = [...list];
      [copy[i], copy[j]] = [copy[j] as DraftQuestion, copy[i] as DraftQuestion];
      return copy;
    });
    setDirty(true);
  };

  function save(publish: boolean) {
    setErrors({});
    start(async () => {
      const res = await saveQuiz(slug, toInput(details, qs), publish);
      if (res.ok) {
        setDirty(false);
        toast.success(res.message);
        if (publish) router.push(`/quiz/${slug}`);
        else router.refresh();
      } else {
        setErrors(res.fieldErrors ?? {});
        toast.error(res.message ?? "Couldn't save. Check the form and try again.");
      }
    });
  }

  const remaining = Math.max(0, MIN_QUESTIONS_TO_PUBLISH - qs.length);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8 pb-28">
      <h1 className="text-5xl font-bold">{status === "published" ? "Edit quiz" : "Build your quiz"}</h1>

      <Card>
        <CardContent className="grid gap-5 p-6 sm:grid-cols-2">
          <FormField id="title" label="Title" error={errors.title} className="sm:col-span-2">
            {(a) => <Input {...a} value={details.title} maxLength={80} onChange={(e) => patchDetails({ title: e.target.value })} />}
          </FormField>
          <FormField id="description" label="Description" hint="Optional. A sentence that makes people want to play." error={errors.description} className="sm:col-span-2">
            {(a) => <Textarea {...a} value={details.description} maxLength={300} onChange={(e) => patchDetails({ description: e.target.value })} />}
          </FormField>
          <FormField id="category" label="Category">
            {(a) => (
              <Select {...a} value={details.category} onChange={(e) => patchDetails({ category: e.target.value as DraftDetails["category"] })}>
                {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </Select>
            )}
          </FormField>
          <FormField id="difficulty" label="Difficulty">
            {(a) => (
              <Select {...a} value={details.difficulty} onChange={(e) => patchDetails({ difficulty: e.target.value as DraftDetails["difficulty"] })}>
                {DIFFICULTIES.map((d) => <option key={d} value={d}>{DIFFICULTY_LABEL[d]}</option>)}
              </Select>
            )}
          </FormField>
          <FormField id="visibility" label="Who can find it" hint="Unlisted quizzes only open with the link or code." className="sm:col-span-2">
            {(a) => (
              <Select {...a} value={details.visibility} onChange={(e) => patchDetails({ visibility: e.target.value as DraftDetails["visibility"] })}>
                <option value="public">Public: show on Explore</option>
                <option value="unlisted">Unlisted: link or code only</option>
              </Select>
            )}
          </FormField>
        </CardContent>
      </Card>

      <section aria-labelledby="questions-title" className="flex flex-col gap-5">
        <h2 id="questions-title" className="text-3xl font-bold">
          Questions <span className="text-muted-foreground">({qs.length})</span>
        </h2>

        {qs.map((q, i) => (
          <Card key={q.key} role="group" aria-label={`Question ${i + 1}`}>
            <CardContent className="flex flex-col gap-4 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="rounded-full border-2 border-foreground bg-accent px-4 py-0.5 font-display text-lg font-bold">Q{i + 1}</span>
                <div className="flex gap-2">
                  <Button type="button" variant="outline" size="icon" aria-label={`Move question ${i + 1} up`} disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp aria-hidden="true" /></Button>
                  <Button type="button" variant="outline" size="icon" aria-label={`Move question ${i + 1} down`} disabled={i === qs.length - 1} onClick={() => move(i, 1)}><ArrowDown aria-hidden="true" /></Button>
                  <Button
                    type="button" variant="outline" size="icon" aria-label={`Delete question ${i + 1}`} disabled={qs.length === 1}
                    onClick={() => { setQs((l) => l.filter((x) => x.key !== q.key)); setDirty(true); }}
                  ><Trash2 aria-hidden="true" /></Button>
                </div>
              </div>

              <FormField id={`${q.key}-type`} label="Type">
                {(a) => (
                  <Select {...a} value={q.type} onChange={(e) => patchQ(q.key, { type: e.target.value as QType, correctIndex: 0 })}>
                    {(Object.keys(TYPE_LABEL) as QType[]).map((t) => <option key={t} value={t}>{TYPE_LABEL[t]}</option>)}
                  </Select>
                )}
              </FormField>

              <FormField id={`${q.key}-prompt`} label="Question" error={errors[`q${i}`]}>
                {(a) => <Textarea {...a} rows={2} maxLength={200} value={q.prompt} onChange={(e) => patchQ(q.key, { prompt: e.target.value })} />}
              </FormField>

              {q.type === "mcq" && (
                <fieldset className="flex flex-col gap-3">
                  <legend className="mb-1 font-extrabold">Answers (select the correct one)</legend>
                  {q.options.map((opt, oi) => (
                    <div key={oi} className="flex items-center gap-3">
                      <input
                        type="radio" name={`${q.key}-correct`} checked={q.correctIndex === oi}
                        onChange={() => patchQ(q.key, { correctIndex: oi })}
                        aria-label={`Mark option ${oi + 1} as correct`} className="size-6 shrink-0 accent-[var(--success)]"
                      />
                      <Input
                        aria-label={`Option ${oi + 1}`} value={opt} maxLength={80} placeholder={`Option ${oi + 1}`}
                        onChange={(e) => patchQ(q.key, { options: q.options.map((o, k) => (k === oi ? e.target.value : o)) })}
                      />
                    </div>
                  ))}
                </fieldset>
              )}

              {q.type === "tf" && (
                <fieldset className="flex gap-6">
                  <legend className="mb-1 font-extrabold">Correct answer</legend>
                  {["True", "False"].map((label, idx) => (
                    <label key={label} className={cn("flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border-2 border-foreground px-4 font-bold", q.correctIndex === idx && "bg-success")}>
                      <input type="radio" name={`${q.key}-tf`} checked={q.correctIndex === idx} onChange={() => patchQ(q.key, { correctIndex: idx })} className="size-5" />
                      {label}
                    </label>
                  ))}
                </fieldset>
              )}

              {q.type === "type" && (
                <FormField id={`${q.key}-accepted`} label="Accepted answers" hint="Separate alternatives with commas. Case, accents and punctuation are ignored.">
                  {(a) => <Input {...a} value={q.accepted} onChange={(e) => patchQ(q.key, { accepted: e.target.value })} placeholder="Mount Everest, Everest" />}
                </FormField>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField id={`${q.key}-time`} label="Time limit">
                  {(a) => (
                    <Select {...a} value={q.timeLimit} onChange={(e) => patchQ(q.key, { timeLimit: Number(e.target.value) })}>
                      {[10, 20, 30, 60].map((s) => <option key={s} value={s}>{s} seconds</option>)}
                    </Select>
                  )}
                </FormField>
                <FormField id={`${q.key}-points`} label="Base points">
                  {(a) => (
                    <Select {...a} value={q.points} onChange={(e) => patchQ(q.key, { points: Number(e.target.value) })}>
                      {[50, 100, 200, 500].map((p) => <option key={p} value={p}>{p} points</option>)}
                    </Select>
                  )}
                </FormField>
              </div>

              <FormField id={`${q.key}-explain`} label="Explanation" hint="Optional. Shown after the answer.">
                {(a) => <Input {...a} value={q.explanation} maxLength={300} onChange={(e) => patchQ(q.key, { explanation: e.target.value })} />}
              </FormField>
            </CardContent>
          </Card>
        ))}

        <Button type="button" variant="secondary" size="lg" disabled={qs.length >= MAX_QUESTIONS} onClick={() => { setQs((l) => [...l, blankQuestion()]); setDirty(true); }}>
          <Plus aria-hidden="true" /> Add a question
        </Button>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-foreground bg-card">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <p className="mr-auto text-sm font-bold" role="status">
            {remaining > 0 ? `${remaining} more question${remaining === 1 ? "" : "s"} to publish` : dirty ? "Unsaved changes" : "All saved"}
          </p>
          <Button type="button" variant="outline" onClick={() => save(false)} disabled={pending}>Save draft</Button>
          <Button type="button" onClick={() => save(true)} disabled={pending || remaining > 0}>
            {status === "published" ? "Save & keep live" : "Publish"}
          </Button>
        </div>
      </div>
    </div>
  );
}
