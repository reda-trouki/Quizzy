import { Flame, PenLine, Trophy } from "lucide-react";
import type { ReactNode } from "react";

import { UserAvatar } from "@/components/shared/user-avatar";

const PERKS = [
  { icon: PenLine, text: "Build quizzes and share them with one link" },
  { icon: Flame, text: "Keep a daily streak and collect badges" },
  { icon: Trophy, text: "Climb the weekly and all-time leaderboards" },
];

/** Two-panel layout: a colourful pitch next to the form. The pitch collapses away on phones. */
export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="mx-auto grid max-w-4xl overflow-hidden rounded-3xl border-[3px] border-foreground bg-card shadow-sticker-xl md:grid-cols-[1fr_1.1fr]">
      <aside className="relative hidden flex-col justify-between gap-8 bg-primary bg-dots p-10 text-primary-foreground md:flex">
        <div>
          <h2 className="text-4xl leading-tight font-bold">Your quizzes. Your leaderboard.</h2>
          <p className="mt-3 text-lg opacity-90">Join players who create, compete and collect.</p>
        </div>
        <div className="flex items-end justify-center gap-2" aria-label="Some of the Quizzy crew. Click one!" role="group">
          <UserAvatar name="Maya" seed="maya7x3k" interactive className="size-24 -rotate-6" />
          <UserAvatar name="Omar" seed="omar2q9d" interactive className="size-32" />
          <UserAvatar name="Aya" seed="aya9w6bt" interactive className="size-24 rotate-6" />
        </div>
        <ul className="flex flex-col gap-4">
          {PERKS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 font-bold">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl border-2 border-foreground bg-accent text-accent-foreground">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </aside>
      <section className="flex flex-col gap-6 p-6 sm:p-10">
        <div>
          <h1 className="text-4xl font-bold">{title}</h1>
          <p className="mt-1 text-muted-foreground">{subtitle}</p>
        </div>
        {children}
      </section>
    </div>
  );
}
