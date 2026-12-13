"use client";

import { LogOut, Trophy, User } from "lucide-react";
import Link from "next/link";

import { UserAvatar } from "@/components/shared/user-avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { levelForXp } from "@/lib/game/levels";

export function UserMenu({ name, avatar, xp, logoutAction }: { name: string; avatar: string; xp: number; logoutAction: () => Promise<void> }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Account menu for ${name}`}
        className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border-2 border-foreground bg-card py-1 pr-4 pl-1 font-display font-semibold shadow-sticker-sm"
      >
        <UserAvatar name={name} seed={avatar} className="size-9" />
        <span className="hidden max-w-28 truncate sm:inline">{name}</span>
        <span className="rounded-full bg-accent px-2 text-sm">Lv {levelForXp(xp)}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>{name}</DropdownMenuLabel>
        <DropdownMenuItem asChild>
          <Link href="/profile">
            <User aria-hidden="true" /> Profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/leaderboard">
            <Trophy aria-hidden="true" /> Leaderboard
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <form action={logoutAction}>
          <DropdownMenuItem asChild>
            <button type="submit" className="w-full">
              <LogOut aria-hidden="true" /> Log out
            </button>
          </DropdownMenuItem>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
