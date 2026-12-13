import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Game } from "@/features/play/components/game";
import { getQuizBySlug } from "@/features/quizzes/queries";
import { getCurrentUser } from "@/server/auth/session";

export const metadata: Metadata = { title: "Playing" };

export default async function PlayPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [quiz, user] = await Promise.all([getQuizBySlug(slug.toUpperCase()), getCurrentUser()]);
  if (!quiz || quiz.status !== "published") notFound();
  return <Game slug={quiz.slug} title={quiz.title} totalQuestions={quiz.questionCount} playerName={user?.name ?? null} />;
}
