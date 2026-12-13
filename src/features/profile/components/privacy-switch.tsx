"use client";

import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";

import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

import { setShowOnBoards } from "../actions";

export function PrivacySwitch({ initial }: { initial: boolean }) {
  const [value, setValue] = useOptimistic(initial);
  const [, start] = useTransition();
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <Label htmlFor="show-boards">Show me on leaderboards</Label>
        <p className="text-sm text-muted-foreground">Turn off to play without appearing on any board.</p>
      </div>
      <Switch
        id="show-boards"
        checked={value}
        onCheckedChange={(next) =>
          start(async () => {
            setValue(next);
            try {
              await setShowOnBoards(next);
            } catch {
              toast.error("Couldn't save that. Try again.");
            }
          })
        }
      />
    </div>
  );
}
