import { Flame } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { EmptyState } from "@/components/shared/empty-state";
import { QuizCard } from "@/components/shared/quiz-card";
import { XpBar } from "@/components/shared/xp-ring";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PillNav } from "@/components/ui/pill-nav";
import { AvatarEditor } from "@/features/profile/components/avatar-editor";
import { PrivacySwitch } from "@/features/profile/components/privacy-switch";
import { getUserBadgeIds } from "@/features/profile/queries";
import { getUserHistory } from "@/features/play/queries";
import { listUserQuizzes } from "@/features/quizzes/queries";
import { BADGES } from "@/lib/game/badges";
import { formatNumber, timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";
import { requireUser } from "@/server/auth/session";

export const metadata: Metadata = { title: "Your profile" };

const TABS = ["quizzes", "history", "badges"] as const;
type Tab = (typeof TABS)[number];

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const user = await requireUser();
  const { tab: raw } = await searchParams;
  const tab: Tab = TABS.find((t) => t === raw) ?? "quizzes";

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-5 rounded-3xl border-2 border-foreground bg-card p-6 shadow-sticker sm:flex-row sm:items-center sm:gap-8">
        <AvatarEditor name={user.name} saved={user.avatar} />
        <div className="flex-1">
          <h1 className="text-4xl font-bold">{user.name}</h1>
          <p className="text-muted-foreground">{formatNumber(user.xp)} XP total</p>
          <div className="mt-3 max-w-sm"><XpBar xp={user.xp} /></div>
        </div>
        <p className="inline-flex items-center gap-2 self-start rounded-full border-2 border-foreground bg-accent px-4 py-2 font-display text-xl font-bold">
          <Flame aria-hidden="true" /> {user.streak}-day streak
        </p>
      </section>

      <PillNav
        label="Profile sections"
        items={[
          { href: "/profile?tab=quizzes", label: "My quizzes", active: tab === "quizzes" },
          { href: "/profile?tab=history", label: "History", active: tab === "history" },
          { href: "/profile?tab=badges", label: "Badges", active: tab === "badges" },
        ]}
      />

      {tab === "quizzes" && <MyQuizzes userId={user.id} />}
      {tab === "history" && <History userId={user.id} />}
      {tab === "badges" && <Badges userId={user.id} />}

      <Card>
        <CardContent className="p-6">
          <PrivacySwitch initial={user.showOnBoards} />
        </CardContent>
      </Card>
    </div>
  );
}

async function MyQuizzes({ userId }: { userId: string }) {
  const quizzes = await listUserQuizzes(userId);
  if (quizzes.length === 0)
    return (
      <EmptyState mood="happy" title="You haven't made a quiz yet" description="Your first one takes about five minutes."
        action={<Button asChild><Link href="/create">Create a quiz</Link></Button>} />
    );
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {quizzes.map((q) => (
        <li key={q.id}>
          <QuizCard quiz={q} />
        </li>
      ))}
    </ul>
  );
}

async function History({ userId }: { userId: string }) {
  const rows = await getUserHistory(userId);
  if (rows.length === 0)
    return (
      <EmptyState mood="waiting" title="No rounds played yet" description="Finish a quiz and it shows up here."
        action={<Button asChild><Link href="/explore">Find a quiz</Link></Button>} />
    );
  return (
    <ul className="flex flex-col gap-3">
      {rows.map((r) => (
        <li key={r.id}>
          <Link href={`/results/${r.id}`} className="flex items-center justify-between gap-4 rounded-2xl border-2 border-foreground bg-card px-5 py-4 shadow-sticker-sm hover:bg-secondary">
            <span className="min-w-0">
              <span className="block truncate text-lg font-bold">{r.quizTitle}</span>
              <span className="text-sm font-bold text-muted-foreground">
                {r.correctCount}/{r.total} correct{r.completedAt ? ` · ${timeAgo(r.completedAt)}` : ""}
              </span>
            </span>
            <span className="font-display text-xl font-bold">{formatNumber(r.score)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

async function Badges({ userId }: { userId: string }) {
  const earned = await getUserBadgeIds(userId);
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {BADGES.map((b) => {
        const has = earned.has(b.id);
        return (
          <li key={b.id} className={cn("flex items-center gap-4 rounded-2xl border-2 border-foreground p-4", has ? "bg-card shadow-sticker-sm" : "border-dashed bg-muted/50 opacity-70")}>
            <span aria-hidden="true" className={cn("grid size-14 shrink-0 place-items-center rounded-full border-2 border-foreground text-3xl", has ? "bg-accent" : "bg-muted grayscale")}>{b.emoji}</span>
            <div>
              <p className="font-display text-xl font-bold">{b.name} <span className="sr-only">{has ? "(earned)" : "(locked)"}</span></p>
              <p className="text-sm text-muted-foreground">{b.description}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
