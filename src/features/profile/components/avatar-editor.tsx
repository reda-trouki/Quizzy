"use client";

import { Check, Shuffle } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { newAvatarSeed } from "@/lib/avatar";

import { setAvatar } from "../actions";

export function AvatarEditor({ name, saved }: { name: string; saved: string }) {
  const [seed, setSeed] = useState(saved || name);
  const [current, setCurrent] = useState(saved);
  const [pending, start] = useTransition();
  const changed = seed !== current;

  function save() {
    start(async () => {
      const res = await setAvatar(seed);
      if (res.ok) {
        setCurrent(seed);
        toast.success("New look saved");
      } else toast.error(res.message);
    });
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <UserAvatar name={name} seed={seed} interactive className="size-28 sm:size-32" />
      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => setSeed(newAvatarSeed())}>
          <Shuffle aria-hidden="true" /> Shuffle
        </Button>
        {changed && (
          <Button type="button" size="sm" onClick={save} disabled={pending}>
            <Check aria-hidden="true" /> Keep it
          </Button>
        )}
      </div>
    </div>
  );
}
