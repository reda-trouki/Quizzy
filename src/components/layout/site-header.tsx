import { Plus } from "lucide-react";
import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { logout } from "@/features/auth/actions";
import { getCurrentUser } from "@/server/auth/session";

import { UserMenu } from "./user-menu";

const NAV = [
  { href: "/explore", label: "Explore" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/join", label: "Join" },
];

export async function SiteHeader() {
  const user = await getCurrentUser();
  return (
    <header className="sticky top-0 z-40 border-b-2 border-foreground bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-18 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Logo />
        <nav aria-label="Main" className="ml-4 hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="rounded-full px-4 py-2 font-display text-lg font-semibold hover:bg-card">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <Button asChild size="sm" variant="accent" className="hidden sm:inline-flex">
            <Link href="/create">
              <Plus aria-hidden="true" /> Create quiz
            </Link>
          </Button>
          {user ? (
            <UserMenu name={user.name} avatar={user.avatar} xp={user.xp} logoutAction={logout} />
          ) : (
            <>
              <Button asChild size="sm" variant="ghost">
                <Link href="/login">Log in</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/signup">Sign up</Link>
              </Button>
            </>
          )}
        </div>
      </div>
      {/* Phone navigation: same destinations, always visible. */}
      <nav aria-label="Main (mobile)" className="flex justify-around border-t-2 border-foreground bg-card md:hidden">
        {[...NAV, { href: "/create", label: "Create" }].map((item) => (
          <Link key={item.href} href={item.href} className="flex min-h-11 flex-1 items-center justify-center font-display text-base font-semibold">
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
