"use client";

import { useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { AvatarArt, type AvatarOverride } from "./avatar-art";

const REACTIONS: AvatarOverride[] = [
  { eyes: "happy", mouth: "grin" },
  { eyes: "big", mouth: "ooh" },
  { eyes: "wink", mouth: "tongue" },
  { eyes: "happy", mouth: "open" },
];

type Props = {
  /** Stable look. Falls back to the player's name so every player still gets an avatar. */
  seed?: string | null;
  name: string;
  className?: string;
  /** Click or press to make it react. Use for avatars that are a feature, not decoration. */
  interactive?: boolean;
  eyesClosed?: boolean;
};

export function UserAvatar({ seed, name, className, interactive = false, eyesClosed }: Props) {
  const [reaction, setReaction] = useState<AvatarOverride | undefined>();
  const box = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const look = seed || name;

  function react() {
    const next = REACTIONS[Math.floor(Math.random() * REACTIONS.length)];
    setReaction(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setReaction(undefined), 1100);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      box.current?.animate(
        [
          { transform: "translateY(0) scale(1,1)" },
          { transform: "translateY(-18%) scale(.94,1.08)", offset: 0.35 },
          { transform: "translateY(0) scale(1.1,.9)", offset: 0.7 },
          { transform: "translateY(0) scale(1,1)" },
        ],
        { duration: 520, easing: "ease-out" },
      );
    }
  }

  const art = <AvatarArt seed={look} override={reaction} eyesClosed={eyesClosed} className="size-full" />;
  const base = cn("inline-block size-10 shrink-0 select-none", className);

  if (!interactive) {
    return (
      <span ref={box} className={cn(base, "transition-transform duration-200 hover:-rotate-6 hover:scale-110 motion-reduce:transition-none")}>
        {art}
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={react}
      aria-label={`${name}'s avatar. Press to make it react.`}
      className={cn(base, "cursor-pointer rounded-full")}
    >
      <span ref={box} className="block size-full">
        {art}
      </span>
    </button>
  );
}
