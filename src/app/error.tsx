"use client";

import { Bloop } from "@/components/brand/bloop";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-5 py-10 text-center">
      <Bloop mood="oops" />
      <h1 className="text-5xl font-bold">Oops, that broke</h1>
      <p className="text-muted-foreground">Something went wrong on our side. Your progress is safe. Try again in a moment.</p>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
