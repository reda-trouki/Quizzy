import { ArrowRight, PenLine, Share2, Trophy } from "lucide-react";
import Link from "next/link";

import { Bloop } from "@/components/brand/bloop";
import { QuizCard } from "@/components/shared/quiz-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getGlobalLeaderboard } from "@/features/leaderboard/queries";
import { listPublicQuizzes } from "@/features/quizzes/queries";
import { CATEGORIES } from "@/lib/categories";
import { formatNumber } from "@/lib/format";
import { UserAvatar } from "@/components/shared/user-avatar";

const STEPS = [
  { icon: PenLine, title: "Create", body: "Write questions in minutes. Multiple choice, true or false, or type-in answers." },
  { icon: Share2, title: "Share", body: "Send a link or a 6-character code. No account needed to play." },
  { icon: Trophy, title: "Win", body: "Faster answers and streaks score more. Earn XP, badges and a spot on the board." },
];

export default async function HomePage() {
  const [popular, top] = await Promise.all([listPublicQuizzes({ limit: 3 }), getGlobalLeaderboard("all", 5)]);

  return (
    <div className="flex flex-col gap-20">
      <section aria-labelledby="hero-title" className="grid items-center gap-10 md:grid-cols-[1.3fr_1fr]">
        <div className="flex flex-col items-start gap-6">
          <h1 id="hero-title" className="text-5xl leading-[1.05] font-bold sm:text-6xl lg:text-7xl">
            Make a quiz.
            <br />
            <span className="inline-block -rotate-1 rounded-2xl border-2 border-foreground bg-accent px-3 shadow-sticker">Beat your friends.</span>
          </h1>
          <p className="max-w-xl text-xl text-muted-foreground">
            Build your own quiz in minutes, share it with one link, and see who tops the leaderboard.
          </p>
          <div className="flex flex-wrap gap-4">
            <Button asChild size="lg">
              <Link href="/create">
                Create a quiz <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/explore">Play a quiz</Link>
            </Button>
          </div>
          <form action="/join" className="flex w-full max-w-md items-end gap-3">
            <div className="flex-1">
              <label htmlFor="home-code" className="mb-1.5 block text-sm font-extrabold text-muted-foreground">
                Have a code?
              </label>
              <Input id="home-code" name="code" placeholder="Enter code" maxLength={12} autoComplete="off" className="uppercase" />
            </div>
            <Button type="submit" variant="secondary">
              Join
            </Button>
          </form>
        </div>
        <div className="flex justify-center">
          <Bloop mood="cheer" className="w-56 motion-safe:animate-bob md:w-72" />
        </div>
      </section>

      <section aria-labelledby="popular-title" className="flex flex-col gap-6">
        <div className="flex items-end justify-between gap-4">
          <h2 id="popular-title" className="text-4xl font-bold">
            Popular right now
          </h2>
          <Link href="/explore" className="font-display text-lg font-semibold underline decoration-2 underline-offset-4">
            See all
          </Link>
        </div>
        <ul className="grid gap-6 md:grid-cols-3">
          {popular.map((quiz) => (
            <li key={quiz.id}>
              <QuizCard quiz={quiz} />
            </li>
          ))}
        </ul>
        <ul aria-label="Categories" className="flex flex-wrap gap-3">
          {CATEGORIES.map((c) => (
            <li key={c.id}>
              <Link
                href={`/explore?category=${c.id}`}
                className={`inline-flex h-11 items-center rounded-full border-2 border-foreground px-5 font-display font-semibold shadow-sticker-sm ${c.surface}`}
              >
                {c.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="how-title" className="flex flex-col gap-6">
        <h2 id="how-title" className="text-4xl font-bold">
          How it works
        </h2>
        <ol className="grid gap-6 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, body }, i) => (
            <li key={title} className="flex flex-col gap-3 rounded-2xl border-2 border-foreground bg-card p-6 shadow-sticker">
              <span className="grid size-12 place-items-center rounded-xl border-2 border-foreground bg-secondary">
                <Icon className="size-6" aria-hidden="true" />
              </span>
              <h3 className="text-2xl font-bold">
                {i + 1}. {title}
              </h3>
              <p className="text-muted-foreground">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      {top.length > 0 && (
        <section aria-labelledby="top-title" className="flex flex-col gap-6">
          <div className="flex items-end justify-between gap-4">
            <h2 id="top-title" className="text-4xl font-bold">
              Top players
            </h2>
            <Link href="/leaderboard" className="font-display text-lg font-semibold underline decoration-2 underline-offset-4">
              Full leaderboard
            </Link>
          </div>
          <ol className="flex flex-col gap-3">
            {top.map((p, i) => (
              <li key={p.userId} className="flex items-center gap-4 rounded-2xl border-2 border-foreground bg-card px-5 py-3 shadow-sticker-sm">
                <span className="w-8 font-display text-2xl font-bold">{i + 1}</span>
                <UserAvatar name={p.name} seed={p.avatar} />
                <span className="flex-1 truncate text-lg font-bold">{p.name}</span>
                <span className="font-display text-xl font-bold">{formatNumber(p.xp)} XP</span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
