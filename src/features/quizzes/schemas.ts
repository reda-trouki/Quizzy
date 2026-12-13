import { z } from "zod";

import { CATEGORY_IDS, DIFFICULTIES } from "@/lib/categories";

export const MIN_QUESTIONS_TO_PUBLISH = 5;
export const MAX_QUESTIONS = 30;

export const quizDetailsSchema = z.object({
  title: z.string().trim().min(3, "Give your quiz a title (3+ characters).").max(80, "Keep the title under 80 characters."),
  description: z.string().trim().max(300, "Keep the description under 300 characters."),
  category: z.enum(CATEGORY_IDS),
  difficulty: z.enum(DIFFICULTIES),
  visibility: z.enum(["public", "unlisted"]),
});

export const questionSchema = z
  .object({
    id: z.string().optional(),
    type: z.enum(["mcq", "tf", "type"]),
    prompt: z.string().trim().min(3, "Write the question (3+ characters).").max(200, "Keep the question under 200 characters."),
    options: z.array(z.string().trim().max(80, "Keep options under 80 characters.")).max(4),
    /** Index of the correct option (mcq / tf). */
    correctIndex: z.number().int().min(0).max(3).default(0),
    /** Accepted answers (type-in). */
    accepted: z.array(z.string().trim().max(80)).max(6).default([]),
    timeLimit: z.number().int().min(5).max(120),
    points: z.number().int().min(50).max(1000),
    explanation: z.string().trim().max(300, "Keep the explanation under 300 characters.").default(""),
  })
  .superRefine((q, ctx) => {
    if (q.type === "mcq") {
      const filled = q.options.filter((o) => o.length > 0);
      if (q.options.length < 2 || filled.length !== q.options.length) {
        ctx.addIssue({ code: "custom", path: ["options"], message: "Fill in every answer option (2–4)." });
      }
      if (q.correctIndex >= q.options.length) {
        ctx.addIssue({ code: "custom", path: ["correctIndex"], message: "Mark the correct answer." });
      }
    }
    if (q.type === "type" && !q.accepted.some((a) => a.length > 0)) {
      ctx.addIssue({ code: "custom", path: ["accepted"], message: "Add at least one accepted answer." });
    }
    if (q.type === "tf" && q.correctIndex > 1) {
      ctx.addIssue({ code: "custom", path: ["correctIndex"], message: "Choose true or false." });
    }
  });

export type QuestionInput = z.infer<typeof questionSchema>;
export type QuizDetailsInput = z.infer<typeof quizDetailsSchema>;

export const saveQuizSchema = z.object({
  details: quizDetailsSchema,
  questions: z.array(questionSchema).max(MAX_QUESTIONS, `A quiz can have up to ${MAX_QUESTIONS} questions.`),
});
export type SaveQuizInput = z.input<typeof saveQuizSchema>;
