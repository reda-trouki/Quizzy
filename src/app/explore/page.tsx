import { Search } from "lucide-react";
import type { Metadata } from "next";

import { EmptyState } from "@/components/shared/empty-state";
import { QuizCard } from "@/components/shared/quiz-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PillNav } from "@/components/ui/pill-nav";
import { CATEGORIES, isCategoryId } from "@/lib/categories";
import { listPublicQuizzes, type QuizSort } from "@/features/quizzes/queries";

export const metadata: Metadata = { title: "Explore quizzes" };

type Params = { q?: string; category?: string; sort?: string };

function href(params: Params, patch: Partial<Params>) {
  const next = { ...params, ...patch };
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(next)) if (v) qs.set(k, v);
  const s = qs.toString();
  return s ? `/explore?${s}` : "/explore";
}

export default async function ExplorePage({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const category = isCategoryId(params.category) ? params.category : undefined;
  const sort: QuizSort = params.sort === "newest" ? "newest" : "popular";
  const quizzes = await listPublicQuizzes({ q: params.q, category, sort });
  const current = { q: params.q, category, sort: sort === "popular" ? undefined : sort };

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-4">
        <h1 className="text-5xl font-bold">Explore quizzes</h1>
        <form action="/explore" role="search" className="flex max-w-xl gap-3">
          {category && <input type="hidden" name="category" value={category} />}
          {sort === "newest" && <input type="hidden" name="sort" value="newest" />}
          <label htmlFor="q" className="sr-only">
            Search quizzes
          </label>
          <Input id="q" name="q" type="search" defaultValue={params.q} placeholder="Search by title or topic" />
          <Button type="submit" size="icon" aria-label="Search">
            <Search aria-hidden="true" />
          </Button>
        </form>
        <PillNav
          label="Category"
          items={[
            { href: href(current, { category: undefined }), label: "All", active: !category },
            ...CATEGORIES.map((c) => ({ href: href(current, { category: c.id }), label: c.label, active: category === c.id })),
          ]}
        />
        <PillNav
          label="Sort"
          items={[
            { href: href(current, { sort: undefined }), label: "Most played", active: sort === "popular" },
            { href: href(current, { sort: "newest" }), label: "Newest", active: sort === "newest" },
          ]}
        />
      </header>

      {quizzes.length === 0 ? (
        <EmptyState
          title="No quizzes match that"
          description="Try a different word, or clear the filters."
          action={
            <Button asChild variant="secondary">
              <a href="/explore">Clear filters</a>
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {quizzes.map((quiz) => (
            <li key={quiz.id}>
              <QuizCard quiz={quiz} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
