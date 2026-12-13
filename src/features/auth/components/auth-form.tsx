"use client";

import { Eye, EyeOff, Shuffle } from "lucide-react";
import Link from "next/link";
import { useActionState, useState } from "react";

import { FormField } from "@/components/shared/form-field";
import { SubmitButton } from "@/components/shared/submit-button";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { newAvatarSeed } from "@/lib/avatar";
import type { FormState } from "@/lib/form-state";
import { cn } from "@/lib/utils";

type Mode = "login" | "signup";

/** 0–4. Length first, then variety. Deliberately simple: it nudges, it doesn't block. */
function passwordStrength(value: string) {
  if (!value) return { score: 0, label: "" };
  let score = 0;
  if (value.length >= 8) score++;
  if (value.length >= 12) score++;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score++;
  if (/\d/.test(value) && /[^A-Za-z0-9]/.test(value)) score++;
  return { score, label: ["Too short", "Okay", "Good", "Strong", "Great"][value.length < 8 ? 0 : score] ?? "" };
}

export function AuthForm({
  mode,
  action,
  next,
}: {
  mode: Mode;
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  next?: string;
}) {
  const [state, formAction] = useActionState(action, {});
  const errors = state.fieldErrors ?? {};
  const isSignup = mode === "signup";
  const other = `${isSignup ? "/login" : "/signup"}${next ? `?next=${encodeURIComponent(next)}` : ""}`;

  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [peeking, setPeeking] = useState(false); // password field focused
  const [seed, setSeed] = useState("welcome1");
  const strength = passwordStrength(password);

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      {isSignup && <input type="hidden" name="avatar" value={seed} />}

      <div className="flex items-center gap-4">
        <UserAvatar name={name || "You"} seed={seed} interactive eyesClosed={peeking && !showPassword} className="size-24 sm:size-28" />
        <div className="flex min-w-0 flex-col items-start gap-2">
          <p className="font-display text-2xl leading-tight font-bold">
            {isSignup ? (name.trim() ? `Hi, ${name.trim()}!` : "Meet your character") : "Good to see you!"}
          </p>
          {isSignup ? (
            <Button type="button" variant="outline" size="sm" onClick={() => setSeed(newAvatarSeed())}>
              <Shuffle aria-hidden="true" /> Shuffle look
            </Button>
          ) : (
            <p className="text-sm text-muted-foreground">Poke the avatar. It&apos;s friendly.</p>
          )}
        </div>
      </div>

      {state.message && (
        <p role="alert" className="rounded-xl border-2 border-destructive bg-destructive/10 px-4 py-3 font-bold text-destructive">
          {state.message}
        </p>
      )}

      {isSignup && (
        <FormField id="name" label="Display name" error={errors.name} hint="Shown on leaderboards.">
          {(a) => <Input {...a} name="name" autoComplete="nickname" required maxLength={30} value={name} onChange={(e) => setName(e.target.value)} />}
        </FormField>
      )}
      <FormField id="email" label="Email" error={errors.email}>
        {(a) => <Input {...a} name="email" type="email" autoComplete="email" required />}
      </FormField>
      <FormField id="password" label="Password" error={errors.password}>
        {(a) => (
          <div className="relative">
            <Input
              {...a}
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete={isSignup ? "new-password" : "current-password"}
              required
              className="pr-14"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onFocus={() => setPeeking(true)}
              onBlur={() => setPeeking(false)}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute top-1/2 right-1.5 grid size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-lg hover:bg-muted"
            >
              {showPassword ? <EyeOff className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}
            </button>
          </div>
        )}
      </FormField>

      {isSignup && (
        <div aria-live="polite" className="-mt-2 flex items-center gap-3">
          <div className="flex flex-1 gap-1.5" aria-hidden="true">
            {[1, 2, 3, 4].map((n) => (
              <span key={n} className={cn("h-2 flex-1 rounded-full border border-foreground", strength.score >= n && password.length >= 8 ? "bg-success" : "bg-card")} />
            ))}
          </div>
          <span className="w-20 text-right text-sm font-bold">{strength.label || "8+ characters"}</span>
        </div>
      )}

      <SubmitButton size="lg" pendingLabel={isSignup ? "Creating account…" : "Logging in…"}>
        {isSignup ? "Create my account" : "Log in"}
      </SubmitButton>
      <p className="text-center font-bold">
        {isSignup ? "Already have an account? " : "New to Quizzy? "}
        <Link href={other} className="underline decoration-2 underline-offset-4">
          {isSignup ? "Log in" : "Sign up free"}
        </Link>
      </p>
    </form>
  );
}
